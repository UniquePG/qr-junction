"use client";

import LayoutPreviewArt from "@/components/menu/LayoutPreviewArt";
import MenuLayoutPicker from "@/components/menu/MenuLayoutPicker";
import { getMenuTheme } from "@/components/menu/themeCatalog";
import { RestaurantQRCard } from "@/components/restaurant/RestaurantQRCard";
import { ShareLinkSheet } from "@/components/restaurant/ShareLinkSheet";
import { restaurantService } from "@/lib/api";
import { exportQrCard, type QrCardExportFormat } from "@/lib/restaurant/exportQrCard";
import { getDefaultQrCardDesign } from "@/lib/restaurant/qrCardDesign";
import {
  WEEKDAYS,
  defaultWeek,
  readHours,
  type WeekHours,
  type WeekdayKey,
} from "@/lib/restaurant/profile";
import { toast } from "@/lib/toast";
import { PhoneNumberInput } from "@/components/ui/PhoneNumberInput";
import { getQrUrl } from "@/utils/qrUrl";
import {
  Check,
  ClipboardList,
  Clock,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  Link2,
  Loader2,
  Printer,
  ScanLine,
  Share2,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type DeliveryChannel = {
  id: number;
  enabled: boolean;
  acceptingOrders: boolean;
  whatsappOrderingEnabled?: boolean;
  deliveryWhatsapp?: string | null;
  whatsappOrderingAllowed?: boolean;
  scheduleMode: "MANUAL" | "HOURS";
  scheduleHours?: WeekHours | null;
  theme: string;
  menuId: number | null;
  menuName: string | null;
  minOrderAmount: number | null;
  deliveryFee: number | null;
  freeDeliveryAbove: number | null;
  servicePincodes: string[];
  deliveryMinutes: number;
  shareSlug: string | null;
  shortCode: string | null;
  orderPath: string | null;
  totalScans?: number;
  uniqueScans?: number;
  orderCount?: number;
  orderSales?: number;
  gate?: {
    effective: boolean;
    unlocked: boolean;
    reason: string | null;
    canManage: boolean;
    planAllows: boolean;
  };
};

type MenuRow = { id: number; name: string; isDefault: boolean };

const inputClass =
  "h-11 w-full rounded-xl border border-[#E7DDD2] bg-white px-3.5 text-sm text-[#1C1410] outline-none transition focus:border-[#C4622D]";

function Switch({
  checked,
  disabled,
  busy,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled || busy}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border-none transition disabled:cursor-not-allowed ${
        checked ? "bg-[#C4622D]" : "bg-[#D4C4B5]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
          checked ? "left-5" : "left-0.5"
        }`}
      />
    </button>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A7366]">{label}</span>
      {hint ? <span className="mt-0.5 block text-[11px] text-[#A08B7C]">{hint}</span> : null}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function statusLabel(channel: DeliveryChannel | null, locked: boolean) {
  if (locked) return { text: "Locked", tone: "bg-[#E7DDD2] text-[#6B5A50]" };
  if (!channel?.enabled) return { text: "Off", tone: "bg-[#E7DDD2] text-[#6B5A50]" };
  if (!channel.acceptingOrders) return { text: "Paused", tone: "bg-[#FFF4EC] text-[#A85224]" };
  if (channel.gate?.reason === "OUTSIDE_HOURS") {
    return { text: "Outside hours", tone: "bg-[#FFF4EC] text-[#A85224]" };
  }
  if (channel.gate?.effective) return { text: "Live", tone: "bg-emerald-50 text-emerald-800" };
  return { text: "Setup needed", tone: "bg-[#FFF4EC] text-[#A85224]" };
}

export default function RestaurantDeliveryPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applyingTheme, setApplyingTheme] = useState(false);
  const [showLayoutPicker, setShowLayoutPicker] = useState(false);
  const [deliveryEnabled, setDeliveryEnabled] = useState(false);
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [channel, setChannel] = useState<DeliveryChannel | null>(null);
  const [restaurantName, setRestaurantName] = useState("Restaurant");
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const [profileWhatsapp, setProfileWhatsapp] = useState<string | null>(null);
  const [whatsappOrderingAllowed, setWhatsappOrderingAllowed] = useState(false);
  const [draft, setDraft] = useState({
    enabled: false,
    acceptingOrders: true,
    whatsappOrderingEnabled: false,
    deliveryWhatsapp: "",
    scheduleMode: "MANUAL" as "MANUAL" | "HOURS",
    scheduleHours: defaultWeek(),
    theme: "modern",
    menuId: "" as string,
    minOrderAmount: "",
    deliveryFee: "",
    freeDeliveryAbove: "",
    servicePincodes: "",
    deliveryMinutes: "30",
  });

  const applyChannel = useCallback(
    (
      next: DeliveryChannel,
      unlocked: boolean,
      extras?: { profileWhatsapp?: string | null; whatsappOrderingAllowed?: boolean },
    ) => {
      setChannel(next);
      setDeliveryEnabled(unlocked);
      if (extras?.whatsappOrderingAllowed !== undefined) {
        setWhatsappOrderingAllowed(Boolean(extras.whatsappOrderingAllowed));
      } else if (typeof next.whatsappOrderingAllowed === "boolean") {
        setWhatsappOrderingAllowed(next.whatsappOrderingAllowed);
      }
      if (extras?.profileWhatsapp !== undefined) {
        setProfileWhatsapp(extras.profileWhatsapp || null);
      }
      setDraft((current) => {
        const suggested =
          next.deliveryWhatsapp ||
          extras?.profileWhatsapp ||
          current.deliveryWhatsapp ||
          "";
        return {
          enabled: next.enabled,
          acceptingOrders: next.acceptingOrders,
          whatsappOrderingEnabled: next.whatsappOrderingEnabled === true,
          deliveryWhatsapp: next.deliveryWhatsapp || suggested || "",
          scheduleMode: next.scheduleMode === "HOURS" ? "HOURS" : "MANUAL",
          scheduleHours: readHours(next.scheduleHours),
          theme: next.theme || "modern",
          menuId: next.menuId ? String(next.menuId) : "",
          minOrderAmount: next.minOrderAmount != null ? String(next.minOrderAmount) : "",
          deliveryFee: next.deliveryFee != null ? String(next.deliveryFee) : "",
          freeDeliveryAbove: next.freeDeliveryAbove != null ? String(next.freeDeliveryAbove) : "",
          servicePincodes: (next.servicePincodes || []).join(", "),
          deliveryMinutes: String(next.deliveryMinutes || 30),
        };
      });
    },
    [],
  );

  const load = useCallback(async () => {
    const [deliveryRes, profileRes] = await Promise.all([
      restaurantService.getDelivery(),
      restaurantService.getProfile({ fields: "shell" }),
    ]);
    if (!deliveryRes.ok) {
      toast.error((deliveryRes.data as { error?: string })?.error || "Could not load delivery.");
      setLoading(false);
      return;
    }
    const profileWa =
      (deliveryRes.data as { profileWhatsapp?: string | null }).profileWhatsapp || null;
    const allowed = Boolean(
      (deliveryRes.data as { whatsappOrderingAllowed?: boolean }).whatsappOrderingAllowed ??
        deliveryRes.data.channel?.whatsappOrderingAllowed,
    );
    applyChannel(deliveryRes.data.channel, Boolean(deliveryRes.data.deliveryEnabled), {
      profileWhatsapp: profileWa,
      whatsappOrderingAllowed: allowed,
    });
    setMenus(deliveryRes.data.menus || []);
    if (profileRes.ok) {
      const rest = profileRes.data?.restaurant || profileRes.data;
      if (rest?.name) setRestaurantName(String(rest.name));
    }

    // Ensure QR exists when channel already has a menu.
    const ch = deliveryRes.data.channel as DeliveryChannel;
    if (ch?.menuId && (!ch.shortCode || !ch.orderPath)) {
      const ensured = await restaurantService.updateDelivery({ ensureQr: true, menuId: ch.menuId });
      if (ensured.ok) {
        applyChannel(ensured.data.channel, Boolean(ensured.data.deliveryEnabled), {
          whatsappOrderingAllowed: Boolean(
            (ensured.data as { whatsappOrderingAllowed?: boolean }).whatsappOrderingAllowed ?? allowed,
          ),
        });
      }
    }
    setLoading(false);
  }, [applyChannel]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!printMode) return;
    const finish = () => setPrintMode(false);
    window.addEventListener("afterprint", finish);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.print());
    });
    return () => window.removeEventListener("afterprint", finish);
  }, [printMode]);

  const setScheduleDay = (key: WeekdayKey, patch: Partial<WeekHours[WeekdayKey]>) => {
    setDraft((current) => ({
      ...current,
      scheduleHours: {
        ...current.scheduleHours,
        [key]: { ...current.scheduleHours[key], ...patch },
      },
    }));
  };

  const copyMondayHours = () => {
    setDraft((current) => {
      const monday = { ...current.scheduleHours.mon };
      const scheduleHours = { ...current.scheduleHours };
      for (const day of WEEKDAYS) scheduleHours[day.key] = { ...monday };
      return { ...current, scheduleHours };
    });
  };

  const save = async (patch?: Record<string, unknown>, silent = false) => {
    setSaving(true);
    const body = patch || {
      enabled: draft.enabled,
      acceptingOrders: draft.acceptingOrders,
      whatsappOrderingEnabled: draft.whatsappOrderingEnabled,
      deliveryWhatsapp: draft.deliveryWhatsapp.trim() || null,
      scheduleMode: draft.scheduleMode,
      scheduleHours: draft.scheduleHours,
      theme: draft.theme,
      menuId: draft.menuId ? Number(draft.menuId) : null,
      minOrderAmount: draft.minOrderAmount === "" ? null : Number(draft.minOrderAmount),
      deliveryFee: draft.deliveryFee === "" ? null : Number(draft.deliveryFee),
      freeDeliveryAbove: draft.freeDeliveryAbove === "" ? null : Number(draft.freeDeliveryAbove),
      servicePincodes: draft.servicePincodes,
      deliveryMinutes: Number(draft.deliveryMinutes) || 30,
      ensureQr: true,
    };
    const result = await restaurantService.updateDelivery(body);
    setSaving(false);
    if (!result.ok) {
      toast.error((result.data as { error?: string })?.error || "Could not save delivery.");
      return false;
    }
    applyChannel(result.data.channel, Boolean(result.data.deliveryEnabled), {
      whatsappOrderingAllowed: Boolean(
        (result.data as { whatsappOrderingAllowed?: boolean }).whatsappOrderingAllowed ??
          whatsappOrderingAllowed,
      ),
    });
    if (!silent) toast.success("Delivery settings saved");
    return true;
  };

  const applyLayout = async (themeId: string) => {
    if (locked) return;
    if (draft.theme === themeId) {
      setShowLayoutPicker(false);
      return;
    }
    setApplyingTheme(true);
    setDraft((current) => ({ ...current, theme: themeId }));
    const ok = await save({ theme: themeId, ensureQr: true }, true);
    setApplyingTheme(false);
    if (ok) {
      setShowLayoutPicker(false);
      toast.success(`Applied ${getMenuTheme(themeId).name}`);
    }
  };

  const planOff = channel?.gate?.reason === "PLAN_OFF" || channel?.gate?.planAllows === false;
  const locked = !deliveryEnabled || channel?.gate?.canManage === false || planOff;
  const status = statusLabel(channel, locked);
  const shortCode = channel?.shortCode || null;
  const qrValue = shortCode ? getQrUrl(shortCode) : "";
  // Prefer tracked /q/ short link so WhatsApp/social shares count as scans.
  const shareLink = qrValue || (channel?.orderPath
    ? typeof window !== "undefined"
      ? `${window.location.origin}${channel.orderPath}`
      : channel.orderPath
    : "");
  const totalScans = channel?.totalScans ?? 0;
  const uniqueScans = channel?.uniqueScans ?? 0;
  const orderCount = channel?.orderCount ?? 0;
  const conversion =
    totalScans > 0 ? Math.round((orderCount / totalScans) * 1000) / 10 : null;
  const cardDesign = useMemo(
    () => ({
      ...getDefaultQrCardDesign(),
      headline: "HOME DELIVERY",
      logoPreset: "fork_knife" as const,
    }),
    [],
  );

  const currentTheme = getMenuTheme(draft.theme);
  const previewHref = channel?.orderPath
    ? `${channel.orderPath}${channel.orderPath.includes("?") ? "&" : "?"}previewTheme=${encodeURIComponent(draft.theme)}`
    : null;

  const copyLink = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    toast.success("Link copied");
    window.setTimeout(() => setCopied(false), 1600);
  };

  const downloadCard = async (format: QrCardExportFormat) => {
    if (!shortCode) return;
    setDownloading(true);
    setDownloadOpen(false);
    const ok = await exportQrCard({
      cardId: "delivery-qr-card",
      qrSvgId: `delivery-qr-${shortCode}`,
      filenameBase: `delivery-${restaurantName}`,
      format,
    });
    setDownloading(false);
    if (ok) toast.success(`Downloaded ${format.toUpperCase()}`);
    else toast.error("Could not download the QR card.");
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center text-[#8A7366]">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (printMode && shortCode) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F6F1EA] p-6">
        <RestaurantQRCard
          cardId="delivery-qr-card-print"
          qrSvgId={`delivery-qr-${shortCode}`}
          design={cardDesign}
          qrValue={qrValue}
          title={restaurantName}
          subtitle="Scan to order · Cash on delivery"
          qrSize={200}
          exportMode
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4622D]">Channel</p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1410] sm:text-3xl">
              Home delivery
            </h1>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${status.tone}`}>
              {status.text}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B5A50]">
            Separate QR and share link from dine-in tables. Guests order with address and pay cash on
            delivery.
          </p>
        </div>
        <Link
          href="/dashboard/restaurant/orders?view=delivery"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E7DDD2] bg-white px-4 text-sm font-semibold text-[#1C1410] no-underline"
        >
          <ClipboardList className="h-4 w-4 text-[#C4622D]" />
          Delivery board
        </Link>
      </div>

      {shortCode ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#A85224]">
              <ScanLine className="h-3 w-3" />
              Total scans
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{totalScans}</p>
            <p className="mt-0.5 text-[11px] text-[#8A7366]">Delivery QR hits</p>
          </div>
          <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#8A7568]">
              <Users className="h-3 w-3" />
              Unique scans
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{uniqueScans}</p>
            <p className="mt-0.5 text-[11px] text-[#8A7366]">Distinct visitors</p>
          </div>
          <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#8A7568]">
              <ShoppingBag className="h-3 w-3" />
              Orders
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{orderCount}</p>
            <p className="mt-0.5 text-[11px] text-[#8A7366]">Delivery channel</p>
          </div>
          <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#8A7568]">
              <Truck className="h-3 w-3" />
              Conversion
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">
              {conversion == null ? "—" : `${conversion}%`}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8A7366]">Orders / scans</p>
          </div>
        </div>
      ) : null}

      {locked ? (
        <div className="rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-4 py-3 text-sm text-[#6B5A50]">
          {planOff ? (
            <>
              Home delivery QR &amp; orders are not on this plan.{" "}
              <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                View plans
              </Link>{" "}
              or ask an admin to enable the <span className="font-semibold">Home delivery QR &amp; orders</span>{" "}
              feature / override.
            </>
          ) : (
            <>
              Delivery is locked until an admin unlocks it for this restaurant. The plan must also include{" "}
              <span className="font-semibold">Home delivery QR &amp; orders</span>.
            </>
          )}
        </div>
      ) : null}

      {/* Top grid: status + QR */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-0 overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white">
          <div className="border-b border-[#F0E8DF] px-5 py-4">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#C4622D]" />
              <h2 className="text-sm font-semibold text-[#1C1410]">Channel controls</h2>
            </div>
          </div>
          <div className="space-y-0 px-5">
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1410]">Enable delivery channel</p>
                <p className="mt-1 text-xs leading-relaxed text-[#8A7366]">
                  Turns on the storefront and creates the guest QR + share link.
                </p>
              </div>
              <Switch
                checked={draft.enabled}
                disabled={locked}
                busy={saving}
                onChange={(next) => {
                  setDraft((current) => ({ ...current, enabled: next }));
                  void save({ enabled: next, ensureQr: true });
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[#F0E8DF] py-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1410]">Accepting delivery orders</p>
                <p className="mt-1 text-xs leading-relaxed text-[#8A7366]">
                  Pause taking new orders without disabling the channel.
                </p>
              </div>
              <Switch
                checked={draft.acceptingOrders}
                disabled={locked || !draft.enabled}
                busy={saving}
                onChange={(next) => {
                  setDraft((current) => ({ ...current, acceptingOrders: next }));
                  void save({ acceptingOrders: next }, true);
                }}
              />
            </div>
            <div className="border-t border-[#F0E8DF] py-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C1410]">WhatsApp ordering</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#8A7366]">
                    Guests send the order on WhatsApp after it is saved to your delivery board.
                  </p>
                  {!whatsappOrderingAllowed ? (
                    <p className="mt-2 text-xs text-[#A85224]">
                      Not on this plan.{" "}
                      <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                        Upgrade
                      </Link>{" "}
                      for WhatsApp delivery orders.
                    </p>
                  ) : !draft.acceptingOrders ? (
                    <p className="mt-2 text-xs text-[#A85224]">
                      Turn on Accepting delivery orders to enable WhatsApp ordering.
                    </p>
                  ) : null}
                </div>
                <Switch
                  checked={draft.whatsappOrderingEnabled}
                  disabled={
                    locked || !draft.enabled || !whatsappOrderingAllowed || !draft.acceptingOrders
                  }
                  busy={saving}
                  onChange={(next) => {
                    if (next && !draft.acceptingOrders) {
                      toast.error("Turn on Accepting delivery orders to enable WhatsApp ordering.");
                      return;
                    }
                    if (next && !draft.deliveryWhatsapp.trim()) {
                      toast.error("Add a WhatsApp number for orders first.");
                      return;
                    }
                    setDraft((current) => ({ ...current, whatsappOrderingEnabled: next }));
                    void save(
                      {
                        whatsappOrderingEnabled: next,
                        deliveryWhatsapp: draft.deliveryWhatsapp.trim() || null,
                      },
                      true,
                    );
                  }}
                />
              </div>
              <div className="mt-4">
                <Field
                  label="WhatsApp number for orders"
                  hint="Orders open in this chat. Separate from your public profile WhatsApp."
                >
                  <div className="flex gap-2">
                    <div className="min-w-0 flex-1">
                      <PhoneNumberInput
                        tone="restaurant"
                        outputFormat="digits"
                        value={draft.deliveryWhatsapp}
                        disabled={locked || !draft.enabled}
                        placeholder="10-digit mobile number"
                        onChange={(deliveryWhatsapp) =>
                          setDraft((current) => ({ ...current, deliveryWhatsapp }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      disabled={locked || !draft.enabled || saving}
                      onClick={() => {
                        void (async () => {
                          const digits = draft.deliveryWhatsapp.replace(/\D/g, "");
                          if (digits.length < 10 || digits.length > 15) {
                            toast.error("Enter a valid WhatsApp number with 10–15 digits.");
                            return;
                          }
                          const ok = await save(
                            {
                              deliveryWhatsapp: draft.deliveryWhatsapp.trim(),
                              whatsappOrderingEnabled: draft.whatsappOrderingEnabled,
                            },
                            true,
                          );
                          if (ok) toast.success("WhatsApp number saved");
                        })();
                      }}
                      className="h-11 shrink-0 cursor-pointer rounded-xl border-none bg-[#1C1410] px-4 text-sm font-semibold text-white transition enabled:hover:bg-[#2A211C] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Set
                    </button>
                  </div>
                </Field>
              </div>
            </div>
          </div>

          <div className="border-t border-[#F0E8DF] px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A7366]">
              Delivery menu
            </p>
            <p className="mt-1 text-xs text-[#A08B7C]">Catalog guests see on the delivery QR.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {menus.length === 0 ? (
                <p className="text-sm text-[#6B5A50]">
                  Create a menu first in{" "}
                  <Link href="/dashboard/restaurant/menu" className="font-semibold text-[#C4622D]">
                    Menus
                  </Link>
                  .
                </p>
              ) : (
                menus.map((menu) => {
                  const selected = draft.menuId === String(menu.id);
                  return (
                    <button
                      key={menu.id}
                      type="button"
                      disabled={locked || saving}
                      onClick={() => {
                        setDraft((current) => ({ ...current, menuId: String(menu.id) }));
                        void save({ menuId: menu.id, ensureQr: true });
                      }}
                      className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        selected
                          ? "border-[#1C1410] bg-[#1C1410] text-white"
                          : "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#C4622D]/40"
                      }`}
                    >
                      {selected ? <Check className="h-3.5 w-3.5" /> : null}
                      {menu.name}
                      {menu.isDefault ? (
                        <span className={`text-[10px] ${selected ? "text-white/70" : "text-[#8A7366]"}`}>
                          Default
                        </span>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* QR share card — overflow visible so download menu isn’t clipped */}
        <section className="relative z-10 rounded-2xl border border-[#E7DDD2] bg-white">
          <div className="border-b border-[#F0E8DF] px-5 py-4">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#C4622D]" />
              <h2 className="text-sm font-semibold text-[#1C1410]">Delivery QR & link</h2>
            </div>
            <p className="mt-1 text-xs text-[#8A7366]">Print for packaging, counter, or WhatsApp.</p>
          </div>

          {shortCode ? (
            <div className="space-y-4 p-5">
              <div className="flex justify-center">
                <RestaurantQRCard
                  cardId="delivery-qr-card"
                  qrSvgId={`delivery-qr-${shortCode}`}
                  design={cardDesign}
                  qrValue={qrValue}
                  title={restaurantName}
                  subtitle="Scan to order · Cash on delivery"
                  qrSize={168}
                />
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FBF8F4] px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[#6B5A50]">
                  {shareLink || `/q/${shortCode}`}
                </span>
                <button
                  type="button"
                  onClick={() => void copyLink()}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-[#6B5A50] hover:bg-white"
                  aria-label="Copy link"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                {channel?.orderPath ? (
                  <Link
                    href={channel.orderPath}
                    target="_blank"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B5A50] no-underline hover:bg-white"
                    aria-label="Open storefront"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="relative z-30">
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => setDownloadOpen((open) => !open)}
                    aria-expanded={downloadOpen}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-white text-sm font-semibold text-[#1C1410] disabled:opacity-50"
                  >
                    {downloading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download
                  </button>
                  {downloadOpen ? (
                    <div className="absolute bottom-full left-0 right-0 z-40 mb-1 overflow-hidden rounded-xl border border-[#E7DDD2] bg-white shadow-[0_12px_28px_rgba(28,20,16,0.16)]">
                      {(["png", "svg", "pdf"] as QrCardExportFormat[]).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => void downloadCard(fmt)}
                          className="block w-full cursor-pointer px-3 py-2.5 text-left text-sm font-medium text-[#1C1410] hover:bg-[#FBF8F4]"
                        >
                          {fmt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setPrintMode(true)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-none bg-[#C4622D] text-sm font-semibold text-white"
                >
                  <Printer className="h-4 w-4" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="col-span-2 inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FBF8F4] text-sm font-semibold text-[#1C1410]"
                >
                  <Share2 className="h-4 w-4 text-[#C4622D]" />
                  Share link
                </button>
              </div>
            </div>
          ) : (
            <div className="px-5 py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F6F1EA] text-[#C4622D]">
                <Truck className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#1C1410]">No delivery QR yet</p>
              <p className="mt-1 text-xs leading-relaxed text-[#8A7366]">
                Pick a delivery menu and enable the channel to generate the printable QR.
              </p>
              <button
                type="button"
                disabled={locked || saving || !draft.menuId}
                onClick={() => void save({ ensureQr: true, enabled: true, menuId: Number(draft.menuId) })}
                className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border-none bg-[#1C1410] px-4 text-sm font-semibold text-white disabled:opacity-45"
              >
                {saving ? "Creating…" : "Create QR & link"}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Delivery hours */}
      <section className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white">
        <div className="border-b border-[#F0E8DF] px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C4622D]" />
                <h2 className="text-sm font-semibold text-[#1C1410]">Delivery hours</h2>
              </div>
              <p className="mt-1 text-xs text-[#8A7366]">
                Guests can browse anytime. New delivery orders only go through in these windows.
              </p>
            </div>
            {draft.scheduleMode === "HOURS" ? (
              <button
                type="button"
                disabled={locked}
                onClick={copyMondayHours}
                className="h-9 cursor-pointer rounded-xl border border-[#E7DDD2] bg-[#FBF8F4] px-3 text-xs font-semibold text-[#C4622D] disabled:opacity-45"
              >
                Use Monday for every day
              </button>
            ) : null}
          </div>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                {
                  id: "MANUAL" as const,
                  title: "Always when accepting",
                  hint: "No clock — pause with Accepting orders instead.",
                },
                {
                  id: "HOURS" as const,
                  title: "Weekly delivery hours",
                  hint: "Auto-close outside the times below.",
                },
              ] as const
            ).map((option) => {
              const selected = draft.scheduleMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={locked || saving}
                  onClick={() => {
                    setDraft((current) => ({ ...current, scheduleMode: option.id }));
                    void save({
                      scheduleMode: option.id,
                      scheduleHours: draft.scheduleHours,
                    }, true);
                  }}
                  className={`rounded-2xl border px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selected
                      ? "border-[#1C1410] bg-[#1C1410] text-white"
                      : "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#C4622D]/40"
                  }`}
                >
                  <p className="text-sm font-semibold">{option.title}</p>
                  <p className={`mt-1 text-xs leading-relaxed ${selected ? "text-white/70" : "text-[#8A7366]"}`}>
                    {option.hint}
                  </p>
                </button>
              );
            })}
          </div>

          {draft.scheduleMode === "HOURS" ? (
            <div className="space-y-2">
              {WEEKDAYS.map((day) => {
                const row = draft.scheduleHours[day.key];
                const overnight = !row.closed && row.close <= row.open;
                return (
                  <div
                    key={day.key}
                    className="rounded-2xl border border-[#F0E8DF] bg-[#FFFCFA] px-3 py-3 sm:flex sm:flex-nowrap sm:items-center sm:gap-x-3"
                  >
                    <div className="flex items-center justify-between gap-3 sm:contents">
                      <p className="text-sm font-semibold text-[#1C1410] sm:w-28 sm:shrink-0">{day.label}</p>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => setScheduleDay(day.key, { closed: !row.closed })}
                        className={`h-8 shrink-0 cursor-pointer rounded-full border-none px-3 text-[11px] font-bold uppercase tracking-wide disabled:opacity-45 sm:order-last sm:ml-auto ${
                          row.closed ? "bg-[#F3E6DC] text-[#6B5A50]" : "bg-[#1C1410] text-white"
                        }`}
                      >
                        {row.closed ? "Closed" : "Open"}
                      </button>
                    </div>
                    {row.closed ? (
                      <p className="mt-2 text-sm text-[#8A776C] sm:mt-0">No delivery</p>
                    ) : (
                      <div className="mt-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:mt-0 sm:flex sm:w-auto">
                        <input
                          type="time"
                          disabled={locked}
                          aria-label={`${day.label} delivery opens`}
                          className="h-10 w-full min-w-0 rounded-xl border border-[#E8D5C4] bg-white px-2 text-sm text-[#1C1410] disabled:opacity-45 sm:w-32"
                          value={row.open}
                          onChange={(event) => {
                            if (/^\d{2}:\d{2}$/.test(event.target.value)) {
                              setScheduleDay(day.key, { open: event.target.value });
                            }
                          }}
                        />
                        <span className="text-sm text-[#8A776C]">to</span>
                        <input
                          type="time"
                          disabled={locked}
                          aria-label={`${day.label} delivery closes`}
                          className="h-10 w-full min-w-0 rounded-xl border border-[#E8D5C4] bg-white px-2 text-sm text-[#1C1410] disabled:opacity-45 sm:w-32"
                          value={row.close}
                          onChange={(event) => {
                            if (/^\d{2}:\d{2}$/.test(event.target.value)) {
                              setScheduleDay(day.key, { close: event.target.value });
                            }
                          }}
                        />
                        {overnight ? (
                          <span className="col-span-3 text-xs text-[#8A776C] sm:col-span-1">After midnight</span>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={locked || saving}
                  onClick={() =>
                    void save({
                      scheduleMode: "HOURS",
                      scheduleHours: draft.scheduleHours,
                    })
                  }
                  className="h-11 cursor-pointer rounded-xl border-none bg-[#1C1410] px-5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save delivery hours"}
                </button>
                <p className="text-xs text-[#8A7366]">
                  Outside these times guests see a closed strip and cannot place delivery orders.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Fees */}
      <section className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white">
        <div className="border-b border-[#F0E8DF] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#1C1410]">Fees & service area</h2>
          <p className="mt-1 text-xs text-[#8A7366]">Shown at checkout. Blank PIN list means all areas.</p>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Min order (₹)">
              <input
                inputMode="decimal"
                value={draft.minOrderAmount}
                disabled={locked}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, minOrderAmount: event.target.value }))
                }
                className={inputClass}
                placeholder="Optional"
              />
            </Field>
            <Field label="Delivery fee (₹)">
              <input
                inputMode="decimal"
                value={draft.deliveryFee}
                disabled={locked}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, deliveryFee: event.target.value }))
                }
                className={inputClass}
                placeholder="0"
              />
            </Field>
            <Field label="Free above (₹)">
              <input
                inputMode="decimal"
                value={draft.freeDeliveryAbove}
                disabled={locked}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, freeDeliveryAbove: event.target.value }))
                }
                className={inputClass}
                placeholder="Optional"
              />
            </Field>
            <Field label="ETA buffer (min)">
              <input
                inputMode="numeric"
                value={draft.deliveryMinutes}
                disabled={locked}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    deliveryMinutes: event.target.value.replace(/\D/g, "").slice(0, 3),
                  }))
                }
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Service PIN codes" hint="Comma separated. Leave blank to allow every PIN.">
            <textarea
              value={draft.servicePincodes}
              disabled={locked}
              onChange={(event) =>
                setDraft((current) => ({ ...current, servicePincodes: event.target.value }))
              }
              rows={2}
              className="w-full rounded-xl border border-[#E7DDD2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C4622D]"
              placeholder="560001, 560002"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={locked || saving}
              onClick={() => void save()}
              className="h-11 cursor-pointer rounded-xl border-none bg-[#1C1410] px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save fees & area"}
            </button>
            <p className="text-xs text-[#8A7366]">Cash on delivery only in v1 — no online payment.</p>
          </div>
        </div>
      </section>

      {/* Compact layout summary — full gallery opens in modal */}
      <section className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white">
        <div className="border-b border-[#F0E8DF] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#1C1410]">Guest storefront layout</h2>
          <p className="mt-1 text-xs text-[#8A7366]">
            Same layout picker as Menus. Guests see this after they scan the delivery QR.
          </p>
        </div>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="h-24 w-full overflow-hidden rounded-xl border border-[#E7DDD2] sm:w-40">
            <LayoutPreviewArt themeId={draft.theme} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#1C1410]">{currentTheme.name}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4622D]">
              {currentTheme.vibe}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B5A50]">{currentTheme.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={locked || applyingTheme}
                onClick={() => setShowLayoutPicker(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#1C1410] px-4 text-sm font-semibold text-white disabled:opacity-45"
              >
                {applyingTheme ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LayoutGrid className="h-4 w-4" />
                )}
                Change layout
              </button>
              {previewHref ? (
                <a
                  href={previewHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-white px-4 text-sm font-semibold text-[#1C1410] no-underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  Preview
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <MenuLayoutPicker
        open={showLayoutPicker}
        value={draft.theme}
        onClose={() => setShowLayoutPicker(false)}
        onApply={(themeId) => void applyLayout(themeId)}
      />

      <ShareLinkSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareLink}
        title={`${restaurantName} · Home delivery`}
        text={`Order home delivery from ${restaurantName}`}
      />
    </div>
  );
}
