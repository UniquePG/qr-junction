"use client";

import { useEffect } from "react";
import { Star } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function useGourmetFonts() {
  useEffect(() => {
    const id = "gourmet-night-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Outfit:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);
  }, []);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function GourmetPlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1a1612]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 55% at 40% 30%, rgba(212,196,160,0.16) 0%, transparent 58%),
            linear-gradient(155deg, #241f1a 0%, #14110e 55%, #0f0d0b 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[14%] rounded-[1rem] border border-[#d4c4a0]/18"
      />
      <span className="gourmet-display relative z-[1] text-3xl font-semibold text-[#d4c4a0]/55">
        {dishInitial(item.name)}
      </span>
    </div>
  );
}

function GourmetCard({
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
      className="group flex min-w-0 cursor-pointer gap-3.5 overflow-hidden rounded-[1.35rem] border border-[#d4c4a0]/14 bg-[#161310] p-3.5 text-left shadow-[0_12px_32px_rgba(0,0,0,0.28)] outline-none transition hover:border-[#d4c4a0]/32 hover:shadow-[0_16px_40px_rgba(0,0,0,0.35)] focus-visible:ring-2 focus-visible:ring-[#d4c4a0]/45 sm:gap-4 sm:p-4"
    >
      <div className="relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden rounded-[1.05rem] bg-[#1a1612] ring-1 ring-[#d4c4a0]/15 sm:h-28 sm:w-28">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <GourmetPlaceholder item={item} />
        )}
        {hasDiet ? (
          <span className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#161310]/92 ring-1 ring-[#d4c4a0]/25">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h4 className="gourmet-display min-w-0 text-[1.15rem] font-semibold leading-snug tracking-tight text-[#f3ebe0] wrap-anywhere sm:text-[1.25rem]">
            {item.name}
          </h4>
          {!item.variants?.length ? (
            <span className="gourmet-display shrink-0 text-[1.05rem] font-semibold tabular-nums text-[#d4c4a0]">
              <ItemPrice item={item} symbol={currencySymbol} />
            </span>
          ) : null}
        </div>

        {item.description ? (
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#9a9084]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="mt-2 rounded-full border border-[#d4c4a0]/25 bg-[#d4c4a0]/08 px-2 py-0.5 text-[10px] font-semibold text-[#d4c4a0]"
        />

        <div className="mt-auto space-y-2 border-t border-[#d4c4a0]/10 pt-2.5">
          {item.isPopular ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d4c4a0]">
              <Star className="h-3 w-3 fill-[#d4c4a0]/30" />
              Chef recommend
            </span>
          ) : null}
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#d4c4a0]/30 [&_button]:bg-[#f3ebe0] [&_button]:text-[#161310] [&_button]:shadow-none [&_div]:border-[#d4c4a0]/25 [&_div]:bg-[#1a1612] [&_div]:text-[#f3ebe0]"
          />
        </div>
      </div>
    </article>
  );
}

export default function GourmetTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  useGourmetFonts();

  return (
    <div className="gourmet-night space-y-14 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-6">
          <div className="text-center">
            <p className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#d4c4a0]/70">
              Evening tasting
            </p>
            <h3 className="gourmet-display mt-1.5 text-[1.85rem] font-semibold uppercase tracking-[0.18em] text-[#d4c4a0] wrap-anywhere sm:text-[2.15rem]">
              {cat.name}
            </h3>
            <div className="mt-3 flex items-center justify-center gap-3">
              <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#d4c4a0]/45" />
              <Star className="h-3.5 w-3.5 text-[#d4c4a0] fill-[#d4c4a0]/20" />
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#d4c4a0]/45" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            {cat.items.map((item) => (
              <GourmetCard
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
