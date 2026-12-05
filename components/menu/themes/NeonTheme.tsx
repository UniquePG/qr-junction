import { Flame, Sparkles } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

const GLOW_TONES = [
  { pink: "rgba(255, 105, 180, 0.35)", cyan: "rgba(56, 214, 220, 0.28)" },
  { pink: "rgba(255, 77, 154, 0.28)", cyan: "rgba(45, 226, 230, 0.32)" },
  { pink: "rgba(232, 121, 249, 0.3)", cyan: "rgba(94, 234, 212, 0.26)" },
] as const;

function NeonPlaceholder({ item }: { item: MenuItem }) {
  const tone = GLOW_TONES[Math.abs(item.id) % GLOW_TONES.length];
  const initial = dishInitial(item.name);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#120a1f]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 70% 55% at 22% 30%, ${tone.pink} 0%, transparent 55%),
            radial-gradient(ellipse 65% 50% at 82% 70%, ${tone.cyan} 0%, transparent 52%),
            linear-gradient(160deg, #1a0f2e 0%, #0f0818 55%, #140c22 100%)
          `,
        }}
      />
      {/* Soft city-grid lines */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      {/* Neon ring */}
      <div
        aria-hidden
        className="neon-market-ring absolute h-24 w-24 rounded-full border border-[#2de2e6]/25"
      />
      <div
        aria-hidden
        className="absolute h-16 w-16 rounded-full border border-[#ff4d9a]/20"
      />

      <div className="relative z-[1] flex flex-col items-center gap-1.5">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_24px_rgba(45,226,230,0.18)] backdrop-blur-[2px]">
          <span className="bg-gradient-to-br from-[#ff8ec8] via-[#f5f0ff] to-[#2de2e6] bg-clip-text text-[1.35rem] font-black leading-none text-transparent">
            {initial}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.22em] text-[#c9b6e0]/70">
          <Sparkles className="h-2.5 w-2.5 text-[#2de2e6]/80" aria-hidden />
          Night stall
        </span>
      </div>
    </div>
  );
}

function NeonCard({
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
      className="neon-market-card group relative w-[78%] max-w-[320px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[1.6rem] border border-[#3a1d55]/90 bg-[#12091f] text-left outline-none transition hover:border-[#ff4d9a]/45 focus-visible:ring-2 focus-visible:ring-[#2de2e6]/60"
    >
      <div className="relative h-44 overflow-hidden bg-[#1b1030]">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <NeonPlaceholder item={item} />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#12091f] via-[#12091f]/55 to-transparent"
        />

        {item.isPopular ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#ff4d9a] px-2 py-1 text-[9px] font-black uppercase tracking-wide text-[#0a0612] shadow-[0_0_16px_rgba(255,77,154,0.45)]">
            <Flame className="h-3 w-3" /> Hot
          </span>
        ) : null}

        {hasDiet ? (
          <span className="absolute bottom-2.5 right-2.5 z-[2] flex h-6 w-6 items-center justify-center rounded-full bg-[#12091f]/90 shadow-[0_0_12px_rgba(0,0,0,0.35)] ring-1 ring-white/15">
            <DietMark item={item} />
          </span>
        ) : null}
      </div>

      <div className="space-y-2 p-3.5 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="min-w-0 text-[13px] font-bold leading-snug text-[#f5f0ff] wrap-anywhere">
            {item.name}
          </h4>
          {!item.variants?.length ? (
            <span className="shrink-0 text-[13px] font-black tabular-nums text-[#2de2e6] drop-shadow-[0_0_8px_rgba(45,226,230,0.35)]">
              <ItemPrice item={item} symbol={currencySymbol} />
            </span>
          ) : null}
        </div>

        {item.description ? (
          <p className="line-clamp-2 text-[11px] leading-relaxed text-[#c9b6e0]/85">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full bg-[#2de2e6] px-2 py-0.5 text-[10px] font-bold text-[#0a0612]"
        />

        <div className="space-y-2 pt-0.5">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-white/15 [&_button]:bg-white [&_button]:text-[#0a0612] [&_button]:shadow-[0_0_14px_rgba(255,255,255,0.12)] [&_div]:border-white/20 [&_div]:bg-[#1a1030] [&_div]:text-[#f5f0ff]"
          />
        </div>
      </div>
    </article>
  );
}

export default function NeonTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-9 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-3.5">
          <div className="flex items-end justify-between gap-3 px-0.5">
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#2de2e6]/75">
                Night market
              </p>
              <h3 className="mt-0.5 text-lg font-black tracking-tight text-[#ff4d9a] wrap-anywhere drop-shadow-[0_0_12px_rgba(255,77,154,0.25)]">
                {cat.name}
              </h3>
            </div>
            <span className="shrink-0 rounded-full border border-[#2de2e6]/30 bg-[#2de2e6]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2de2e6]">
              swipe →
            </span>
          </div>

          <div className="-mx-4 flex gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
            {cat.items.map((item) => (
              <NeonCard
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
