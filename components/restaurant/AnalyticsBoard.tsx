"use client";

import Link from "next/link";
import { money } from "@/components/restaurant/FloorCharts";
import {
  ArrowRight,
  Ban,
  MessageSquareHeart,
  Percent,
  Sparkles,
  Star,
  Timer,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type RestaurantAnalytics = {
  restaurant: {
    currency: string;
    orderingEnabled: boolean;
    acceptingOrders?: boolean;
    orderingEffective?: boolean;
    orderingReason?: string | null;
  };
  range: { bucket: "hour" | "day" | "week" };
  summary: {
    sales: number;
    orders: number;
    average: number;
    customers: number;
    scans: number;
    guests: number;
    paid: number;
    unpaid: number;
    rejectedOrders: number;
    rejectedSales: number;
    firstTime: number;
    returning: number;
    items: number;
    avgMinutes: number;
    served: number;
    previous?: { sales: number; orders: number; scans: number } | null;
  };
  conversion?: {
    scanToOrder: number;
    guestToOrder: number;
    itemsPerOrder: number;
    rejectRate: number;
  };
  reviews?: {
    experienceCount: number;
    dishCount: number;
    experienceAvg: number;
    dishAvg: number;
    overallAvg: number;
    overallCount: number;
    lowExperience: number;
    lowDish: number;
    distribution: { star: number; count: number }[];
    attentionDishes: { id: number; name: string; image: string | null; avg: number; count: number }[];
  };
  suggestions?: {
    impressions: number;
    adds: number;
    dismisses: number;
    ctr: number;
    topPairs: {
      sourceItemId: number;
      suggestedItemId: number;
      sourceName: string;
      suggestedName: string;
      impressions: number;
      adds: number;
      ctr: number;
    }[];
  };
  offers?: {
    activeCount: number;
    catalogActive: number;
    ordersWithOffer: number;
    discountTotal: number;
    offerSales: number;
    attachRate: number;
    active: {
      id: number;
      title: string;
      type: string;
      badgeLabel: string | null;
      endsAt: string | null;
    }[];
    top: {
      offerId: number;
      title: string;
      type: string;
      redemptions: number;
      discount: number;
    }[];
  };
  serviceDesk?: {
    waiterCalls: number;
    pendingCalls: number;
    avgAckMinutes: number;
  };
  series: { label: string; sales: number; orders: number; scans: number }[];
  weekdays: { label: string; orders: number; sales: number }[];
  hours: { label: string; orders: number; sales: number }[];
  service: { label: string; count: number }[];
  categories: { name: string; quantity: number; sales: number }[];
  dishes: { name: string; quantity: number; sales: number }[];
  diet: { name: string; quantity: number; sales: number }[];
  places: { name: string; scans: number; orders: number; sales: number }[];
};

const DIET_COLOR: Record<string, string> = {
  Veg: "#2F6B4F",
  "Non-veg": "#C4622D",
  Other: "#C4B5A8",
};

function compact(value: number) {
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return String(Math.round(value));
}

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function Tip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
  currency: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="max-w-[220px] rounded-xl border border-[#E7DDD2] bg-white px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-[#1C1410]">{label}</p>
      {payload.map((item) => (
        <p key={item.name} className="mt-1 text-[#6B5A50]">
          {item.name}: {item.name === "Sales" ? money(currency, Number(item.value || 0)) : item.value}
        </p>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-[#8A776C]">{text}</p>;
}

function SectionHeader({
  eyebrow,
  title,
  note,
  href,
  hrefLabel,
}: {
  eyebrow: string;
  title: string;
  note?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A4E28]">{eyebrow}</p>
        <h3 className="mt-1 text-lg font-bold tracking-tight text-[#1C1410]">{title}</h3>
        {note ? <p className="mt-1 text-sm text-[#6B5A50]">{note}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#C4622D] no-underline hover:text-[#9A4E28]"
        >
          {hrefLabel || "Open"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function Panel({
  title,
  note,
  children,
  className = "",
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-[1.35rem] border border-[#E7DDD2] bg-white p-4 shadow-[0_8px_24px_rgba(28,20,16,0.03)] sm:p-5 ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-sm font-semibold text-[#1C1410]">{title}</h4>
        {note ? <p className="text-[11px] text-[#8A776C]">{note}</p> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Star;
  label: string;
  value: string;
  hint: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E8D5C4]/80 bg-gradient-to-br from-white to-[#FFFBF7] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A776C]">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums tracking-tight text-[#1C1410]">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-[#6B5A50]">{hint}</p>
    </div>
  );
}

function Bars({
  rows,
  currency,
  primary,
  caption,
}: {
  rows: { name: string; primary: number; sales: number }[];
  currency: string;
  primary: (row: { primary: number }) => string;
  caption: string;
}) {
  const max = rows[0]?.primary || 1;
  if (!rows.length) return <Empty text={caption} />;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.name} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-[#1C1410]">{row.name}</span>
            <span className="shrink-0 tabular-nums text-[#6B5A50]">{primary(row)}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F3EBE3]">
            <div
              className="h-full rounded-full bg-[#C4622D]"
              style={{ width: `${Math.max(6, Math.round((row.primary / max) * 100))}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-[#8A776C]">{money(currency, row.sales)}</p>
        </li>
      ))}
    </ul>
  );
}

function StarBars({ distribution }: { distribution: { star: number; count: number }[] }) {
  const max = Math.max(1, ...distribution.map((row) => row.count));
  const total = distribution.reduce((sum, row) => sum + row.count, 0);
  if (!total) return <Empty text="No restaurant reviews in this range." />;
  return (
    <ul className="space-y-2.5">
      {[5, 4, 3, 2, 1].map((star) => {
        const count = distribution.find((row) => row.star === star)?.count || 0;
        return (
          <li key={star} className="grid grid-cols-[2rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-sm">
            <span className="tabular-nums text-[#6B5A50]">{star}★</span>
            <div className="h-2 overflow-hidden rounded-full bg-[#F3EBE3]">
              <div
                className="h-full rounded-full bg-[#C4622D]"
                style={{ width: `${Math.round((count / max) * 100)}%` }}
              />
            </div>
            <span className="text-right tabular-nums text-[#1C1410]">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function AnalyticsBoard({ data }: { data: RestaurantAnalytics }) {
  const currency = data.restaurant.currency;
  const trend = data.series.some((point) => point.sales > 0 || point.orders > 0 || point.scans > 0);
  const weekdayLive = data.weekdays.some((day) => day.orders > 0);
  const hourLive = data.hours.some((hour) => hour.orders > 0);
  const dietTotal = data.diet.reduce((sum, row) => sum + row.quantity, 0);
  const reviews = data.reviews;
  const suggestions = data.suggestions;
  const offers = data.offers;
  const conversion = data.conversion;
  const serviceDesk = data.serviceDesk;

  return (
    <div className="space-y-8">
      {(conversion || serviceDesk) && (
        <section className="space-y-3">
          <SectionHeader
            eyebrow="Signals"
            title="Decision snapshot"
            note="Quick ratios that help you spot friction and opportunity"
          />
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <MetricTile
              icon={TrendingUp}
              label="Scan → order"
              value={pct(conversion?.scanToOrder || 0)}
              hint={
                data.summary.scans
                  ? `${data.summary.orders} orders from ${data.summary.scans} scans`
                  : "No scans in this range"
              }
              tone="bg-[#FFF1E8] text-[#C4622D]"
            />
            <MetricTile
              icon={Sparkles}
              label="Items / order"
              value={
                conversion?.itemsPerOrder
                  ? conversion.itemsPerOrder.toFixed(conversion.itemsPerOrder % 1 === 0 ? 0 : 1)
                  : "—"
              }
              hint="Higher often means better upsells"
              tone="bg-[#E8F5EE] text-[#2F6B4F]"
            />
            <MetricTile
              icon={Ban}
              label="Reject rate"
              value={pct(conversion?.rejectRate || 0)}
              hint={
                data.summary.rejectedOrders
                  ? `${data.summary.rejectedOrders} turned away · ${money(currency, data.summary.rejectedSales)}`
                  : "No rejected orders"
              }
              tone="bg-red-50 text-red-700"
            />
            <MetricTile
              icon={Timer}
              label="Waiter calls"
              value={String(serviceDesk?.waiterCalls || 0)}
              hint={
                serviceDesk?.waiterCalls
                  ? `${serviceDesk.pendingCalls} pending · ${serviceDesk.avgAckMinutes || "—"} min avg ack`
                  : "No waiter calls in this range"
              }
              tone="bg-[#F3E5DA] text-[#8A5A3A]"
            />
          </div>
        </section>
      )}

      <section className="space-y-3">
        <SectionHeader
          eyebrow="Sales pulse"
          title="How revenue moved"
          note="Track demand by day, hour, and service pace"
        />

        <Panel
          title="Sales through the range"
          note={
            data.range.bucket === "hour" ? "By hour" : data.range.bucket === "week" ? "By week" : "By day"
          }
        >
          {trend ? (
            <div className="h-[220px] w-full min-w-0 sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data.series} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#F0E6DC" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#8A776C", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={28}
                  />
                  <YAxis
                    yAxisId="sales"
                    tickFormatter={compact}
                    tick={{ fill: "#8A776C", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                  />
                  <YAxis
                    yAxisId="orders"
                    orientation="right"
                    allowDecimals={false}
                    tick={{ fill: "#8A776C", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={24}
                  />
                  <Tooltip content={<Tip currency={currency} />} />
                  <Bar
                    yAxisId="sales"
                    dataKey="sales"
                    name="Sales"
                    fill="#C4622D"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Line
                    yAxisId="orders"
                    dataKey="orders"
                    name="Orders"
                    stroke="#1C1410"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty text="No sales in this range." />
          )}
        </Panel>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel title="Day of the week" note="India time">
            {weekdayLive ? (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.weekdays} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#F0E6DC" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#8A776C", fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis
                      tickFormatter={compact}
                      tick={{ fill: "#8A776C", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={36}
                    />
                    <Tooltip content={<Tip currency={currency} />} />
                    <Bar dataKey="sales" name="Sales" fill="#1C1410" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty text="No orders in this range." />
            )}
          </Panel>
          <Panel title="When orders arrive" note="India time">
            {hourLive ? (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.hours} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#F0E6DC" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#8A776C", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={3}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#8A776C", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={28}
                    />
                    <Tooltip content={<Tip currency={currency} />} />
                    <Bar dataKey="orders" name="Orders" fill="#C4622D" radius={[4, 4, 0, 0]} maxBarSize={16} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty text="No orders in this range." />
            )}
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel title="How long plates took" note="Placed until served">
            {data.service.length ? (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.service} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#F0E6DC" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#8A776C", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#8A776C", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={28}
                    />
                    <Tooltip content={<Tip currency={currency} />} />
                    <Bar dataKey="count" name="Plates" fill="#1C1410" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty text="Service time shows once plates are marked served." />
            )}
          </Panel>
          <Panel title="Veg and non-veg">
            {dietTotal ? (
              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                <div className="mx-auto h-[160px] w-full max-w-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.diet} dataKey="quantity" nameKey="name" innerRadius={42} outerRadius={64} stroke="none">
                        {data.diet.map((slice) => (
                          <Cell key={slice.name} fill={DIET_COLOR[slice.name] || "#C4B5A8"} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="space-y-2">
                  {data.diet.map((slice) => (
                    <li key={slice.name} className="flex min-w-0 items-center justify-between gap-3 text-sm">
                      <span className="inline-flex min-w-0 items-center gap-2 text-[#1C1410]">
                        <i
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: DIET_COLOR[slice.name] || "#C4B5A8" }}
                        />
                        <span className="truncate">{slice.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-[#6B5A50]">
                        {slice.quantity} · {money(currency, slice.sales)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Empty text="No dishes sold in this range." />
            )}
          </Panel>
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader
          eyebrow="Guest feedback"
          title="Reviews that need attention"
          note="Protect reputation with clear experience and dish signals"
          href="/dashboard/restaurant/reviews"
          hrefLabel="All reviews"
        />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <MetricTile
            icon={Star}
            label="Overall"
            value={reviews?.overallCount ? reviews.overallAvg.toFixed(1) : "—"}
            hint={
              reviews?.overallCount
                ? `${reviews.overallCount} ratings in range`
                : "No reviews in this range"
            }
            tone="bg-[#FFF6E0] text-[#9A6B12]"
          />
          <MetricTile
            icon={MessageSquareHeart}
            label="Experience"
            value={reviews?.experienceCount ? reviews.experienceAvg.toFixed(1) : "—"}
            hint={
              reviews?.experienceCount
                ? `${reviews.experienceCount} visit reviews · ${reviews.lowExperience} low`
                : "No visit reviews"
            }
            tone="bg-[#FFF1E8] text-[#C4622D]"
          />
          <MetricTile
            icon={Star}
            label="Dish ratings"
            value={reviews?.dishCount ? reviews.dishAvg.toFixed(1) : "—"}
            hint={
              reviews?.dishCount
                ? `${reviews.dishCount} dish reviews · ${reviews.lowDish} low`
                : "No dish reviews"
            }
            tone="bg-[#E8F5EE] text-[#2F6B4F]"
          />
          <MetricTile
            icon={Ban}
            label="Watch list"
            value={String(reviews?.attentionDishes.length || 0)}
            hint="Dishes averaging under 4★"
            tone="bg-[#F3E5DA] text-[#8A5A3A]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel title="Experience star mix" note="Restaurant reviews">
            <StarBars distribution={reviews?.distribution || []} />
          </Panel>
          <Panel title="Dishes to improve" note="Avg under 4★">
            {reviews?.attentionDishes?.length ? (
              <ul className="space-y-3">
                {reviews.attentionDishes.map((dish) => (
                  <li
                    key={dish.id}
                    className="flex items-center gap-3 border-b border-[#F3EBE3] pb-3 last:border-0 last:pb-0"
                  >
                    <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[#F3E5DA] ring-1 ring-[#E8D9CC]">
                      {dish.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={dish.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-[#9A4E28]">
                          {dish.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1C1410]">{dish.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#6B5A50]">
                        {dish.avg.toFixed(1)}★ · {dish.count} review{dish.count === 1 ? "" : "s"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text="No underperforming dishes in this range." />
            )}
          </Panel>
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader
          eyebrow="Upsells"
          title="Item suggestion performance"
          note="See which pairings guests notice and actually add"
          href="/dashboard/restaurant/suggestions"
          hrefLabel="Suggestion report"
        />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <MetricTile
            icon={Sparkles}
            label="Shown"
            value={(suggestions?.impressions || 0).toLocaleString()}
            hint="Suggestion impressions"
            tone="bg-[#FFF1E8] text-[#C4622D]"
          />
          <MetricTile
            icon={TrendingUp}
            label="Added"
            value={(suggestions?.adds || 0).toLocaleString()}
            hint="Taken from suggestion rails"
            tone="bg-[#E8F5EE] text-[#2F6B4F]"
          />
          <MetricTile
            icon={Percent}
            label="CTR"
            value={pct(suggestions?.ctr || 0)}
            hint="Adds ÷ impressions"
            tone="bg-[#FFF6E0] text-[#9A6B12]"
          />
          <MetricTile
            icon={Ban}
            label="Dismissed"
            value={(suggestions?.dismisses || 0).toLocaleString()}
            hint="Guests skipped the pairing"
            tone="bg-[#F3E5DA] text-[#8A5A3A]"
          />
        </div>
        <Panel title="Top converting pairs" note="Best add rate in this range">
          {suggestions?.topPairs?.length ? (
            <ul className="space-y-3">
              {suggestions.topPairs.map((pair) => (
                <li
                  key={`${pair.sourceItemId}:${pair.suggestedItemId}`}
                  className="min-w-0 border-b border-[#F3EBE3] pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="min-w-0 text-sm font-semibold text-[#1C1410]">
                      {pair.sourceName}
                      <span className="mx-1.5 font-normal text-[#C4622D]">→</span>
                      {pair.suggestedName}
                    </p>
                    <span className="rounded-full bg-[#F6F1EA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#1C1410]">
                      {pct(pair.ctr)} CTR
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#6B5A50]">
                    {pair.impressions} shown · {pair.adds} added
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text="No suggestion activity in this range yet." />
          )}
        </Panel>
      </section>

      <section className="space-y-3">
        <SectionHeader
          eyebrow="Promotions"
          title="Offer performance"
          note="Track active promos and what they actually cost vs drive"
          href="/dashboard/restaurant/offers"
          hrefLabel="Manage offers"
        />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <MetricTile
            icon={Percent}
            label="Live offers"
            value={String(offers?.activeCount || 0)}
            hint={
              offers?.catalogActive
                ? `${offers.catalogActive} marked active in catalog`
                : "No active offers"
            }
            tone="bg-[#FFF1E8] text-[#C4622D]"
          />
          <MetricTile
            icon={TrendingUp}
            label="Orders with offer"
            value={String(offers?.ordersWithOffer || 0)}
            hint={`${pct(offers?.attachRate || 0)} of orders used a promo`}
            tone="bg-[#E8F5EE] text-[#2F6B4F]"
          />
          <MetricTile
            icon={Sparkles}
            label="Discount given"
            value={money(currency, offers?.discountTotal || 0)}
            hint="Total promo value in range"
            tone="bg-[#FFF6E0] text-[#9A6B12]"
          />
          <MetricTile
            icon={MessageSquareHeart}
            label="Offer sales"
            value={money(currency, offers?.offerSales || 0)}
            hint="Revenue on discounted orders"
            tone="bg-[#F3E5DA] text-[#8A5A3A]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel title="Running now" note="Currently live">
            {offers?.active?.length ? (
              <ul className="space-y-3">
                {offers.active.map((offer) => (
                  <li
                    key={offer.id}
                    className="flex items-start justify-between gap-3 border-b border-[#F3EBE3] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1410]">{offer.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#6B5A50]">
                        {offer.type.replaceAll("_", " ")}
                        {offer.badgeLabel ? ` · ${offer.badgeLabel}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#E8F5EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2F6B4F]">
                      Live
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text="No offers are live right now." />
            )}
          </Panel>
          <Panel title="Top redeemed offers" note="By redemptions">
            {offers?.top?.length ? (
              <Bars
                currency={currency}
                caption="No offer redemptions in this range."
                rows={offers.top.map((row) => ({
                  name: row.title,
                  primary: row.redemptions,
                  sales: row.discount,
                }))}
                primary={(row) => `${row.primary} uses`}
              />
            ) : (
              <Empty text="No offer redemptions in this range." />
            )}
          </Panel>
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeader
          eyebrow="Menu & floor"
          title="What sells and where"
          note="Category mix, bestsellers, and table-level activity"
        />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel title="Categories">
            <Bars
              currency={currency}
              caption="No category sales in this range."
              rows={data.categories.map((row) => ({
                name: row.name,
                primary: row.quantity,
                sales: row.sales,
              }))}
              primary={(row) => `${row.primary} sold`}
            />
          </Panel>
          <Panel title="Dishes">
            <Bars
              currency={currency}
              caption="No dishes sold in this range."
              rows={data.dishes.map((row) => ({
                name: row.name,
                primary: row.quantity,
                sales: row.sales,
              }))}
              primary={(row) => `${row.primary} sold`}
            />
          </Panel>
        </div>

        <Panel title="Tables, menu & delivery QR" note="Scans beside what was ordered">
          {data.places.length ? (
            <ul className="space-y-3">
              {data.places.map((place) => (
                <li
                  key={place.name}
                  className="min-w-0 border-b border-[#F3EBE3] pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-sm font-medium text-[#1C1410]">{place.name}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-[#1C1410]">
                      {money(currency, place.sales)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#6B5A50]">
                    {place.scans} scans · {place.orders} orders
                    {place.orders > 0 ? ` · ${money(currency, place.sales / place.orders)} average` : ""}
                    {place.scans > 0
                      ? ` · ${pct(place.orders / place.scans)} conversion`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text="No table, menu, or delivery activity in this range." />
          )}
        </Panel>
      </section>
    </div>
  );
}
