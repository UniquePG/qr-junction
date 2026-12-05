import { DietMark, formatMoney, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "#";
}

function TicketPhoto({ item }: { item: MenuItem }) {
  const hasDiet = item.isNonVeg || item.isVeg || item.isVegan;
  return (
    <div className="relative h-[3.35rem] w-[3.35rem] shrink-0 overflow-hidden rounded-[0.2rem] border border-[#1c1914]/25 bg-[#efe6cf] shadow-[1px_1px_0_rgba(28,25,20,0.08)] sm:h-14 sm:w-14">
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.image}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center bg-[repeating-linear-gradient(-12deg,#efe6cf,#efe6cf_6px,#e5d9be_6px,#e5d9be_7px)]">
          <span className="font-mono text-sm font-black text-[#1c1914]/45">{dishInitial(item.name)}</span>
        </div>
      )}
      {hasDiet ? (
        <span className="absolute bottom-0.5 right-0.5 flex h-[1.05rem] w-[1.05rem] items-center justify-center rounded-[2px] bg-[#f7f1df]/95 shadow-sm ring-1 ring-[#1c1914]/15">
          <DietMark item={item} />
        </span>
      ) : null}
    </div>
  );
}

function TicketLine({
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
      className="group w-full min-w-0 cursor-pointer border-none bg-transparent py-2.5 text-left outline-none transition hover:bg-[#efe6cf]/55 focus-visible:bg-[#efe6cf]/7"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-1 w-5 shrink-0 font-mono text-[10px] tabular-nums text-[#1c1914]/40">
          {String(index + 1).padStart(2, "0")}
        </span>

        <TicketPhoto item={item} />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h4 className="min-w-0 font-mono text-[12px] font-bold uppercase leading-snug tracking-wide text-[#1c1914] wrap-anywhere sm:text-[13px]">
              {item.name}
            </h4>
            <span className="mb-[2px] min-w-[0.75rem] flex-1 border-b border-dotted border-[#1c1914]/40" />
            <span className="shrink-0 font-mono text-[12px] font-black tabular-nums text-[#b42318] sm:text-[13px]">
              <ItemPrice
                item={item}
                symbol={currencySymbol}
                price={item.variants?.[0]?.price ?? item.price}
              />
            </span>
          </div>

          {item.description ? (
            <p className="mt-0.5 line-clamp-1 font-mono text-[10px] leading-relaxed text-[#6b6250]">
              {item.description}
            </p>
          ) : null}

          {item.variants && item.variants.length > 1 ? (
            <p className="mt-0.5 font-mono text-[10px] text-[#6b6250]">
              {item.variants
                .map((variant) => `${variant.label} ${formatMoney(currencySymbol, variant.price)}`)
                .join(" · ")}
            </p>
          ) : null}

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {item.isPopular ? (
              <span className="inline-block border border-[#b42318] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#b42318]">
                House pick
              </span>
            ) : null}
            <ItemTags item={item} hidePopular />
          </div>

          <div className="mt-2 flex justify-end">
            <PlateSlot
              item={item}
              align="end"
              className="[&_button]:rounded-[2px] [&_button]:border-[#1c1914] [&_button]:bg-[#1c1914] [&_button]:font-mono [&_button]:text-[11px] [&_button]:text-[#f7f1df] [&_button]:shadow-none [&_div]:rounded-[2px] [&_div]:border-[#1c1914]/30 [&_div]:bg-white [&_div]:font-mono [&_div]:text-[#1c1914]"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TicketTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  const itemCount = categories.reduce((sum, cat) => sum + cat.items.length, 0);

  return (
    <div className="mx-auto max-w-lg overflow-x-clip">
      <div className="ticket-check relative bg-[#f7f1df] text-[#1c1914] shadow-[0_10px_0_#c9b78a,0_18px_36px_rgba(28,25,20,0.12)]">
        {/* Tear strip */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-2 bg-[radial-gradient(circle_at_center,#e9dfc8_3px,transparent_3.5px)] bg-[length:10px_10px] bg-[position:-5px_center]"
        />

        <header className="relative border-b border-dashed border-[#1c1914]/35 px-4 pb-3.5 pt-5 text-center">
          <div className="absolute right-3 top-3 rotate-[8deg] rounded-[2px] border-2 border-[#b42318]/70 px-1.5 py-0.5 font-mono text-[8px] font-black uppercase tracking-[0.16em] text-[#b42318]/80">
            Kitchen
          </div>
          <p className="text-[11px] font-black uppercase tracking-[0.38em]">Guest check</p>
          <p className="mt-1.5 font-mono text-[11px] text-[#6b6250]">ORDER · OPEN TABLE</p>
          <div className="mt-2 flex items-center justify-center gap-3 font-mono text-[9px] uppercase tracking-[0.18em] text-[#1c1914]/45">
            <span>Srv 01</span>
            <span aria-hidden>·</span>
            <span>{itemCount} lines</span>
          </div>
        </header>

        {categories.map((cat) => (
          <section
            key={cat.id}
            id={`cat-${cat.id}`}
            className="scroll-mt-28 border-b border-dashed border-[#1c1914]/25 px-3 py-3 sm:px-4"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#1c1914] wrap-anywhere">
                {cat.name}
              </h3>
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-widest text-[#6b6250]">
                {cat.items.length} items
              </span>
            </div>
            <div className="divide-y divide-dashed divide-[#1c1914]/15">
              {cat.items.map((item, index) => (
                <TicketLine
                  key={item.id}
                  item={item}
                  currencySymbol={currencySymbol}
                  onSelectItem={onSelectItem}
                  index={index}
                />
              ))}
            </div>
          </section>
        ))}

        <footer className="space-y-1 px-4 py-4 text-center">
          <div className="mx-auto h-px w-24 border-t border-dashed border-[#1c1914]/35" />
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6b6250]">
            Thank you · Ask for today&apos;s specials
          </p>
          <p className="font-mono text-[9px] tracking-wide text-[#1c1914]/35">
            *** end of check ***
          </p>
        </footer>

        {/* Bottom tear */}
        <div
          aria-hidden
          className="h-2 bg-[radial-gradient(circle_at_center,#e9dfc8_3px,transparent_3.5px)] bg-[length:10px_10px] bg-[position:-5px_center]"
        />
      </div>
    </div>
  );
}
