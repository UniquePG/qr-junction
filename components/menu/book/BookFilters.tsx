"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Filter, RotateCcw, Search, X } from "lucide-react";
import type { MenuCategory, MenuItem } from "@/components/menu/types";

export type BookDietFilter = "all" | "veg" | "nonveg";

export type BookFilterState = {
  query: string;
  diet: BookDietFilter;
  categoryIds: number[];
};

export const EMPTY_BOOK_FILTERS: BookFilterState = {
  query: "",
  diet: "all",
  categoryIds: [],
};

export function countBookFilters(filters: BookFilterState) {
  let count = 0;
  if (filters.query.trim()) count += 1;
  if (filters.diet !== "all") count += 1;
  count += filters.categoryIds.length;
  return count;
}

function matchesDiet(item: MenuItem, diet: BookDietFilter) {
  if (diet === "all") return true;
  if (diet === "veg") return Boolean(item.isVeg) && !item.isNonVeg;
  return Boolean(item.isNonVeg);
}

function matchesQuery(item: MenuItem, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.name.toLowerCase().includes(q) ||
    (item.description || "").toLowerCase().includes(q)
  );
}

/** Apply search / diet / category filters before paginating the book. */
export function filterBookCategories(categories: MenuCategory[], filters: BookFilterState): MenuCategory[] {
  const selected = new Set(filters.categoryIds);
  const hasCategoryFilter = selected.size > 0;

  return (categories || [])
    .filter((category) => !hasCategoryFilter || selected.has(category.id))
    .map((category) => ({
      ...category,
      items: (category.items || []).filter(
        (item) =>
          item &&
          item.isAvailable !== false &&
          matchesDiet(item, filters.diet) &&
          matchesQuery(item, filters.query),
      ),
    }))
    .filter((category) => category.items.length > 0);
}

export function BookFilterButton({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-no-flip
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-[#c4a574]/55 bg-[#1c1410] px-2.5 text-[#f7f0e4] shadow-[0_4px_12px_rgba(28,20,16,0.18)]"
      aria-label={count ? `Filters, ${count} applied` : "Open filters"}
    >
      <Filter className="h-3 w-3" strokeWidth={2.25} />
      <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">Filter</span>
      {count > 0 ? (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c4a574] px-1 text-[9px] font-bold tabular-nums text-[#1c1410]">
          {count}
        </span>
      ) : null}
    </button>
  );
}

function VegIcon() {
  return (
    <span
      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-emerald-700 bg-white"
      aria-hidden
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
    </span>
  );
}

function NonVegIcon() {
  return (
    <span
      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-red-700 bg-white"
      aria-hidden
    >
      <span className="mb-px h-0 w-0 border-x-[2.5px] border-b-[4.5px] border-x-transparent border-b-red-700" />
    </span>
  );
}

export function BookFilterSidebar({
  open,
  filters,
  categories,
  onChange,
  onClose,
  onReset,
  onJumpToCategory,
}: {
  open: boolean;
  filters: BookFilterState;
  categories: MenuCategory[];
  onChange: (next: BookFilterState) => void;
  onClose: () => void;
  onReset: () => void;
  onJumpToCategory?: (categoryId: number) => void;
}) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [draftQuery, setDraftQuery] = useState(filters.query);
  const applied = countBookFilters(filters);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (open) setDraftQuery(filters.query);
  }, [open, filters.query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const categoryOptions = useMemo(
    () =>
      (categories || [])
        .filter((category) => (category.items || []).some((item) => item && item.isAvailable !== false))
        .map((category) => ({
          id: category.id,
          name: category.name,
          count: (category.items || []).filter((item) => item && item.isAvailable !== false).length,
        })),
    [categories],
  );

  if (!mounted || !open) return null;

  const commitQuery = (query = draftQuery) => {
    if (query === filters.query) return;
    onChange({ ...filters, query });
  };

  const selectCategory = (id: number) => {
    const active = filters.categoryIds.includes(id);
    if (active) {
      onChange({
        ...filters,
        query: draftQuery,
        categoryIds: filters.categoryIds.filter((value) => value !== id),
      });
      return;
    }
    // Selecting a category filters to it and opens its chapter page from the start.
    onChange({
      ...filters,
      query: draftQuery,
      categoryIds: [...filters.categoryIds, id],
    });
    onJumpToCategory?.(id);
  };

  return createPortal(
    <div className="fixed inset-0 z-[88] flex justify-start bg-black/55" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="menu-book-paper relative flex h-full w-[min(100%,20.5rem)] flex-col border-r border-[#c4a574]/45 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#d4c4a8] px-4 pb-3 pt-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a3f1a]">Browse</p>
            <h2 id={titleId} className="mt-1 text-lg font-semibold text-[#1c1410]">
              Filters
            </h2>
            {applied ? (
              <p className="mt-1 text-[11px] text-[#a08b7c]">
                {applied} applied
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d4c4a8] bg-white text-[#1c1410]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
          <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a3f1a]">Search</span>
            <div className="mt-2 flex items-center gap-2 rounded-md border border-[#d4c4a8] bg-white px-2.5 py-2">
              <Search className="h-4 w-4 shrink-0 text-[#a08b7c]" />
              <input
                value={draftQuery}
                onChange={(event) => setDraftQuery(event.target.value)}
                onBlur={() => commitQuery()}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitQuery();
                    (event.target as HTMLInputElement).blur();
                  }
                }}
                placeholder="Dish name or note"
                className="min-w-0 flex-1 border-none bg-transparent text-sm text-[#1c1410] outline-none placeholder:text-[#a08b7c]"
              />
              {draftQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setDraftQuery("");
                    onChange({ ...filters, query: "" });
                  }}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#a08b7c]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </label>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a3f1a]">Diet</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "all" as const, label: "All", icon: null },
                  { id: "veg" as const, label: "Veg", icon: <VegIcon /> },
                  { id: "nonveg" as const, label: "Non-veg", icon: <NonVegIcon /> },
                ]
              ).map((option) => {
                const active = filters.diet === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChange({ ...filters, diet: option.id })}
                    className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                      active
                        ? "border-[#1c1410] bg-[#1c1410] text-[#f7f0e4]"
                        : "border-[#d4c4a8] bg-white text-[#1c1410]"
                    }`}
                  >
                    {option.icon}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a3f1a]">Categories</p>
            <div className="mt-2 space-y-1.5">
              {categoryOptions.map((category) => {
                const active = filters.categoryIds.includes(category.id);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => selectCategory(category.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left ${
                      active
                        ? "border-[#c4a574] bg-[#fff8f0] text-[#1c1410]"
                        : "border-[#d4c4a8] bg-white text-[#1c1410]"
                    }`}
                  >
                    <span className="min-w-0 truncate text-[13px] font-semibold">{category.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-[#a08b7c]">{category.count}</span>
                  </button>
                );
              })}
              {!categoryOptions.length ? (
                <p className="text-sm italic text-[#a08b7c]">No categories on this menu yet.</p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex gap-2 border-t border-[#d4c4a8] px-4 py-3">
          <button
            type="button"
            disabled={!applied}
            onClick={onReset}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#d4c4a8] bg-white text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1c1410] disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              commitQuery();
              const firstCategory = filters.categoryIds[0];
              if (firstCategory != null) onJumpToCategory?.(firstCategory);
              else onClose();
            }}
            className="inline-flex h-11 flex-[1.35] cursor-pointer items-center justify-center rounded-full border-none bg-[#1c1410] text-[12px] font-semibold uppercase tracking-[0.1em] text-[#f7f0e4]"
          >
            Show dishes
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
