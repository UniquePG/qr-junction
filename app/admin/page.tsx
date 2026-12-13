"use client";

import DashboardMap from "@/components/DashboardMap";
import DashboardTimeFilter from "@/components/DashboardTimeFilter";
import {
  AdminCard,
  AdminLink,
  AdminLoading,
  AdminSection,
  AdminStatCard,
} from "@/components/admin/AdminUI";
import { adminService } from "@/lib/api";
import React, { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#0046a1", "#001B50", "#f59e0b", "#10b981", "#ef4444", "#0ea5e9", "#14b8a6"];
const SUITE_COLORS = ["#F5D78E", "#9DB7E8", "#7DD3C0", "#F2A77A", "#C4B5FD", "#86EFAC"];

type OverviewResponse = {
  stats: {
    totalUsers: number;
    newUsers: number;
    totalQrs: number;
    newQrs: number;
    totalScans: number;
    uniqueVisitors: number;
    reviewQrs: number;
    reviewResponses: number;
    avgRating: number;
    restaurants: number;
    menus: number;
    tables: number;
    leads: number;
    conversions: number;
    guestGenerations: number;
    guestDownloads: number;
    guestSessions: number;
  };
  suite: {
    restaurants: number;
    newRestaurants: number;
    menus: number;
    menuItems: number;
    tables: number;
    orderingEnabled: number;
    deliveryEnabled: number;
    callWaiterEnabled: number;
    itemReviewsEnabled: number;
    overallReviewsEnabled: number;
    menuItemSuggestionsEnabled: number;
    orders: number;
    dineInOrders: number;
    deliveryOrders: number;
    servedOrders: number;
    rejectedOrders: number;
    activeOrders: number;
    orderGMV: number;
    waiterRequests: number;
    dishReviews: number;
    experienceReviews: number;
    featureUnlocks: Array<{ key: string; label: string; count: number; pct: number }>;
    ordersByDay: Array<{ date: string; orders: number }>;
    ordersByChannel: Array<{ channel: string; count: number }>;
    ordersByStatus: Array<{ status: string; count: number }>;
    themeMix: Array<{ theme: string; count: number }>;
    topRestaurants: Array<{ id: number; name: string; orders: number; gmv: number }>;
  };
  charts: {
    usersByDay: Array<{ date: string; users: number }>;
    qrsByDay: Array<{ date: string; type: string; count: number }>;
    scansByDay: Array<{ date: string; scans: number }>;
    qrTypes: Array<{ type: string; count: number }>;
    devices: Array<{ device: string; count: number }>;
    countries: Array<{ country: string; count: number }>;
    cities: Array<{ city: string; count: number }>;
    guestByDay: Array<{ date: string; guests: number }>;
    guestTypes: Array<{ type: string; count: number }>;
    guestSources: Array<{ source: string; count: number }>;
    scanPoints: Array<{ lat: number; lng: number; city: string; country: string; count: number }>;
  };
};

function formatNumber(value: number) {
  return value.toLocaleString("en-IN");
}

function formatMoney(value: number) {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function EmptyChart({ message = "No data in this range" }: { message?: string }) {
  return (
    <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
      {message}
    </div>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState("Last 7 Days");

  const load = async (start?: Date | null, end?: Date | null) => {
    setLoading(true);
    try {
      const query: Record<string, string> = {};
      if (start === null && end === null) query.range = "all";
      if (start) query.startDate = start.toISOString();
      if (end) query.endDate = end.toISOString();
      const json = await adminService.overview<OverviewResponse>(query);
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const qrTrend = useMemo(() => {
    const map = new Map<string, Record<string, string | number>>();
    data?.charts.qrsByDay.forEach((row) => {
      const current = map.get(row.date) || { date: row.date, total: 0 };
      current[row.type] = Number(current[row.type] || 0) + row.count;
      current.total = Number(current.total || 0) + row.count;
      map.set(row.date, current);
    });
    return Array.from(map.values());
  }, [data]);

  const qrTypes = useMemo(() => {
    const types = new Set<string>();
    data?.charts.qrsByDay.forEach((row) => types.add(row.type));
    return Array.from(types);
  }, [data]);

  const suite = data?.suite;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Admin command center
          </p>
          <h1 className="mt-1 text-2xl font-black text-[#001B50]">Platform overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Restaurant Suite first — then QR, guests, and geography for {label.toLowerCase()}.
          </p>
        </div>
        <DashboardTimeFilter
          onFilterChange={(start, end, nextLabel) => {
            setLabel(nextLabel);
            load(start, end);
          }}
        />
      </div>

      {loading && !data ? (
        <AdminLoading />
      ) : !data || !suite ? (
        <p className="text-sm text-slate-500">Could not load admin analytics.</p>
      ) : (
        <div className={`space-y-8 ${loading ? "opacity-60" : ""}`}>
          {/* Restaurant Suite hero */}
          <AdminSection
            tone="suite"
            title="Restaurant Suite"
            description="Your core product — restaurants live on the floor, unlocks, orders, and menu themes."
            action={
              <AdminLink href="/admin/restaurants">
                <span className="text-sm font-semibold text-[#F5D78E] hover:underline">
                  View restaurants →
                </span>
              </AdminLink>
            }
          >
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <AdminStatCard
                accent="soft"
                label="Restaurants"
                value={formatNumber(suite.restaurants)}
                hint={`${formatNumber(suite.newRestaurants)} new in range`}
                href="/admin/restaurants"
              />
              <AdminStatCard
                accent="soft"
                label="Menus · items"
                value={formatNumber(suite.menus)}
                hint={`${formatNumber(suite.menuItems)} dishes · ${formatNumber(suite.tables)} tables`}
              />
              <AdminStatCard
                accent="soft"
                label="Orders in range"
                value={formatNumber(suite.orders)}
                hint={`${formatNumber(suite.activeOrders)} live · ${formatNumber(suite.servedOrders)} completed`}
              />
              <AdminStatCard
                accent="soft"
                label="Order GMV"
                value={formatMoney(suite.orderGMV)}
                hint={`${formatNumber(suite.dineInOrders)} dine-in · ${formatNumber(suite.deliveryOrders)} delivery`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <AdminStatCard
                accent="soft"
                label="Ordering unlocked"
                value={`${suite.orderingEnabled}`}
                hint={`${suite.featureUnlocks.find((f) => f.key === "ordering")?.pct ?? 0}% of restaurants`}
              />
              <AdminStatCard
                accent="soft"
                label="Delivery unlocked"
                value={`${suite.deliveryEnabled}`}
                hint={`${suite.featureUnlocks.find((f) => f.key === "delivery")?.pct ?? 0}% of restaurants`}
              />
              <AdminStatCard
                accent="soft"
                label="Waiter calls"
                value={formatNumber(suite.waiterRequests)}
                hint={`${suite.callWaiterEnabled} restaurants unlocked`}
              />
              <AdminStatCard
                accent="soft"
                label="Suite reviews"
                value={formatNumber(suite.dishReviews + suite.experienceReviews)}
                hint={`${formatNumber(suite.dishReviews)} dish · ${formatNumber(suite.experienceReviews)} visit`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <AdminCard title="Orders by day" tone="suite">
                {suite.ordersByDay.length ? (
                  <ChartArea
                    data={suite.ordersByDay}
                    dataKey="orders"
                    color="#F5D78E"
                    dark
                  />
                ) : (
                  <EmptyChart message="No orders in this range" />
                )}
              </AdminCard>
              <AdminCard title="Feature unlock adoption" tone="suite">
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={suite.featureUnlocks} layout="vertical" margin={{ left: 8, right: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#9DB7E8" }} unit="%" />
                      <YAxis
                        type="category"
                        dataKey="label"
                        width={110}
                        tick={{ fontSize: 11, fill: "#E8EEF8" }}
                      />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Unlocked"]}
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #cbd5e1",
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                        {suite.featureUnlocks.map((entry, index) => (
                          <Cell key={entry.key} fill={SUITE_COLORS[index % SUITE_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </AdminCard>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <AdminCard title="Channel mix" tone="suite">
                {suite.ordersByChannel.length ? (
                  <PieBlock
                    data={suite.ordersByChannel.map((row) => ({
                      name: row.channel,
                      value: row.count,
                    }))}
                    colors={SUITE_COLORS}
                    dark
                  />
                ) : (
                  <EmptyChart />
                )}
              </AdminCard>
              <AdminCard title="Order status funnel" tone="suite">
                {suite.ordersByStatus.length ? (
                  <BarBlock
                    data={suite.ordersByStatus}
                    dataKey="status"
                    dark
                    fill="#9DB7E8"
                  />
                ) : (
                  <EmptyChart />
                )}
              </AdminCard>
              <AdminCard title="Menu theme mix" tone="suite">
                {suite.themeMix.length ? (
                  <PieBlock
                    data={suite.themeMix.map((row) => ({
                      name: row.theme,
                      value: row.count,
                    }))}
                    colors={SUITE_COLORS}
                    dark
                  />
                ) : (
                  <EmptyChart />
                )}
              </AdminCard>
            </div>

            <AdminCard
              title="Top restaurants by orders"
              tone="suite"
              action={
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                  In selected range
                </span>
              }
            >
              {suite.topRestaurants.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                        <th className="py-2 pr-4 font-bold">Restaurant</th>
                        <th className="py-2 pr-4 font-bold">Orders</th>
                        <th className="py-2 pr-4 font-bold">GMV</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {suite.topRestaurants.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2.5 pr-4">
                            <AdminLink href={`/admin/restaurants/${row.id}`}>
                              <span className="font-semibold text-[#F5D78E] hover:underline">
                                {row.name}
                              </span>
                            </AdminLink>
                          </td>
                          <td className="py-2.5 pr-4 tabular-nums text-white/90">
                            {formatNumber(row.orders)}
                          </td>
                          <td className="py-2.5 pr-4 tabular-nums text-white/90">
                            {formatMoney(row.gmv)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-6 text-center text-sm text-white/50">
                  No restaurant orders in this range yet.
                </p>
              )}
            </AdminCard>
          </AdminSection>

          {/* Platform pulse */}
          <AdminSection
            title="Platform pulse"
            description="Core QR Junction growth signals outside the restaurant floor."
          >
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <AdminStatCard
                label="All users"
                value={formatNumber(data.stats.totalUsers)}
                hint={`${formatNumber(data.stats.newUsers)} new in range`}
                href="/admin/users"
              />
              <AdminStatCard
                label="QR codes"
                value={formatNumber(data.stats.totalQrs)}
                hint={`${formatNumber(data.stats.newQrs)} created in range`}
                href="/admin/qrs"
              />
              <AdminStatCard
                label="Total scans"
                value={formatNumber(data.stats.totalScans)}
                hint={`${formatNumber(data.stats.uniqueVisitors)} unique visitors`}
                href="/admin/scans"
              />
              <AdminStatCard
                label="Review responses"
                value={formatNumber(data.stats.reviewResponses)}
                hint={`Avg ${data.stats.avgRating.toFixed(1)} / 5 · ${formatNumber(data.stats.reviewQrs)} review QRs`}
                href="/admin/reviews"
              />
              <AdminStatCard
                label="Leads"
                value={formatNumber(data.stats.leads)}
                href="/admin/leads"
              />
              <AdminStatCard
                label="Conversions"
                value={formatNumber(data.stats.conversions)}
              />
              <AdminStatCard
                label="Guest QR gens"
                value={formatNumber(data.stats.guestGenerations)}
                hint={`${formatNumber(data.stats.guestSessions)} anonymous sessions`}
                href="/admin/guests"
              />
              <AdminStatCard
                label="Guest downloads"
                value={formatNumber(data.stats.guestDownloads)}
              />
            </div>
          </AdminSection>

          {/* QR & guest analytics */}
          <AdminSection
            title="QR & guest analytics"
            description="Creation, scan behaviour, and anonymous guest QR activity."
          >
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <AdminCard title="New users by day">
                <ChartArea data={data.charts.usersByDay} dataKey="users" color="#0046a1" />
              </AdminCard>
              <AdminCard title="QR codes generated by day">
                <div className="h-[260px]">
                  {qrTrend.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={qrTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        {qrTypes.map((type, index) => (
                          <Bar
                            key={type}
                            dataKey={type}
                            stackId="qr"
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart />
                  )}
                </div>
              </AdminCard>
              <AdminCard title="Scans by day">
                <ChartArea data={data.charts.scansByDay} dataKey="scans" color="#f59e0b" />
              </AdminCard>
              <AdminCard title="Guest generations by day">
                <ChartArea
                  data={data.charts.guestByDay || []}
                  dataKey="guests"
                  color="#0ea5e9"
                />
              </AdminCard>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <AdminCard title="QR type mix">
                <PieBlock
                  data={data.charts.qrTypes.map((item) => ({
                    name: item.type,
                    value: item.count,
                  }))}
                />
              </AdminCard>
              <AdminCard title="Device mix">
                <PieBlock
                  data={data.charts.devices.map((item) => ({
                    name: item.device,
                    value: item.count,
                  }))}
                />
              </AdminCard>
              <AdminCard title="Guest QR types">
                <PieBlock
                  data={(data.charts.guestTypes || []).map((item) => ({
                    name: item.type,
                    value: item.count,
                  }))}
                />
              </AdminCard>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <AdminCard title="Guest sources">
                <BarBlock data={data.charts.guestSources || []} dataKey="source" />
              </AdminCard>
              <AdminCard title="Rejected / completed snapshot">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Completed plates
                    </p>
                    <p className="mt-2 text-2xl font-black text-[#001B50]">
                      {formatNumber(suite.servedOrders)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Rejected
                    </p>
                    <p className="mt-2 text-2xl font-black text-[#001B50]">
                      {formatNumber(suite.rejectedOrders)}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Suggestions unlocked
                    </p>
                    <p className="mt-2 text-2xl font-black text-[#001B50]">
                      {formatNumber(suite.menuItemSuggestionsEnabled)}
                      <span className="ml-2 text-sm font-semibold text-slate-500">
                        restaurants
                      </span>
                    </p>
                  </div>
                </div>
              </AdminCard>
            </div>
          </AdminSection>

          {/* Geography */}
          <AdminSection
            title="Geography"
            description="Where scans are coming from across the platform."
          >
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <AdminCard title="Scan countries">
                <BarBlock data={data.charts.countries} dataKey="country" />
              </AdminCard>
              <AdminCard title="Scan cities">
                <BarBlock data={data.charts.cities} dataKey="city" />
              </AdminCard>
              <AdminCard title="Scan locations">
                <div className="min-h-[260px]">
                  <DashboardMap scanPoints={data.charts.scanPoints} />
                </div>
              </AdminCard>
            </div>
          </AdminSection>
        </div>
      )}
    </div>
  );
}

function ChartArea({
  data,
  dataKey,
  color,
  dark = false,
}: {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  color: string;
  dark?: boolean;
}) {
  if (!data.length) return <EmptyChart />;
  return (
    <div className="h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={dark ? "rgba(255,255,255,0.08)" : "#e2e8f0"}
          />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: dark ? "#9DB7E8" : undefined }}
          />
          <YAxis tick={{ fontSize: 11, fill: dark ? "#9DB7E8" : undefined }} />
          <Tooltip />
          <Area type="monotone" dataKey={dataKey} stroke={color} fill={color} fillOpacity={0.18} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function BarBlock({
  data,
  dataKey,
  dark = false,
  fill = "#0046a1",
}: {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  dark?: boolean;
  fill?: string;
}) {
  if (!data.length) return <EmptyChart />;
  return (
    <div className="h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={dark ? "rgba(255,255,255,0.08)" : "#e2e8f0"}
          />
          <XAxis
            dataKey={dataKey}
            tick={{ fontSize: 11, fill: dark ? "#9DB7E8" : undefined }}
          />
          <YAxis tick={{ fontSize: 11, fill: dark ? "#9DB7E8" : undefined }} />
          <Tooltip />
          <Bar dataKey="count" fill={fill} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function PieBlock({
  data,
  colors = COLORS,
  dark = false,
}: {
  data: Array<{ name: string; value: number }>;
  colors?: string[];
  dark?: boolean;
}) {
  if (!data.length) return <EmptyChart />;
  return (
    <div className="h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend
            wrapperStyle={{
              fontSize: 11,
              color: dark ? "#E8EEF8" : undefined,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
