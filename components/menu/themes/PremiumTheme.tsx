"use client";

import { useEffect } from "react";
import { Sparkles } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function usePremiumFonts() {
  useEffect(() => {
    const id = "premium-maison-fonts";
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

const PLACEHOLDER_TONES = [
  ["#f6e4d8", "#ecc9b4", "#d4a088"],
  ["#f3e8df", "#e5cfc0", "#c9a892"],
  ["#f8e6e2", "#ebc8c4", "#d49aa0"],
  ["#f5ebe0", "#e6d2b8", "#d0b48e"],
] as const;

function PremiumPlaceholder({ item }: { item: MenuItem }) {
  const tone = PLACEHOLDER_TONES[Math.abs(item.id) % PLACEHOLDER_TONES.length];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(148deg, ${tone[0]} 0%, ${tone[1]} 48%, ${tone[2]} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 55% at 28% 22%, rgba(255,252,248,0.75) 0%, transparent 55%),
            radial-gradient(ellipse 50% 40% at 82% 78%, rgba(156,74,86,0.12) 0%, transparent 50%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[14%] rounded-full border border-[#fff9f5]/55"
      />
      <div
        aria-hidden
        className="absolute inset-[22%] rounded-full border border-[#c4876a]/25"
      />
      <div className="relative z-[1] flex flex-col items-center gap-1">
        <span className="premium-display text-[2rem] font-semibold leading-none text-[#9c4a56]/55">
          {dishInitial(item.name)}
        </span>
        <span className="text-[8px] font-semibold uppercase tracking-[0.3em] text-[#9c4a56]/40">
          Course
        </span>
      </div>
    </div>
  );
}

function CornerMarks() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#c4876a]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#c4876a]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#c4876a]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#c4876a]/55"
      />
    </>
  );
}

function SignatureCard({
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
      className="group relative col-span-full cursor-pointer overflow-hidden rounded-[1.6rem] border border-[#e2c4b0]/70 bg-[#fff9f5] text-left shadow-[0_18px_40px_rgba(156,74,86,0.1)] outline-none transition hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(156,74,86,0.14)] focus-visible:ring-2 focus-visible:ring-[#c4876a]/45"
    >
      <CornerMarks />
      <div className="relative h-52 overflow-hidden sm:h-60">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <PremiumPlaceholder item={item} />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#5a3a32]/55 via-[#5a3a32]/10 to-transparent"
        />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff9f5]/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#9c4a56] shadow-sm">
            <Sparkles className="h-3 w-3 text-[#c4876a]" />
            Signature
          </span>
          {item.isPopular ? (
            <span className="rounded-full bg-[#9c4a56] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#fff9f5]">
              Chef pick
            </span>
          ) : null}
        </div>

        {!item.variants?.length ? (
          <span className="absolute bottom-3.5 right-3.5 rounded-full bg-[#fff9f5]/95 px-3 py-1.5 premium-display text-[1.05rem] font-semibold tabular-nums text-[#9c4a56] shadow-sm">
            <ItemPrice item={item} symbol={currencySymbol} />
          </span>
        ) : null}

        {hasDiet ? (
          <span className="absolute bottom-3.5 left-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fff9f5]/95 shadow-sm">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="relative space-y-2.5 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#c4876a]/50 to-transparent"
        />
        <h4 className="premium-display text-center text-[1.55rem] font-semibold leading-tight tracking-tight text-[#5a3a32] wrap-anywhere sm:text-[1.75rem]">
          {item.name}
        </h4>
        {item.description ? (
          <p className="mx-auto max-w-md text-center text-[12.5px] leading-relaxed text-[#8a6e64] line-clamp-2">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full border border-[#e2c4b0] bg-[#faf0ea] px-2.5 py-0.5 text-[10px] font-semibold text-[#8a5548]"
        />

        <div className="flex flex-col items-center gap-2 pt-1">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#c4876a]/40 [&_button]:bg-[#9c4a56] [&_button]:text-[#fff9f5] [&_button]:shadow-none [&_div]:border-[#e2c4b0] [&_div]:bg-[#faf0ea] [&_div]:text-[#5a3a32]"
          />
        </div>
      </div>
    </article>
  );
}

function CourseCard({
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
      className="group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-[#e2c4b0]/65 bg-[#fff9f5] text-left shadow-[0_12px_28px_rgba(156,74,86,0.07)] outline-none transition hover:-translate-y-0.5 hover:border-[#c4876a]/55 hover:shadow-[0_18px_36px_rgba(156,74,86,0.12)] focus-visible:ring-2 focus-visible:ring-[#c4876a]/40"
    >
      <CornerMarks />

      <div className="relative mx-auto mt-4 h-[7.25rem] w-[7.25rem] sm:mt-5 sm:h-32 sm:w-32">
        <div
          aria-hidden
          className="absolute -inset-1.5 rounded-full border border-[#c4876a]/25"
        />
        <div className="relative h-full w-full overflow-hidden rounded-full shadow-[0_8px_20px_rgba(156,74,86,0.12)] ring-2 ring-[#fff9f5]">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt={item.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
            />
          ) : (
            <PremiumPlaceholder item={item} />
          )}
        </div>
        {hasDiet ? (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fff9f5] shadow-sm ring-1 ring-[#e2c4b0]/70">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5 text-center sm:px-5">
        {item.isPopular ? (
          <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-[#9c4a56]">
            Chef&apos;s selection
          </p>
        ) : (
          <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#c4876a]/80">
            On the menu
          </p>
        )}

        <h4 className="premium-display text-[1.25rem] font-semibold leading-snug tracking-tight text-[#5a3a32] wrap-anywhere sm:text-[1.35rem]">
          {item.name}
        </h4>

        {!item.variants?.length ? (
          <p className="premium-display mt-1 text-[1.05rem] font-semibold tabular-nums text-[#c4876a]">
            <ItemPrice item={item} symbol={currencySymbol} />
          </p>
        ) : null}

        {item.description ? (
          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#8a6e64]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="mt-2 rounded-full border border-[#e2c4b0] bg-[#faf0ea] px-2 py-0.5 text-[10px] font-semibold text-[#8a5548]"
        />

        <div className="mt-auto space-y-2 border-t border-[#e2c4b0]/45 pt-3">
          <ItemTags item={item} hidePopular />
          <div className="flex justify-center">
            <PlateSlot
              item={item}
              className="[&_button]:border-[#c4876a]/40 [&_button]:bg-[#9c4a56] [&_button]:text-[#fff9f5] [&_button]:shadow-none [&_div]:border-[#e2c4b0] [&_div]:bg-[#faf0ea] [&_div]:text-[#5a3a32]"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PremiumTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  usePremiumFonts();

  return (
    <div className="premium-maison space-y-14 overflow-x-clip">
      {categories.map((cat) => {
        const [signature, ...courses] = cat.items;

        return (
          <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-6">
            <div className="text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.38em] text-[#c4876a]">
                Tasting room
              </p>
              <h3 className="premium-display mt-1.5 text-[2rem] font-semibold italic leading-none tracking-wide text-[#5a3a32] wrap-anywhere sm:text-[2.35rem]">
                {cat.name}
              </h3>
              <div className="mt-3.5 flex items-center justify-center gap-2.5">
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#c4876a]/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#9c4a56]/70" />
                <span className="h-px w-8 bg-[#c4876a]/45" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#c4876a]/80" />
                <span className="h-px w-8 bg-[#c4876a]/45" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#9c4a56]/70" />
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#c4876a]/70" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {signature ? (
                <SignatureCard
                  item={signature}
                  currencySymbol={currencySymbol}
                  onSelectItem={onSelectItem}
                />
              ) : null}
              {courses.map((item) => (
                <CourseCard
                  key={item.id}
                  item={item}
                  currencySymbol={currencySymbol}
                  onSelectItem={onSelectItem}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
