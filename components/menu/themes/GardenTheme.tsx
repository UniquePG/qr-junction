import { Leaf, Sprout } from "lucide-react";
import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function GardenPlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#dfead8]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55) 0%, transparent 45%),
            linear-gradient(150deg, #e8f0e3 0%, #d4e2cc 48%, #c2d4b8 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute -right-3 -top-4 h-16 w-16 rounded-full bg-[#2f5d3a]/08"
      />
      <div
        aria-hidden
        className="absolute -bottom-4 -left-3 h-14 w-14 rounded-full bg-[#8a9e72]/15"
      />
      <div className="relative z-[1] flex flex-col items-center gap-1">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2f5d3a]/15 bg-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
          <Leaf className="h-4 w-4 text-[#2f5d3a]/65" strokeWidth={1.75} />
        </span>
        <span className="font-serif text-sm font-bold text-[#2f5d3a]/55">{dishInitial(item.name)}</span>
      </div>
    </div>
  );
}

function GardenCard({
  item,
  currencySymbol,
  onSelectItem,
}: {
  item: MenuItem;
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
}) {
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
      className="group relative w-full min-w-0 cursor-pointer overflow-hidden rounded-[1.35rem] border border-[#c5d4bf]/80 bg-[#fbfef8] p-3 text-left shadow-[0_8px_24px_rgba(47,93,58,0.06)] transition hover:-translate-y-0.5 hover:border-[#2f5d3a]/25 hover:shadow-[0_14px_30px_rgba(47,93,58,0.1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f5d3a]"
    >
      {/* Soft pressed-leaf watermark */}
      <Leaf
        aria-hidden
        className="pointer-events-none absolute -right-3 -top-2 h-16 w-16 rotate-12 text-[#2f5d3a]/10"
        strokeWidth={1}
      />

      <div className="relative flex gap-3">
        <div className="relative h-[4.75rem] w-[4.75rem] shrink-0 overflow-hidden rounded-[1.1rem] ring-1 ring-[#2f5d3a]/10 sm:h-20 sm:w-20">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <GardenPlaceholder item={item} />
          )}
          {item.isPopular ? (
            <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#2f5d3a] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#f7fbf4] shadow-sm">
              <Sprout className="h-2.5 w-2.5" />
              Fresh
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h4 className="flex min-w-0 items-center gap-1.5 text-[13px] font-bold leading-snug tracking-tight text-[#243026] wrap-anywhere">
              <DietMark item={item} />
              <span className="min-w-0">{item.name}</span>
            </h4>
            {!item.variants?.length ? (
              <span className="shrink-0 text-[13px] font-black tabular-nums text-[#2f5d3a]">
                <ItemPrice item={item} symbol={currencySymbol} />
              </span>
            ) : null}
          </div>

          {item.description ? (
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5b6b5d]">
              {item.description}
            </p>
          ) : null}

          <VariantPills
            item={item}
            symbol={currencySymbol}
            className="mt-1.5 rounded-full border border-[#2f5d3a]/25 bg-white/70 px-2 py-0.5 text-[10px] text-[#2f5d3a]"
          />

          <div className="mt-auto space-y-2 pt-2">
            <ItemTags item={item} hidePopular />
            <PlateSlot
              item={item}
              className="[&_button]:border-[#2f5d3a]/20 [&_button]:bg-white [&_button]:text-[#2f5d3a] [&_button]:shadow-[0_1px_0_rgba(47,93,58,0.06)] [&_div]:border-[#2f5d3a]/20 [&_div]:bg-white [&_div]:text-[#243026]"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function GardenTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-11 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          <div className="relative flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2f5d3a]/15 bg-[#f7fbf4] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <Leaf className="h-4 w-4 text-[#2f5d3a]" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#8a9e72]">
                From the garden
              </p>
              <h3 className="font-serif text-[1.35rem] leading-tight tracking-tight text-[#2f5d3a] wrap-anywhere">
                {cat.name}
              </h3>
            </div>
            <div className="ml-auto hidden h-px flex-1 bg-gradient-to-r from-[#c5d4bf] to-transparent sm:block" />
          </div>

          <div className="space-y-3">
            {cat.items.map((item) => (
              <GardenCard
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
