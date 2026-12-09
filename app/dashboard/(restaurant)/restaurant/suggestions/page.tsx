"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Ban,
  ChevronRight,
  Eye,
  Filter,
  Loader2,
  MousePointerClick,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { restaurantService } from "@/lib/api";
import { toast } from "@/lib/toast";
import SearchableSelect from "@/components/ui/SearchableSelect";
import DataTable, {
  DataTableBadge,
  DataTableMediaCell,
  type DataTableColumn,
  type DataTableSortState,
} from "@/components/ui/DataTable";

type ReportRow = {
  sourceItemId: number;
  suggestedItemId: number;
  sourceItem: { id: number; name: string; image: string | null } | null;
  suggestedItem: { id: number; name: string; image: string | null } | null;
  impressions: number;
  adds: number;
  dismisses: number;
  ctr: number;
  pairSource: "AI" | "MANUAL" | null;
  confidence: number | null;
  blacklisted: boolean;
};

type Summary = {
  pairs: number;
  impressions: number;
  adds: number;
  ctr: number;
  blocked: number;
};

const EMPTY_SUMMARY: Summary = {
  pairs: 0,
  impressions: 0,
  adds: 0,
  ctr: 0,
  blocked: 0,
};

type FilterOption = { id: number; name: string };

function TypePill({
  source,
  blacklisted,
}: {
  source: "AI" | "MANUAL" | null;
  blacklisted: boolean;
}) {
  if (blacklisted) return <DataTableBadge tone="neutral">Blocked</DataTableBadge>;
  if (source === "AI") {
    return (
      <DataTableBadge tone="brand">
        <Sparkles className="h-3 w-3" />
        AI
      </DataTableBadge>
    );
  }
  if (source === "MANUAL") return <DataTableBadge tone="success">Manual</DataTableBadge>;
  return <DataTableBadge tone="neutral">—</DataTableBadge>;
}

export default function SuggestionsReportPage() {
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [summary, setSummary] = useState<Summary>(EMPTY_SUMMARY);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [sourceItemId, setSourceItemId] = useState<number | null>(null);
  const [suggestedItemId, setSuggestedItemId] = useState<number | null>(null);
  const [sourceOptions, setSourceOptions] = useState<FilterOption[]>([]);
  const [suggestedOptions, setSuggestedOptions] = useState<FilterOption[]>([]);
  const [sort, setSort] = useState<DataTableSortState | null>({
    id: "impressions",
    direction: "desc",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await restaurantService.suggestionsReport({
        days,
        page,
        pageSize,
        ...(sourceItemId ? { sourceItemId } : {}),
        ...(suggestedItemId ? { suggestedItemId } : {}),
        ...(sort ? { sortBy: sort.id, sortDir: sort.direction } : { sortBy: "impressions", sortDir: "desc" }),
      });
      if (!res.ok) throw new Error((res.data as { error?: string })?.error || "Failed to load report");
      const data = res.data as {
        rows?: ReportRow[];
        total?: number;
        page?: number;
        summary?: Summary;
        filters?: {
          sourceOptions?: FilterOption[];
          suggestedOptions?: FilterOption[];
        };
      };
      setRows(Array.isArray(data.rows) ? data.rows : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
      if (typeof data.page === "number" && data.page !== page) setPage(data.page);
      setSummary(data.summary || EMPTY_SUMMARY);
      setSourceOptions(Array.isArray(data.filters?.sourceOptions) ? data.filters!.sourceOptions! : []);
      setSuggestedOptions(
        Array.isArray(data.filters?.suggestedOptions) ? data.filters!.suggestedOptions! : [],
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, [days, page, pageSize, sort, sourceItemId, suggestedItemId]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeDays = (value: number) => {
    setDays(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSourceItemId(null);
    setSuggestedItemId(null);
    setPage(1);
  };

  const hasFilters = sourceItemId != null || suggestedItemId != null;

  const block = useCallback(
    async (sourceItemId: number, blockedItemId: number) => {
      const key = `${sourceItemId}:${blockedItemId}`;
      setBusyKey(key);
      try {
        const res = await restaurantService.addSuggestionBlacklist({ sourceItemId, blockedItemId });
        if (!res.ok) throw new Error((res.data as { error?: string })?.error || "Failed to block");
        toast.success("Suggestion blocked");
        await load();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to block");
      } finally {
        setBusyKey(null);
      }
    },
    [load],
  );

  const columns = useMemo<DataTableColumn<ReportRow>[]>(
    () => [
      {
        id: "source",
        header: "Source dish",
        sortable: true,
        minWidth: 200,
        sticky: "left",
        cell: (row) => (
          <DataTableMediaCell
            title={row.sourceItem?.name || `#${row.sourceItemId}`}
            image={row.sourceItem?.image}
          />
        ),
      },
      {
        id: "suggested",
        header: "Suggested",
        sortable: true,
        minWidth: 210,
        cell: (row) => (
          <DataTableMediaCell
            title={row.suggestedItem?.name || `#${row.suggestedItemId}`}
            subtitle={
              row.confidence != null ? `${Math.round(row.confidence * 100)}% confidence` : undefined
            }
            image={row.suggestedItem?.image}
          />
        ),
      },
      {
        id: "type",
        header: "Type",
        sortable: true,
        minWidth: 110,
        cell: (row) => <TypePill source={row.pairSource} blacklisted={row.blacklisted} />,
      },
      {
        id: "impressions",
        header: "Shown",
        sortable: true,
        align: "right",
        minWidth: 90,
        className: "tabular-nums font-semibold text-[#1C1410]",
        accessor: "impressions",
      },
      {
        id: "adds",
        header: "Added",
        sortable: true,
        align: "right",
        minWidth: 90,
        className: "tabular-nums font-semibold text-[#1C1410]",
        accessor: "adds",
      },
      {
        id: "ctr",
        header: "CTR",
        sortable: true,
        align: "center",
        minWidth: 90,
        cell: (row) => (
          <span className="inline-flex rounded-full bg-[#F6F1EA] px-2 py-0.5 text-xs font-bold tabular-nums text-[#1C1410]">
            {Math.round(row.ctr * 100)}%
          </span>
        ),
      },
      {
        id: "action",
        header: "Action",
        align: "right",
        minWidth: 130,
        cell: (row) => {
          const key = `${row.sourceItemId}:${row.suggestedItemId}`;
          if (row.blacklisted) {
            return <span className="text-xs font-semibold text-[#8A7568]">Already blocked</span>;
          }
          return (
            <button
              type="button"
              disabled={busyKey === key}
              onClick={() => void block(row.sourceItemId, row.suggestedItemId)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-700 disabled:opacity-60"
            >
              {busyKey === key ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Ban className="h-3 w-3" />
              )}
              Block
            </button>
          );
        },
      },
    ],
    [block, busyKey],
  );

  const stats = [
    {
      label: "Pairings",
      value: String(summary.pairs),
      hint: "Unique dish pairs",
      icon: Sparkles,
      tone: "bg-[#FFF1E8] text-[#C4622D]",
    },
    {
      label: "Shown",
      value: summary.impressions.toLocaleString(),
      hint: `Last ${days} days`,
      icon: Eye,
      tone: "bg-[#F3E5DA] text-[#8A5A3A]",
    },
    {
      label: "Added",
      value: summary.adds.toLocaleString(),
      hint: "Taken from suggestions",
      icon: ShoppingBag,
      tone: "bg-[#E8F5EE] text-[#2F6B4F]",
    },
    {
      label: "CTR",
      value: `${Math.round(summary.ctr * 100)}%`,
      hint: summary.blocked ? `${summary.blocked} blocked` : "Add rate",
      icon: MousePointerClick,
      tone: "bg-[#FFF6E0] text-[#9A6B12]",
    },
  ];

  const sortLabels: Record<string, string> = {
    source: "source dish",
    suggested: "suggested dish",
    type: "type",
    impressions: "times shown",
    adds: "times added",
    ctr: "CTR",
  };
  const sortLabel = sort
    ? `Sorted by ${sortLabels[sort.id] || sort.id} (${sort.direction === "asc" ? "low → high" : "high → low"})`
    : "Default sort";

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <section className="relative overflow-hidden rounded-[1.5rem] border border-[#EAD9C8] bg-gradient-to-br from-[#FFFCF8] via-[#FFF7F0] to-[#F3E6D8] px-5 py-5 sm:px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#C4622D]/15 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A4E28]">Insights</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1C1410] sm:text-3xl">
              Item suggestions
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6B5A50]">
              See which pairings guests are shown and which ones they add. Block weak AI matches so they never show again for that dish.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-2xl border border-[#E8D5C4] bg-white/90 p-1 shadow-sm">
              {[7, 30, 90].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => changeDays(value)}
                  className={`h-9 cursor-pointer rounded-xl px-3 text-sm font-semibold transition ${
                    days === value
                      ? "bg-[#1C1410] text-[#FFF8F1] shadow-sm"
                      : "text-[#6B5A50] hover:bg-[#F6F1EA]"
                  }`}
                >
                  {value}d
                </button>
              ))}
            </div>
            <Link
              href="/dashboard/restaurant/menu"
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-[#E8D5C4] bg-white px-4 text-sm font-semibold text-[#1C1410] no-underline shadow-sm transition hover:border-[#E0B896]"
            >
              Menu editor
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E7DDD2] bg-white p-3.5 shadow-[0_4px_16px_rgba(28,20,16,0.04)] sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A776C]">
                  {stat.label}
                </p>
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-[#1C1410]">
                {loading && rows.length === 0 ? "—" : stat.value}
              </p>
              <p className="mt-1 text-[11px] text-[#6B5A50]">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-[1.5rem] border border-[#E7DDD2] bg-white p-4 shadow-[0_4px_16px_rgba(28,20,16,0.04)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3E5DA] text-[#9A4E28]">
              <Filter className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1C1410]">Filter pairings</p>
              <p className="text-[11px] text-[#6B5A50]">
                Pick a source dish, a suggested dish, or both
              </p>
            </div>
          </div>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] px-3 text-xs font-semibold text-[#6B5A50] hover:border-[#E0B896]"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SearchableSelect
            label="Source dish"
            showLabel
            value={sourceItemId ? String(sourceItemId) : ""}
            onChange={(value) => {
              setSourceItemId(value ? Number(value) : null);
              setPage(1);
            }}
            placeholder="All source dishes"
            searchPlaceholder="Search source dish…"
            emptyText="No source dishes in this period"
            className="w-full"
            options={[
              { value: "", label: "All source dishes" },
              ...sourceOptions.map((item) => ({
                value: String(item.id),
                label: item.name,
              })),
            ]}
          />
          <SearchableSelect
            label="Suggested dish"
            showLabel
            value={suggestedItemId ? String(suggestedItemId) : ""}
            onChange={(value) => {
              setSuggestedItemId(value ? Number(value) : null);
              setPage(1);
            }}
            placeholder="All suggested dishes"
            searchPlaceholder="Search suggested dish…"
            emptyText="No suggested dishes in this period"
            className="w-full"
            options={[
              { value: "", label: "All suggested dishes" },
              ...suggestedOptions.map((item) => ({
                value: String(item.id),
                label: item.name,
              })),
            ]}
          />
        </div>

        {hasFilters ? (
          <p className="mt-3 text-xs text-[#6B5A50]">
            Showing pairings
            {sourceItemId
              ? ` from “${sourceOptions.find((item) => item.id === sourceItemId)?.name || "source"}”`
              : ""}
            {suggestedItemId
              ? ` that suggest “${suggestedOptions.find((item) => item.id === suggestedItemId)?.name || "item"}”`
              : ""}
            .
          </p>
        ) : null}
      </section>

      <DataTable
        columns={columns}
        data={rows}
        rowKey={(row) => `${row.sourceItemId}:${row.suggestedItemId}`}
        title="Pairing performance"
        description={
          hasFilters
            ? `Filtered results · ${sortLabel}`
            : sortLabel
        }
        sorting="server"
        sort={sort}
        onSortChange={(next) => {
          setSort(next ?? { id: "impressions", direction: "desc" });
          setPage(1);
        }}
        pagination="server"
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        pageSizeOptions={[10, 25, 50, 100]}
        noun="pairings"
        loading={loading}
        refreshing={loading && rows.length > 0}
        onRefresh={() => void load()}
        minTableWidth={860}
        emptyTitle={hasFilters ? "No pairings match these filters" : "No suggestion activity yet"}
        emptyDescription={
          hasFilters
            ? "Try another source or suggested dish, or clear filters to see everything."
            : "Once guests open dishes with suggestions on, impressions and adds will show up here."
        }
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8D5C4] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1410]"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          ) : (
            <Link
              href="/dashboard/restaurant/menu"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1410] px-4 py-2.5 text-sm font-semibold text-white no-underline"
            >
              Set pairings in menu
              <ChevronRight className="h-4 w-4" />
            </Link>
          )
        }
      />
    </div>
  );
}
