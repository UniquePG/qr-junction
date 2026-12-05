import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

export default function LanternTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-12 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-5">
          <div className="relative mx-auto max-w-xs text-center">
            <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#f3c97a]/45 to-transparent" />
            <div className="relative inline-flex flex-col items-center gap-1.5 bg-[#1f0b0e] px-4">
              <span className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#f3c97a]/70">
                Festival
              </span>
              <h3 className="text-[15px] font-black tracking-[0.04em] text-[#fff4d6] wrap-anywhere">
                {cat.name}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-x-5 sm:gap-y-3">
            {cat.items.map((item, index) => (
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
                className={`lantern-hang group min-w-0 cursor-pointer border-none bg-transparent p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#f3c97a]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f0b0e] ${
                  index % 2 === 1 ? "mt-7 sm:mt-9" : "mt-1"
                }`}
              >
                {/* Suspension */}
                <div className="relative mx-auto flex h-7 w-full flex-col items-center">
                  <span className="h-full w-px bg-gradient-to-b from-[#f3c97a]/15 via-[#f3c97a]/70 to-[#f3c97a]" />
                  <span className="absolute bottom-0 h-2.5 w-2.5 rounded-full border border-[#f3c97a] bg-[#2a0f12] shadow-[0_0_8px_rgba(243,201,122,0.55)]" />
                </div>

                {/* Crown */}
                <div className="relative mx-auto w-[72%] max-w-[7.5rem]">
                  <div className="h-2 rounded-t-full bg-gradient-to-b from-[#ffe4a8] via-[#e0b25a] to-[#b8892f] shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
                  <div className="mx-auto -mt-px h-1.5 w-[88%] rounded-b-sm bg-gradient-to-b from-[#c9963a] to-[#8f6a24]" />
                </div>

                {/* Paper body */}
                <div className="lantern-body relative mx-auto mt-0.5 w-full max-w-[11.5rem] overflow-hidden rounded-[48%_48%_46%_46%/18%_18%_22%_22%] border border-[#f3c97a]/35 px-2.5 pb-3.5 pt-3 sm:px-3">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-[0.22]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, transparent 0, transparent 11px, rgba(255,244,214,0.35) 11px, rgba(255,244,214,0.35) 12px)",
                    }}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-[10%_18%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,214,120,0.55)_0%,rgba(255,170,70,0.12)_42%,transparent_72%)]"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-[12%] top-[8%] h-[18%] rounded-full bg-gradient-to-b from-white/20 to-transparent"
                  />

                  <div className="relative z-[1] flex flex-col items-center text-center">
                    <div className="relative h-[3.65rem] w-[3.65rem] sm:h-16 sm:w-16">
                      <div className="absolute -inset-1 rounded-full bg-[radial-gradient(circle,rgba(243,201,122,0.45)_0%,transparent_70%)] blur-[2px]" />
                      <div className="relative h-full w-full overflow-hidden rounded-full border border-[#f3c97a]/75 bg-[#5c1216] shadow-[inset_0_0_12px_rgba(0,0,0,0.35)]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#9a2a32] to-[#5c1216]">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f3c97a]/70">
                              Dish
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <h4 className="mt-2.5 flex min-w-0 items-start justify-center gap-1 text-[11px] font-black leading-snug tracking-wide text-[#fff4d6] wrap-anywhere sm:text-[12px]">
                      <DietMark item={item} />
                      <span className="min-w-0 line-clamp-2">{item.name}</span>
                    </h4>

                    {!item.variants?.length ? (
                      <p className="mt-1 text-[13px] font-black tabular-nums text-[#f3c97a] drop-shadow-[0_0_8px_rgba(243,201,122,0.35)]">
                        <ItemPrice item={item} symbol={currencySymbol} />
                      </p>
                    ) : null}

                    <VariantPills
                      item={item}
                      symbol={currencySymbol}
                      className="mt-1 rounded-full bg-[#f3c97a] px-1.5 py-0.5 text-[9px] text-[#3a1012]"
                    />

                    <ItemTags item={item} className="mt-1.5 justify-center" />

                    <PlateSlot
                      item={item}
                      align="center"
                      className="mt-2.5 [&_button]:border-[#f3c97a]/55 [&_button]:bg-[#fff4d6] [&_button]:text-[#3a1012] [&_button]:shadow-[0_0_14px_rgba(243,201,122,0.28)] [&_div]:border-[#f3c97a]/40 [&_div]:bg-[#fff4d6] [&_div]:text-[#3a1012]"
                    />
                  </div>
                </div>

                {/* Base ring + tassel */}
                <div className="relative mx-auto w-[68%] max-w-[7rem]">
                  <div className="mx-auto h-1.5 w-[92%] rounded-t-sm bg-gradient-to-b from-[#c9963a] to-[#8f6a24]" />
                  <div className="h-2 rounded-b-full bg-gradient-to-b from-[#ffe4a8] via-[#e0b25a] to-[#b8892f] shadow-[0_3px_8px_rgba(0,0,0,0.35)]" />
                </div>
                <div className="mx-auto mt-0.5 flex h-5 w-8 flex-col items-center" aria-hidden>
                  <span className="h-2 w-px bg-[#f3c97a]/80" />
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[#f3c97a]" />
                  <span className="mt-0.5 flex items-start justify-center gap-[2px]">
                    <span className="h-2.5 w-[1.5px] rounded-full bg-gradient-to-b from-[#f3c97a] to-transparent" />
                    <span className="h-3.5 w-[1.5px] rounded-full bg-gradient-to-b from-[#ffe4a8] to-transparent" />
                    <span className="h-2.5 w-[1.5px] rounded-full bg-gradient-to-b from-[#f3c97a] to-transparent" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
