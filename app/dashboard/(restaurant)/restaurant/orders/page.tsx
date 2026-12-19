"use client";

import { Download, Eye, Printer, X } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import BillReceiptView from "@/components/orders/BillReceiptView";
import { useOrderAlerts } from "@/components/orders/OrderAlerts";
import DataTable, {
  DataTableBadge,
  type DataTableColumn,
} from "@/components/ui/DataTable";
import SuiteTabs from "@/components/ui/SuiteTabs";
import { restaurantService } from "@/lib/api";
import { endpoints } from "@/lib/api/endpoints";
import type { BillOrder, BillRestaurant } from "@/lib/orders/bill";
import { formatTableLabel, orderCallCode } from "@/lib/orders/displayId";
import { waitLabel } from "@/lib/orders/eta";
import { customerStatusCopy, ownerStage } from "@/lib/orders/status";
import { hasPermission } from "@/lib/restaurant/staff/permissions";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/lib/toast";

type BoardView = "floor" | "delivery" | "payments";

function parseBoardView(value: string | null | undefined): BoardView | null {
  if (value === "delivery" || value === "payments" || value === "floor") return value;
  return null;
}


type OrderItem = {
  name: string;
  variantLabel: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

type Ticket = {
  publicId: string;
  status: string;
  channel?: "DINE_IN" | "DELIVERY";
  source?: "APP" | "WHATSAPP";
  tableNumber: string | null;
  menuId: number;
  menuName: string;
  customerName: string;
  customerPhone?: string | null;
  customerPublicId: string;
  subtotal: number;
  tax: number;
  taxName: string;
  discount?: number;
  total: number;
  currency: string;
  customerNote?: string | null;
  rejectReason: string | null;
  stageDueAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  events?: Array<{ status: string; note?: string | null; createdAt: string }>;
  items: OrderItem[];
  history?: Ticket[];
  payment?: string | null;
  deliveryFee?: number;
  delivery?: {
    name?: string | null;
    phone?: string | null;
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    district?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
    notes?: string | null;
    fee?: number;
  } | null;
};

type TableRow = { tableNumber: string; menu?: { name?: string | null } | null };
type MenuRow = { id: number; name: string };

type Spot = {
  key: string;
  title: string;
  subtitle: string;
  orders: Ticket[];
};

const ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "READY"];
const DELIVERY_ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY"];

function money(currency: string, value: number) {
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "₹";
  return `${symbol}${Number(value).toFixed(2)}`;
}

function placeLabel(tableNumber: string | null) {
  return formatTableLabel(tableNumber);
}

function whenLabel(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function eventTime(order: Ticket, status: string) {
  return order.events?.find((event) => event.status === status)?.createdAt || null;
}

function counts(orders: Ticket[]) {
  return {
    fresh: orders.filter((order) => order.status === "PLACED").length,
    cooking: orders.filter((order) => order.status === "ACCEPTED" || order.status === "PREPARING").length,
    ready: orders.filter((order) => order.status === "READY").length,
  };
}

function buildSpots(tables: TableRow[], menus: MenuRow[], orders: Ticket[]): Spot[] {
  const active = orders.filter((order) => ACTIVE.includes(order.status));
  if (tables.length > 0) {
    const known = new Set(tables.map((table) => table.tableNumber));
    const spots: Spot[] = tables.map((table) => ({
      key: `table:${table.tableNumber}`,
      title: placeLabel(table.tableNumber),
      subtitle: table.menu?.name || "",
      orders: active.filter((order) => order.tableNumber === table.tableNumber),
    }));
    const counter = active.filter((order) => !order.tableNumber);
    if (counter.length) {
      spots.push({ key: "counter", title: "Counter", subtitle: "Menu scan", orders: counter });
    }
    const strayLabels = [...new Set(
      active
        .map((order) => order.tableNumber)
        .filter((label): label is string => typeof label === "string" && label.length > 0)
        .filter((label) => !known.has(label)),
    )];
    strayLabels.forEach((label) => {
      spots.push({
        key: `stray:${label}`,
        title: placeLabel(label),
        subtitle: "",
        orders: active.filter((order) => order.tableNumber === label),
      });
    });
    return spots;
  }

  const spots = menus.map((menu) => ({
    key: `menu:${menu.id}`,
    title: menu.name,
    subtitle: "Menu",
    orders: active.filter((order) => order.menuId === menu.id),
  }));
  const knownMenus = new Set(menus.map((menu) => menu.id));
  active.filter((order) => !knownMenus.has(order.menuId)).forEach((order) => {
    const key = `menu:${order.menuId}`;
    const found = spots.find((spot) => spot.key === key);
    if (found) found.orders.push(order);
    else spots.push({ key, title: order.menuName || "Menu", subtitle: "Menu", orders: [order] });
  });
  if (spots.length === 0) {
    spots.push({ key: "counter", title: "Counter", subtitle: "Menu", orders: active });
  }
  return spots;
}

function KitchenTimeCard({ draft, onChange, onSave }: { draft: string; onChange: (value: string) => void; onSave: () => void }) {
  return (
    <div className="w-full rounded-2xl border border-[#E7DDD2] bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-[#2A211C]">Usual kitchen time</p>
      <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">Used as the starting wait for a new plate. Change it when the kitchen’s pace changes.</p>
      <div className="mt-3 flex items-center gap-2">
        <input inputMode="numeric" value={draft} onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, "").slice(0, 3))} className="h-10 w-16 rounded-xl border border-[#E7DDD2] px-3 text-sm" aria-label="Usual kitchen time in minutes" />
        <span className="text-sm text-[#6B5A50]">min</span>
        <button type="button" onClick={onSave} className="h-10 cursor-pointer rounded-xl border-none bg-[#1C1410] px-4 text-sm font-semibold text-white">Save</button>
      </div>
    </div>
  );
}

export default function RestaurantOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-48 items-center justify-center text-sm text-[#8A7366]">
          Loading board…
        </div>
      }
    >
      <RestaurantOrdersPageInner />
    </Suspense>
  );
}

function RestaurantOrdersPageInner() {
  const alerts = useOrderAlerts();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const permissions = user?.restaurantAccess?.permissions ?? "ALL";
  const canTables = permissions === "ALL" || hasPermission(permissions, "tables.view");
  const canMenus = permissions === "ALL" || hasPermission(permissions, "menu.view");
  const [orders, setOrders] = useState<Ticket[]>([]);
  const [tables, setTables] = useState<TableRow[]>([]);
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [unpaidCount, setUnpaidCount] = useState(0);
  const [orderingEnabled, setOrderingEnabled] = useState(true);
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [orderingEffective, setOrderingEffective] = useState(true);
  const [canManageAcceptingOrders, setCanManageAcceptingOrders] = useState(false);
  const [orderingReason, setOrderingReason] = useState<string | null>(null);
  const urlView =
    parseBoardView(searchParams.get("view")) || parseBoardView(searchParams.get("tab"));
  const [view, setView] = useState<BoardView>(urlView || "floor");
  const [deliveryOrders, setDeliveryOrders] = useState<Ticket[]>([]);
  const [deliveryUnpaidCount, setDeliveryUnpaidCount] = useState(0);
  const [deliveryEffective, setDeliveryEffective] = useState(true);
  const [deliveryReason, setDeliveryReason] = useState<string | null>(null);
  const [deliveryAccepting, setDeliveryAccepting] = useState(true);
  const showSoundUnlock = alerts.orderSoundPreferred && !alerts.soundReady;
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [historyFor, setHistoryFor] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<Ticket[]>([]);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [servedNote, setServedNote] = useState("");
  const [prepDraft, setPrepDraft] = useState("12");
  const [prepReady, setPrepReady] = useState(false);
  const [prepOpen, setPrepOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [boardLoading, setBoardLoading] = useState(true);
  const [layoutReady, setLayoutReady] = useState(false);

  useEffect(() => {
    setView(urlView || "floor");
  }, [urlView]);

  const changeView = useCallback(
    (next: BoardView) => {
      setView(next);
      if (next === "payments") setServedNote("");
      const params = new URLSearchParams(searchParams.toString());
      if (next === "floor") params.delete("view");
      else params.set("view", next);
      params.delete("tab");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const loadDeliveryOnly = useCallback(async () => {
    const result = await restaurantService.listDeliveryOrders();
    if (!result.ok) return;
    setDeliveryOrders(result.data.orders || []);
    setDeliveryUnpaidCount(Number(result.data.unpaidCount || 0));
    setDeliveryEffective(result.data.deliveryEffective !== false);
    setDeliveryAccepting(result.data.acceptingOrders !== false);
    setDeliveryReason(result.data.deliveryReason ?? null);
    if (!prepReady && typeof result.data.prepMinutes === "number") {
      setPrepDraft(String(result.data.prepMinutes));
      setPrepReady(true);
    }
  }, [prepReady]);

  const loadOrdersOnly = useCallback(async () => {
    const orderResult = await restaurantService.listOrders();
    if (!orderResult.ok) return;
    setOrders(orderResult.data.orders || []);
    setUnpaidCount(Number(orderResult.data.unpaidCount || 0));
    setOrderingEnabled(Boolean(orderResult.data.orderingEnabled));
    setAcceptingOrders(orderResult.data.acceptingOrders !== false);
    setOrderingEffective(orderResult.data.orderingEffective !== false);
    setCanManageAcceptingOrders(Boolean(orderResult.data.canManageAcceptingOrders));
    setOrderingReason(orderResult.data.orderingReason ?? null);
    if (!prepReady && typeof orderResult.data.prepMinutes === "number") {
      setPrepDraft(String(orderResult.data.prepMinutes));
      setPrepReady(true);
    }
    void loadDeliveryOnly();
  }, [loadDeliveryOnly, prepReady]);

  const load = useCallback(async () => {
    const [orderResult, tableResult, menuResult] = await Promise.all([
      restaurantService.listOrders(),
      canTables ? restaurantService.listTables() : Promise.resolve(null),
      canMenus ? restaurantService.listMenus() : Promise.resolve(null),
    ]);

    let tablesData: TableRow[] = [];
    let menusData: MenuRow[] = [];
    if (tableResult?.ok) {
      const body = (tableResult.data?.tables ? tableResult.data : await tableResult.json()) as {
        tables?: TableRow[];
      };
      tablesData = Array.isArray(body.tables) ? body.tables : [];
    }
    if (menuResult?.ok) {
      const body = (menuResult.data?.menus ? menuResult.data : await menuResult.json()) as {
        menus?: MenuRow[];
      };
      menusData = Array.isArray(body.menus) ? body.menus : [];
    }

    setOrders(orderResult.ok ? orderResult.data.orders || [] : []);
    setUnpaidCount(orderResult.ok ? Number(orderResult.data.unpaidCount || 0) : 0);
    setOrderingEnabled(orderResult.ok ? Boolean(orderResult.data.orderingEnabled) : true);
    setAcceptingOrders(orderResult.ok ? orderResult.data.acceptingOrders !== false : true);
    setOrderingEffective(orderResult.ok ? orderResult.data.orderingEffective !== false : true);
    setCanManageAcceptingOrders(orderResult.ok ? Boolean(orderResult.data.canManageAcceptingOrders) : false);
    setOrderingReason(orderResult.ok ? orderResult.data.orderingReason ?? null : null);
    setTables(tablesData);
    setMenus(menusData);
    if (!prepReady && orderResult.ok && typeof orderResult.data.prepMinutes === "number") {
      setPrepDraft(String(orderResult.data.prepMinutes));
      setPrepReady(true);
    }
    setLayoutReady(true);
    setBoardLoading(false);
    void loadDeliveryOnly();
  }, [prepReady, canTables, canMenus, loadDeliveryOnly]);

  const seenTick = useRef(alerts.liveTick);
  /** Ignore WS echo right after our own mutation so optimistic UI is not overwritten by a slow refetch. */
  const suppressLiveUntil = useRef(0);

  useEffect(() => {
    void load();
    const clock = window.setInterval(() => setNow(Date.now()), 15000);
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission();
    }
    return () => window.clearInterval(clock);
  }, [load]);

  useEffect(() => {
    if (seenTick.current === alerts.liveTick) return;
    seenTick.current = alerts.liveTick;
    if (Date.now() < suppressLiveUntil.current) return;
    // Live ticks only need fresh orders — tables/menus rarely change mid-shift.
    void loadOrdersOnly();
  }, [alerts.liveTick, loadOrdersOnly]);

  const spots = useMemo(() => buildSpots(tables, menus, orders), [tables, menus, orders]);
  const openSpot = spots.find((spot) => spot.key === openKey) || null;

  const move = async (publicId: string, status: string, note?: string) => {
    const previous = orders;
    const previousUnpaid = unpaidCount;
    const terminal = status === "SERVED" || status === "REJECTED";
    suppressLiveUntil.current = Date.now() + 2000;
    // Soft pending — status flips immediately; avoid a long “Saving…” lock.
    setBusy(publicId);
    setOrders((current) =>
      current.map((order) =>
        order.publicId === publicId
          ? {
              ...order,
              status,
              rejectReason: status === "REJECTED" ? note || order.rejectReason : order.rejectReason,
              stageDueAt: terminal ? null : order.stageDueAt,
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    );
    if (status === "SERVED") setUnpaidCount((count) => count + 1);
    setRejecting(null);
    setReason("");
    if (status === "SERVED") setServedNote("Plate served. It is waiting in Payments.");
    // Terminal plates leave the floor via ACTIVE filter — release the button lock immediately.
    if (terminal) setBusy("");

    const result = await restaurantService.updateOrder(publicId, { status, reason: note });
    setBusy("");
    if (!result.ok) {
      setOrders(previous);
      setUnpaidCount(previousUnpaid);
      toast.error((result.data as { error?: string })?.error || "Could not update order.");
      return;
    }
    const updated = result.data?.order as Ticket | undefined;
    if (updated?.publicId) {
      setOrders((current) =>
        current.map((order) => (order.publicId === updated.publicId ? { ...order, ...updated } : order)),
      );
    }
  };

  const moveDelivery = async (publicId: string, status: string, note?: string) => {
    const previous = deliveryOrders;
    const previousUnpaid = deliveryUnpaidCount;
    const terminal = status === "DELIVERED" || status === "REJECTED";
    suppressLiveUntil.current = Date.now() + 2000;
    setBusy(publicId);
    setDeliveryOrders((current) =>
      current.map((order) =>
        order.publicId === publicId
          ? {
              ...order,
              status,
              rejectReason: status === "REJECTED" ? note || order.rejectReason : order.rejectReason,
              stageDueAt: terminal ? null : order.stageDueAt,
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    );
    if (status === "DELIVERED") setDeliveryUnpaidCount((count) => count + 1);
    setRejecting(null);
    setReason("");
    if (terminal) setBusy("");

    const result = await restaurantService.updateOrder(publicId, { status, reason: note });
    setBusy("");
    if (!result.ok) {
      setDeliveryOrders(previous);
      setDeliveryUnpaidCount(previousUnpaid);
      toast.error((result.data as { error?: string })?.error || "Could not update order.");
      return;
    }
    const updated = result.data?.order as Ticket | undefined;
    if (updated?.publicId) {
      setDeliveryOrders((current) =>
        current.map((order) => (order.publicId === updated.publicId ? { ...order, ...updated } : order)),
      );
    }
  };

  const markDeliveryPaid = async (publicId: string, paid: boolean) => {
    const previous = deliveryOrders;
    const previousUnpaid = deliveryUnpaidCount;
    setDeliveryOrders((current) =>
      current.map((order) =>
        order.publicId === publicId
          ? { ...order, paidAt: paid ? new Date().toISOString() : null }
          : order,
      ),
    );
    setDeliveryUnpaidCount((count) => Math.max(0, count + (paid ? -1 : 1)));
    const result = await restaurantService.updateOrder(publicId, { paid });
    if (!result.ok) {
      setDeliveryOrders(previous);
      setDeliveryUnpaidCount(previousUnpaid);
      toast.error((result.data as { error?: string })?.error || "Could not update payment.");
      return;
    }
    const updated = result.data?.order as Ticket | undefined;
    if (updated?.publicId) {
      setDeliveryOrders((current) =>
        current.map((order) => (order.publicId === updated.publicId ? { ...order, ...updated } : order)),
      );
    }
  };

  const savePrep = async () => {
    const result = await restaurantService.updatePrep(Math.round(Number(prepDraft)));
    if (result.ok) {
      setPrepDraft(String(result.data.prepMinutes));
      setPrepOpen(false);
    }
  };

  const saveStage = async (publicId: string, minutes: number) => {
    const previous = orders;
    const previousDelivery = deliveryOrders;
    suppressLiveUntil.current = Date.now() + 2000;
    const dueAt = new Date(Date.now() + minutes * 60_000).toISOString();
    setOrders((current) =>
      current.map((order) => (order.publicId === publicId ? { ...order, stageDueAt: dueAt } : order)),
    );
    setDeliveryOrders((current) =>
      current.map((order) => (order.publicId === publicId ? { ...order, stageDueAt: dueAt } : order)),
    );
    const result = await restaurantService.updateOrder(publicId, { stageMinutes: minutes });
    if (!result.ok) {
      setOrders(previous);
      setDeliveryOrders(previousDelivery);
      return;
    }
    const updated = result.data?.order as Ticket | undefined;
    if (updated?.publicId) {
      setOrders((current) =>
        current.map((order) => (order.publicId === updated.publicId ? { ...order, ...updated } : order)),
      );
      setDeliveryOrders((current) =>
        current.map((order) => (order.publicId === updated.publicId ? { ...order, ...updated } : order)),
      );
    }
  };

  const openHistory = async (order: Ticket) => {
    setHistoryFor(order);
    setHistory([]);
    const result = await restaurantService.getOrder(order.publicId);
    setHistory(result.ok ? result.data.order?.history || [] : []);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] text-[#C4622D]">Kitchen</p>
          <h2 className="mt-1 text-2xl font-semibold text-[#2A211C]">
            {view === "floor"
              ? tables.length
                ? "Tables"
                : "Menus"
              : view === "delivery"
                ? "Delivery"
                : "Payments"}
          </h2>
          {!orderingEffective ? (
            <p className="mt-2 text-sm text-[#6B5A50]">
              {orderingReason === "OWNER_PAUSED" || (orderingEnabled && !acceptingOrders) ? (
                <>
                  You paused order acceptance. Guests can browse the menu but cannot send plates.{" "}
                  {canManageAcceptingOrders ? (
                    <Link href="/dashboard/restaurant/settings" className="font-semibold text-[#C4622D]">
                      Turn accepting back on in Settings
                    </Link>
                  ) : null}
                </>
              ) : (
                <>Ordering is off for this restaurant. An admin can unlock it.</>
              )}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SuiteTabs
            aria-label="Kitchen views"
            tone="soft"
            size="sm"
            value={view}
            onChange={changeView}
            items={[
              { id: "floor", label: "Orders" },
              {
                id: "delivery",
                label: "Delivery",
                count:
                  deliveryOrders.filter((order) => DELIVERY_ACTIVE.includes(order.status)).length ||
                  null,
              },
              { id: "payments", label: "Payments", count: unpaidCount > 0 ? unpaidCount : null },
            ]}
          />
          <div className="relative">
            <button type="button" onClick={() => setPrepOpen((open) => !open)} className="h-10 cursor-pointer rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm font-semibold text-[#2A211C]" aria-expanded={prepOpen}>
              Kitchen time · {prepDraft || "12"} min
            </button>
            {prepOpen ? (
              <div className="absolute right-0 z-20 mt-2 hidden w-72 sm:block">
                <KitchenTimeCard draft={prepDraft} onChange={setPrepDraft} onSave={() => void savePrep()} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {prepOpen ? (
        <div className="sm:hidden">
          <KitchenTimeCard draft={prepDraft} onChange={setPrepDraft} onSave={() => void savePrep()} />
        </div>
      ) : null}

      {showSoundUnlock ? (
        <button
          type="button"
          onClick={() => alerts.enableSound()}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3 text-left"
        >
          <span className="text-sm text-[#6B5A50]">Order sound is on, but this browser still needs a tap to unlock audio.</span>
          <span className="shrink-0 text-sm font-semibold text-[#C4622D]">Enable sound</span>
        </button>
      ) : null}

      {servedNote && view === "floor" ? (
        <button type="button" onClick={() => changeView("payments")} className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-4 py-3 text-left">
          <span className="text-sm font-semibold text-[#2A211C]">{servedNote}</span>
          <span className="shrink-0 text-sm font-semibold text-[#C4622D]">Open payments</span>
        </button>
      ) : null}

      {view === "floor" ? (
        boardLoading || !layoutReady ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`skel-${index}`}
                className="min-h-28 animate-pulse rounded-2xl bg-[#E7DDD2]/70 p-3"
              >
                <div className="h-4 w-2/3 rounded bg-white/60" />
                <div className="mt-2 h-3 w-1/3 rounded bg-white/40" />
                <div className="mt-8 h-4 w-1/2 rounded bg-white/50" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {spots.map((spot) => {
              const summary = counts(spot.orders);
              const clear = spot.orders.length === 0;
              const needsAction = summary.fresh > 0;
              const tone = clear
                ? "bg-[#1F7A4D] text-white"
                : needsAction
                  ? "bg-[#C4622D] text-white"
                  : "bg-[#1C1410] text-white";
              const total = spot.orders.reduce((sum, order) => sum + order.total, 0);
              const bits = [
                summary.fresh ? `${summary.fresh} new` : "",
                summary.cooking ? `${summary.cooking} cooking` : "",
                summary.ready ? `${summary.ready} ready` : "",
              ].filter(Boolean);
              return (
                <button
                  key={spot.key}
                  type="button"
                  onClick={() => setOpenKey(spot.key)}
                  className={`flex min-h-28 cursor-pointer flex-col items-start justify-between rounded-2xl border-none p-3 text-left shadow-sm ${tone}`}
                >
                  <span className="w-full">
                    <span className="block truncate text-base font-semibold">{spot.title}</span>
                    {spot.subtitle ? (
                      <span className="mt-0.5 block truncate text-[11px] opacity-80">{spot.subtitle}</span>
                    ) : null}
                  </span>
                  <span className="mt-3 w-full">
                    <span className="block text-sm font-semibold">
                      {clear ? "Clear" : money(spot.orders[0]?.currency || "INR", total)}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug opacity-90">
                      {clear ? "No plates" : bits.join(" · ")}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )
      ) : view === "delivery" ? (
        <DeliveryBoard
          orders={deliveryOrders}
          now={now}
          busy={busy}
          rejecting={rejecting}
          reason={reason}
          deliveryEffective={deliveryEffective}
          deliveryAccepting={deliveryAccepting}
          deliveryReason={deliveryReason}
          unpaidCount={deliveryUnpaidCount}
          onReason={setReason}
          onReject={setRejecting}
          onMove={moveDelivery}
          onStage={saveStage}
          onPaid={markDeliveryPaid}
        />
      ) : (
        <PaymentsBoard tables={tables} menus={menus} onUnpaidDelta={(delta) => setUnpaidCount((count) => Math.max(0, count + delta))} />
      )}

      {openSpot ? (
        <TableDrawer
          mayReject={permissions === "ALL" || hasPermission(permissions, "orders.reject")}
          spot={openSpot}
          now={now}
          busy={busy}
          rejecting={rejecting}
          reason={reason}
          onClose={() => { setOpenKey(null); setRejecting(null); }}
          onReason={setReason}
          onReject={setRejecting}
          onMove={move}
          onStage={saveStage}
          onHistory={(order) => void openHistory(order)}
          onPayments={() => { setOpenKey(null); changeView("payments"); }}
        />
      ) : null}

      {historyFor ? (
        <EarlierDialog order={historyFor} history={history} onClose={() => setHistoryFor(null)} />
      ) : null}
    </div>
  );
}

function addressLine(order: Ticket) {
  const d = order.delivery;
  if (!d) return "";
  return [d.addressLine1, d.addressLine2, d.city, d.postalCode].filter(Boolean).join(", ");
}

function fullDeliveryAddress(order: Ticket) {
  const d = order.delivery;
  if (!d) return "";
  return [d.addressLine1, d.addressLine2, d.city, d.district, d.state, d.postalCode, d.country]
    .filter(Boolean)
    .join(", ");
}

function deliveryPhone(order: Ticket) {
  return String(order.delivery?.phone || order.customerPhone || "").trim();
}

function prettyPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return value;
}

function itemsSummary(order: Ticket, limit = 3) {
  const names = order.items.map(
    (item) => `${item.quantity}× ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""}`,
  );
  if (names.length <= limit) return names.join(" · ");
  return `${names.slice(0, limit).join(" · ")} +${names.length - limit} more`;
}

function deliveryStatusTone(status: string) {
  switch (status) {
    case "PLACED":
      return "bg-[#FFF4EC] text-[#A85224] ring-[#E8C4AE]";
    case "ACCEPTED":
    case "PREPARING":
      return "bg-[#FFF8F3] text-[#C4622D] ring-[#E8C4AE]";
    case "READY":
      return "bg-[#EEF6FF] text-[#1D4F91] ring-[#C7DBF5]";
    case "OUT_FOR_DELIVERY":
      return "bg-[#F3EEFF] text-[#5B3CC4] ring-[#D4C8F5]";
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-800 ring-emerald-200";
    case "REJECTED":
      return "bg-red-50 text-red-700 ring-red-200";
    default:
      return "bg-[#F6F1EA] text-[#6B5A50] ring-[#E7DDD2]";
  }
}

function mapsHref(order: Ticket) {
  const query = fullDeliveryAddress(order);
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function DeliveryBoard({
  orders,
  now,
  busy,
  rejecting,
  reason,
  deliveryEffective,
  deliveryAccepting,
  deliveryReason,
  unpaidCount,
  onReason,
  onReject,
  onMove,
  onStage,
  onPaid,
}: {
  orders: Ticket[];
  now: number;
  busy: string;
  rejecting: string | null;
  reason: string;
  deliveryEffective: boolean;
  deliveryAccepting: boolean;
  deliveryReason: string | null;
  unpaidCount: number;
  onReason: (value: string) => void;
  onReject: (id: string | null) => void;
  onMove: (publicId: string, status: string, note?: string) => Promise<void>;
  onStage: (publicId: string, minutes: number) => Promise<void>;
  onPaid: (publicId: string, paid: boolean) => Promise<void>;
}) {
  const [lane, setLane] = useState<"live" | "previous">("live");
  const [detailId, setDetailId] = useState<string | null>(null);

  const active = useMemo(
    () =>
      orders
        .filter((order) => DELIVERY_ACTIVE.includes(order.status))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders],
  );
  const settled = useMemo(
    () =>
      orders
        .filter((order) => order.status === "DELIVERED" || order.status === "REJECTED")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders],
  );
  const detailOrder = detailId
    ? orders.find((order) => order.publicId === detailId) || null
    : null;

  useEffect(() => {
    if (detailId && !orders.some((order) => order.publicId === detailId)) {
      setDetailId(null);
    }
  }, [detailId, orders]);

  useEffect(() => {
    if (!detailId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [detailId]);

  const list = lane === "live" ? active : settled;

  return (
    <div className="space-y-4">
      {!deliveryEffective ? (
        <div className="rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-4 py-3 text-sm text-[#6B5A50]">
          {deliveryReason === "OWNER_PAUSED" || !deliveryAccepting ? (
            <>
              Delivery acceptance is paused.{" "}
              <Link href="/dashboard/restaurant/delivery" className="font-semibold text-[#C4622D]">
                Open delivery settings
              </Link>
            </>
          ) : (
            <>
              Home delivery is off. Unlock it in admin / plan, then enable the channel in{" "}
              <Link href="/dashboard/restaurant/delivery" className="font-semibold text-[#C4622D]">
                Delivery settings
              </Link>
              .
            </>
          )}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7366]">Live</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{active.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7366]">COD unpaid</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{unpaidCount}</p>
        </div>
        <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7366]">Previous</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[#1C1410]">{settled.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7366]">Channel</p>
          <Link
            href="/dashboard/restaurant/delivery"
            className="mt-2 inline-flex text-sm font-semibold text-[#C4622D] no-underline"
          >
            Settings →
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-[#E7DDD2] bg-white p-1">
          {(
            [
              { id: "live" as const, label: "Live orders", count: active.length },
              { id: "previous" as const, label: "Previous", count: settled.length },
            ] as const
          ).map((tab) => {
            const on = lane === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLane(tab.id)}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border-none px-3.5 text-sm font-semibold transition ${
                  on ? "bg-[#1C1410] text-white" : "bg-transparent text-[#6B5A50]"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                    on ? "bg-white/15 text-white" : "bg-[#F6F1EA] text-[#8A7366]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#8A7366]">
          {lane === "live" ? "Tap a card for full customer & address details." : "Recent delivered and rejected orders."}
        </p>
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E7DDD2] bg-white px-4 py-14 text-center">
          <p className="text-base font-semibold text-[#1C1410]">
            {lane === "live" ? "No open delivery orders" : "No previous delivery orders yet"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[#6B5A50]">
            {lane === "live"
              ? "New COD orders from the delivery QR will show up here."
              : "Delivered and rejected tickets appear in this list."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {list.map((order) => {
            const stage = ownerStage(order.status, "DELIVERY");
            const wait = waitLabel(order.stageDueAt, now);
            const working = busy === order.publicId || busy.startsWith(order.publicId);
            const phone = deliveryPhone(order);
            const fee = order.deliveryFee || order.delivery?.fee || 0;
            const isLive = DELIVERY_ACTIVE.includes(order.status);
            return (
              <article
                key={order.publicId}
                className={`overflow-hidden rounded-3xl border border-[#E7DDD2] bg-white shadow-[0_1px_0_rgba(28,20,16,0.04)] transition ${
                  working ? "opacity-70" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#F0E8DF] px-4 py-3.5 sm:px-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ${deliveryStatusTone(order.status)}`}
                      >
                        {customerStatusCopy(order.status, order.rejectReason, "DELIVERY")}
                      </span>
                      {order.source === "WHATSAPP" ? (
                        <span className="inline-flex rounded-full bg-[#E8F8EF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#128C7E] ring-1 ring-[#25D366]/35">
                          WhatsApp
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[#F6F1EA] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6B5A50] ring-1 ring-[#E7DDD2]">
                          App
                        </span>
                      )}
                      <span className="text-[11px] text-[#8A7366]">{whenLabel(order.createdAt)}</span>
                    </div>
                    <p className="mt-2 truncate text-lg font-semibold tracking-tight text-[#1C1410]">
                      {order.customerName}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tracking-wide text-[#C4622D]">
                      {orderCallCode(order.publicId, null)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-lg font-bold tabular-nums text-[#1C1410]">
                      {money(order.currency, order.total)}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">
                      COD{fee > 0 ? ` · fee ${money(order.currency, fee)}` : " · free delivery"}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {phone ? (
                      <a
                        href={`tel:${phone.replace(/\D/g, "")}`}
                        className="inline-flex items-center rounded-full bg-[#F6F1EA] px-2.5 py-1 font-semibold text-[#1C1410] no-underline"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {prettyPhone(phone)}
                      </a>
                    ) : null}
                    {order.paidAt ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                        COD paid
                      </span>
                    ) : order.status === "DELIVERED" ? (
                      <span className="inline-flex rounded-full bg-[#FFF4EC] px-2.5 py-1 font-semibold text-[#A85224]">
                        COD unpaid
                      </span>
                    ) : null}
                  </div>

                  {addressLine(order) ? (
                    <p className="line-clamp-2 text-sm leading-relaxed text-[#6B5A50]">
                      {addressLine(order)}
                    </p>
                  ) : null}

                  <div className="rounded-2xl bg-[#FBF8F4] px-3.5 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7366]">
                      Ordered items · {order.items.length}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-[#2A211C]">
                      {order.items.slice(0, lane === "previous" ? 6 : 4).map((item, index) => (
                        <li key={`${order.publicId}-item-${index}`} className="flex justify-between gap-3">
                          <span className="min-w-0">
                            <span className="font-semibold tabular-nums text-[#C4622D]">{item.quantity}×</span>{" "}
                            {item.name}
                            {item.variantLabel ? (
                              <span className="text-[#8A7366]"> · {item.variantLabel}</span>
                            ) : null}
                          </span>
                          <span className="shrink-0 tabular-nums text-[#6B5A50]">
                            {money(order.currency, item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {order.items.length > (lane === "previous" ? 6 : 4) ? (
                      <p className="mt-2 text-xs font-semibold text-[#C4622D]">
                        +{order.items.length - (lane === "previous" ? 6 : 4)} more in details
                      </p>
                    ) : null}
                  </div>

                  {order.customerNote ? (
                    <div className="rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-3.5 py-2.5 text-sm text-[#2A211C]">
                      <span className="font-semibold text-[#C4622D]">Note · </span>
                      {order.customerNote}
                    </div>
                  ) : null}

                  {isLive && stage ? (
                    <div>
                      <button
                        type="button"
                        disabled={working}
                        onClick={() => void onMove(order.publicId, stage.next)}
                        className="h-11 w-full cursor-pointer rounded-xl border-none bg-[#C4622D] text-sm font-semibold text-white disabled:opacity-70"
                      >
                        {stage.action}
                      </button>
                      <StageLine
                        order={order}
                        label={stage.title}
                        waitText={wait ? `${wait.short} · by ${wait.clock}` : "Set this step"}
                        onSave={(minutes) => onStage(order.publicId, minutes)}
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#F0E8DF] pt-3">
                    <button
                      type="button"
                      onClick={() => setDetailId(order.publicId)}
                      className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm font-semibold text-[#1C1410] sm:flex-none"
                    >
                      View details
                    </button>
                    {order.status === "DELIVERED" ? (
                      <button
                        type="button"
                        disabled={working}
                        onClick={() => void onPaid(order.publicId, !order.paidAt)}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border-none bg-[#1C1410] px-3 text-sm font-semibold text-white disabled:opacity-70"
                      >
                        {order.paidAt ? "Mark unpaid" : "Mark COD paid"}
                      </button>
                    ) : null}
                    {isLive && order.status === "PLACED" ? (
                      rejecting === order.publicId ? null : (
                        <button
                          type="button"
                          onClick={() => onReject(order.publicId)}
                          className="cursor-pointer border-none bg-transparent px-2 text-sm font-semibold text-red-700"
                        >
                          Reject
                        </button>
                      )
                    ) : null}
                  </div>

                  {rejecting === order.publicId ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3">
                      <p className="text-sm font-semibold text-[#1C1410]">Reject this delivery?</p>
                      <input
                        value={reason}
                        onChange={(event) => onReason(event.target.value)}
                        placeholder="Reason (optional)"
                        className="mt-2 h-10 w-full rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm outline-none"
                      />
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onReject(null)}
                          className="h-10 cursor-pointer rounded-xl border border-[#E7DDD2] bg-white text-sm font-semibold"
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          disabled={working}
                          onClick={() => void onMove(order.publicId, "REJECTED", reason)}
                          className="h-10 cursor-pointer rounded-xl border-none bg-red-600 text-sm font-semibold text-white disabled:opacity-70"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {detailOrder ? (
        <DeliveryDetailSheet
          order={detailOrder}
          now={now}
          busy={busy}
          rejecting={rejecting}
          reason={reason}
          onClose={() => setDetailId(null)}
          onReason={onReason}
          onReject={onReject}
          onMove={onMove}
          onStage={onStage}
          onPaid={onPaid}
        />
      ) : null}
    </div>
  );
}

function DeliveryDetailSheet({
  order,
  now,
  busy,
  rejecting,
  reason,
  onClose,
  onReason,
  onReject,
  onMove,
  onStage,
  onPaid,
}: {
  order: Ticket;
  now: number;
  busy: string;
  rejecting: string | null;
  reason: string;
  onClose: () => void;
  onReason: (value: string) => void;
  onReject: (id: string | null) => void;
  onMove: (publicId: string, status: string, note?: string) => Promise<void>;
  onStage: (publicId: string, minutes: number) => Promise<void>;
  onPaid: (publicId: string, paid: boolean) => Promise<void>;
}) {
  const stage = ownerStage(order.status, "DELIVERY");
  const wait = waitLabel(order.stageDueAt, now);
  const working = busy === order.publicId || busy.startsWith(order.publicId);
  const phone = deliveryPhone(order);
  const address = fullDeliveryAddress(order);
  const mapUrl = mapsHref(order);
  const fee = order.deliveryFee || order.delivery?.fee || 0;
  const discount = order.discount || 0;
  const isLive = DELIVERY_ACTIVE.includes(order.status);
  const timeline = [
    { key: "PLACED", label: "Placed" },
    { key: "ACCEPTED", label: "Accepted" },
    { key: "PREPARING", label: "Preparing" },
    { key: "READY", label: "Ready" },
    { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
    { key: "DELIVERED", label: "Delivered" },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 sm:items-stretch sm:justify-end sm:p-0"
      onClick={onClose}
      role="presentation"
    >
      <aside
        className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-[#F6F1EA] shadow-2xl sm:h-full sm:max-h-none sm:rounded-none"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Delivery order details"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E7DDD2] bg-white px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ${deliveryStatusTone(order.status)}`}
              >
                {customerStatusCopy(order.status, order.rejectReason, "DELIVERY")}
              </span>
              {order.source === "WHATSAPP" ? (
                <span className="inline-flex rounded-full bg-[#E8F8EF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#128C7E] ring-1 ring-[#25D366]/35">
                  WhatsApp
                </span>
              ) : (
                <span className="inline-flex rounded-full bg-[#F6F1EA] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6B5A50] ring-1 ring-[#E7DDD2]">
                  App
                </span>
              )}
              <span className="text-[11px] text-[#8A7366]">{whenLabel(order.createdAt)}</span>
            </div>
            <h3 className="mt-2 truncate text-xl font-semibold tracking-tight text-[#1C1410]">
              {order.customerName}
            </h3>
            <p className="mt-0.5 font-mono text-sm font-semibold tracking-wide text-[#C4622D]">
              {orderCallCode(order.publicId, null)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-none bg-[#F6F1EA] px-4 text-sm font-semibold text-[#1C1410]"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <section className="rounded-3xl border border-[#E7DDD2] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">
              Customer
            </p>
            <p className="mt-2 text-base font-semibold text-[#1C1410]">
              {order.delivery?.name || order.customerName}
            </p>
            {phone ? (
              <a
                href={`tel:${phone.replace(/\D/g, "")}`}
                className="mt-2 inline-flex text-sm font-semibold text-[#C4622D] no-underline"
              >
                Call {prettyPhone(phone)}
              </a>
            ) : (
              <p className="mt-2 text-sm text-[#8A7366]">No phone on this order</p>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">Placed</dt>
                <dd className="mt-1 font-medium text-[#1C1410]">{whenLabel(order.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">Updated</dt>
                <dd className="mt-1 font-medium text-[#1C1410]">{whenLabel(order.updatedAt)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">Menu</dt>
                <dd className="mt-1 font-medium text-[#1C1410]">{order.menuName}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">Payment</dt>
                <dd className="mt-1 font-medium text-[#1C1410]">
                  COD{order.paidAt ? " · paid" : order.status === "DELIVERED" ? " · unpaid" : ""}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-[#E7DDD2] bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">
                Delivery address
              </p>
              {mapUrl ? (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#C4622D] no-underline"
                >
                  Open in Maps
                </a>
              ) : null}
            </div>
            {address ? (
              <p className="mt-2 text-sm leading-relaxed text-[#1C1410]">{address}</p>
            ) : (
              <p className="mt-2 text-sm text-[#8A7366]">No address saved.</p>
            )}
            {order.delivery?.notes ? (
              <p className="mt-3 rounded-2xl bg-[#FBF8F4] px-3 py-2 text-sm text-[#2A211C]">
                <span className="font-semibold text-[#C4622D]">Delivery note · </span>
                {order.delivery.notes}
              </p>
            ) : null}
            {order.customerNote ? (
              <p className="mt-3 rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-3 py-2 text-sm text-[#2A211C]">
                <span className="font-semibold text-[#C4622D]">Kitchen note · </span>
                {order.customerNote}
              </p>
            ) : null}
            {order.rejectReason ? (
              <p className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                <span className="font-semibold">Reject reason · </span>
                {order.rejectReason}
              </p>
            ) : null}
          </section>

          <section className="rounded-3xl border border-[#E7DDD2] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">
              Ordered items
            </p>
            <ul className="mt-3 space-y-2.5">
              {order.items.map((item, index) => (
                <li key={`${order.publicId}-detail-${index}`} className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0 text-[#1C1410]">
                    <span className="font-semibold text-[#C4622D]">{item.quantity}×</span> {item.name}
                    {item.variantLabel ? (
                      <span className="block text-xs text-[#8A7366]">{item.variantLabel}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 tabular-nums font-medium text-[#1C1410]">
                    {money(order.currency, item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-[#F0E8DF] pt-3 text-sm">
              <div className="flex justify-between gap-3 text-[#6B5A50]">
                <span>Item total</span>
                <span className="tabular-nums">{money(order.currency, order.subtotal + discount)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between gap-3 text-emerald-700">
                  <span>Discount</span>
                  <span className="tabular-nums">−{money(order.currency, discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 text-[#6B5A50]">
                <span>{order.taxName || "Tax"}</span>
                <span className="tabular-nums">{money(order.currency, order.tax)}</span>
              </div>
              <div className="flex justify-between gap-3 text-[#6B5A50]">
                <span>Delivery fee</span>
                <span className="tabular-nums">
                  {fee > 0 ? money(order.currency, fee) : "Free"}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t border-[#F0E8DF] pt-3 text-base font-bold text-[#1C1410]">
                <span>To collect</span>
                <span className="tabular-nums">{money(order.currency, order.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E7DDD2] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">
              Timeline
            </p>
            <ol className="mt-3 space-y-3">
              {timeline.map((step) => {
                const at = eventTime(order, step.key);
                const reached = Boolean(at) || order.status === step.key;
                const current = order.status === step.key;
                return (
                  <li key={step.key} className="flex items-start gap-3">
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        current ? "bg-[#C4622D]" : reached ? "bg-emerald-500" : "bg-[#E7DDD2]"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold ${reached ? "text-[#1C1410]" : "text-[#A08B7C]"}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-[#8A7366]">
                        {at ? whenLabel(at) : current ? "Current step" : "Pending"}
                      </p>
                    </div>
                  </li>
                );
              })}
              {order.status === "REJECTED" ? (
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">Rejected</p>
                    <p className="text-xs text-[#8A7366]">
                      {whenLabel(eventTime(order, "REJECTED") || order.updatedAt)}
                    </p>
                  </div>
                </li>
              ) : null}
            </ol>
          </section>
        </div>

        <div className="border-t border-[#E7DDD2] bg-white px-4 py-3 sm:px-5">
          {isLive && stage ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={working}
                onClick={() => void onMove(order.publicId, stage.next)}
                className="h-12 w-full cursor-pointer rounded-xl border-none bg-[#C4622D] text-sm font-semibold text-white disabled:opacity-70"
              >
                {stage.action}
              </button>
              <StageLine
                order={order}
                label={stage.title}
                waitText={wait ? `${wait.short} · by ${wait.clock}` : "Set this step"}
                onSave={(minutes) => onStage(order.publicId, minutes)}
              />
              {order.status === "PLACED" ? (
                rejecting === order.publicId ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3">
                    <input
                      value={reason}
                      onChange={(event) => onReason(event.target.value)}
                      placeholder="Reason (optional)"
                      className="h-10 w-full rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm outline-none"
                    />
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onReject(null)}
                        className="h-10 cursor-pointer rounded-xl border border-[#E7DDD2] bg-white text-sm font-semibold"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        disabled={working}
                        onClick={() => void onMove(order.publicId, "REJECTED", reason)}
                        className="h-10 cursor-pointer rounded-xl border-none bg-red-600 text-sm font-semibold text-white"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReject(order.publicId)}
                    className="w-full cursor-pointer border-none bg-transparent py-2 text-sm font-semibold text-red-700"
                  >
                    Reject order
                  </button>
                )
              ) : null}
            </div>
          ) : order.status === "DELIVERED" ? (
            <button
              type="button"
              disabled={working}
              onClick={() => void onPaid(order.publicId, !order.paidAt)}
              className="h-12 w-full cursor-pointer rounded-xl border-none bg-[#1C1410] text-sm font-semibold text-white disabled:opacity-70"
            >
              {order.paidAt ? "Mark COD unpaid" : "Mark COD paid"}
            </button>
          ) : (
            <p className="py-2 text-center text-sm text-[#8A7366]">
              {itemsSummary(order)}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

function TableDrawer({
  spot,
  now,
  busy,
  rejecting,
  reason,
  onClose,
  onReason,
  onReject,
  onMove,
  onStage,
  onHistory,
  onPayments,
  mayReject,
}: {
  mayReject: boolean;
  spot: Spot;
  now: number;
  busy: string;
  rejecting: string | null;
  reason: string;
  onClose: () => void;
  onReason: (value: string) => void;
  onReject: (id: string | null) => void;
  onMove: (publicId: string, status: string, note?: string) => Promise<void>;
  onStage: (publicId: string, minutes: number) => Promise<void>;
  onHistory: (order: Ticket) => void;
  onPayments: () => void;
}) {
  const rows = [...spot.orders].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-black/45" onClick={onClose}>
      <aside className="flex h-full w-full max-w-md flex-col bg-[#F6F1EA] shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label={spot.title}>
        <div className="flex items-start justify-between gap-3 border-b border-[#E7DDD2] px-4 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#C4622D]">{spot.subtitle || "Open plates"}</p>
            <h3 className="mt-1 truncate text-xl font-semibold text-[#1C1410]">{spot.title}</h3>
            <p className="text-sm text-[#6B5A50]">{rows.length === 0 ? "Clear" : `${rows.length} open ${rows.length === 1 ? "plate" : "plates"}`}</p>
          </div>
          <button type="button" onClick={onClose} className="h-10 shrink-0 cursor-pointer rounded-full border-none bg-white px-4 text-sm font-semibold text-[#1C1410]">Close</button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-white px-4 py-8 text-center">
              <p className="text-sm text-[#6B5A50]">Nothing open here.</p>
              <button type="button" onClick={onPayments} className="mt-3 cursor-pointer border-none bg-transparent text-sm font-semibold text-[#C4622D]">Open payments</button>
            </div>
          ) : rows.map((order, seqIndex) => {
            const stage = ownerStage(order.status);
            const wait = waitLabel(order.stageDueAt, now);
            const working = busy === order.publicId || busy.startsWith(order.publicId);
            const callCode = orderCallCode(order.publicId, order.tableNumber);
            const confirmingReject = rejecting === order.publicId;
            const canReject = mayReject && (order.status === "PLACED" || order.status === "ACCEPTED" || order.status === "PREPARING" || order.status === "READY");
            return (
              <article key={order.publicId} className={`relative overflow-hidden rounded-2xl bg-white p-4 pt-5 transition-opacity ${working ? "opacity-80" : ""}`}>
                <div
                  className="absolute left-0 top-0 rounded-br-2xl bg-[#1C1410] px-3 py-2 text-white shadow-[2px_2px_0_rgba(196,98,45,0.25)]"
                  aria-label={`Sequence ${seqIndex + 1}`}
                >
                  <span className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
                    {String(seqIndex + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 pl-14">
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-[#1C1410]">{order.customerName}</p>
                    <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-[#C4622D]">{callCode}</p>
                  </div>
                  <p className="shrink-0 text-base font-bold text-[#1C1410]">{money(order.currency, order.total)}</p>
                </div>

                <ul className="mt-3 space-y-1 text-sm text-[#2A211C]">
                  {order.items.map((item, index) => (
                    <li key={`${order.publicId}-${index}`} className="flex justify-between gap-3">
                      <span className="min-w-0">{item.quantity} × {item.name}{item.variantLabel ? ` (${item.variantLabel})` : ""}</span>
                      <span className="shrink-0 text-[#6B5A50]">{money(order.currency, item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                {order.customerNote ? (
                  <div className="mt-3 rounded-xl border border-[#E8C4AE] bg-[#FFF8F3] px-3 py-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C4622D]">Kitchen note</p>
                    <p className="mt-1 text-sm text-[#2A211C]">{order.customerNote}</p>
                  </div>
                ) : null}
                {stage ? (
                  <div className="mt-3">
                    <button type="button" disabled={working} onClick={() => void onMove(order.publicId, stage.next)} className="h-11 w-full cursor-pointer rounded-xl border-none bg-[#C4622D] text-sm font-semibold text-white disabled:opacity-70">
                      {stage.action}
                    </button>
                    <StageLine order={order} label={stage.title} waitText={wait ? `${wait.short} · by ${wait.clock}` : "Set this step"} onSave={(minutes) => onStage(order.publicId, minutes)} />
                  </div>
                ) : null}

                {confirmingReject ? (
                  <div className="mt-3 rounded-2xl border border-red-200 bg-red-50/70 p-3">
                    <p className="text-sm font-semibold text-[#1C1410]">Reject this plate?</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">
                      Guest will be told the plate was cancelled. This cannot be undone from here.
                    </p>
                    <input
                      value={reason}
                      onChange={(event) => onReason(event.target.value)}
                      placeholder="Reason (optional)"
                      className="mt-3 h-10 w-full rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm outline-none focus:border-[#C4622D]"
                    />
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onReject(null)}
                        className="h-10 cursor-pointer rounded-xl border border-[#E7DDD2] bg-white text-sm font-semibold text-[#1C1410]"
                      >
                        Keep plate
                      </button>
                      <button
                        type="button"
                        disabled={working}
                        onClick={() => void onMove(order.publicId, "REJECTED", reason)}
                        className="h-10 cursor-pointer rounded-xl border-none bg-red-600 text-sm font-semibold text-white disabled:opacity-70"
                      >
                        Yes, reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#F0E8DF] pt-3">
                    <button type="button" onClick={() => onHistory(order)} className="cursor-pointer border-none bg-transparent p-0 text-sm font-semibold text-[#C4622D]">
                      Earlier plates
                    </button>
                    {canReject ? (
                      <button
                        type="button"
                        onClick={() => onReject(order.publicId)}
                        className="cursor-pointer border-none bg-transparent p-0 text-sm font-semibold text-[#8A7568] underline decoration-[#E7DDD2] underline-offset-4 hover:text-red-600"
                      >
                        Reject plate
                      </button>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </aside>
    </div>
  );
}

function StageLine({ order, label, waitText, onSave }: { order: Ticket; label: string; waitText: string; onSave: (minutes: number) => Promise<void> }) {
  const [value, setValue] = useState("5");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!order.stageDueAt) return;
    const mins = Math.max(1, Math.ceil((new Date(order.stageDueAt).getTime() - Date.now()) / 60000));
    setValue(String(mins));
  }, [order.stageDueAt, order.publicId]);
  return (
    <div className="mt-2">
      <button type="button" onClick={() => setOpen((current) => !current)} className="flex w-full cursor-pointer items-center justify-between gap-2 border-none bg-transparent p-0 text-left text-xs text-[#6B5A50]">
        <span>{label}</span>
        <span className="font-semibold text-[#2A211C]">{waitText}</span>
      </button>
      {open ? (
        <div className="mt-2 flex items-center gap-2">
          <input inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value.replace(/[^\d]/g, "").slice(0, 3))} aria-label={label} className="h-9 w-16 rounded-xl border border-[#E7DDD2] px-2 text-sm" />
          <span className="text-xs text-[#6B5A50]">min</span>
          <button
            type="button"
            disabled={saving || !value}
            onClick={() => {
              setSaving(true);
              void onSave(Math.round(Number(value))).finally(() => { setSaving(false); setOpen(false); });
            }}
            className="h-9 cursor-pointer rounded-xl border-none bg-[#1C1410] px-3 text-xs font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : "Set"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function EarlierDialog({ order, history, onClose }: { order: Ticket; history: Ticket[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 sm:items-center sm:p-6" onClick={onClose}>
      <div className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl bg-[#F6F1EA] shadow-2xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Earlier plates">
        <div className="flex items-start justify-between gap-3 border-b border-[#E7DDD2] px-4 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#C4622D]">Earlier plates</p>
            <h3 className="mt-1 text-lg font-semibold text-[#1C1410]">{order.customerName}</h3>
            <p className="mt-0.5 font-mono text-sm font-semibold tracking-wide text-[#C4622D]">
              {orderCallCode(order.publicId, order.tableNumber)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="h-10 cursor-pointer rounded-full border-none bg-white px-4 text-sm font-semibold">Close</button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {history.length === 0 ? <p className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-[#6B5A50]">No earlier plates at this restaurant.</p> : history.map((past) => (
            <article key={past.publicId} className="rounded-2xl bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-sm font-semibold tracking-wide text-[#C4622D]">
                    {orderCallCode(past.publicId, past.tableNumber)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1C1410]">{customerStatusCopy(past.status)}</p>
                  <p className="text-xs text-[#6B5A50]">{whenLabel(past.createdAt)} · {placeLabel(past.tableNumber)}</p>
                </div>
                <p className="shrink-0 font-bold text-[#1C1410]">{money(past.currency, past.total)}</p>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-[#2A211C]">
                {past.items.map((item, index) => (
                  <li key={`${past.publicId}-${index}`} className="flex justify-between gap-3">
                    <span className="min-w-0">{item.quantity} × {item.name}</span>
                    <span className="shrink-0 text-[#6B5A50]">{money(past.currency, item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              {past.customerNote ? (
                <p className="mt-3 rounded-xl bg-[#FFF8F3] px-3 py-2 text-sm text-[#2A211C]">
                  <span className="font-semibold text-[#C4622D]">Note · </span>{past.customerNote}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Mobile Safari/Chrome hide empty date placeholders — overlay our own label. */
function DateField({
  value,
  onChange,
  label,
  placeholder = "dd/mm/yyyy",
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
  placeholder?: string;
}) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      {!value ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-3 right-9 z-[1] flex items-center truncate text-sm text-[#9A8778]"
        >
          {placeholder}
        </span>
      ) : null}
      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={`relative h-10 w-full min-w-0 appearance-none rounded-xl border border-[#E7DDD2] bg-white px-3 pr-9 text-sm ${
          value ? "text-[#1C1410]" : "text-transparent caret-transparent"
        } [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:h-5 [&::-webkit-calendar-picker-indicator]:w-5 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-date-and-time-value]:text-left`}
      />
    </label>
  );
}

function PaymentsBoard({
  tables,
  menus,
  onUnpaidDelta,
}: {
  tables: TableRow[];
  menus: MenuRow[];
  onUnpaidDelta?: (delta: number) => void;
}) {
  const pageSize = 12;
  const [draftQ, setDraftQ] = useState("");
  const [draftFrom, setDraftFrom] = useState("");
  const [draftTo, setDraftTo] = useState("");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [place, setPlace] = useState("");
  const [page, setPage] = useState(1);
  const [pay, setPay] = useState<"unpaid" | "paid" | "rejected" | "all">("unpaid");
  const [rows, setRows] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [unpaidTotal, setUnpaidTotal] = useState(0);
  const [counts, setCounts] = useState({ unpaid: 0, paid: 0, rejected: 0, all: 0 });
  const [listLoading, setListLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [detail, setDetail] = useState<Ticket | null>(null);
  const [digitalBillEnabled, setDigitalBillEnabled] = useState(false);
  const [billPreview, setBillPreview] = useState<{ restaurant: BillRestaurant; order: BillOrder } | null>(null);
  const [billBusy, setBillBusy] = useState("");
  const requestSeq = useRef(0);
  const statsFilterKey = useRef<string | null>(null);
  const suppressLiveUntil = useRef(0);
  const alerts = useOrderAlerts();
  const seenTick = useRef(alerts.liveTick);

  const filtersKey = `${q}|${from}|${to}|${place}`;

  const paymentMatchesTab = useCallback((order: Pick<Ticket, "status" | "paidAt">, tab: typeof pay) => {
    if (tab === "unpaid") return order.status === "SERVED" && !order.paidAt;
    if (tab === "paid") return order.status === "SERVED" && Boolean(order.paidAt);
    if (tab === "rejected") return order.status === "REJECTED";
    return order.status === "SERVED" || order.status === "REJECTED";
  }, []);

  const load = useCallback(async (opts?: { quiet?: boolean; refreshStats?: boolean }) => {
    const quiet = Boolean(opts?.quiet);
    const refreshStats = opts?.refreshStats ?? statsFilterKey.current !== filtersKey;
    const id = ++requestSeq.current;
    if (!quiet) {
      setListLoading(true);
      if (refreshStats) setStatsLoading(true);
    }
    const result = await restaurantService.listFinishedOrders({ q, from, to, status: pay, place, page, pageSize });
    if (id !== requestSeq.current) return;
    setListLoading(false);
    if (refreshStats) setStatsLoading(false);
    if (!result.ok) return;
    setRows(result.data.orders || []);
    setDigitalBillEnabled(Boolean(result.data.digitalBillEnabled));
    setTotal(Number(result.data.total || 0));
    // Soft-update summary numbers without blanking the cards on tab changes.
    setUnpaidTotal(Number(result.data.unpaidTotal || 0));
    setCounts(result.data.counts || { unpaid: 0, paid: 0, rejected: 0, all: 0 });
    statsFilterKey.current = filtersKey;
    if (result.data.page && result.data.page !== page) setPage(result.data.page);
  }, [filtersKey, from, page, pageSize, pay, place, q, to]);

  const openBill = async (order: Ticket) => {
    setBillBusy(order.publicId + ":view");
    try {
      const res = await fetch(`${endpoints.restaurant.orderBill(order.publicId)}?format=json`, {
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || "Could not load bill");
      setBillPreview({ restaurant: json.restaurant, order: json.order });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load bill");
    } finally {
      setBillBusy("");
    }
  };

  const downloadBill = async (order: Ticket) => {
    setBillBusy(order.publicId + ":pdf");
    try {
      const blob = await restaurantService.downloadOrderBill(order.publicId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bill-${order.publicId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not download bill");
    } finally {
      setBillBusy("");
    }
  };

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (seenTick.current === alerts.liveTick) return;
    seenTick.current = alerts.liveTick;
    if (Date.now() < suppressLiveUntil.current) return;
    // Live status changes — refresh stats quietly (no skeleton flash).
    void load({ quiet: true, refreshStats: true });
  }, [alerts.liveTick, load]);

  const markPaid = async (order: Ticket, paid: boolean) => {
    const snapshot = {
      rows,
      counts,
      unpaidTotal,
      total,
      detail,
    };
    const paidAt = paid ? new Date().toISOString() : null;
    const nextOrder: Ticket = { ...order, paidAt };
    const staysOnTab = paymentMatchesTab(nextOrder, pay);
    const amount = Number(order.total) || 0;

    const unpaidDelta = paid ? -1 : 1;
    suppressLiveUntil.current = Date.now() + 2000;
    setBusy(order.publicId);
    setCounts((current) => ({
      ...current,
      unpaid: Math.max(0, current.unpaid + unpaidDelta),
      paid: Math.max(0, current.paid + (paid ? 1 : -1)),
    }));
    setUnpaidTotal((current) => Math.max(0, Math.round((current + (paid ? -amount : amount)) * 100) / 100));
    onUnpaidDelta?.(unpaidDelta);
    if (staysOnTab) {
      setRows((current) => current.map((row) => (row.publicId === order.publicId ? nextOrder : row)));
      if (detail?.publicId === order.publicId) setDetail(nextOrder);
    } else {
      setRows((current) => current.filter((row) => row.publicId !== order.publicId));
      setTotal((current) => Math.max(0, current - 1));
      if (detail?.publicId === order.publicId) setDetail(null);
    }

    const result = await restaurantService.updateOrder(order.publicId, { paid });
    setBusy("");
    if (!result.ok) {
      setRows(snapshot.rows);
      setCounts(snapshot.counts);
      setUnpaidTotal(snapshot.unpaidTotal);
      setTotal(snapshot.total);
      setDetail(snapshot.detail);
      onUnpaidDelta?.(-unpaidDelta);
      toast.error((result.data as { error?: string })?.error || "Could not update payment.");
      return;
    }
    const updated = result.data?.order as Ticket | undefined;
    if (updated?.publicId && staysOnTab) {
      setRows((current) => current.map((row) => (row.publicId === updated.publicId ? { ...row, ...updated } : row)));
      setDetail((current) =>
        current?.publicId === updated.publicId ? { ...current, ...updated } : current,
      );
    }
  };

  const paymentColumns = useMemo<DataTableColumn<Ticket>[]>(
    () => [
      {
        id: "customer",
        header: "Customer",
        minWidth: 120,
        sticky: "left",
        cell: (order) => (
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#1C1410]">{order.customerName}</p>
            <p className="mt-0.5 text-[11px] text-[#6B5A50]">{placeLabel(order.tableNumber)}</p>
          </div>
        ),
      },
      {
        id: "order",
        header: "Order",
        minWidth: 120,
        cell: (order) => (
          <span className="font-mono text-sm font-semibold tracking-wide text-[#C4622D]">
            {orderCallCode(order.publicId, order.tableNumber)}
          </span>
        ),
      },
      {
        id: "items",
        header: "Items",
        minWidth: 220,
        cell: (order) => (
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm text-[#2A211C]">
              {order.items
                .map(
                  (item) =>
                    `${item.quantity} × ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""}`,
                )
                .join(", ")}
            </p>
            {order.customerNote ? (
              <p className="mt-1 truncate text-[11px] text-[#C4622D]">Note · {order.customerNote}</p>
            ) : null}
          </div>
        ),
      },
      {
        id: "total",
        header: "Total",
        align: "right",
        minWidth: 100,
        cell: (order) => (
          <span className="font-bold tabular-nums text-[#1C1410]">
            {money(order.currency, order.total)}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        minWidth: 50,
        cell: (order) => (
          <DataTableBadge
            tone={
              order.status === "REJECTED" ? "neutral" : order.paidAt ? "success" : "brand"
            }
          >
            {order.status === "REJECTED" ? "Rejected" : order.paidAt ? "Paid" : "Unpaid"}
          </DataTableBadge>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        align: "right",
        minWidth: 210,
        width: 210,
        // sticky: "right",
        cell: (order) => {
          const code = orderCallCode(order.publicId, order.tableNumber);
          const served = order.status === "SERVED";
          const iconBtn =
            "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E7DDD2] bg-white text-[#1C1410] transition hover:bg-[#F6F1EA] disabled:cursor-not-allowed disabled:opacity-50";
          return (
            <div className="inline-flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => setDetail(order)}
                aria-label={`View ${code}`}
                title="View"
                className={iconBtn}
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              {served ? (
                <button
                  type="button"
                  disabled={busy === order.publicId}
                  onClick={() => void markPaid(order, !order.paidAt)}
                  title={order.paidAt ? "Mark unpaid" : "Mark paid"}
                  className={`inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border-none px-2.5 text-[11px] font-bold disabled:opacity-60 ${
                    order.paidAt
                      ? "bg-[#F6F1EA] text-[#1C1410] hover:bg-[#EFE4D8]"
                      : "bg-[#1C1410] text-white hover:bg-[#2A211C]"
                  }`}
                >
                  {order.paidAt ? "Unpaid" : "Mark paid"}
                </button>
              ) : null}
              {digitalBillEnabled && served ? (
                <>
                  <button
                    type="button"
                    disabled={Boolean(billBusy)}
                    onClick={() => void openBill(order)}
                    aria-label={`Print bill ${code}`}
                    title="Print"
                    className={iconBtn}
                  >
                    <Printer className="h-3.5 w-3.5 text-[#C4622D]" />
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(billBusy)}
                    onClick={() => void downloadBill(order)}
                    aria-label={`Download PDF ${code}`}
                    title="PDF"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-[#C4622D] text-white transition hover:bg-[#A95224] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : null}
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [billBusy, busy, digitalBillEnabled],
  );

  const currency = rows[0]?.currency || "INR";
  const filtersActive = Boolean(draftQ || draftFrom || draftTo || q || from || to || place);
  const statusCards = [
    {
      id: "unpaid" as const,
      label: "Unpaid",
      value: counts.unpaid,
      hint: `${money(currency, unpaidTotal)} to collect`,
      activeClass: "border-[#1C1410] bg-[#1C1410] text-white shadow-sm",
      idleClass: "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#D9C7B5]",
      hintActive: "text-white/70",
      hintIdle: "text-[#6B5A50]",
    },
    {
      id: "paid" as const,
      label: "Paid",
      value: counts.paid,
      hint: "Marked paid",
      activeClass: "border-[#2F6B4F] bg-[#2F6B4F] text-white shadow-sm",
      idleClass: "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#D9C7B5]",
      hintActive: "text-white/70",
      hintIdle: "text-[#6B5A50]",
    },
    {
      id: "rejected" as const,
      label: "Rejected",
      value: counts.rejected,
      hint: "Not served",
      activeClass: "border-[#6B5A50] bg-[#6B5A50] text-white shadow-sm",
      idleClass: "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#D9C7B5]",
      hintActive: "text-white/70",
      hintIdle: "text-[#6B5A50]",
    },
    {
      id: "all" as const,
      label: "All finished",
      value: counts.all,
      hint: "Every status",
      activeClass: "border-[#C4622D] bg-[#C4622D] text-white shadow-sm",
      idleClass: "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#D9C7B5]",
      hintActive: "text-white/70",
      hintIdle: "text-[#6B5A50]",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`pay-skel-${index}`}
                className="min-h-[4.5rem] animate-pulse rounded-2xl bg-[#E7DDD2]/70 px-3 py-3"
              />
            ))
          : statusCards.map((card) => {
              const active = pay === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setPay(card.id);
                    setPage(1);
                  }}
                  className={`rounded-2xl border px-3 py-3 text-left transition ${
                    active ? card.activeClass : card.idleClass
                  }`}
                >
                  <p className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${active ? "text-white/70" : "text-[#8A776C]"}`}>
                    {card.label}
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums tracking-tight sm:text-2xl">{card.value}</p>
                  <p className={`mt-0.5 truncate text-[11px] ${active ? card.hintActive : card.hintIdle}`}>
                    {card.hint}
                  </p>
                </button>
              );
            })}
      </div>

      <DataTable
        columns={paymentColumns}
        data={rows}
        rowKey={(row) => row.publicId}
        title="Finished orders"
        description={
          statsLoading
            ? "Updating totals…"
            : `${counts[pay]} in this tab · ${money(currency, unpaidTotal)} unpaid overall`
        }
        toolbar={
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              setQ(draftQ);
              setFrom(draftFrom);
              setTo(draftTo);
              setPage(1);
            }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(10rem,14rem)_minmax(8rem,10rem)_minmax(8rem,10rem)_auto]">
              <input
                value={draftQ}
                onChange={(event) => setDraftQ(event.target.value)}
                placeholder="Search order, customer, table…"
                className="h-10 min-w-0 rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] px-3 text-sm text-[#1C1410] outline-none placeholder:text-[#A99888] focus:border-[#C4622D]/50 focus:ring-2 focus:ring-[#C4622D]/15 sm:col-span-2 xl:col-span-1"
              />
              <select
                value={place}
                aria-label="Table or menu"
                onChange={(event) => {
                  setPlace(event.target.value);
                  setPage(1);
                }}
                className="h-10 min-w-0 rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] px-3 text-sm text-[#2A211C] outline-none focus:border-[#C4622D]/50 focus:ring-2 focus:ring-[#C4622D]/15"
              >
                <option value="">All tables and menus</option>
                <optgroup label="Tables">
                  {tables.map((table) => (
                    <option key={table.tableNumber} value={`table:${table.tableNumber}`}>
                      {placeLabel(table.tableNumber)}
                    </option>
                  ))}
                  <option value="counter">Counter</option>
                </optgroup>
                {menus.length ? (
                  <optgroup label="Menus">
                    {menus.map((menu) => (
                      <option key={menu.id} value={`menu:${menu.id}`}>
                        {menu.name}
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>
              <DateField
                value={draftFrom}
                onChange={setDraftFrom}
                label="From date"
                placeholder="From · dd/mm/yyyy"
              />
              <DateField
                value={draftTo}
                onChange={setDraftTo}
                label="To date"
                placeholder="To · dd/mm/yyyy"
              />
              <div className="flex gap-2 sm:col-span-2 xl:col-span-1">
                <button
                  type="submit"
                  className="h-10 flex-1 cursor-pointer rounded-xl border-none bg-[#1C1410] px-4 text-sm font-semibold text-white xl:flex-none"
                >
                  Search
                </button>
                <button
                  type="button"
                  disabled={!filtersActive}
                  onClick={() => {
                    setDraftQ("");
                    setDraftFrom("");
                    setDraftTo("");
                    setQ("");
                    setFrom("");
                    setTo("");
                    setPlace("");
                    setPage(1);
                  }}
                  className="h-10 cursor-pointer rounded-xl border border-[#E8D5C4] bg-white px-3 text-sm font-semibold text-[#2A211C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Reset
                </button>
              </div>
            </div>
          </form>
        }
        pagination="server"
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
        noun="orders"
        loading={listLoading}
        refreshing={listLoading && rows.length > 0}
        onRefresh={() => void load()}
        minTableWidth={860}
        emptyTitle="Nothing in this list"
        emptyDescription="Try another status card, place, or date range."
      />
      {detail ? <PaymentDetail order={detail} onClose={() => setDetail(null)} /> : null}
      {billPreview ? (
        <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/45 sm:items-center sm:p-6" onClick={() => setBillPreview(null)}>
          <div
            className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#F6F1EA] shadow-2xl sm:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-label="Bill preview"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E7DDD2] px-4 py-3">
              <p className="text-sm font-semibold text-[#1C1410]">Bill preview</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-none bg-[#C4622D] px-3 text-xs font-semibold text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setBillPreview(null)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-white text-[#1C1410]"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 print:p-0">
              <BillReceiptView restaurant={billPreview.restaurant} order={billPreview.order} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PaymentDetail({ order, onClose }: { order: Ticket; onClose: () => void }) {
  const servedAt = eventTime(order, "SERVED");
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 sm:items-center sm:p-6" onClick={onClose}>
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Order details">
        <div className="px-5 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-2xl font-semibold leading-tight text-[#1C1410]">{order.customerName}</h3>
              <span className="inline-flex rounded-full bg-[#F6F1EA] px-2.5 py-0.5 text-xs font-semibold text-[#2A211C]">{placeLabel(order.tableNumber)}</span>
            </div>
            <button type="button" onClick={onClose} className="h-9 shrink-0 cursor-pointer rounded-full border border-[#E7DDD2] bg-white px-3 text-sm font-semibold text-[#1C1410]">Close</button>
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B5A50]">Order</p>
            <p className="mt-0.5 font-mono text-base font-semibold tracking-wide text-[#C4622D]">
              {orderCallCode(order.publicId, order.tableNumber)}
            </p>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4">
          <div className="grid grid-cols-[minmax(0,1fr)_2.5rem_5.5rem_5.5rem] gap-x-3 border-b border-[#E7DDD2] pb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6B5A50]">
            <span>Item</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Price</span>
            <span className="text-right">Amount</span>
          </div>
          <ul>
            {order.items.map((item, index) => (
              <li key={`${order.publicId}-detail-${index}`} className="grid grid-cols-[minmax(0,1fr)_2.5rem_5.5rem_5.5rem] gap-x-3 border-b border-[#F0E7DE] py-2.5 text-sm">
                <span className="min-w-0 text-[#1C1410]">
                  <span className="font-medium">{item.name}</span>
                  {item.variantLabel ? <span className="mt-0.5 block text-xs text-[#6B5A50]">{item.variantLabel}</span> : null}
                </span>
                <span className="text-right text-[#2A211C]">{item.quantity}</span>
                <span className="text-right text-[#6B5A50]">{money(order.currency, item.unitPrice)}</span>
                <span className="text-right font-medium text-[#1C1410]">{money(order.currency, item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          {order.customerNote ? (
            <div className="mt-4 rounded-2xl border border-[#E8C4AE] bg-[#FFF8F3] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C4622D]">Kitchen note</p>
              <p className="mt-1 text-sm text-[#2A211C]">{order.customerNote}</p>
            </div>
          ) : null}
          <div className="ml-auto mt-3 w-full max-w-[16rem] space-y-1.5 text-sm text-[#6B5A50]">
            <div className="flex justify-between gap-4"><span>Subtotal</span><span>{money(order.currency, order.subtotal)}</span></div>
            <div className="flex justify-between gap-4"><span>{order.taxName || "Tax"}</span><span>{money(order.currency, order.tax)}</span></div>
            <div className="flex justify-between gap-4 border-t border-[#E7DDD2] pt-2 text-base font-bold text-[#1C1410]"><span>Total</span><span>{money(order.currency, order.total)}</span></div>
          </div>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-[#E7DDD2] pt-3 text-xs sm:text-sm">
            <p className="whitespace-nowrap"><span className="text-[#6B5A50]">Received </span><span className="font-medium text-[#1C1410]">{whenLabel(order.createdAt)}</span></p>
            <p className="whitespace-nowrap"><span className="text-[#6B5A50]">Served </span><span className="font-medium text-[#1C1410]">{servedAt ? whenLabel(servedAt) : "Not served"}</span></p>
            {order.paidAt ? <p className="whitespace-nowrap"><span className="text-[#6B5A50]">Paid </span><span className="font-medium text-[#1C1410]">{whenLabel(order.paidAt)}</span></p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
