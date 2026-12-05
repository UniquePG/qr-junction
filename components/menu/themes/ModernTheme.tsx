"use client";

import { useEffect } from "react";
import { Sparkles } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function useModernFonts() {
  useEffect(() => {
    const id = "modern-card-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&family=Figtree:ital,wght@0,500;0,600;0,700;1,500&display=swap";
    document.head.appendChild(link);
  }, []);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

const PLACEHOLDER_TONES = [
  ["#d9f2ef", "#9ed8d0", "#5bb8ad"],
  ["#e4e9f7", "#b8c4e8", "#7f93d1"],
  ["#fde8df", "#f5c4b0", "#e89578"],
  ["#e8f0e4", "#c0d6b8", "#8fb884"],
] as const;

function ModernPlaceholder({ item }: { item: MenuItem }) {
  const tone = PLACEHOLDER_TONES[Math.abs(item.id) % PLACEHOLDER_TONES.length];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(145deg, ${tone[0]} 0%, ${tone[1]} 48%, ${tone[2]} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/25 blur-sm"
      />
      <div
        aria-hidden
        className="absolute -bottom-10 -left-8 h-32 w-32 rounded-full bg-white/20 blur-sm"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(15,23,42,0.12) 1px, transparent 0)",
          backgroundSize: "14px 14px",
        }}
      />
      <span className="modern-display relative z-[1] text-3xl font-bold tracking-tight text-white/80 drop-shadow-sm">
        {dishInitial(item.name)}
      </span>
    </div>
  );
}

function ModernCard({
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
      className="group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[1.5rem] border border-white/80 bg-white text-left shadow-[0_12px_32px_rgba(15,23,42,0.07)] outline-none transition hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(15,23,42,0.12)] focus-visible:ring-2 focus-visible:ring-[#0f766e]/40"
    >
      <div className="relative h-40 overflow-hidden bg-[#e8eef2] sm:h-44">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
          />
        ) : (
          <ModernPlaceholder item={item} />
        )}

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f172a]/35 via-transparent to-transparent"
        />

        {item.isPopular ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white shadow-sm">
            <Sparkles className="h-3 w-3" /> Hot
          </span>
        ) : null}

        {hasDiet ? (
          <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 shadow-sm">
            <DietMark item={item} />
          </span>
        ) : null}

        {!item.variants?.length ? (
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[13px] font-bold tabular-nums text-[#0f172a] shadow-sm backdrop-blur-sm">
            <ItemPrice item={item} symbol={currencySymbol} />
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <h4 className="modern-display text-[1.05rem] font-bold leading-snug tracking-tight text-[#0f172a] wrap-anywhere sm:text-[1.1rem]">
          {item.name}
        </h4>

        {item.description ? (
          <p className="line-clamp-2 text-[12px] leading-relaxed text-[#64748b]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full border border-[#cbd5e1] bg-[#f8fafc] px-2 py-0.5 text-[10px] font-semibold text-[#334155]"
        />

        <div className="mt-auto space-y-2 border-t border-[#e2e8f0] pt-2.5">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-transparent [&_button]:bg-[#0f766e] [&_button]:text-white [&_button]:shadow-none [&_div]:border-[#cbd5e1] [&_div]:bg-[#f8fafc] [&_div]:text-[#0f172a]"
          />
        </div>
      </div>
    </article>
  );
}

export default function ModernTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  useModernFonts();

  return (
    <div className="modern-card space-y-12 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-5">
          <div className="relative overflow-hidden rounded-[1.35rem] border border-white/70 bg-gradient-to-br from-white via-[#f8fafc] to-[#ecfdf8] px-4 py-3.5 shadow-[0_10px_28px_rgba(15,23,42,0.05)]">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#99f6e4]/40 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-10 left-8 h-24 w-24 rounded-full bg-[#bfdbfe]/35 blur-2xl"
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#0f766e]">
                  Fresh picks
                </p>
                <h3 className="modern-display mt-1 text-[1.45rem] font-bold tracking-tight text-[#0f172a] wrap-anywhere sm:text-[1.65rem]">
                  {cat.name}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-[#0f172a] px-3 py-1.5 text-[11px] font-bold tabular-nums text-white">
                {cat.items.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {cat.items.map((item) => (
              <ModernCard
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
