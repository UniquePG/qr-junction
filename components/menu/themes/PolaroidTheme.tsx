import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "?";
}

function ChefFork({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M7.2 2.25c.45 0 .8.35.8.8v5.2c0 .66.34 1.2.8 1.2.46 0 .8-.54.8-1.2V3.05c0-.45.35-.8.8-.8s.8.35.8.8v5.2c0 .66.34 1.2.8 1.2.46 0 .8-.54.8-1.2V3.05c0-.45.36-.8.8-.8s.8.35.8.8v5.35c0 1.72-1.1 3.1-2.6 3.55v9.5c0 .55-.45 1-1 1s-1-.45-1-1v-9.5c-1.5-.45-2.6-1.83-2.6-3.55V3.05c0-.45.36-.8.8-.8Z"
      />
    </svg>
  );
}

function ChefSpoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M12 2.2c2.85 0 5.15 2.55 5.15 5.7 0 2.55-1.55 4.7-3.65 5.35v8c0 .55-.45 1-1 1h-1c-.55 0-1-.45-1-1v-8C8.4 12.6 6.85 10.45 6.85 7.9 6.85 4.75 9.15 2.2 12 2.2Z"
      />
    </svg>
  );
}

function PolaroidPlaceholder({ item }: { item: MenuItem }) {
  const initial = dishInitial(item.name);
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#e7d9bf]">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage: `
            radial-gradient(circle at 18% 22%, rgba(255,248,235,0.9) 0%, transparent 42%),
            radial-gradient(circle at 82% 78%, rgba(168,122,74,0.22) 0%, transparent 46%),
            linear-gradient(145deg, #f0e4cb 0%, #dcc8a4 48%, #cbb48c 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(61,42,26,0.06) 3px, rgba(61,42,26,0.06) 4px), repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(61,42,26,0.04) 3px, rgba(61,42,26,0.04) 4px)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[9%] rounded-[2px] border border-dashed border-[#3d2a1a]/22"
      />
      <div
        aria-hidden
        className="absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-[#3d2a1a]/30"
      />
      <div
        aria-hidden
        className="absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-[#3d2a1a]/30"
      />
      <div
        aria-hidden
        className="absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-[#3d2a1a]/30"
      />
      <div
        aria-hidden
        className="absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-[#3d2a1a]/30"
      />

      <div className="relative z-[1] flex items-center gap-0.5 px-2">
        <ChefFork className="h-[18px] w-[18px] shrink-0 -rotate-[18deg] text-[#3d2a1a]/55" />
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3d2a1a]/15 bg-[#fff8eb]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
          <span className="font-serif text-[1.35rem] font-bold leading-none text-[#3d2a1a]/80">
            {initial}
          </span>
        </span>
        <ChefSpoon className="h-[18px] w-[18px] shrink-0 rotate-[18deg] text-[#3d2a1a]/55" />
      </div>
    </div>
  );
}

export default function PolaroidTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-10 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#c45c26]" />
            <h3 className="text-lg font-black text-[#3d2a1a] wrap-anywhere">{cat.name}</h3>
            <div className="h-px flex-1 bg-[#c4ae8a]" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {cat.items.map((item, index) => (
              <div
                role="button"
                tabIndex={0}
                key={item.id}
                onClick={() => onSelectItem(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectItem(item);
                  }
                }}
                className={`min-w-0 cursor-pointer border border-[#efe7d8] bg-white p-2 pb-3 text-left shadow-sm ${
                  index % 2 === 0 ? "rotate-[-1.5deg]" : "rotate-[1.5deg]"
                }`}
              >
                <div className="aspect-square overflow-hidden bg-[#e8dcc6]">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <PolaroidPlaceholder item={item} />
                  )}
                </div>
                <div className="mt-2 min-w-0 px-1">
                  <h4 className="flex items-center gap-1 text-[12px] font-bold leading-snug text-[#3d2a1a] wrap-anywhere">
                    <DietMark item={item} />
                    <span className="min-w-0">{item.name}</span>
                  </h4>
                  {!item.variants?.length && (
                    <p className="mt-0.5 text-[12px] font-black text-[#c45c26]">
                      <ItemPrice item={item} symbol={currencySymbol} />
                    </p>
                  )}
                  <VariantPills
                    item={item}
                    symbol={currencySymbol}
                    className="mt-1 bg-[#3d2a1a] px-1.5 py-0.5 text-[9px] text-white"
                  />
                  <div className="mt-1 space-y-2">
                    <ItemTags item={item} />
                    <PlateSlot item={item} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
