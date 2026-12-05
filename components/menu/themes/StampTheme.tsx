import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "★";
}

function StampPlaceholder({ item }: { item: MenuItem }) {
  const initial = dishInitial(item.name);
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#efe6d6]">
      <div
        aria-hidden
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 25%, rgba(255,252,245,0.9) 0%, transparent 40%),
            linear-gradient(160deg, #f5efe4 0%, #e4d8c4 55%, #d4c4aa 100%)
          `,
        }}
      />
      {/* Engraved line texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.2]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(29,53,87,0.08) 2px, rgba(29,53,87,0.08) 3px)",
        }}
      />
      {/* Ornamental frame */}
      <div
        aria-hidden
        className="absolute inset-[8%] border border-[#1d3557]/20"
      />
      <div
        aria-hidden
        className="absolute inset-[12%] border border-dashed border-[#c1121f]/25"
      />

      <div className="relative z-[1] flex flex-col items-center gap-0.5 px-2 text-center">
        <span className="font-serif text-[1.55rem] font-black leading-none text-[#1d3557]/75">
          {initial}
        </span>
        <span className="text-[8px] font-black uppercase tracking-[0.22em] text-[#c1121f]/70">
          Issue
        </span>
      </div>
    </div>
  );
}

function Postmark() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -right-0.5 -top-0.5 z-[2] flex h-11 w-11 rotate-[14deg] items-center justify-center rounded-full border-[1.5px] border-[#c1121f]/75 bg-transparent"
    >
      <div className="absolute inset-[3px] rounded-full border border-[#c1121f]/45" />
      <div className="relative text-center leading-none">
        <p className="text-[5.5px] font-black uppercase tracking-[0.08em] text-[#c1121f]/85">QRJ</p>
        <p className="mt-0.5 text-[5px] font-bold uppercase tracking-wider text-[#c1121f]/65">Menu</p>
      </div>
      {/* Cancel bars */}
      <span className="absolute -left-4 top-[42%] h-[1.5px] w-5 -rotate-12 bg-[#c1121f]/55" />
      <span className="absolute -left-3 top-[58%] h-[1.5px] w-4 -rotate-12 bg-[#c1121f]/4" />
    </div>
  );
}

function StampCard({
  item,
  currencySymbol,
  onSelectItem,
  tilt,
}: {
  item: MenuItem;
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
  tilt: "left" | "right";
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
      className={`stamp-perforation group relative min-w-0 cursor-pointer text-left shadow-[0_6px_16px_rgba(29,53,87,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(29,53,87,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c1121f] ${
        tilt === "left" ? "-rotate-[0.8deg]" : "rotate-[0.8deg]"
      }`}
    >
      <div className="relative border border-[#1d3557]/80 bg-[#fffdf8] p-1.5">
        {/* Denomination corner */}
        <div className="absolute left-1.5 top-1.5 z-[2] rounded-[1px] bg-[#1d3557] px-1 py-0.5">
          <span className="text-[8px] font-black tabular-nums leading-none text-[#fffdf8]">
            {item.variants?.[0] ? (
              <>
                {currencySymbol}
                {Number(item.variants[0].price).toFixed(0)}
              </>
            ) : (
              <ItemPrice item={item} symbol={currencySymbol} />
            )}
          </span>
        </div>

        <Postmark />

        <div className="relative aspect-[5/4] overflow-hidden bg-[#e9e1d2]">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <StampPlaceholder item={item} />
          )}
        </div>

        <div className="mt-2 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-1">
            <h4 className="flex min-w-0 items-center gap-1 text-[12px] font-black leading-snug text-[#1d3557] wrap-anywhere">
              <DietMark item={item} />
              <span className="min-w-0">{item.name}</span>
            </h4>
            {item.isPopular ? (
              <span className="shrink-0 text-[8px] font-black uppercase tracking-[0.14em] text-[#c1121f]">
                First class
              </span>
            ) : null}
          </div>

          {!item.variants?.length ? (
            <p className="text-[12px] font-black tabular-nums text-[#c1121f]">
              <ItemPrice item={item} symbol={currencySymbol} />
            </p>
          ) : null}

          <VariantPills
            item={item}
            symbol={currencySymbol}
            className="mt-0.5 border border-[#1d3557]/40 px-1.5 py-0.5 text-[9px] text-[#1d3557]"
          />

          <div className="space-y-2 pt-0.5">
            <ItemTags item={item} hidePopular />
            <PlateSlot
              item={item}
              className="[&_button]:rounded-sm [&_button]:border-[#1d3557]/25 [&_button]:bg-white [&_button]:text-[#1d3557] [&_button]:shadow-none [&_div]:rounded-sm [&_div]:border-[#1d3557]/25 [&_div]:bg-white"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function StampTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-10 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          {/* Envelope / airmail header */}
          <div className="relative overflow-hidden rounded-sm border border-[#1d3557]/20 bg-[#fffdf8] px-3 py-2.5 shadow-[0_2px_8px_rgba(29,53,87,0.05)]">
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-1.5"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #c1121f 0 10px, #1d3557 10px 20px, #fffdf8 20px 30px)",
              }}
            />
            <div className="mt-1 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.28em] text-[#c1121f]">
                  Air mail · Special issue
                </p>
                <h3 className="mt-0.5 font-serif text-xl leading-tight text-[#1d3557] wrap-anywhere">
                  {cat.name}
                </h3>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1d3557]/55">
                  Postage
                </p>
                <p className="mt-0.5 text-[10px] font-bold tabular-nums text-[#1d3557]">
                  {cat.items.length} stamps
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {cat.items.map((item, index) => (
              <StampCard
                key={item.id}
                item={item}
                currencySymbol={currencySymbol}
                onSelectItem={onSelectItem}
                tilt={index % 2 === 0 ? "left" : "right"}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
