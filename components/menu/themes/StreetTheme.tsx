"use client";

import { useEffect } from "react";
import { Flame } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function useStreetFonts() {
  useEffect(() => {
    const id = "street-stall-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Bebas+Neue&display=swap";
    document.head.appendChild(link);
  }, []);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function StallPlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#3a2a22]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 55% at 30% 25%, rgba(201,162,77,0.28) 0%, transparent 55%),
            radial-gradient(ellipse 60% 50% at 80% 80%, rgba(168,75,47,0.22) 0%, transparent 50%),
            linear-gradient(160deg, #4a342a 0%, #2a211c 55%, #1c1612 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(255,250,244,0.35) 11px, rgba(255,250,244,0.35) 12px)",
        }}
      />
      <div className="relative z-[1] flex flex-col items-center gap-1.5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a24d]/40 bg-[#fffaf4]/10">
          <span className="street-stall-sign text-[1.65rem] leading-none text-[#f5efe6]">
            {dishInitial(item.name)}
          </span>
        </span>
        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#c9a24d]/80">
          Stall special
        </span>
      </div>
    </div>
  );
}

function StallCard({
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
      className="group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-[#2a211c]/10 bg-[#fffaf4] text-left shadow-[0_10px_28px_rgba(42,33,28,0.07)] outline-none transition hover:-translate-y-0.5 hover:border-[#a84b2f]/25 hover:shadow-[0_16px_36px_rgba(42,33,28,0.12)] focus-visible:ring-2 focus-visible:ring-[#a84b2f]/50"
    >
      <div className="relative h-40 overflow-hidden bg-[#3a2a22] sm:h-44">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <StallPlaceholder item={item} />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#2a211c]/55 to-transparent"
        />

        {item.isPopular ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#a84b2f] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#fffaf4] shadow-[0_4px_12px_rgba(168,75,47,0.35)]">
            <Flame className="h-3 w-3 fill-current" /> Hot stall
          </span>
        ) : null}

        {hasDiet ? (
          <span className="absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fffaf4]/95 shadow-sm ring-1 ring-[#2a211c]/10">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="min-w-0 text-[1.05rem] font-extrabold leading-snug tracking-tight text-[#2a211c] wrap-anywhere">
            {item.name}
          </h4>
          {!item.variants?.length ? (
            <span className="street-stall-sign shrink-0 text-[1.35rem] leading-none text-[#a84b2f]">
              <ItemPrice item={item} symbol={currencySymbol} />
            </span>
          ) : null}
        </div>

        {item.description ? (
          <p className="line-clamp-2 text-[12px] font-medium leading-relaxed text-[#6b5c50]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full bg-[#2a211c] px-2 py-0.5 text-[10px] font-bold text-[#fffaf4]"
        />

        <div className="mt-auto space-y-2 border-t border-[#2a211c]/06 pt-2">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#2a211c]/15 [&_button]:bg-white [&_button]:font-bold [&_button]:text-[#2a211c] [&_button]:shadow-none [&_div]:border-[#2a211c]/15 [&_div]:bg-white [&_div]:text-[#2a211c]"
          />
        </div>
      </div>
    </article>
  );
}

export default function StreetTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  useStreetFonts();

  return (
    <div className="street-stall space-y-10 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          <div className="overflow-hidden rounded-[1.15rem] border border-[#2a211c]/15 bg-[#2a211c] px-3.5 py-3 shadow-[0_10px_24px_rgba(42,33,28,0.14)]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#c9a24d]">
                  Street stall · Fresh off the tawa
                </p>
                <h3 className="street-stall-sign mt-1 text-[1.85rem] leading-none text-[#fffaf4] wrap-anywhere sm:text-[2.1rem]">
                  {cat.name}
                </h3>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#c9a24d] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#2a211c]">
                <Flame className="h-3 w-3 fill-current" />
                {cat.items.length} hot
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {cat.items.map((item) => (
              <StallCard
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
