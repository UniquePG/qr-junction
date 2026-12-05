"use client";

import { useEffect } from "react";
import { Coffee, Flame } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function useCafeFonts() {
  useEffect(() => {
    const id = "cafe-board-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Nunito:wght@500;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function CafePlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#ebe0d4]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 55% at 30% 25%, rgba(255,250,245,0.85) 0%, transparent 50%),
            linear-gradient(150deg, #f3ebe3 0%, #e4d5c5 48%, #d4c0ab 100%)
          `,
        }}
      />
      <div className="relative z-[1] flex flex-col items-center gap-1.5">
        <Coffee className="h-6 w-6 text-[#6f4e37]/55" strokeWidth={1.6} />
        <span className="cafe-display text-xl font-semibold text-[#6f4e37]/50">
          {dishInitial(item.name)}
        </span>
      </div>
    </div>
  );
}

function CafeCard({
  item,
  currencySymbol,
  onSelectItem,
}: {
  item: MenuItem;
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
}) {
  const hasDiet = item.isNonVeg || item.isVeg || item.isVegan;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelectItem(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelectItem(item);
        }
      }}
      className="group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[1.4rem] border border-[#6f4e37]/12 bg-[#fffaf5] text-left shadow-[0_10px_28px_rgba(111,78,55,0.08)] outline-none transition hover:-translate-y-0.5 hover:border-[#6f4e37]/22 hover:shadow-[0_16px_36px_rgba(111,78,55,0.12)] focus-visible:ring-2 focus-visible:ring-[#6f4e37]/40"
    >
      <div className="relative h-40 overflow-hidden bg-[#ebe0d4] sm:h-44">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CafePlaceholder item={item} />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#fffaf5]/80 to-transparent"
        />

        {item.isPopular ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#6f4e37] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#fffaf5] shadow-sm">
            <Flame className="h-3 w-3 fill-current" /> Barista pick
          </span>
        ) : null}

        {hasDiet ? (
          <span className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fffaf5]/95 shadow-sm ring-1 ring-[#6f4e37]/15">
            <DietMark item={item} />
          </span>
        ) : null}

        {!item.variants?.length ? (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#fffaf5]/95 px-2.5 py-1 text-[13px] font-extrabold tabular-nums text-[#6f4e37] shadow-sm ring-1 ring-[#6f4e37]/12">
            <ItemPrice item={item} symbol={currencySymbol} />
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h4 className="cafe-display text-[1.15rem] font-semibold leading-snug tracking-tight text-[#3d2a1c] wrap-anywhere">
          {item.name}
        </h4>

        {item.description ? (
          <p className="line-clamp-2 text-[12px] font-medium leading-relaxed text-[#7a6554]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full bg-[#6f4e37] px-2 py-0.5 text-[10px] font-bold text-[#fffaf5]"
        />

        <div className="mt-auto space-y-2 border-t border-[#6f4e37]/08 pt-2">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#6f4e37]/20 [&_button]:bg-white [&_button]:font-bold [&_button]:text-[#3d2a1c] [&_button]:shadow-none [&_div]:border-[#6f4e37]/20 [&_div]:bg-white [&_div]:text-[#3d2a1c]"
          />
        </div>
      </div>
    </article>
  );
}

export default function CafeTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  useCafeFonts();

  return (
    <div className="cafe-board space-y-10 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          {/* Chalkboard category board */}
          <div className="relative overflow-hidden rounded-[1.2rem] border border-[#2c241c]/40 bg-[#2c241c] px-4 py-3.5 shadow-[0_12px_28px_rgba(44,36,28,0.18)]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 30%, #fff 0%, transparent 40%), radial-gradient(circle at 80% 70%, #fff 0%, transparent 35%)",
              }}
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#c4a484]">
                  <Coffee className="h-3 w-3" />
                  Cafe board
                </p>
                <h3 className="cafe-display mt-1 text-[1.55rem] font-semibold tracking-tight text-[#f5efe6] wrap-anywhere sm:text-[1.75rem]">
                  {cat.name}
                </h3>
              </div>
              <span className="shrink-0 rounded-full border border-[#c4a484]/35 bg-[#c4a484]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#f5efe6]">
                {cat.items.length} on the board
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {cat.items.map((item) => (
              <CafeCard
                key={item.id}
                item={item}
                currencySymbol={currencySymbol}
                onSelectItem={onSelectItem}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
