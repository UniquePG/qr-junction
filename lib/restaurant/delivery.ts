import { Prisma } from "@prisma/client";
import { allows } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import { WEEKDAYS, readHours, type WeekdayKey, type WeekHours } from "@/lib/restaurant/profile";

export type DeliveryGateReason =
  | "PLAN_OFF"
  | "ADMIN_OFF"
  | "CHANNEL_OFF"
  | "OWNER_PAUSED"
  | "OUTSIDE_HOURS"
  | "NO_MENU"
  | null;

export type DeliveryGateResult = {
  effective: boolean;
  unlocked: boolean;
  channelEnabled: boolean;
  acceptingOrders: boolean;
  planAllows: boolean;
  canManage: boolean;
  reason: DeliveryGateReason;
  channelId: number | null;
  menuId: number | null;
  theme: string;
};

const WEEKDAY_KEYS: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function formatClock(value: string) {
  const [hRaw, mRaw] = value.split(":");
  const h = Number(hRaw);
  const minute = Number(mRaw);
  if (!Number.isFinite(h) || !Number.isFinite(minute)) return value;
  const suffix = h >= 12 ? "PM" : "AM";
  const twelve = h % 12 || 12;
  return minute === 0 ? `${twelve} ${suffix}` : `${twelve}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function withinSchedule(mode: string, hoursRaw: unknown, now = new Date()) {
  if (mode !== "HOURS") return true;
  const hours = readHours(hoursRaw) as WeekHours;
  const key = WEEKDAY_KEYS[now.getDay()];
  const day = hours[key];
  if (!day || day.closed) return false;
  const [oh, om] = day.open.split(":").map(Number);
  const [ch, cm] = day.close.split(":").map(Number);
  const mins = now.getHours() * 60 + now.getMinutes();
  const openMins = oh * 60 + om;
  const closeMins = ch * 60 + cm;
  if (closeMins > openMins) return mins >= openMins && mins < closeMins;
  // Overnight window (e.g. 18:00 → 02:00)
  return mins >= openMins || mins < closeMins;
}

/** Guest-facing summary for the delivery hours strip. */
export function deliveryHoursSummary(
  mode: string,
  hoursRaw: unknown,
  now = new Date(),
): {
  mode: "MANUAL" | "HOURS";
  openNow: boolean;
  todayLabel: string;
  todayRange: string | null;
  weekLines: Array<{ day: string; range: string; today: boolean; closed: boolean }>;
} {
  const normalized = mode === "HOURS" ? "HOURS" : "MANUAL";
  if (normalized !== "HOURS") {
    return {
      mode: "MANUAL",
      openNow: true,
      todayLabel: "Delivery hours",
      todayRange: "Orders accepted while the kitchen is on",
      weekLines: [],
    };
  }
  const hours = readHours(hoursRaw) as WeekHours;
  const key = WEEKDAY_KEYS[now.getDay()];
  const today = hours[key];
  const openNow = withinSchedule("HOURS", hours, now);
  const todayRange = !today || today.closed
    ? "Closed today"
    : `${formatClock(today.open)} – ${formatClock(today.close)}`;
  return {
    mode: "HOURS",
    openNow,
    todayLabel: openNow ? "Delivering now" : "Delivery closed",
    todayRange,
    weekLines: WEEKDAYS.map((day) => {
      const row = hours[day.key];
      return {
        day: day.label,
        range: row.closed ? "Closed" : `${formatClock(row.open)} – ${formatClock(row.close)}`,
        today: day.key === key,
        closed: row.closed,
      };
    }),
  };
}

export async function resolveDeliveryGate(input: {
  userId: number;
  deliveryEnabled: boolean;
  channel: {
    id: number;
    enabled: boolean;
    acceptingOrders: boolean;
    scheduleMode: string;
    scheduleHours: unknown;
    menuId: number | null;
    theme: string;
  } | null;
}): Promise<DeliveryGateResult> {
  const unlocked = input.deliveryEnabled === true;
  const planAllows = await allows(input.userId, "restaurant.delivery");
  const channel = input.channel;
  const channelEnabled = !!channel?.enabled;
  const acceptingOrders = channel?.acceptingOrders !== false;
  const inHours = channel ? withinSchedule(channel.scheduleMode, channel.scheduleHours) : false;
  const hasMenu = !!channel?.menuId;
  const canManage = unlocked && planAllows;

  let reason: DeliveryGateReason = null;
  if (!planAllows) reason = "PLAN_OFF";
  else if (!unlocked) reason = "ADMIN_OFF";
  else if (!channel || !channelEnabled) reason = "CHANNEL_OFF";
  else if (!hasMenu) reason = "NO_MENU";
  else if (!acceptingOrders) reason = "OWNER_PAUSED";
  else if (!inHours) reason = "OUTSIDE_HOURS";

  return {
    effective: planAllows && unlocked && channelEnabled && hasMenu && acceptingOrders && inHours,
    unlocked,
    channelEnabled,
    acceptingOrders,
    planAllows,
    canManage,
    reason,
    channelId: channel?.id ?? null,
    menuId: channel?.menuId ?? null,
    theme: channel?.theme || "modern",
  };
}

export function money2(value: Prisma.Decimal | number | string | null | undefined) {
  if (value == null) return 0;
  return Math.round(Number(value) * 100) / 100;
}

export function computeDeliveryFee(input: {
  subtotal: number;
  deliveryFee: Prisma.Decimal | number | null | undefined;
  freeDeliveryAbove: Prisma.Decimal | number | null | undefined;
}) {
  const fee = money2(input.deliveryFee);
  const freeAbove = input.freeDeliveryAbove == null ? null : money2(input.freeDeliveryAbove);
  if (freeAbove != null && freeAbove > 0 && input.subtotal >= freeAbove) return 0;
  return fee;
}

export function assertDeliveryAddress(input: {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
}) {
  const addressLine1 = String(input.addressLine1 || "").trim().slice(0, 160);
  const city = String(input.city || "").trim().slice(0, 80);
  const state = String(input.state || "").trim().slice(0, 80);
  const postalCode = String(input.postalCode || "").replace(/\s+/g, "").slice(0, 12);
  const country = String(input.country || "India").trim().slice(0, 80) || "India";
  if (addressLine1.length < 4) {
    return { ok: false as const, error: "Add a full delivery address." };
  }
  if (city.length < 2) return { ok: false as const, error: "Add the city." };
  if (state.length < 2) return { ok: false as const, error: "Add the state." };
  if (postalCode.length < 4) return { ok: false as const, error: "Add a valid PIN / postal code." };
  return {
    ok: true as const,
    address: {
      addressLine1,
      addressLine2: String(input.addressLine2 || "").trim().slice(0, 160) || null,
      city,
      district: String(input.district || "").trim().slice(0, 80) || null,
      state,
      postalCode,
      country,
    },
  };
}

export function assertServiceArea(
  postalCode: string,
  servicePincodes: string[] | null | undefined,
) {
  const list = (servicePincodes || []).map((p) => String(p).replace(/\s+/g, "")).filter(Boolean);
  if (!list.length) return true;
  return list.includes(postalCode.replace(/\s+/g, ""));
}

/** Digits-only WhatsApp number; false when present but invalid (need 10–15 digits). */
export function normalizeDeliveryWhatsapp(raw: unknown): string | null | false {
  if (raw === null || raw === undefined || raw === "") return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  return digits;
}

export function isWhatsAppOrderingEffective(input: {
  planAllows: boolean;
  whatsappOrderingEnabled: boolean;
  deliveryWhatsapp: string | null | undefined;
  deliveryEffective: boolean;
}) {
  return (
    input.planAllows &&
    input.whatsappOrderingEnabled &&
    Boolean(normalizeDeliveryWhatsapp(input.deliveryWhatsapp)) &&
    input.deliveryEffective
  );
}

export async function getOrCreateDeliveryChannel(restaurantId: number) {
  const existing = await prisma.restaurantDeliveryChannel.findUnique({
    where: { restaurantId },
  });
  if (existing) return existing;
  return prisma.restaurantDeliveryChannel.create({
    data: { restaurantId },
  });
}

export function toDeliveryChannelDto(
  channel: {
    id: number;
    restaurantId: number;
    menuId: number | null;
    qrCodeId: number | null;
    enabled: boolean;
    acceptingOrders: boolean;
    whatsappOrderingEnabled?: boolean;
    deliveryWhatsapp?: string | null;
    scheduleMode: string;
    scheduleHours: unknown;
    theme: string;
    themeConfig: unknown;
    minOrderAmount: Prisma.Decimal | null;
    deliveryFee: Prisma.Decimal | null;
    freeDeliveryAbove: Prisma.Decimal | null;
    servicePincodes: string[];
    maxRadiusKm: Prisma.Decimal | null;
    deliveryMinutes: number;
    shareSlug: string | null;
    qrCode?: {
      shortCode: string;
      totalScans?: number;
      uniqueScans?: number;
    } | null;
    menu?: { id: number; name: string } | null;
  },
  gate?: DeliveryGateResult,
  analytics?: {
    orderCount?: number;
    orderSales?: number;
  },
  extras?: {
    whatsappOrderingAllowed?: boolean;
  },
) {
  const shortCode = channel.qrCode?.shortCode || null;
  const whatsappOrderingAllowed = extras?.whatsappOrderingAllowed === true;
  return {
    id: channel.id,
    restaurantId: channel.restaurantId,
    menuId: channel.menuId,
    menuName: channel.menu?.name || null,
    enabled: channel.enabled,
    acceptingOrders: channel.acceptingOrders,
    whatsappOrderingEnabled: channel.whatsappOrderingEnabled === true,
    deliveryWhatsapp: channel.deliveryWhatsapp || null,
    whatsappOrderingAllowed,
    scheduleMode: channel.scheduleMode,
    scheduleHours: channel.scheduleHours,
    theme: channel.theme,
    themeConfig: channel.themeConfig,
    minOrderAmount: channel.minOrderAmount == null ? null : money2(channel.minOrderAmount),
    deliveryFee: channel.deliveryFee == null ? null : money2(channel.deliveryFee),
    freeDeliveryAbove: channel.freeDeliveryAbove == null ? null : money2(channel.freeDeliveryAbove),
    servicePincodes: channel.servicePincodes || [],
    maxRadiusKm: channel.maxRadiusKm == null ? null : money2(channel.maxRadiusKm),
    deliveryMinutes: channel.deliveryMinutes,
    shareSlug: channel.shareSlug,
    shortCode,
    // Guest-facing pretty path; share/print should prefer /q/{shortCode} for scan tracking.
    orderPath: channel.shareSlug ? `/order/${channel.shareSlug}` : shortCode ? `/q/${shortCode}` : null,
    totalScans: channel.qrCode?.totalScans ?? 0,
    uniqueScans: channel.qrCode?.uniqueScans ?? 0,
    orderCount: analytics?.orderCount ?? 0,
    orderSales: analytics?.orderSales ?? 0,
    gate: gate
      ? {
          effective: gate.effective,
          unlocked: gate.unlocked,
          reason: gate.reason,
          canManage: gate.canManage,
          planAllows: gate.planAllows,
        }
      : undefined,
  };
}

export function slugifyDelivery(name: string, restaurantId: number) {
  const base = String(name || "order")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${base || "order"}-d${restaurantId}`;
}

export async function ensureDeliveryQr(input: {
  restaurantId: number;
  ownerUserId: number;
  restaurantName: string;
  menuId: number | null;
  channelId: number;
  qrCodeId: number | null;
  shareSlug: string | null;
}) {
  const { QRStatus, QRType } = await import("@prisma/client");
  const { generateUniqueShortCode } = await import("@/utils/shortCode");

  let shareSlug = input.shareSlug;
  if (!shareSlug) {
    shareSlug = slugifyDelivery(input.restaurantName, input.restaurantId);
    const clash = await prisma.restaurantDeliveryChannel.findFirst({
      where: { shareSlug, NOT: { id: input.channelId } },
      select: { id: true },
    });
    if (clash) shareSlug = `${shareSlug}-${input.channelId}`;
  }

  const destination = {
    restaurantId: input.restaurantId,
    channel: "DELIVERY" as const,
    menuId: input.menuId,
    shareSlug,
  };

  if (input.qrCodeId) {
    await prisma.qRCode.update({
      where: { id: input.qrCodeId },
      data: {
        type: QRType.RESTAURANT_DELIVERY,
        destination,
        name: `${input.restaurantName} · Delivery`,
        status: QRStatus.ACTIVE,
      },
    });
    await prisma.restaurantDeliveryChannel.update({
      where: { id: input.channelId },
      data: { shareSlug },
    });
    return { qrCodeId: input.qrCodeId, shareSlug };
  }

  const shortCode = await generateUniqueShortCode();
  const qr = await prisma.qRCode.create({
    data: {
      name: `${input.restaurantName} · Delivery`,
      type: QRType.RESTAURANT_DELIVERY,
      shortCode,
      destination,
      userId: input.ownerUserId,
      restaurantId: input.restaurantId,
      fgColor: "#000000",
      bgColor: "#FFFFFF",
      status: QRStatus.ACTIVE,
    },
  });
  await prisma.restaurantDeliveryChannel.update({
    where: { id: input.channelId },
    data: { qrCodeId: qr.id, shareSlug },
  });
  return { qrCodeId: qr.id, shareSlug, shortCode };
}
