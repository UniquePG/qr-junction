"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Ban, Loader2, Sparkles } from "lucide-react";
import { restaurantService } from "@/lib/api";
import { toast } from "@/lib/toast";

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

export default function SuggestionsReportPage() {
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await restaurantService.suggestionsReport({ days });
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to load report");
      setRows(Array.isArray((res.data as any).rows) ? (res.data as any).rows : []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void load();
  }, [load]);

  const block = async (sourceItemId: number, blockedItemId: number) => {
    const key = `${sourceItemId}:${blockedItemId}`;
    setBusyKey(key);
    try {
      const res = await restaurantService.addSuggestionBlacklist({ sourceItemId, blockedItemId });
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to block");
      toast.success("Suggestion blocked");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to block");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A7568]">Insights</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1C1410]">Item suggestions</h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#6B5A50]">
            See which pairings guests are shown and which ones they add. Block weak AI matches so they never show again for that dish.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[7, 30, 90].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setDays(value)}
              className={`h-9 cursor-pointer rounded-full border px-3 text-sm font-semibold ${
                days === value
                  ? "border-[#C4622D] bg-[#FFF4EC] text-[#C4622D]"
                  : "border-[#E7DDD2] bg-white text-[#6B5A50]"
              }`}
            >
              {value}d
            </button>
          ))}
          <Link
            href="/dashboard/restaurant/menu"
            className="inline-flex h-9 items-center rounded-full border border-[#E7DDD2] bg-white px-3 text-sm font-semibold text-[#1C1410]"
          >
            Menu editor
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-[#6B5A50]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading suggestion history…
          </div>
        ) : rows.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-[#C4622D]" />
            <p className="mt-3 text-base font-semibold text-[#1C1410]">No suggestion activity yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#6B5A50]">
              Once guests open dishes with suggestions on, impressions and adds will show up here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[#E7DDD2] bg-[#FBF8F4] text-[11px] font-semibold uppercase tracking-wide text-[#8A7568]">
                <tr>
                  <th className="px-4 py-3">Source dish</th>
                  <th className="px-4 py-3">Suggested</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Shown</th>
                  <th className="px-4 py-3">Added</th>
                  <th className="px-4 py-3">CTR</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DF]">
                {rows.map((row) => {
                  const key = `${row.sourceItemId}:${row.suggestedItemId}`;
                  return (
                    <tr key={key} className="align-top">
                      <td className="px-4 py-3 font-semibold text-[#1C1410]">
                        {row.sourceItem?.name || `#${row.sourceItemId}`}
                      </td>
                      <td className="px-4 py-3 text-[#1C1410]">
                        {row.suggestedItem?.name || `#${row.suggestedItemId}`}
                        {row.confidence != null ? (
                          <span className="mt-0.5 block text-[11px] text-[#8A7568]">
                            {Math.round(row.confidence * 100)}% confidence
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-[#6B5A50]">
                        {row.blacklisted ? "Blocked" : row.pairSource || "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#1C1410]">{row.impressions}</td>
                      <td className="px-4 py-3 tabular-nums text-[#1C1410]">{row.adds}</td>
                      <td className="px-4 py-3 tabular-nums text-[#1C1410]">
                        {Math.round(row.ctr * 100)}%
                      </td>
                      <td className="px-4 py-3">
                        {row.blacklisted ? (
                          <span className="text-xs font-semibold text-[#8A7568]">Already blocked</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyKey === key}
                            onClick={() => void block(row.sourceItemId, row.suggestedItemId)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700"
                          >
                            {busyKey === key ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Ban className="h-3 w-3" />
                            )}
                            Block
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
