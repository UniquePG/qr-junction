import { DietMark, formatMoney, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

const ACT_LABELS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

function actLabel(index: number) {
  return ACT_LABELS[index] || String(index + 1);
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

/** Cast-portrait frame — photo when available, monogram when not. */
function CastPortrait({ item }: { item: MenuItem }) {
  return (
    <div className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-[0.2rem] border border-[#5a1f2a]/35 bg-[#ebe3d4] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)] sm:h-[5rem] sm:w-[5rem]">
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.image}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#efe6d8] via-[#e2d5c2] to-[#d4c3ab]">
          <span className="font-serif text-xl font-black leading-none text-[#5a1f2a]/55">
            {dishInitial(item.name)}
          </span>
          <span className="mt-1 text-[7px] font-bold uppercase tracking-[0.18em] text-[#5a1f2a]/35">
            Cast
          </span>
        </div>
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10"
      />
    </div>
  );
}

export default function PlaybillTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="mx-auto max-w-xl space-y-8 overflow-x-clip">
      {categories.map((cat, index) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28">
          <div className="overflow-hidden rounded-[0.45rem] border border-[#3a2a28] bg-[#f6f0e6] shadow-[0_16px_40px_rgba(0,0,0,0.32)]">
            <div className="relative bg-gradient-to-b from-[#7a2f3a] to-[#5a1f2a] px-3 py-3 text-center">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#e8d2a8]/35"
              />
              <p className="text-[9px] font-black uppercase tracking-[0.42em] text-[#e8d2a8]">
                Playbill
              </p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="h-px w-6 bg-[#e8d2a8]/35" />
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#e8d2a8]/80">
                  Act {actLabel(index)}
                </p>
                <span className="h-px w-6 bg-[#e8d2a8]/35" />
              </div>
              <h3 className="mt-1.5 font-serif text-[1.45rem] font-black leading-none tracking-tight text-[#f7efe2] wrap-anywhere">
                {cat.name}
              </h3>
              <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#e8d2a8]/65">
                {cat.items.length} {cat.items.length === 1 ? "featured dish" : "featured dishes"}
              </p>
            </div>

            <div className="divide-y divide-[#ddd2c0] border-t border-[#5a1f2a]">
              {cat.items.map((item, itemIndex) => (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectItem(item)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectItem(item);
                    }
                  }}
                  className="group cursor-pointer bg-[#f8f3ea] px-3 py-3.5 text-left transition hover:bg-[#fffdf8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#5a1f2a]"
                >
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <span className="mt-1 w-5 shrink-0 font-serif text-[12px] font-black tabular-nums text-[#5a1f2a]/45 sm:w-6 sm:text-[13px]">
                      {String(itemIndex + 1).padStart(2, "0")}
                    </span>

                    <CastPortrait item={item} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="flex min-w-0 items-center gap-1.5 font-serif text-[14px] font-black leading-snug tracking-tight text-[#1c1412] wrap-anywhere sm:text-[15px]">
                          <DietMark item={item} />
                          <span className="min-w-0">{item.name}</span>
                        </h4>
                        <span className="shrink-0 pt-0.5 font-serif text-[14px] font-black tabular-nums text-[#5a1f2a] sm:text-[15px]">
                          {item.variants?.length ? (
                            formatMoney(currencySymbol, item.variants[0].price)
                          ) : (
                            <ItemPrice item={item} symbol={currencySymbol} />
                          )}
                        </span>
                      </div>

                      {item.description ? (
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6a5f52]">
                          {item.description}
                        </p>
                      ) : null}

                      {item.variants && item.variants.length > 1 ? (
                        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#7a6f60]">
                          {item.variants
                            .map((variant) => `${variant.label} ${formatMoney(currencySymbol, variant.price)}`)
                            .join("  ·  ")}
                        </p>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {item.isPopular ? (
                          <span className="inline-flex items-center rounded-[2px] bg-[#5a1f2a] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.16em] text-[#e8d2a8]">
                            Encore
                          </span>
                        ) : null}
                        <ItemTags item={item} hidePopular />
                      </div>

                      <div className="mt-2.5 flex justify-end">
                        <PlateSlot
                          item={item}
                          align="end"
                          className="[&_button]:rounded-[2px] [&_button]:border-[#5a1f2a] [&_button]:bg-[#5a1f2a] [&_button]:text-[#f6efe4] [&_button]:shadow-none [&_div]:rounded-[2px] [&_div]:border-[#5a1f2a]/30 [&_div]:bg-white [&_div]:text-[#1c1412]"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-[#5a1f2a]/12 bg-[#efe6d8] px-3 py-2 text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#5a1f2a]/50">
                Curtain up · Order when ready
              </p>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
