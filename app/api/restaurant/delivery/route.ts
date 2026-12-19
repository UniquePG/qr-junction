import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { allows } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import { auditFromContext } from "@/lib/restaurant/audit";
import {
  ensureDeliveryQr,
  getOrCreateDeliveryChannel,
  normalizeDeliveryWhatsapp,
  resolveDeliveryGate,
  toDeliveryChannelDto,
} from "@/lib/restaurant/delivery";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";
import { readHours } from "@/lib/restaurant/profile";
import { isMenuTheme } from "@/components/menu/themeCatalog";

export const dynamic = "force-dynamic";

function moneyOrNull(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

function pincodesFrom(value: unknown) {
  if (Array.isArray(value)) {
    return value
      .map((entry) => String(entry || "").replace(/\s+/g, "").slice(0, 12))
      .filter(Boolean)
      .slice(0, 80);
  }
  if (typeof value === "string") {
    return value
      .split(/[\s,;]+/)
      .map((entry) => entry.replace(/\s+/g, "").slice(0, 12))
      .filter(Boolean)
      .slice(0, 80);
  }
  return [] as string[];
}

async function loadChannel(restaurantId: number) {
  return prisma.restaurantDeliveryChannel.findUnique({
    where: { restaurantId },
    include: {
      qrCode: { select: { shortCode: true, totalScans: true, uniqueScans: true } },
      menu: { select: { id: true, name: true } },
    },
  });
}

async function deliveryOrderAnalytics(restaurantId: number) {
  const rows = await prisma.menuOrder.aggregate({
    where: {
      restaurantId,
      channel: "DELIVERY",
      status: { not: "REJECTED" },
    },
    _count: { _all: true },
    _sum: { total: true },
  });
  return {
    orderCount: rows._count._all || 0,
    orderSales: rows._sum.total == null ? 0 : Number(rows._sum.total),
  };
}

export async function GET(request: Request) {
  const auth = await restaurantAuth(request, ["settings.view", "orders.view"]);
  if (auth.error) return auth.error;
  const { ctx } = auth;
  try {
    const channel = await getOrCreateDeliveryChannel(ctx.restaurant.id);
    const full = await loadChannel(ctx.restaurant.id);
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: ctx.restaurant.id },
      select: { deliveryEnabled: true, name: true, userId: true, whatsapp: true },
    });
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
    }
    const gate = await resolveDeliveryGate({
      userId: restaurant.userId,
      deliveryEnabled: restaurant.deliveryEnabled,
      channel: full || channel,
    });
    const whatsappOrderingAllowed = await allows(restaurant.userId, "restaurant.delivery.whatsapp");
    const menus = await prisma.menu.findMany({
      where: { restaurantId: ctx.restaurant.id },
      select: { id: true, name: true, isDefault: true },
      orderBy: [{ isDefault: "desc" }, { id: "asc" }],
    });
    const analytics = await deliveryOrderAnalytics(ctx.restaurant.id);
    return NextResponse.json({
      channel: toDeliveryChannelDto(full || channel, gate, analytics, { whatsappOrderingAllowed }),
      menus,
      deliveryEnabled: restaurant.deliveryEnabled,
      profileWhatsapp: restaurant.whatsapp || null,
      whatsappOrderingAllowed,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not load delivery settings.");
  }
}

export async function PATCH(request: Request) {
  const auth = await restaurantAuth(request, ["settings.update", "settings.operations"]);
  if (auth.error) return auth.error;
  const { ctx } = auth;
  try {
    const body = await request.json().catch(() => ({}));
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: ctx.restaurant.id },
      select: { id: true, name: true, userId: true, deliveryEnabled: true },
    });
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
    }

    let channel = await getOrCreateDeliveryChannel(restaurant.id);
    const gate = await resolveDeliveryGate({
      userId: restaurant.userId,
      deliveryEnabled: restaurant.deliveryEnabled,
      channel,
    });
    // Home delivery QR + channel settings require plan feature restaurant.delivery
    // and admin unlock (same gate as live guest storefront).
    if (!gate.canManage) {
      const planOff = gate.reason === "PLAN_OFF";
      return NextResponse.json(
        {
          error: planOff
            ? "Home delivery is not on this plan. Upgrade or ask an admin for an override."
            : "Delivery is not unlocked for this restaurant yet.",
          code: planOff ? "PLAN_OFF" : "DELIVERY_LOCKED",
          feature: "restaurant.delivery",
        },
        { status: planOff ? 402 : 403 },
      );
    }

    const data: Prisma.RestaurantDeliveryChannelUpdateInput = {};

    if (typeof body.enabled === "boolean") {
      if (!gate.canManage && body.enabled) {
        return NextResponse.json({ error: "Delivery is locked." }, { status: 403 });
      }
      data.enabled = body.enabled;
    }
    if (typeof body.acceptingOrders === "boolean") data.acceptingOrders = body.acceptingOrders;

    const whatsappOrderingAllowed = await allows(restaurant.userId, "restaurant.delivery.whatsapp");
    const nextWhatsappEnabled =
      typeof body.whatsappOrderingEnabled === "boolean"
        ? body.whatsappOrderingEnabled
        : channel.whatsappOrderingEnabled;
    if (typeof body.whatsappOrderingEnabled === "boolean") {
      if (body.whatsappOrderingEnabled && !whatsappOrderingAllowed) {
        return NextResponse.json(
          {
            error: "WhatsApp delivery orders are not on this plan. Upgrade or ask an admin for an override.",
            code: "PLAN_OFF",
            feature: "restaurant.delivery.whatsapp",
          },
          { status: 402 },
        );
      }
      data.whatsappOrderingEnabled = body.whatsappOrderingEnabled;
    }
    if (body.deliveryWhatsapp !== undefined) {
      const normalized = normalizeDeliveryWhatsapp(body.deliveryWhatsapp);
      if (normalized === false) {
        return NextResponse.json(
          { error: "Enter a valid WhatsApp number with 10–15 digits." },
          { status: 400 },
        );
      }
      data.deliveryWhatsapp = normalized;
    }
    const nextDeliveryWhatsapp =
      body.deliveryWhatsapp !== undefined
        ? normalizeDeliveryWhatsapp(body.deliveryWhatsapp)
        : channel.deliveryWhatsapp;
    const nextAccepting =
      typeof body.acceptingOrders === "boolean" ? body.acceptingOrders : channel.acceptingOrders;
    if (nextWhatsappEnabled) {
      if (!whatsappOrderingAllowed) {
        return NextResponse.json(
          {
            error: "WhatsApp delivery orders are not on this plan. Upgrade or ask an admin for an override.",
            code: "PLAN_OFF",
            feature: "restaurant.delivery.whatsapp",
          },
          { status: 402 },
        );
      }
      if (!nextAccepting) {
        return NextResponse.json(
          { error: "Turn on Accepting delivery orders to enable WhatsApp ordering." },
          { status: 400 },
        );
      }
      if (!normalizeDeliveryWhatsapp(nextDeliveryWhatsapp)) {
        return NextResponse.json(
          { error: "Add a WhatsApp number for orders before enabling WhatsApp ordering." },
          { status: 400 },
        );
      }
    }

    if (body.scheduleMode === "MANUAL" || body.scheduleMode === "HOURS") {
      data.scheduleMode = body.scheduleMode;
    }
    if (body.scheduleHours !== undefined) {
      data.scheduleHours = readHours(body.scheduleHours);
    }
    if (body.theme !== undefined) {
      const theme = String(body.theme || "modern");
      data.theme = isMenuTheme(theme) ? theme : "modern";
    }
    if (body.themeConfig !== undefined) {
      data.themeConfig = body.themeConfig ?? Prisma.DbNull;
    }
    if (body.menuId !== undefined) {
      const menuId = body.menuId == null || body.menuId === "" ? null : Number(body.menuId);
      if (menuId) {
        const menu = await prisma.menu.findFirst({
          where: { id: menuId, restaurantId: restaurant.id },
          select: { id: true },
        });
        if (!menu) {
          return NextResponse.json({ error: "Menu not found." }, { status: 400 });
        }
        data.menu = { connect: { id: menu.id } };
      } else {
        data.menu = { disconnect: true };
      }
    }
    if (body.minOrderAmount !== undefined) {
      const value = moneyOrNull(body.minOrderAmount);
      data.minOrderAmount = value == null ? null : new Prisma.Decimal(value);
    }
    if (body.deliveryFee !== undefined) {
      const value = moneyOrNull(body.deliveryFee);
      data.deliveryFee = value == null ? null : new Prisma.Decimal(value);
    }
    if (body.freeDeliveryAbove !== undefined) {
      const value = moneyOrNull(body.freeDeliveryAbove);
      data.freeDeliveryAbove = value == null ? null : new Prisma.Decimal(value);
    }
    if (body.maxRadiusKm !== undefined) {
      const value = moneyOrNull(body.maxRadiusKm);
      data.maxRadiusKm = value == null ? null : new Prisma.Decimal(value);
    }
    if (body.servicePincodes !== undefined) {
      data.servicePincodes = pincodesFrom(body.servicePincodes);
    }
    if (body.deliveryMinutes !== undefined) {
      const mins = Math.round(Number(body.deliveryMinutes));
      if (Number.isFinite(mins)) data.deliveryMinutes = Math.min(180, Math.max(5, mins));
    }

    if (Object.keys(data).length) {
      channel = await prisma.restaurantDeliveryChannel.update({
        where: { id: channel.id },
        data,
      });
    }

    const ensureQr = body.ensureQr === true || body.enabled === true || data.menu != null;
    if (ensureQr || !channel.qrCodeId || !channel.shareSlug) {
      const menuId =
        typeof data.menu === "object" && data.menu && "connect" in data.menu
          ? Number((data.menu as { connect: { id: number } }).connect.id)
          : channel.menuId;
      await ensureDeliveryQr({
        restaurantId: restaurant.id,
        ownerUserId: restaurant.userId,
        restaurantName: restaurant.name,
        menuId,
        channelId: channel.id,
        qrCodeId: channel.qrCodeId,
        shareSlug: channel.shareSlug,
      });
    }

    const full = await loadChannel(restaurant.id);
    const nextGate = await resolveDeliveryGate({
      userId: restaurant.userId,
      deliveryEnabled: restaurant.deliveryEnabled,
      channel: full,
    });

    auditFromContext(ctx, {
      action: "delivery.update",
      resourceType: "delivery_channel",
      resourceId: channel.id,
      summary: "Updated home delivery channel",
    });

    const analytics = await deliveryOrderAnalytics(restaurant.id);
    return NextResponse.json({
      channel: toDeliveryChannelDto(full!, nextGate, analytics, { whatsappOrderingAllowed }),
      deliveryEnabled: restaurant.deliveryEnabled,
      whatsappOrderingAllowed,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not save delivery settings.");
  }
}
