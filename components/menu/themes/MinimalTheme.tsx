"use client";

import { useEffect } from "react";
import { Star } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function useMinimalFonts() {
  useEffect(() => {
    const id = "minimal-list-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function SoftPlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#e8eef2]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 60% at 30% 25%, rgba(255,255,255,0.9) 0%, transparent 55%),
            linear-gradient(145deg, #eef3f6 0%, #dde7ed 50%, #cfdce5 100%)
          `,
        }}
      />
      <span className="minimal-display relative z-[1] text-2xl font-normal text-[#3d5c6e]/45">
        {dishInitial(item.name)}
      </span>
    </div>
  );
}

function MinimalRow({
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
      className="group relative flex min-w-0 cursor-pointer gap-3.5 overflow-hidden rounded-[1.25rem] border border-[#d5dde4]/80 bg-white/90 p-3.5 text-left shadow-[0_8px_24px_rgba(45,70,85,0.05)] outline-none transition hover:-translate-y-0.5 hover:border-[#9db4c4]/70 hover:shadow-[0_14px_32px_rgba(45,70,85,0.1)] focus-visible:ring-2 focus-visible:ring-[#3d5c6e]/35 sm:gap-4 sm:p-4"
    >
      <div
        aria-hidden
        className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#7a9aab]/0 via-[#7a9aab]/70 to-[#7a9aab]/0 opacity-0 transition group-hover:opacity-100"
      />

      <div className="relative h-[5.25rem] w-[5.25rem] shrink-0 overflow-hidden rounded-[1rem] bg-[#e8eef2] sm:h-24 sm:w-24">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <SoftPlaceholder item={item} />
        )}
        {hasDiet ? (
          <span className="absolute bottom-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-[#d5dde4]">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h4 className="minimal-display text-[1.2rem] leading-snug tracking-tight text-[#1a2a33] wrap-anywhere sm:text-[1.3rem]">
              {item.name}
            </h4>
            {item.description ? (
              <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#6b7c88]">
                {item.description}
              </p>
            ) : null}
          </div>

          {!item.variants?.length ? (
            <div className="shrink-0 text-right">
              <span className="text-[15px] font-bold tabular-nums text-[#1a2a33]">
                <ItemPrice item={item} symbol={currencySymbol} />
              </span>
            </div>
          ) : null}
        </div>

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="mt-2 rounded-full border border-[#d5dde4] bg-[#f4f7f9] px-2 py-0.5 text-[10px] font-semibold text-[#3d5c6e]"
        />

        <div className="mt-auto space-y-2 pt-2.5">
          {item.isPopular ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#b7791f]">
              <Star className="h-3 w-3 fill-[#b7791f]/25" />
              Chef pick
            </span>
          ) : null}
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#3d5c6e]/20 [&_button]:bg-[#1a2a33] [&_button]:text-white [&_button]:shadow-none [&_div]:border-[#d5dde4] [&_div]:bg-[#f4f7f9] [&_div]:text-[#1a2a33]"
          />
        </div>
      </div>
    </article>
  );
}

export default function MinimalTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  useMinimalFonts();

  return (
    <div className="minimal-list space-y-12 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          <div className="flex items-end justify-between gap-3 px-0.5">
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.32em] text-[#7a9aab]">
                Section
              </p>
              <h3 className="minimal-display mt-1 text-[1.75rem] leading-none tracking-tight text-[#1a2a33] wrap-anywhere sm:text-[2rem]">
                {cat.name}
              </h3>
            </div>
            <div className="mb-1 flex items-center gap-2">
              <span className="hidden h-px w-10 bg-[#d5dde4] sm:block" />
              <span className="rounded-full bg-[#e8eef2] px-2.5 py-1 text-[10px] font-bold tabular-nums text-[#3d5c6e]">
                {cat.items.length}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {cat.items.map((item) => (
              <MinimalRow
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
