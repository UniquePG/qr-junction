"use client";

import type { BookTocEntry } from "@/components/menu/book/paginate";

function toRoman(value: number) {
  const numerals: Array<[number, string]> = [
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let remaining = Math.max(1, value);
  let out = "";
  for (const [n, glyph] of numerals) {
    while (remaining >= n) {
      out += glyph;
      remaining -= n;
    }
  }
  return out;
}

function dishLabel(count: number) {
  return count === 1 ? "1 dish" : `${count} dishes`;
}

export function BookContents({
  entries,
  onJumpToCategory,
}: {
  entries: BookTocEntry[];
  onJumpToCategory?: (categoryId: number) => void;
}) {
  const clickable = Boolean(onJumpToCategory);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-1 pb-2.5 pt-2 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#c4a574]">The menu</p>
        <h2 className="mt-1.5 text-[clamp(1.6rem,6.5vw,2.15rem)] font-semibold leading-none tracking-tight text-[#1c1410]">
          Contents
        </h2>
        <div className="mx-auto mt-3 flex w-40 items-center gap-2">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c4a574]" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#c4a574]/80 bg-[#f6efe3]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c4a574]" />
        </div>
        <p className="mt-2 text-[12px] italic leading-snug text-[#6b5a50]">
          Browse page by page — or jump to a chapter
        </p>
      </div>

      <div className="mb-1 flex shrink-0 items-end justify-between gap-3 border-b border-[#d4c4a8]/70 px-1 pb-1.5">
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a08b7c]">Chapter</span>
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a08b7c]">Dishes</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0.5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [touch-action:none]">
        <ol className="m-0 list-none p-0">
          {entries.map((entry, index) => {
            const roman = toRoman(entry.chapterIndex);
            return (
              <li key={entry.categoryId}>
                <div
                  data-book-tap={clickable ? "" : undefined}
                  role={clickable ? "button" : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  aria-label={
                    clickable
                      ? `Jump to ${entry.name}, ${dishLabel(entry.itemCount)}. Swipe to keep browsing.`
                      : `${entry.name}, ${dishLabel(entry.itemCount)}`
                  }
                  onClick={() => {
                    if (!onJumpToCategory) return;
                    onJumpToCategory(entry.categoryId);
                  }}
                  onKeyDown={(event) => {
                    if (!onJumpToCategory) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onJumpToCategory(entry.categoryId);
                    }
                  }}
                  className={`flex w-full items-baseline gap-2 bg-transparent px-1 py-2 text-left transition ${
                    index > 0 ? "border-t border-[#d4c4a8]/35" : ""
                  } ${
                    clickable
                      ? "cursor-pointer hover:bg-[#1c1410]/[0.03] active:bg-[#1c1410]/[0.055]"
                      : ""
                  }`}
                >
                  <span className="w-7 shrink-0 text-[11px] font-semibold tracking-[0.08em] text-[#8a3f1a]">
                    {roman}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold leading-tight text-[#1c1410] sm:text-[16px]">
                    {entry.name}
                  </span>
                  <span
                    aria-hidden
                    className="mb-[5px] min-w-[1.25rem] max-w-[5.5rem] flex-[1_1_2rem] border-b border-dotted border-[#c4a574]/80 sm:max-w-none"
                  />
                  <span className="w-8 shrink-0 text-right text-[13px] font-semibold tabular-nums text-[#8a3f1a]">
                    {entry.itemCount}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-2 shrink-0 text-center text-[10px] italic text-[#a08b7c]">
        Swipe anywhere to turn the page · tap a chapter for a shortcut
      </p>
    </div>
  );
}
