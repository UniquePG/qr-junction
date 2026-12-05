import { DietMark, formatMoney, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

export default function BoardTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-5 overflow-x-clip font-mono">
      <div className="flex items-center justify-between gap-3 border border-[#2a2f3a] bg-[#12151c] px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f5c84c]">Departures</p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#d7c59a]">Live board</p>
      </div>

      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 overflow-hidden rounded-xl border border-[#2a2f3a] bg-[#0d1016]">
          <div className="flex items-center justify-between gap-3 border-b border-[#2a2f3a] bg-[#151922] px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d7c59a]">Platform</p>
              <h3 className="mt-0.5 truncate text-[12px] font-bold uppercase tracking-[0.16em] text-[#f5c84c]">
                {cat.name}
              </h3>
            </div>
            <span className="shrink-0 rounded-sm bg-[#f5c84c] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#0b0c0f]">
              {cat.items.length} dest
            </span>
          </div>

          <div className="divide-y divide-[#1f2430]">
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
                className="w-full min-w-0 cursor-pointer bg-[#0b0d12] px-3 py-3 text-left transition hover:bg-[#12151c]"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-5 shrink-0 text-[10px] tabular-nums text-[#d7c59a]/80">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <DietMark item={item} />
                        <span className="wrap-anywhere text-[13px] font-semibold uppercase tracking-[0.04em] text-[#f5e7c0]">
                          {item.name}
                        </span>
                      </span>
                      <span className="mb-[3px] min-w-[1rem] flex-1 border-b border-dotted border-[#f5c84c]/35" />
                      <span className="shrink-0 text-[13px] font-bold tabular-nums text-[#f5c84c]">
                        <ItemPrice
                          item={item}
                          symbol={currencySymbol}
                          price={item.variants?.[0]?.price ?? item.price}
                        />
                      </span>
                    </div>

                    {item.variants && item.variants.length > 1 ? (
                      <p className="mt-1 pl-5 text-[10px] leading-relaxed text-[#d7c59a]">
                        {item.variants
                          .map((variant) => `${variant.label} ${formatMoney(currencySymbol, variant.price)}`)
                          .join("  ·  ")}
                      </p>
                    ) : null}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-5">
                      {item.isPopular ? (
                        <span className="inline-flex rounded-sm bg-[#f5c84c] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#0b0c0f]">
                          Express
                        </span>
                      ) : null}
                      <ItemTags item={item} hidePopular />
                    </div>

                    <div className="mt-2.5 flex justify-end pl-5" onClick={(event) => event.stopPropagation()}>
                      <PlateSlot item={item} inline />
                    </div>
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
