"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Ban, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { restaurantService } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { SuggestionMode } from "@/lib/menu/item-config";

type MenuItemOption = {
  id: number;
  name: string;
  categoryName?: string;
};

type PairRow = {
  id: number;
  suggestedItemId: number;
  source: "AI" | "MANUAL";
  confidence: number | null;
  reason: string | null;
  suggestedItem: { id: number; name: string; image: string | null; price: any; isAvailable: boolean };
};

type BlacklistRow = {
  id: number;
  blockedItemId: number;
  blockedItem: { id: number; name: string };
};

export function ItemSuggestionsEditor({
  itemId,
  itemName,
  menuItems,
}: {
  itemId: number;
  itemName: string;
  menuItems: MenuItemOption[];
}) {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [mode, setMode] = useState<SuggestionMode>("ai");
  const [manualItemIds, setManualItemIds] = useState<number[]>([]);
  const [pairs, setPairs] = useState<PairRow[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistRow[]>([]);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await restaurantService.getItemSuggestions(itemId);
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to load suggestions");
      const data = res.data as any;
      setMode((data.suggestions?.mode as SuggestionMode) || "ai");
      setManualItemIds(Array.isArray(data.suggestions?.manualItemIds) ? data.suggestions.manualItemIds : []);
      setPairs(Array.isArray(data.pairs) ? data.pairs : []);
      setBlacklist(Array.isArray(data.blacklist) ? data.blacklist : []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load suggestions");
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    void load();
  }, [load]);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems
      .filter((item) => item.id !== itemId)
      .filter((item) => !q || item.name.toLowerCase().includes(q) || (item.categoryName || "").toLowerCase().includes(q))
      .slice(0, 40);
  }, [menuItems, itemId, query]);

  const save = async (next: { mode?: SuggestionMode; manualItemIds?: number[]; regenerate?: boolean }) => {
    const key = next.regenerate ? "regen" : "save";
    setBusy(key);
    try {
      const res = await restaurantService.updateItemSuggestions(itemId, next);
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to save suggestions");
      const data = res.data as any;
      setMode((data.suggestions?.mode as SuggestionMode) || next.mode || mode);
      setManualItemIds(Array.isArray(data.suggestions?.manualItemIds) ? data.suggestions.manualItemIds : manualItemIds);
      setPairs(Array.isArray(data.pairs) ? data.pairs : []);
      setBlacklist(Array.isArray(data.blacklist) ? data.blacklist : []);
      toast.success(next.regenerate ? "AI suggestions refreshed" : "Suggestions saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save suggestions");
    } finally {
      setBusy(null);
    }
  };

  const block = async (blockedItemId: number) => {
    setBusy(`block-${blockedItemId}`);
    try {
      const res = await restaurantService.addSuggestionBlacklist({ sourceItemId: itemId, blockedItemId });
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to block suggestion");
      await load();
      toast.success("Suggestion blocked for this dish");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to block suggestion");
    } finally {
      setBusy(null);
    }
  };

  const unblock = async (blockedItemId: number) => {
    setBusy(`unblock-${blockedItemId}`);
    try {
      const res = await restaurantService.removeSuggestionBlacklist({ sourceItemId: itemId, blockedItemId });
      if (!res.ok) throw new Error((res.data as any)?.error || "Failed to unblock");
      await load();
      toast.success("Suggestion unblocked");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unblock");
    } finally {
      setBusy(null);
    }
  };

  const toggleManual = (id: number) => {
    setManualItemIds((prev) => {
      if (prev.includes(id)) return prev.filter((value) => value !== id);
      if (prev.length >= 5) {
        toast.error("You can pick up to 5 manual suggestions");
        return prev;
      }
      return [...prev, id];
    });
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-[#E7DDD2] bg-[#FBF8F4] px-4 py-5 text-sm text-[#6B5A50]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading suggestions…
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#E7DDD2] bg-[#FBF8F4] p-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7568]">Pairs well with</p>
        <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">
          When guests open <span className="font-semibold text-[#1C1410]">{itemName || "this dish"}</span>, show complementary items from this menu.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { id: "off", label: "Off" },
            { id: "ai", label: "AI" },
            { id: "manual", label: "Manual" },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => void save({ mode: option.id, manualItemIds })}
            disabled={busy !== null}
            className={`h-9 cursor-pointer rounded-lg border text-sm font-semibold ${
              mode === option.id
                ? "border-[#C4622D] bg-[#FFF4EC] text-[#C4622D]"
                : "border-[#E7DDD2] bg-white text-[#6B5A50]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === "ai" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1C1410]">Cached AI pairs</p>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void save({ regenerate: true })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E7DDD2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C1410]"
            >
              {busy === "regen" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Regenerate
            </button>
          </div>
          {pairs.filter((pair) => pair.source === "AI").length ? (
            <ul className="space-y-2">
              {pairs
                .filter((pair) => pair.source === "AI")
                .map((pair) => (
                  <li
                    key={pair.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#E7DDD2] bg-white px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1410]">{pair.suggestedItem.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#8A7568]">
                        {pair.reason || "AI pair"}
                        {pair.confidence != null ? ` · ${Math.round(pair.confidence * 100)}%` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void block(pair.suggestedItemId)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700"
                    >
                      <Ban className="h-3 w-3" />
                      Block
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-xs text-[#8A7568]">
              No AI pairs yet. Guests trigger the first generation, or tap Regenerate now.
            </p>
          )}
        </div>
      ) : null}

      {mode === "manual" ? (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-[#1C1410]">
            Manual picks ({manualItemIds.length}/5)
          </p>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes on this menu"
            className="w-full rounded-xl border border-[#E7DDD2] bg-white px-3 py-2 text-sm outline-none focus:border-[#C4622D]"
          />
          <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-[#E7DDD2] bg-white p-2">
            {options.map((item) => {
              const selected = manualItemIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleManual(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm ${
                    selected ? "bg-[#FFF4EC] text-[#C4622D]" : "text-[#1C1410] hover:bg-[#FBF8F4]"
                  }`}
                >
                  <span className="min-w-0 truncate font-medium">{item.name}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wide opacity-70">
                    {selected ? "Selected" : item.categoryName || "Add"}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void save({ mode: "manual", manualItemIds })}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#1C1410] px-3 text-sm font-semibold text-white"
          >
            {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Save manual picks
          </button>
        </div>
      ) : null}

      {blacklist.length ? (
        <div className="space-y-2 border-t border-[#E7DDD2] pt-3">
          <p className="text-xs font-semibold text-[#1C1410]">Blocked for this dish</p>
          <ul className="space-y-1.5">
            {blacklist.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 text-sm text-[#6B5A50]">
                <span className="truncate">{row.blockedItem.name}</span>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void unblock(row.blockedItemId)}
                  className="cursor-pointer border-none bg-transparent text-[11px] font-semibold text-[#C4622D]"
                >
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
