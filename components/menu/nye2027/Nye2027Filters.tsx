"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";
import type { MenuCategory, MenuItem } from "@/components/menu/types";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";
import { chapterTitleFor } from "@/components/menu/nye2027/chapterLabels";

export type NyeDietFilter = "all" | "veg" | "nonveg";

export type NyeFilterState = {
  query: string;
  diet: NyeDietFilter;
  popularOnly: boolean;
  categoryId: number | null;
};

export const EMPTY_NYE_FILTERS: NyeFilterState = {
  query: "",
  diet: "all",
  popularOnly: false,
  categoryId: null,
};

function matchesDiet(item: MenuItem, diet: NyeDietFilter) {
  if (diet === "all") return true;
  if (diet === "veg") return Boolean(item.isVeg) && !item.isNonVeg;
  return Boolean(item.isNonVeg);
}

function matchesQuery(item: MenuItem, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return item.name.toLowerCase().includes(q) || (item.description || "").toLowerCase().includes(q);
}

export function filterNyeCategories(categories: MenuCategory[], filters: NyeFilterState): MenuCategory[] {
  return (categories || [])
    .filter((category) => filters.categoryId == null || category.id === filters.categoryId)
    .map((category) => ({
      ...category,
      items: (category.items || []).filter(
        (item) =>
          item &&
          item.isAvailable !== false &&
          matchesDiet(item, filters.diet) &&
          matchesQuery(item, filters.query) &&
          (!filters.popularOnly || item.isPopular),
      ),
    }))
    .filter((category) => category.items.length > 0);
}

export function Nye2027ChapterNav({
  categories,
  activeId,
  onJump,
}: {
  categories: MenuCategory[];
  activeId: number | null;
  onJump: (categoryId: number) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {categories.map((category, index) => {
        const active = activeId === category.id;
        const chapter = chapterTitleFor(category.name, index);
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onJump(category.id)}
            className={`shrink-0 cursor-pointer rounded-2xl border px-3.5 py-2 text-left transition ${
              active
                ? "border-[#dbbf88] bg-[#dbbf88]/12 shadow-[inset_0_-2px_0_0_#dbbf88]"
                : "border-[#dbbf88]/18 bg-[#2a344c]/80"
            }`}
          >
            <span
              className={`block text-[10px] font-semibold uppercase tracking-[0.16em] ${
                active ? "text-[#dbbf88]" : "text-[#c4b396]"
              }`}
            >
              {chapter}
            </span>
            <span className={`mt-0.5 block max-w-[9.5rem] truncate text-[12px] font-medium ${
              active ? "text-[#faf6ec]" : "text-[#c5c8d0]/85"
            }`}>
              {category.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Nye2027Tools({
  filters,
  onChange,
}: {
  filters: NyeFilterState;
  onChange: (next: NyeFilterState) => void;
}) {
  const i18n = useMenuLocaleOptional();
  const locales = i18n?.locales || [];
  const [searchOpen, setSearchOpen] = useState(Boolean(filters.query.trim()));

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen((value) => !value)}
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold ${
            searchOpen || filters.query.trim()
              ? "border-[#dbbf88] bg-[#dbbf88]/15 text-[#faf6ec]"
              : "border-[#dbbf88]/25 bg-transparent text-[#c4b396]"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Search
        </button>
        {(
          [
            { id: "all" as const, label: "All" },
            { id: "veg" as const, label: "Veg" },
            { id: "nonveg" as const, label: "Non-veg" },
          ] as const
        ).map((option) => {
          const active = filters.diet === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange({ ...filters, diet: option.id })}
              className={`h-9 shrink-0 cursor-pointer rounded-full border px-3 text-[11px] font-semibold ${
                active
                  ? "border-[#dbbf88] bg-[#dbbf88] text-[#1c2438]"
                  : "border-[#dbbf88]/25 bg-transparent text-[#c4b396]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
        {locales.length > 1 && i18n ? (
          <select
            value={i18n.locale}
            onChange={(event) => i18n.setLocale(event.target.value as typeof i18n.locale)}
            className="ml-auto h-9 max-w-[6.5rem] shrink-0 cursor-pointer rounded-full border border-[#dbbf88]/25 bg-[#2a344c] px-2 text-[11px] font-semibold text-[#faf6ec] outline-none"
            aria-label="Language"
          >
            {locales.map((locale) => (
              <option key={locale.code} value={locale.code}>
                {locale.nativeLabel || locale.label}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {searchOpen ? (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b396]" />
          <input
            type="search"
            autoFocus
            inputMode="search"
            enterKeyHint="search"
            placeholder="Find a dish"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            className="h-11 w-full rounded-2xl border border-[#dbbf88]/25 bg-[#2a344c] py-0 pl-10 pr-10 text-sm text-[#faf6ec] placeholder-[#c4b396]/60 outline-none focus:border-[#dbbf88]/50 [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query.trim() ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onChange({ ...filters, query: "" })}
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[#c4b396]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
