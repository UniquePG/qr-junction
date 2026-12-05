import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "M";
}

function CoverPlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-end overflow-hidden bg-[#2b241c]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 80% 60% at 70% 20%, rgba(250,246,238,0.18) 0%, transparent 55%),
            linear-gradient(145deg, #3a3228 0%, #2b241c 45%, #1a1612 100%)
          `,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-8 top-8 bottom-16 border border-[#faf6ee]/15"
      />
      <div className="relative z-[1] w-full p-6">
        <p className="font-serif text-6xl font-black leading-none text-[#faf6ee]/20">
          {dishInitial(item.name)}
        </p>
      </div>
    </div>
  );
}

function FeaturePlaceholder({ item }: { item: MenuItem }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#e7dfd0]">
      <div
        aria-hidden
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #f3ebe0 0%, #e7dfd0 50%, #d8cfc0 100%)",
        }}
      />
      <span className="relative z-[1] font-serif text-2xl font-black text-[#2b241c]/35">
        {dishInitial(item.name)}
      </span>
    </div>
  );
}

function CoverStory({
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
      className="group w-full cursor-pointer overflow-hidden border border-[#2b241c]/15 bg-[#faf6ee] text-left shadow-[0_16px_40px_rgba(43,36,28,0.08)] outline-none transition hover:shadow-[0_20px_48px_rgba(43,36,28,0.12)] focus-visible:ring-2 focus-visible:ring-[#2b241c]/40"
    >
      {/* Masthead */}
      <div className="flex items-center justify-between gap-3 border-b border-[#2b241c]/10 bg-[#faf6ee] px-4 py-2.5">
        <p className="text-[9px] font-bold uppercase tracking-[0.34em] text-[#2b241c]/55">
          The Menu
        </p>
        <p className="font-serif text-[11px] italic text-[#6d6356]">Cover story</p>
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#b42318]">
          Special
        </p>
      </div>

      <div className="relative h-60 overflow-hidden bg-[#e7dfd0] sm:h-72">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <CoverPlaceholder item={item} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1612]/90 via-[#1a1612]/25 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#faf6ee]/70">
            Featured dish
          </p>
          <h3 className="mt-1.5 font-serif text-[1.75rem] font-black leading-[1.05] tracking-tight text-[#faf6ee] wrap-anywhere sm:text-3xl">
            {item.name}
          </h3>
          {item.description ? (
            <p className="mt-2 max-w-md line-clamp-2 text-[12px] leading-relaxed text-[#faf6ee]/75">
              {item.description}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="font-serif text-lg font-bold text-[#faf6ee]">
              <ItemPrice
                item={item}
                symbol={currencySymbol}
                price={item.variants?.[0]?.price ?? item.price}
              />
            </p>
            {(item.isVeg || item.isVegan || item.isNonVeg) ? (
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#faf6ee]/95 px-1.5 py-1">
                <DietMark item={item} />
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#2b241c]/70">
                  {item.isNonVeg ? "Non-veg" : "Veg"}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#2b241c]/10 px-4 py-3">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6d6356]">
          Tap to open the story
        </p>
        <PlateSlot
          item={item}
          inline
          className="[&_button]:rounded-sm [&_button]:border-[#2b241c] [&_button]:bg-[#2b241c] [&_button]:text-[#faf6ee] [&_button]:shadow-none [&_div]:rounded-sm [&_div]:border-[#2b241c]/25 [&_div]:bg-white"
        />
      </div>
    </article>
  );
}

function EditorialRule() {
  return (
    <div className="flex items-center gap-3 py-1" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#2b241c]/35 to-[#2b241c]/20" />
      <span className="flex items-center gap-1.5 text-[#2b241c]/45">
        <span className="h-[3px] w-[3px] rotate-45 bg-current" />
        <span className="font-serif text-[10px] italic leading-none tracking-wide">continued</span>
        <span className="h-[3px] w-[3px] rotate-45 bg-current" />
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#2b241c]/35 to-[#2b241c]/20" />
    </div>
  );
}

function FeatureRow({
  item,
  currencySymbol,
  onSelectItem,
  index,
}: {
  item: MenuItem;
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
  index: number;
}) {
  const imageLeft = index % 2 === 0;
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
      className={`group flex w-full min-w-0 cursor-pointer gap-3 border-none bg-transparent py-4 text-left outline-none transition hover:bg-[#f3ebe0]/55 focus-visible:bg-[#f3ebe0]/7 sm:gap-4 ${
        imageLeft ? "flex-row" : "flex-row-reverse"
      }`}
    >
      <div className="relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden bg-[#e7dfd0] sm:h-28 sm:w-28">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <FeaturePlaceholder item={item} />
        )}
        {hasDiet ? (
          <span className="absolute bottom-1.5 left-1.5 flex h-5 w-5 items-center justify-center bg-[#faf6ee]/95 shadow-sm">
            <DietMark item={item} />
          </span>
        ) : null}
        {item.isPopular ? (
          <span className="absolute right-1.5 top-1.5 bg-[#b42318] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white">
            Pick
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#b42318]/80">
              Feature {String(index + 1).padStart(2, "0")}
            </p>
            <h4 className="mt-0.5 font-serif text-base font-bold leading-snug tracking-tight text-[#2b241c] wrap-anywhere sm:text-lg">
              {item.name}
            </h4>
          </div>
          {!item.variants?.length ? (
            <span className="shrink-0 font-serif text-base font-bold tabular-nums text-[#2b241c]">
              <ItemPrice item={item} symbol={currencySymbol} />
            </span>
          ) : null}
        </div>

        {item.description ? (
          <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-[#6d6356]">
            {item.description}
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="mt-2 border border-[#2b241c]/70 px-2 py-0.5 text-[10px] text-[#2b241c]"
        />

        <div className="mt-auto space-y-2 pt-2">
          <ItemTags item={item} hidePopular />
          <PlateSlot
            item={item}
            className="[&_button]:rounded-sm [&_button]:border-[#2b241c]/20 [&_button]:bg-white [&_button]:text-[#2b241c] [&_button]:shadow-none [&_div]:rounded-sm [&_div]:border-[#2b241c]/20 [&_div]:bg-white"
          />
        </div>
      </div>
    </article>
  );
}

export default function EditorialTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  const hero =
    categories.flatMap((cat) => cat.items).find((item) => item.isPopular) ||
    categories[0]?.items[0] ||
    null;

  return (
    <div className="space-y-10 overflow-x-clip">
      {hero ? (
        <CoverStory item={hero} currencySymbol={currencySymbol} onSelectItem={onSelectItem} />
      ) : null}

      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-1">
          <header className="border-y border-[#2b241c] py-3">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#6d6356]">
                  Department
                </p>
                <h3 className="mt-0.5 font-serif text-xl tracking-tight text-[#2b241c] wrap-anywhere sm:text-2xl">
                  {cat.name}
                </h3>
              </div>
              <p className="shrink-0 pb-0.5 font-serif text-[12px] italic text-[#6d6356]">
                {cat.items.length} dishes
              </p>
            </div>
          </header>

          <div>
            {cat.items.map((item, index) => (
              <div key={item.id}>
                {index > 0 ? <EditorialRule /> : null}
                <FeatureRow
                  item={item}
                  currencySymbol={currencySymbol}
                  onSelectItem={onSelectItem}
                  index={index}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
