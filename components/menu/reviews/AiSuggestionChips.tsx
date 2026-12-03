"use client";

import { Loader2 } from "lucide-react";

export function AiSuggestionChips({
  loading,
  suggestions,
  chips,
  selected,
  onToggle,
}: {
  loading: boolean;
  suggestions: string[];
  chips: string[];
  selected: string[];
  onToggle: (phrase: string) => void;
}) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 py-3 text-sm text-[#8A7366]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Finding a few phrases…
      </div>
    );
  }
  if (!suggestions.length && !chips.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">Tap a phrase, or write your own</p>
      <div className="space-y-2">
        {suggestions.map((phrase) => {
          const on = selected.includes(phrase);
          return (
            <button
              key={phrase}
              type="button"
              onClick={() => onToggle(phrase)}
              className={`w-full cursor-pointer rounded-2xl border px-3 py-2.5 text-left text-[13px] leading-snug ${
                on ? "border-[#C4622D] bg-[#FFF4EC] text-[#1C1410]" : "border-[#E7DDD2] bg-white text-[#2A211C]"
              }`}
            >
              {phrase}
            </button>
          );
        })}
      </div>
      {chips.length ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {chips.map((chip) => {
            const on = selected.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => onToggle(chip)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                  on ? "border-[#C4622D] bg-[#FFF4EC] text-[#C4622D]" : "border-[#E7DDD2] bg-[#FBF8F4] text-[#6B5A50]"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
