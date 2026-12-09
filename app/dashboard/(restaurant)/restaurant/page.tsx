"use client";

import { useAuth } from "@/components/AuthContext";
import { money, type FloorOverview } from "@/components/restaurant/FloorCharts";
import { restaurantService } from "@/lib/api";
import { restaurantKeys } from "@/lib/restaurant/queryKeys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ClipboardList,
  Coffee,
  Loader2,
  QrCode,
  ScanLine,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";

const FloorBoard = dynamic(
  () => import("@/components/restaurant/FloorCharts").then((mod) => mod.FloorBoard),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[12rem] items-center justify-center rounded-2xl border border-[#E7DDD2] bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#C4622D]" />
      </div>
    ),
  },
);

type RangeKey = "today" | "7" | "30" | "all" | "custom";

const RANGES: { key: Exclude<RangeKey, "custom">; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "all", label: "All" },
];

function rangeDates(key: Exclude<RangeKey, "custom">): [Date | null, Date | null] {
  if (key === "all") return [null, null];
  const end = new Date();
  const start = new Date();
  if (key === "today") start.setHours(0, 0, 0, 0);
  else start.setDate(end.getDate() - (key === "7" ? 7 : 30));
  if (key !== "today") start.setHours(0, 0, 0, 0);
  return [start, end];
}

function changeLine(current: number, previous: number | null, format: (value: number) => string) {
  if (previous == null) return null;
  const diff = current - previous;
  if (diff === 0) return "Same as previous";
  const sign = diff > 0 ? "+" : "−";
  return `${sign}${format(Math.abs(diff))} vs previous`;
}

function rangeKey(start: Date | null, end: Date | null) {
  return `${start?.toISOString() || "all"}:${end?.toISOString() || "all"}`;
}

async function loadOverview(start: Date | null, end: Date | null) {
  const res = await restaurantService.overview(start, end);
  const json = (await res.json().catch(() => null)) as
    | FloorOverview
    | { message?: string; error?: string }
    | null;
  if (!res.ok) {
    throw new Error(
      (json as { message?: string; error?: string } | null)?.message ||
        (json as { error?: string } | null)?.error ||
        "Could not load the floor.",
    );
  }
  return json as FloorOverview;
}

function orderingLabel(restaurant: FloorOverview["restaurant"]) {
  if (restaurant.orderingEffective === false) {
    return restaurant.orderingReason === "OWNER_PAUSED" ? "Not accepting orders" : "Ordering off";
  }
  if (!restaurant.orderingEnabled) return "Ordering off";
  return "Live ordering";
}

export default function RestaurantHomePage() {
  const { user } = useAuth();
  const [range, setRange] = useState<RangeKey>("7");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const initial = useMemo(() => rangeDates("7"), []);
  const [bounds, setBounds] = useState<{ start: Date | null; end: Date | null }>({
    start: initial[0],
    end: initial[1],
  });

  const shellQuery = useQuery({
    queryKey: [...restaurantKeys.profile(), "shell"] as const,
    enabled: Boolean(user),
    staleTime: 120_000,
    queryFn: async () => {
      const res = await restaurantService.getProfile({ fields: "shell" });
      const json = await res.json().catch(() => null);
      if (!res.ok) return null;
      return (json?.restaurant as {
        name?: string | null;
        venueType?: string | null;
        city?: string | null;
      } | null) ?? null;
    },
  });

  const overviewQuery = useQuery({
    queryKey: restaurantKeys.overview(rangeKey(bounds.start, bounds.end), range),
    enabled: Boolean(user),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    queryFn: () => loadOverview(bounds.start, bounds.end),
  });

  const apply = (key: RangeKey, start: Date | null, end: Date | null) => {
    setRange(key);
    setBounds({ start, end });
  };

  const initialLoading = !user || (overviewQuery.isPending && !overviewQuery.data);
  const periodRefreshing = overviewQuery.isFetching && Boolean(overviewQuery.data);

  if (initialLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C4622D]" />
      </div>
    );
  }

  const data = overviewQuery.data;
  const missing = Boolean(data && !data.restaurant);
  const error = overviewQuery.error instanceof Error ? overviewQuery.error.message : "";

  if (error || !data) {
    if (!missing) {
      return (
        <div className="mx-auto max-w-xl rounded-2xl border border-[#E7DDD2] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[#1C1410]">The overview did not load</h2>
          <p className="mt-2 text-sm text-[#6B5A50]">{error || "Try again in a moment."}</p>
        </div>
      );
    }
  }

  if (missing || !data?.restaurant) {
    return (
      <div className="relative mx-auto max-w-xl overflow-hidden rounded-3xl border border-[#E8D5C4] bg-gradient-to-br from-[#FFFBF7] via-[#FFF8F1] to-[#F3E8DC] p-6 sm:p-8">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#C4622D]/15 blur-3xl"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A4E28]">Kitchen</p>
        <h2 className="mt-2 text-2xl font-bold text-[#1C1410]">Set up your restaurant</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6B5A50]">
          Add your place first. Sales, live orders, and menu scans will show up here as a floor command center.
        </p>
        <Link
          href="/dashboard/onboarding/restaurant"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1C1410] px-4 py-2.5 text-sm font-semibold text-white no-underline"
        >
          <Store className="h-4 w-4" />
          Start setup
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const summary = data.summary;
  const previous = summary.previous;
  const shell = shellQuery.data;
  const placeName = shell?.name?.trim() || data.restaurant.name;
  const placeDetail = [shell?.venueType, shell?.city].filter(Boolean).join(" · ");
  const liveLabel = orderingLabel(data.restaurant);
  const liveOn = liveLabel === "Live ordering";

  const cards = [
    {
      label: "Sales",
      value: money(data.restaurant.currency, summary.sales),
      hint: summary.orders ? `${money(data.restaurant.currency, summary.average)} average` : "No orders yet",
      delta: changeLine(summary.sales, previous?.sales ?? null, (value) =>
        money(data.restaurant.currency, value),
      ),
      href: "/dashboard/restaurant/orders",
      tone: "sales" as const,
    },
    {
      label: "Orders",
      value: String(summary.orders),
      hint: summary.customers === 1 ? "1 customer" : `${summary.customers} customers`,
      delta: changeLine(summary.orders, previous?.orders ?? null, (value) => String(Math.round(value))),
      href: "/dashboard/restaurant/orders",
      tone: "orders" as const,
    },
    {
      label: "Menu scans",
      value: String(summary.scans),
      hint: summary.guests === 1 ? "1 guest" : `${summary.guests} guests`,
      delta: changeLine(summary.scans, previous?.scans ?? null, (value) => String(Math.round(value))),
      href: "/dashboard/restaurant/analytics",
      tone: "scans" as const,
    },
    {
      label: "To collect",
      value: money(data.restaurant.currency, summary.unpaid),
      hint: summary.unpaidOrders
        ? `${summary.unpaidOrders} served, not paid`
        : `${money(data.restaurant.currency, summary.paid)} paid`,
      delta: null,
      href: "/dashboard/restaurant/orders",
      tone: "collect" as const,
    },
  ];

  const actions = [
    {
      name: "Orders",
      href: "/dashboard/restaurant/orders",
      icon: ClipboardList,
      detail: "Live kitchen",
      iconBg: "bg-[#FFF1E8]",
      iconFg: "text-[#C4622D]",
      iconRing: "ring-[#F0D2BC]",
    },
    {
      name: "Tables",
      href: "/dashboard/restaurant/tables",
      icon: QrCode,
      detail: "Floor QR",
      iconBg: "bg-[#F3E5DA]",
      iconFg: "text-[#8A5A3A]",
      iconRing: "ring-[#E5D2C0]",
    },
    {
      name: "Menus",
      href: "/dashboard/restaurant/menu",
      icon: UtensilsCrossed,
      detail: "Dishes",
      iconBg: "bg-[#E8F5EE]",
      iconFg: "text-[#2F6B4F]",
      iconRing: "ring-[#C9E4D4]",
    },
    {
      name: "Scanner",
      href: "/dashboard/restaurant/scanner",
      icon: ScanLine,
      detail: "AI menu",
      iconBg: "bg-[#FFF6E0]",
      iconFg: "text-[#9A6B12]",
      iconRing: "ring-[#EBD9A8]",
    },
  ];

  const greeting =
    new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      {/* Hero — light café / dining floor */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-[#EAD9C8] bg-gradient-to-br from-[#FFFCF8] via-[#FFF7F0] to-[#F3E6D8] px-5 py-6 shadow-[0_18px_40px_rgba(90,64,48,0.08)] sm:px-8 sm:py-8">
        {/* soft café wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 55% at 8% 0%, rgba(224,138,79,0.18), transparent 55%), radial-gradient(ellipse 55% 50% at 100% 15%, rgba(240,180,41,0.14), transparent 50%), radial-gradient(ellipse 45% 40% at 70% 100%, rgba(196,98,45,0.1), transparent 60%)",
          }}
        />
        {/* linen grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E\")",
            mixBlendMode: "soft-light",
          }}
        />
        {/* plate ring watermark — stay behind content */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 top-[42%] z-0 hidden h-56 w-56 -translate-y-1/2 rounded-full border-[14px] border-[#E8D5C4]/45 sm:block lg:h-64 lg:w-64"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-6 top-[42%] z-0 hidden h-36 w-36 -translate-y-1/2 rounded-full border border-dashed border-[#D4B89A]/55 sm:block lg:h-44 lg:w-44"
        />
        {/* steam curls — keep clear of period tray */}
        <svg
          aria-hidden
          className="pointer-events-none absolute right-8 top-4 hidden h-14 w-12 text-[#C4622D]/22 lg:block"
          viewBox="0 0 56 64"
          fill="none"
        >
          <path d="M14 56c0-10 8-12 8-22s-8-12-8-22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 56c0-10 8-12 8-22s-8-12-8-22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 56c0-10 8-12 8-22s-8-12-8-22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A4E28]">
                <UtensilsCrossed className="h-3.5 w-3.5" />
                {greeting}
              </p>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  liveOn
                    ? "bg-[#E8F5EE] text-[#2F6B4F] ring-1 ring-[#2F6B4F]/15"
                    : "bg-[#F3E5DA] text-[#6B5A50] ring-1 ring-[#E0B896]/40"
                }`}
              >
                {liveOn ? (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2F6B4F] opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2F6B4F]" />
                  </span>
                ) : null}
                {liveLabel}
              </span>
            </div>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#1C1410] sm:text-4xl">
              {placeName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5A50]">
              {placeDetail ? `${placeDetail} · ` : null}
              Your dining floor at a glance — sales, tickets, and menu scans for the period you pick.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/dashboard/restaurant/menu"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1410] no-underline shadow-sm transition hover:border-[#E0B896]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F3E5DA] text-[#9A4E28]">
                  <UtensilsCrossed className="h-3 w-3" />
                </span>
                {data.restaurant.menuCount} {data.restaurant.menuCount === 1 ? "menu" : "menus"}
              </Link>
              <Link
                href="/dashboard/restaurant/tables"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1410] no-underline shadow-sm transition hover:border-[#E0B896]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F3E5DA] text-[#9A4E28]">
                  <QrCode className="h-3 w-3" />
                </span>
                {data.restaurant.tableCount} {data.restaurant.tableCount === 1 ? "table" : "tables"}
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#E0B896] bg-[#FFF8F1] px-3 py-1.5 text-xs font-medium text-[#8A776C]">
                <Coffee className="h-3.5 w-3.5 text-[#C4622D]" />
                Café ready
              </span>
            </div>
          </div>

          <div className="relative z-20 min-w-0 shrink-0">
            <div className="mb-2 flex items-center gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A776C]">
                Period
              </p>
              {periodRefreshing ? (
                <Loader2 className="h-3 w-3 animate-spin text-[#C4622D]" aria-label="Updating" />
              ) : null}
            </div>
            <div className="flex flex-wrap gap-1 rounded-2xl border border-[#E8D5C4] bg-white p-1.5 shadow-sm">
              {RANGES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    const [start, end] = rangeDates(item.key);
                    apply(item.key, start, end);
                  }}
                  className={`h-9 rounded-xl px-3 text-xs font-semibold transition ${
                    range === item.key
                      ? "bg-[#1C1410] text-[#FFF8F1] shadow-sm"
                      : "text-[#6B5A50] hover:bg-[#F6F1EA]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRange("custom")}
                className={`h-9 rounded-xl px-3 text-xs font-semibold transition ${
                  range === "custom"
                    ? "bg-[#1C1410] text-[#FFF8F1] shadow-sm"
                    : "text-[#6B5A50] hover:bg-[#F6F1EA]"
                }`}
              >
                Custom
              </button>
            </div>
            {range === "custom" ? (
              <form
                className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!customStart || !customEnd) return;
                  const start = new Date(customStart);
                  start.setHours(0, 0, 0, 0);
                  const end = new Date(customEnd);
                  end.setHours(23, 59, 59, 999);
                  if (start > end) return;
                  apply("custom", start, end);
                }}
              >
                <input
                  type="date"
                  aria-label="Start date"
                  value={customStart}
                  onChange={(event) => setCustomStart(event.target.value)}
                  className="h-10 min-w-0 rounded-lg border border-[#E8D5C4] bg-white px-2 text-sm text-[#1C1410]"
                  required
                />
                <input
                  type="date"
                  aria-label="End date"
                  value={customEnd}
                  onChange={(event) => setCustomEnd(event.target.value)}
                  className="h-10 min-w-0 rounded-lg border border-[#E8D5C4] bg-white px-2 text-sm text-[#1C1410]"
                  required
                />
                <button type="submit" className="h-10 rounded-lg bg-[#C4622D] px-4 text-sm font-semibold text-white">
                  Apply
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </section>

      {/* Live pulse */}
      {summary.openNow > 0 ? (
        <Link
          href="/dashboard/restaurant/orders"
          className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-[#E0B896] bg-gradient-to-r from-[#FFF6ED] via-[#FFFBF7] to-white px-4 py-4 no-underline shadow-[0_8px_24px_rgba(196,98,45,0.08)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#C4622D] via-[#E08A4F] to-[#F0B429]"
          />
          <span className="flex items-center gap-3.5 pl-2">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C4622D]/12 text-[#C4622D]">
              <ClipboardList className="h-5 w-5" strokeWidth={2} />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C4622D] opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C4622D]" />
              </span>
            </span>
            <span>
              <span className="block text-base font-bold text-[#1C1410]">
                {summary.openNow} {summary.openNow === 1 ? "ticket" : "tickets"} still cooking
              </span>
              <span className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-[#6B5A50]">
                <span className="rounded-md bg-[#F3E5DA] px-1.5 py-0.5 font-medium">
                  Placed {summary.open.PLACED}
                </span>
                <span className="rounded-md bg-[#F3E5DA] px-1.5 py-0.5 font-medium">
                  Kitchen {summary.open.ACCEPTED + summary.open.PREPARING}
                </span>
                <span className="rounded-md bg-[#F3E5DA] px-1.5 py-0.5 font-medium">
                  Ready {summary.open.READY}
                </span>
              </span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#1C1410] px-3.5 py-2 text-xs font-semibold text-white sm:self-center">
            Open orders
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[#E0B896] bg-[#FFFBF7]/80 px-4 py-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#2F6B4F]">
            <span className="h-2 w-2 rounded-full bg-[#2F6B4F]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#1C1410]">Floor is clear</p>
            <p className="text-xs text-[#6B5A50]">No open orders right now — enjoy the calm.</p>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div
        className={`grid grid-cols-2 gap-3 transition-opacity duration-200 lg:grid-cols-4 ${
          periodRefreshing ? "opacity-60" : "opacity-100"
        }`}
      >
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white p-4 no-underline shadow-[0_4px_16px_rgba(28,20,16,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#E0B896] hover:shadow-[0_12px_28px_rgba(196,98,45,0.1)]"
          >
            <span
              aria-hidden
              className={`absolute inset-y-0 left-0 w-1 transition group-hover:w-1.5 ${
                card.tone === "sales"
                  ? "bg-gradient-to-b from-[#C4622D] to-[#E08A4F]"
                  : card.tone === "orders"
                    ? "bg-gradient-to-b from-[#1C1410] to-[#5A4034]"
                    : card.tone === "scans"
                      ? "bg-gradient-to-b from-[#2F6B4F] to-[#4A9B74]"
                      : "bg-gradient-to-b from-[#C9A227] to-[#E0C15A]"
              }`}
            />
            <p className="pl-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A776C]">
              {card.label}
            </p>
            <p className="mt-2.5 truncate pl-2.5 text-2xl font-bold tabular-nums tracking-tight text-[#1C1410]">
              {card.value}
            </p>
            <p className="mt-1.5 truncate pl-2.5 text-xs text-[#6B5A50]">{card.hint}</p>
            {card.delta ? (
              <p className="mt-1 truncate pl-2.5 text-[11px] font-medium text-[#9A4E28]">{card.delta}</p>
            ) : null}
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#1C1410]">Quick actions</h3>
            <p className="mt-0.5 text-xs text-[#6B5A50]">Jump into the tools you use most.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center gap-3 rounded-2xl border border-[#E7DDD2] bg-gradient-to-br from-white to-[#FFFBF7] px-3.5 py-3.5 no-underline shadow-sm transition hover:border-[#E0B896] hover:bg-white hover:shadow-md"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-[1.03] ${action.iconBg} ${action.iconFg} ${action.iconRing}`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#1C1410]">{action.name}</span>
                  <span className="block text-[11px] text-[#6B5A50]">{action.detail}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className={`transition-opacity duration-200 ${periodRefreshing ? "opacity-60" : "opacity-100"}`}>
        <FloorBoard data={data} />
      </div>
    </div>
  );
}
