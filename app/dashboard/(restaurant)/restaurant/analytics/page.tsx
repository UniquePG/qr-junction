"use client";

import { useAuth } from "@/components/AuthContext";
import type { RestaurantAnalytics } from "@/components/restaurant/AnalyticsBoard";
import { money } from "@/components/restaurant/FloorCharts";
import { restaurantService } from "@/lib/api";
import { restaurantKeys } from "@/lib/restaurant/queryKeys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  Loader2,
  Minus,
  ShoppingBag,
  Timer,
  Wallet,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

const AnalyticsBoard = dynamic(
  () => import("@/components/restaurant/AnalyticsBoard").then((mod) => mod.AnalyticsBoard),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[12rem] items-center justify-center rounded-[1.5rem] border border-[#E7DDD2] bg-white">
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

function minutes(value: number) {
  if (!value) return "—";
  return value >= 10 ? `${Math.round(value)} min` : `${value.toFixed(1)} min`;
}

function rangeStamp(start: Date | null, end: Date | null) {
  return `${start?.toISOString() || "all"}:${end?.toISOString() || "all"}`;
}

function deltaMeta(current: number, previous: number | null | undefined) {
  if (previous == null || previous === 0) {
    if (!current) return null;
    return { label: "New activity", tone: "neutral" as const, Icon: Minus };
  }
  const change = ((current - previous) / previous) * 100;
  if (Math.abs(change) < 0.5) {
    return { label: "Flat vs prior", tone: "neutral" as const, Icon: Minus };
  }
  if (change > 0) {
    return {
      label: `+${change.toFixed(0)}% vs prior`,
      tone: "up" as const,
      Icon: ArrowUpRight,
    };
  }
  return {
    label: `${change.toFixed(0)}% vs prior`,
    tone: "down" as const,
    Icon: ArrowDownRight,
  };
}

async function loadStats(start: Date | null, end: Date | null) {
  const res = await restaurantService.stats(start, end);
  const json = (await res.json().catch(() => null)) as
    | RestaurantAnalytics
    | { message?: string; error?: string }
    | null;
  if (!res.ok || !(json as RestaurantAnalytics | null)?.restaurant) {
    throw new Error(
      (json as { message?: string; error?: string } | null)?.message ||
        (json as { error?: string } | null)?.error ||
        "Could not load analytics.",
    );
  }
  return json as RestaurantAnalytics;
}

export default function RestaurantAnalyticsPage() {
  const { user } = useAuth();
  const [range, setRange] = useState<RangeKey>("7");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const initial = useMemo(() => rangeDates("7"), []);
  const [bounds, setBounds] = useState<{ start: Date | null; end: Date | null }>({
    start: initial[0],
    end: initial[1],
  });

  const statsQuery = useQuery({
    queryKey: restaurantKeys.stats(rangeStamp(bounds.start, bounds.end), range),
    enabled: Boolean(user),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    queryFn: () => loadStats(bounds.start, bounds.end),
  });

  const apply = (key: RangeKey, start: Date | null, end: Date | null) => {
    setRange(key);
    setBounds({ start, end });
  };

  if (!user || (statsQuery.isLoading && !statsQuery.data)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C4622D]" />
      </div>
    );
  }

  const error = statsQuery.error instanceof Error ? statsQuery.error.message : "";
  const data = statsQuery.data;

  if (error && !data) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#E7DDD2] bg-white p-6">
        <h2 className="text-lg font-semibold text-[#1C1410]">Analytics did not load</h2>
        <p className="mt-2 text-sm text-[#6B5A50]">{error}</p>
        <a href="/dashboard/restaurant/billing" className="mt-4 inline-block text-sm font-semibold text-[#C4622D]">
          See your plan
        </a>
      </div>
    );
  }

  if (!data) return null;

  const summary = data.summary;
  const previous = summary.previous;
  const perOrder = summary.orders > 0 ? summary.items / summary.orders : 0;
  const refreshing = statsQuery.isFetching && Boolean(statsQuery.data);

  const cards = [
    {
      label: "Sales",
      value: money(data.restaurant.currency, summary.sales),
      hint: summary.orders
        ? `${money(data.restaurant.currency, summary.average)} average ticket`
        : "No orders yet",
      delta: deltaMeta(summary.sales, previous?.sales),
      icon: Wallet,
      tone: "bg-[#FFF1E8] text-[#C4622D]",
    },
    {
      label: "Orders",
      value: String(summary.orders),
      hint: `${summary.returning} came back · ${summary.firstTime} first time`,
      delta: deltaMeta(summary.orders, previous?.orders),
      icon: ShoppingBag,
      tone: "bg-[#E8F5EE] text-[#2F6B4F]",
    },
    {
      label: "Serve time",
      value: minutes(summary.avgMinutes),
      hint: summary.served ? `${summary.served} plates marked served` : "No served plates in this range",
      delta: null,
      icon: Timer,
      tone: "bg-[#F3E5DA] text-[#8A5A3A]",
    },
    {
      label: "Menu scans",
      value: String(summary.scans),
      hint:
        summary.unpaid > 0
          ? `${money(data.restaurant.currency, summary.unpaid)} still to collect`
          : `${summary.guests} guests · ${money(data.restaurant.currency, summary.paid)} paid`,
      delta: deltaMeta(summary.scans, previous?.scans),
      icon: Eye,
      tone: "bg-[#FFF6E0] text-[#9A6B12]",
    },
  ];

  return (
    <div className={`mx-auto w-full max-w-6xl space-y-5 ${refreshing ? "opacity-80" : ""}`}>
      <section className="relative overflow-hidden rounded-[1.75rem] border border-[#EAD9C8] bg-gradient-to-br from-[#FFFCF8] via-[#FFF7F0] to-[#F3E6D8] px-5 py-5 sm:px-6 sm:py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#C4622D]/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-[#E8D5C4]/50 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A4E28]">
              Analytics
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1C1410] sm:text-3xl">
              How the business is moving
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B5A50]">
              {perOrder
                ? `${perOrder.toFixed(perOrder % 1 === 0 ? 0 : 1)} dishes an order`
                : "Sales, pace, feedback, offers, and upsells in one place"}
              {summary.rejectedOrders
                ? ` · ${summary.rejectedOrders} turned away (${money(data.restaurant.currency, summary.rejectedSales)})`
                : ""}
              {data.restaurant.orderingEffective === false
                ? data.restaurant.orderingReason === "OWNER_PAUSED"
                  ? " · Not accepting orders"
                  : " · Ordering is off"
                : data.restaurant.orderingEnabled
                  ? ""
                  : " · Ordering is off"}
            </p>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E8D5C4] bg-white/90 p-1 shadow-sm">
              {RANGES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    const [start, end] = rangeDates(item.key);
                    apply(item.key, start, end);
                  }}
                  className={`h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold transition ${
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
                className={`h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold transition ${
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
                  className="h-10 min-w-0 rounded-xl border border-[#E7DDD2] bg-white px-2 text-sm"
                  required
                />
                <input
                  type="date"
                  aria-label="End date"
                  value={customEnd}
                  onChange={(event) => setCustomEnd(event.target.value)}
                  className="h-10 min-w-0 rounded-xl border border-[#E7DDD2] bg-white px-2 text-sm"
                  required
                />
                <button
                  type="submit"
                  className="h-10 cursor-pointer rounded-xl bg-[#C4622D] px-4 text-sm font-semibold text-white"
                >
                  Apply
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const DeltaIcon = card.delta?.Icon;
          return (
            <div
              key={card.label}
              className="rounded-[1.35rem] border border-[#E7DDD2] bg-white p-3.5 shadow-[0_4px_16px_rgba(28,20,16,0.04)] sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A776C]">
                  {card.label}
                </p>
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 truncate text-xl font-bold tabular-nums tracking-tight text-[#1C1410] sm:text-2xl">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-[#6B5A50] sm:text-xs">{card.hint}</p>
              {card.delta && DeltaIcon ? (
                <p
                  className={`mt-2 inline-flex items-center gap-1 text-[11px] font-semibold ${
                    card.delta.tone === "up"
                      ? "text-[#2F6B4F]"
                      : card.delta.tone === "down"
                        ? "text-red-700"
                        : "text-[#8A776C]"
                  }`}
                >
                  <DeltaIcon className="h-3.5 w-3.5" />
                  {card.delta.label}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <AnalyticsBoard data={data} />
    </div>
  );
}
