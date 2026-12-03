"use client";

import { DishReviewsSidebar } from "@/components/restaurant/DishReviewsSidebar";
import { restaurantService } from "@/lib/api";
import { toast } from "@/lib/toast";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquareText,
  Phone,
  Search,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Bucket = { star: number; count: number };

type ExperienceReview = {
  id: number;
  rating: number;
  feedback: string;
  sentiment?: string | null;
  urgency?: string | null;
  aiReply?: string | null;
  guestName?: string | null;
  guestPhone?: string | null;
  tableNumber?: string | null;
  orderPublicId?: string | null;
  createdAt: string;
};

type DishReview = {
  id: number;
  itemName: string;
  menuItemId?: number | null;
  variantLabel?: string | null;
  rating: number;
  feedback: string;
  sentiment?: string | null;
  guestName?: string | null;
  tableNumber?: string | null;
  orderPublicId?: string | null;
  createdAt: string;
};

type Payload = {
  summary: {
    overallAverage: number | null;
    overallCount: number;
    experienceCount: number;
    dishCount: number;
    dishAverage: number | null;
    insights: {
      executiveSummary?: string;
      strongAreas?: string[];
      attentionAreas?: string[];
      foodRecommendations?: string[];
      serviceRecommendations?: string[];
    } | null;
  };
  distribution: Bucket[];
  dishDistribution: Bucket[];
  topDishes: Array<{ id: number; name: string; ratingAvg: number | null; ratingCount: number }>;
  attentionDishes: Array<{ id: number; name: string; ratingAvg: number | null; ratingCount: number }>;
  trend: Array<{ day: string; avg: number; kind: string }>;
  experience: ExperienceReview[];
  dishes: DishReview[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

type Tab = "overall" | "dish" | "analytics";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function formatDateTime(iso: string) {
  return dateFormat.format(new Date(iso)).replace(/\b(am|pm)\b/i, (match) => match.toUpperCase());
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return "";
}

function initials(name?: string | null) {
  const clean = (name || "").trim();
  if (!clean) return "G";
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function RestaurantReviewsPage() {
  const [tab, setTab] = useState<Tab>("overall");
  const [listScope, setListScope] = useState<"overall" | "dish">("overall");
  const [rating, setRating] = useState(0);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dishId, setDishId] = useState<number | null>(null);
  const listTop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await restaurantService.listReviews({
        scope: listScope,
        rating: rating || undefined,
        q: search || undefined,
        sort,
        page,
      });
      const body = res.data || (await res.json().catch(() => null));
      if (!res.ok) throw new Error(body?.error || "Could not load reviews.");
      setData(body);
      if (body?.page && body.page !== page) setPage(body.page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, [listScope, rating, search, sort, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const trend = useMemo(() => {
    const days = new Map<string, { day: string; overall?: number; dish?: number }>();
    for (const row of data?.trend || []) {
      const current = days.get(row.day) || { day: row.day.slice(5) };
      if (row.kind === "overall") current.overall = row.avg;
      else current.dish = row.avg;
      days.set(row.day, current);
    }
    return [...days.values()];
  }, [data]);

  const chooseTab = (next: Tab) => {
    if (next === tab) return;
    setTab(next);
    if (next === "analytics") return;
    setListScope(next);
    setRating(0);
    setQuery("");
    setSearch("");
    setSort("newest");
    setPage(1);
  };

  const changePage = (next: number) => {
    setPage(next);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearFilters = () => {
    setRating(0);
    setQuery("");
    setSearch("");
    setPage(1);
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      const res = await restaurantService.refreshReviewInsights();
      const body = res.data || (await res.json().catch(() => null));
      if (!res.ok) throw new Error(body?.error || "AI analysis is not available on this plan.");
      setData((current) => (current ? { ...current, summary: { ...current.summary, insights: body.insights } } : current));
      toast.success(body.cached ? "Using the latest analysis." : "Analysis updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not refresh analysis.");
    } finally {
      setRefreshing(false);
    }
  };

  const filtersActive = rating > 0 || search.length > 0;
  const rows = tab === "dish" ? data?.dishes || [] : data?.experience || [];
  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: "overall", label: "Dining experience", count: data?.summary.experienceCount },
    { id: "dish", label: "Dish ratings", count: data?.summary.dishCount },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4622D]">Restaurant</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1C1410]">Reviews</h1>
          <p className="mt-1 text-sm text-[#6B5A50]">What guests say about the restaurant and about each dish.</p>
        </div>
        <div className="flex w-full flex-wrap gap-1 rounded-2xl border border-[#E7DDD2] bg-white p-1 shadow-sm sm:w-auto sm:flex-nowrap sm:rounded-full">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => chooseTab(item.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-none px-3 py-2 text-sm font-semibold transition sm:px-4 ${
                tab === item.id ? "bg-[#1C1410] text-white shadow" : "bg-transparent text-[#6B5A50] hover:text-[#1C1410]"
              }`}
            >
              {item.label}
              {item.count != null ? (
                <span
                  className={`rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                    tab === item.id ? "bg-white/20 text-white" : "bg-[#F6F1EA] text-[#8A5A32]"
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#C4622D]" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <RatingCard
              title="Restaurant experience"
              icon={<MessageSquareText className="h-4 w-4" />}
              average={data?.summary.overallAverage ?? null}
              count={data?.summary.experienceCount || 0}
              unit="dining reviews"
              buckets={data?.distribution || []}
              active={tab === "overall"}
            />
            <RatingCard
              title="Dish ratings"
              icon={<UtensilsCrossed className="h-4 w-4" />}
              average={data?.summary.dishAverage ?? null}
              count={data?.summary.dishCount || 0}
              unit="dish ratings"
              buckets={data?.dishDistribution || []}
              active={tab === "dish"}
            />
          </div>

          {tab !== "analytics" ? (
            <section className="space-y-4" ref={listTop}>
              <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E7DDD2] bg-white p-3">
                <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A08B7C]" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={tab === "dish" ? "Search dish, note or table" : "Search note, guest or table"}
                    className="h-10 w-full rounded-xl border border-[#E7DDD2] bg-[#FFFCFA] pl-9 pr-9 text-sm text-[#1C1410] outline-none transition focus:border-[#C4622D]"
                  />
                  {query ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[#8A7366] hover:bg-[#F6F1EA]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto" role="group" aria-label="Filter by stars">
                  {[0, 5, 4, 3, 2, 1].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        setRating(star);
                        setPage(1);
                      }}
                      className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${
                        rating === star
                          ? "border-[#1C1410] bg-[#1C1410] text-white"
                          : "border-[#E7DDD2] bg-white text-[#1C1410] hover:border-[#C4622D]"
                      }`}
                    >
                      {star === 0 ? (
                        "All"
                      ) : (
                        <>
                          {star}
                          <Star className={`h-3 w-3 ${rating === star ? "fill-[#F0B429] text-[#F0B429]" : "fill-[#C4622D] text-[#C4622D]"}`} />
                        </>
                      )}
                    </button>
                  ))}
                </div>
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort reviews"
                  className="h-10 w-full cursor-pointer rounded-xl border border-[#E7DDD2] bg-white px-3 text-sm font-medium text-[#1C1410] outline-none sm:w-auto"
                >
                  {SORTS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`overflow-hidden rounded-3xl border border-[#E7DDD2] bg-white transition-opacity ${loading ? "opacity-60" : ""}`}>
                {rows.length === 0 ? (
                  <EmptyState scope={tab === "dish" ? "dish" : "overall"} filtered={filtersActive} onClear={clearFilters} />
                ) : tab === "dish" ? (
                  <ul className="divide-y divide-[#F0E8DF]">
                    {(data?.dishes || []).map((review) => (
                      <DishRow key={review.id} review={review} onOpen={setDishId} />
                    ))}
                  </ul>
                ) : (
                  <ul className="divide-y divide-[#F0E8DF]">
                    {(data?.experience || []).map((review) => (
                      <ExperienceRow key={review.id} review={review} />
                    ))}
                  </ul>
                )}
              </div>

              <Pagination
                page={data?.page || page}
                pageSize={data?.pageSize || 10}
                total={data?.total || 0}
                totalPages={data?.totalPages || 1}
                loading={loading}
                noun={tab === "dish" ? "dish ratings" : "reviews"}
                onPage={changePage}
              />
            </section>
          ) : (
            <section className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="h-64 rounded-3xl border border-[#E7DDD2] bg-white p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7366]">Rating trend</p>
                  <ResponsiveContainer width="100%" height="85%">
                    <AreaChart data={trend}>
                      <CartesianGrid stroke="#F0E8DF" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area dataKey="overall" stroke="#C4622D" fill="#C4622D22" name="Experience" />
                      <Area dataKey="dish" stroke="#1C1410" fill="#1C141022" name="Dishes" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-64 rounded-3xl border border-[#E7DDD2] bg-white p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7366]">Experience stars</p>
                  <ResponsiveContainer width="100%" height="85%">
                    <BarChart data={data?.distribution || []}>
                      <CartesianGrid stroke="#F0E8DF" />
                      <XAxis dataKey="star" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#C4622D" radius={6} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <DishList title="Strong dishes" dishes={data?.topDishes || []} onOpen={setDishId} />
                <DishList title="Needs attention" dishes={data?.attentionDishes || []} onOpen={setDishId} />
              </div>
              <div className="rounded-3xl border border-[#E7DDD2] bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1410]">
                    <Sparkles className="h-4 w-4 text-[#C4622D]" /> AI analysis
                  </p>
                  <button type="button" onClick={() => void refresh()} disabled={refreshing} className="cursor-pointer rounded-full border-none bg-[#1C1410] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
                    {refreshing ? "Thinking…" : "Refresh analysis"}
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#2A211C]">{data?.summary.insights?.executiveSummary || "Refresh to summarise what guests are saying."}</p>
                <InsightColumns insights={data?.summary.insights} />
              </div>
            </section>
          )}
        </>
      )}
      {dishId ? <DishReviewsSidebar itemId={dishId} onClose={() => setDishId(null)} /> : null}
    </div>
  );
}

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${star <= Math.round(value) ? "fill-[#F0B429] text-[#D99A12]" : "fill-[#F3EBE1] text-[#E4D7C8]"}`}
        />
      ))}
    </span>
  );
}

function RatingCard({
  title,
  icon,
  average,
  count,
  unit,
  buckets,
  active,
}: {
  title: string;
  icon: React.ReactNode;
  average: number | null;
  count: number;
  unit: string;
  buckets: Bucket[];
  active: boolean;
}) {
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  return (
    <div className={`rounded-3xl border bg-white p-5 transition ${active ? "border-[#C4622D]/50 shadow-[0_8px_24px_rgba(196,98,45,0.08)]" : "border-[#E7DDD2]"}`}>
      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF4EC] text-[#C4622D]">{icon}</span>
        {title}
      </p>
      <div className="mt-3 flex items-center gap-5">
        <div className="shrink-0">
          <p className="text-4xl font-semibold tabular-nums tracking-tight text-[#1C1410]">
            {average ? average.toFixed(1) : "–"}
          </p>
          <div className="mt-1.5">
            <Stars value={average || 0} />
          </div>
          <p className="mt-1.5 text-xs text-[#6B5A50]">
            {count} {unit}
          </p>
        </div>
        <ul className="min-w-0 flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const bucket = buckets.find((item) => item.star === star)?.count || 0;
            return (
              <li key={star} className="flex items-center gap-2 text-[11px] tabular-nums text-[#6B5A50]">
                <span className="w-3 text-right font-semibold">{star}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F3EBE1]">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#F0B429] to-[#C4622D]"
                    style={{ width: `${(bucket / max) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-right">{bucket}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Sentiment({ value }: { value?: string | null }) {
  if (!value) return null;
  const key = value.toLowerCase();
  const tone = key.includes("positive")
    ? "bg-emerald-50 text-emerald-700"
    : key.includes("negative")
      ? "bg-red-50 text-red-700"
      : "bg-[#F6F1EA] text-[#6B5A50]";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${tone}`}>{value}</span>;
}

function WhenStamp({ iso, place }: { iso: string; place: "inline" | "aside" }) {
  const relative = relativeTime(iso);
  const absolute = formatDateTime(iso);
  if (place === "inline") {
    return (
      <div className="mt-1 flex items-baseline justify-between gap-3 sm:hidden">
        <p className="min-w-0 text-[11px] font-semibold tabular-nums text-[#1C1410]">{absolute}</p>
        {relative ? <p className="shrink-0 text-[11px] text-[#8A7366]">{relative}</p> : null}
      </div>
    );
  }
  return (
    <div className="hidden shrink-0 pt-0.5 text-right sm:block">
      <p className="text-xs font-semibold tabular-nums text-[#1C1410]">{absolute}</p>
      {relative ? <p className="mt-0.5 text-[11px] text-[#8A7366]">{relative}</p> : null}
    </div>
  );
}

function MetaChip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-[#F6F1EA] px-1.5 py-0.5 text-[11px] font-medium text-[#6B5A50]">{children}</span>;
}

function ExperienceRow({ review }: { review: ExperienceReview }) {
  const urgent = review.urgency === "High";
  return (
    <li className={`flex gap-3.5 p-4 sm:p-5 ${urgent ? "bg-red-50/40" : ""}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF4EC] text-sm font-bold text-[#C4622D]">
        {initials(review.guestName)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="sm:flex sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 sm:flex-1">
            <p className="text-sm font-semibold leading-snug text-[#1C1410]">{review.guestName || "Guest"}</p>
            <WhenStamp iso={review.createdAt} place="inline" />
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {review.tableNumber ? <MetaChip>{review.tableNumber}</MetaChip> : null}
              {review.orderPublicId ? <MetaChip>Order {review.orderPublicId.slice(-6).toUpperCase()}</MetaChip> : <MetaChip>Walk-in</MetaChip>}
            </div>
          </div>
          <WhenStamp iso={review.createdAt} place="aside" />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Stars value={review.rating} />
          <span className="text-xs font-semibold tabular-nums text-[#1C1410]">{review.rating}.0</span>
          <Sentiment value={review.sentiment} />
          {urgent ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">Needs attention</span> : null}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#2A211C]">
          {review.feedback || <span className="text-[#8A7366]">Rated without a note.</span>}
        </p>
        {review.aiReply ? (
          <div className="mt-3 rounded-2xl border border-[#F0E2CF] bg-[#FFF8EF] p-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#8A5A32]">
              <Sparkles className="h-3 w-3" /> Suggested reply
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">{review.aiReply}</p>
          </div>
        ) : null}
        {review.guestPhone ? (
          <a
            href={`tel:${review.guestPhone}`}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E7DDD2] bg-white px-3 text-xs font-semibold text-[#C4622D] no-underline hover:bg-[#FFF4EC]"
          >
            <Phone className="h-3 w-3" /> Call {review.guestPhone}
          </a>
        ) : null}
      </div>
    </li>
  );
}

function DishRow({ review, onOpen }: { review: DishReview; onOpen: (id: number) => void }) {
  return (
    <li className="flex gap-3.5 p-4 sm:p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1C1410] text-sm font-bold text-[#F0B429]">
        {(review.itemName || "D").charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className="sm:flex sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 sm:flex-1">
            <button
              type="button"
              disabled={!review.menuItemId}
              onClick={() => review.menuItemId && onOpen(review.menuItemId)}
              className="w-full cursor-pointer border-none bg-transparent p-0 text-left text-sm font-semibold leading-snug text-[#1C1410] hover:text-[#C4622D] disabled:cursor-default disabled:hover:text-[#1C1410]"
            >
              {review.itemName}
            </button>
            <WhenStamp iso={review.createdAt} place="inline" />
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {review.variantLabel ? <MetaChip>{review.variantLabel}</MetaChip> : null}
              {review.guestName ? <MetaChip>{review.guestName}</MetaChip> : null}
              {review.tableNumber ? <MetaChip>{review.tableNumber}</MetaChip> : null}
              {review.orderPublicId ? <MetaChip>Order {review.orderPublicId.slice(-6).toUpperCase()}</MetaChip> : null}
            </div>
          </div>
          <WhenStamp iso={review.createdAt} place="aside" />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Stars value={review.rating} />
          <span className="text-xs font-semibold tabular-nums text-[#1C1410]">{review.rating}.0</span>
          <Sentiment value={review.sentiment} />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#2A211C]">
          {review.feedback || <span className="text-[#8A7366]">Rated without a note.</span>}
        </p>
      </div>
    </li>
  );
}

function EmptyState({ scope, filtered, onClear }: { scope: "overall" | "dish"; filtered: boolean; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF4EC] text-[#C4622D]">
        {scope === "dish" ? <UtensilsCrossed className="h-5 w-5" /> : <MessageSquareText className="h-5 w-5" />}
      </span>
      <p className="mt-3 text-sm font-semibold text-[#1C1410]">
        {filtered ? "No reviews match these filters" : scope === "dish" ? "No dish ratings yet" : "No dining reviews yet"}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#6B5A50]">
        {filtered
          ? "Try a different star rating or clear the search."
          : "Guests can rate after their order is served. New reviews appear here."}
      </p>
      {filtered ? (
        <button type="button" onClick={onClear} className="mt-4 h-9 cursor-pointer rounded-full border-none bg-[#1C1410] px-4 text-xs font-semibold text-white">
          Clear filters
        </button>
      ) : null}
    </div>
  );
}

function pageWindow(page: number, totalPages: number): Array<number | "gap-start" | "gap-end"> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const items: Array<number | "gap-start" | "gap-end"> = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(totalPages - 1, page + 1);
  if (from > 2) items.push("gap-start");
  for (let value = from; value <= to; value += 1) items.push(value);
  if (to < totalPages - 1) items.push("gap-end");
  items.push(totalPages);
  return items;
}

function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  loading,
  noun,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  loading: boolean;
  noun: string;
  onPage: (page: number) => void;
}) {
  if (total === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-xs text-[#6B5A50]">
        Showing <span className="font-semibold text-[#1C1410]">{start}–{end}</span> of{" "}
        <span className="font-semibold text-[#1C1410]">{total}</span> {noun}
      </p>
      {totalPages > 1 ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={loading || page <= 1}
            onClick={() => onPage(page - 1)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7DDD2] bg-white text-[#1C1410] transition hover:border-[#C4622D] disabled:cursor-default disabled:opacity-40 disabled:hover:border-[#E7DDD2]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageWindow(page, totalPages).map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                aria-current={item === page ? "page" : undefined}
                disabled={loading}
                onClick={() => onPage(item)}
                className={`h-9 min-w-9 cursor-pointer rounded-full border px-2 text-sm font-semibold tabular-nums transition ${
                  item === page
                    ? "border-[#1C1410] bg-[#1C1410] text-white"
                    : "border-transparent bg-transparent text-[#1C1410] hover:border-[#E7DDD2] hover:bg-white"
                }`}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="px-1 text-sm text-[#A08B7C]">
                …
              </span>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={loading || page >= totalPages}
            onClick={() => onPage(page + 1)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7DDD2] bg-white text-[#1C1410] transition hover:border-[#C4622D] disabled:cursor-default disabled:opacity-40 disabled:hover:border-[#E7DDD2]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </nav>
  );
}

function DishList({
  title,
  dishes,
  onOpen,
}: {
  title: string;
  dishes: Array<{ id: number; name: string; ratingAvg: number | null; ratingCount: number }>;
  onOpen: (id: number) => void;
}) {
  return (
    <div className="rounded-3xl border border-[#E7DDD2] bg-white p-4">
      <p className="text-sm font-semibold text-[#1C1410]">{title}</p>
      <ul className="mt-3 space-y-2">
        {dishes.length === 0 ? <li className="text-sm text-[#6B5A50]">Nothing here yet.</li> : null}
        {dishes.map((dish) => (
          <li key={dish.id}>
            <button type="button" onClick={() => onOpen(dish.id)} className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent p-0 text-left text-sm">
              <span className="font-medium text-[#1C1410]">{dish.name}</span>
              <span className="text-[#C4622D]">{dish.ratingAvg?.toFixed(1)} · {dish.ratingCount}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InsightColumns({
  insights,
}: {
  insights?: Payload["summary"]["insights"];
}) {
  const columns = [
    ["Strong areas", insights?.strongAreas],
    ["Watch", insights?.attentionAreas],
    ["Food", insights?.foodRecommendations],
    ["Service", insights?.serviceRecommendations],
  ] as const;
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {columns.map(([title, items]) => (
        <div key={title}>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8A7366]">{title}</p>
          <ul className="mt-1 space-y-1 text-sm text-[#2A211C]">
            {(items || ["Not enough reviews yet."]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
