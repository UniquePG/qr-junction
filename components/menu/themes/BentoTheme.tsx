import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

const PLACEHOLDER_TONES = [
  ["#f4ebe0", "#e4d4bf", "#c9b49a"],
  ["#efe6d8", "#dcc9ae", "#bda88c"],
  ["#f7f0e6", "#e8d7c0", "#cbb69b"],
  ["#f2e8dc", "#dfcdb5", "#c2ab8f"],
] as const;

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "・";
}

function BentoPlaceholder({ item, featured }: { item: MenuItem; featured?: boolean }) {
  const tone = PLACEHOLDER_TONES[Math.abs(item.id) % PLACEHOLDER_TONES.length];
  const initial = dishInitial(item.name);

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(155deg, ${tone[0]} 0%, ${tone[1]} 52%, ${tone[2]} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.7) 0%, transparent 42%), radial-gradient(circle at 78% 84%, rgba(43,33,24,0.08) 0%, transparent 48%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[10%] rounded-[0.85rem] border border-[#2b2118]/10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-18deg, transparent, transparent 6px, rgba(43,33,24,0.035) 6px, rgba(43,33,24,0.035) 7px)",
        }}
      />
      {/* Chopstick marks — quiet Tokyo lunch cue */}
      <div aria-hidden className="absolute right-2 top-2 flex flex-col gap-[3px] opacity-40">
        <span className="h-[2px] w-5 rounded-full bg-[#2b2118]/45" />
        <span className="h-[2px] w-5 rounded-full bg-[#2b2118]/45" />
      </div>

      <div className="relative z-[1] flex flex-col items-center gap-1">
        <span
          className={`flex items-center justify-center rounded-full border border-[#2b2118]/12 bg-[#fffaf1]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] ${
            featured ? "h-12 w-12" : "h-10 w-10"
          }`}
        >
          <span
            className={`font-black leading-none tracking-tight text-[#2b2118]/70 ${
              featured ? "text-xl" : "text-base"
            }`}
          >
            {initial}
          </span>
        </span>
        {!featured ? (
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#2b2118]/35">
            Bento
          </span>
        ) : null}
      </div>
    </div>
  );
}

function Cell({
  item,
  currencySymbol,
  onSelectItem,
  featured,
}: {
  item: MenuItem;
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
  featured?: boolean;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectItem(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelectItem(item);
        }
      }}
      className={`group min-w-0 cursor-pointer border border-[#2b2118]/10 bg-[#fffaf1] p-2.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(43,33,24,0.04)] transition hover:border-[#2b2118]/22 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_rgba(43,33,24,0.08)] ${
        featured
          ? "col-span-2 flex items-stretch gap-3 rounded-[1.15rem] p-3 sm:gap-3.5"
          : "rounded-[1rem]"
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-[0.85rem] bg-[#e8dcc6] ring-1 ring-[#2b2118]/08 ${
          featured ? "h-[5.25rem] w-[5.25rem] sm:h-28 sm:w-28" : "mb-2 h-[4.75rem] w-full"
        }`}
      >
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <BentoPlaceholder item={item} featured={featured} />
        )}
        {item.isPopular ? (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#b42318] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-white shadow-sm">
            Chef
          </span>
        ) : null}
      </div>

      <div className={`flex min-w-0 flex-1 flex-col ${featured ? "justify-center gap-1.5 py-0.5" : "gap-1"}`}>
        <h4 className="flex items-start gap-1 text-[13px] font-black leading-snug tracking-tight text-[#2b2118] wrap-anywhere">
          <DietMark item={item} />
          <span className="min-w-0">{item.name}</span>
        </h4>

        {!item.variants?.length ? (
          <p className="text-sm font-black tabular-nums text-[#b42318]">
            <ItemPrice item={item} symbol={currencySymbol} />
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full bg-[#2b2118] px-1.5 py-0.5 text-[9px] text-[#fffaf1]"
        />

        <div className={`mt-auto space-y-2 ${featured ? "pt-1" : "pt-0.5"}`}>
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:border-[#2b2118]/15 [&_button]:bg-white [&_button]:text-[#2b2118] [&_button]:shadow-none"
          />
        </div>
      </div>
    </div>
  );
}

export default function BentoTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-9 overflow-x-clip">
      {categories.map((cat) => {
        const [hero, ...rest] = cat.items;
        return (
          <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#2b2118]/25" />
              <div className="text-center">
                <p className="text-[9px] font-bold uppercase tracking-[0.34em] text-[#b42318]/80">
                  弁当 · Bento
                </p>
                <h3 className="mt-0.5 text-[12px] font-black uppercase tracking-[0.22em] text-[#2b2118] wrap-anywhere">
                  {cat.name}
                </h3>
              </div>
              <span className="h-px w-8 bg-[#2b2118]/25" />
            </div>

            {/* Lacquer tray */}
            <div className="relative overflow-hidden rounded-[1.55rem] border border-[#1a1510] bg-[#1f1812] p-[0.55rem] shadow-[0_14px_34px_rgba(43,33,24,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.18]"
                style={{
                  backgroundImage:
                    "linear-gradient(115deg, transparent 0%, rgba(255,255,255,0.14) 36%, transparent 58%), repeating-linear-gradient(90deg, transparent, transparent 11px, rgba(0,0,0,0.05) 11px, rgba(0,0,0,0.05) 12px)",
                }}
              />
              <div className="relative grid grid-cols-2 gap-[0.45rem] rounded-[1.15rem] bg-[#ebe3d4] p-[0.45rem] shadow-[inset_0_1px_3px_rgba(43,33,24,0.12)]">
                {hero ? (
                  <Cell item={hero} currencySymbol={currencySymbol} onSelectItem={onSelectItem} featured />
                ) : null}
                {rest.map((item) => (
                  <Cell
                    key={item.id}
                    item={item}
                    currencySymbol={currencySymbol}
                    onSelectItem={onSelectItem}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
