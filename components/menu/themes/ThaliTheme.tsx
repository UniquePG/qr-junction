import { DietMark, VariantPills, ItemPrice } from "../shared";
import { ItemTags } from "../ItemTags";
import type { MenuItem, ThemeViewProps } from "../types";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";

function BrassFork({ className, gradId }: { className?: string; gradId: string }) {
  return (
    <svg viewBox="0 0 36 200" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={gradId} x1="18" y1="0" x2="18" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f8e7a8" />
          <stop offset="0.45" stopColor="#d4a017" />
          <stop offset="1" stopColor="#8b3d12" />
        </linearGradient>
      </defs>
      <path d="M7 8v34c0 8 3.4 12 11 12s11-4 11-12V8" stroke={`url(#${gradId})`} strokeWidth="3" strokeLinecap="round" />
      <path d="M7 8v22M13.7 8v30M22.3 8v30M29 8v22" stroke={`url(#${gradId})`} strokeWidth="3" strokeLinecap="round" />
      <path d="M18 54v122" stroke={`url(#${gradId})`} strokeWidth="5" strokeLinecap="round" />
      <path d="M12 176c6 16 12 16 18 0" stroke={`url(#${gradId})`} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function BrassSpoon({ className, gradId }: { className?: string; gradId: string }) {
  return (
    <svg viewBox="0 0 36 200" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={gradId} x1="18" y1="0" x2="18" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f8e7a8" />
          <stop offset="0.45" stopColor="#d4a017" />
          <stop offset="1" stopColor="#8b3d12" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="26" rx="12" ry="20" fill="#f3e3c0" stroke={`url(#${gradId})`} strokeWidth="3.2" />
      <path d="M18 46v130" stroke={`url(#${gradId})`} strokeWidth="5" strokeLinecap="round" />
      <path d="M12 176c6 16 12 16 18 0" stroke={`url(#${gradId})`} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function dishInitial(name: string) {
  const letter = name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "·";
}

function KatoriBowl({ item }: { item: MenuItem }) {
  const hasDiet = item.isNonVeg || item.isVeg || item.isVegan;
  return (
    <div className="relative mx-auto h-[5.1rem] w-[5.1rem] sm:h-24 sm:w-24">
      {/* Bowl shadow / foot */}
      <div
        aria-hidden
        className="absolute inset-x-[12%] bottom-0 h-2 rounded-full bg-[#8b3d12]/18 blur-[2px]"
      />
      {/* Outer brass rim */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6e08a] via-[#d4a017] to-[#8b3d12] p-[3px] shadow-[0_6px_14px_rgba(139,61,18,0.18)]">
        <div className="h-full w-full overflow-hidden rounded-full bg-[#f6ead8] ring-1 ring-[#fff8ee]/80">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
            />
          ) : (
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#f0dcc0] via-[#e2c39a] to-[#c9a574]">
              <div
                aria-hidden
                className="absolute inset-[18%] rounded-full border border-[#8b3d12]/15"
              />
              <div className="relative z-[1] text-center">
                <p className="font-serif text-lg font-black leading-none text-[#8b3d12]/70">
                  {dishInitial(item.name)}
                </p>
                <p className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.16em] text-[#8b3d12]/45">
                  Katori
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Inner brass highlight ring */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[7%] rounded-full border border-white/35"
      />
      {hasDiet ? (
        <span className="absolute bottom-0.5 right-0.5 z-[2] flex h-5 w-5 items-center justify-center rounded-full bg-[#fff8ee] shadow-[0_2px_6px_rgba(139,61,18,0.2)] ring-1 ring-[#d4a017]/45 sm:bottom-1 sm:right-1">
          <DietMark item={item} />
        </span>
      ) : null}
    </div>
  );
}

function ThaliDish({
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
      className="group min-w-0 cursor-pointer border-none bg-transparent p-1.5 text-center outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-[#d4a017]/70"
    >
      <KatoriBowl item={item} />

      <div className="mt-3 min-w-0 space-y-1">
        <h4 className="text-[12px] font-black leading-snug text-[#3d2414] wrap-anywhere sm:text-[13px]">
          {item.name}
        </h4>

        {!item.variants?.length ? (
          <p className="text-sm font-black tabular-nums text-[#c45c26]">
            <ItemPrice item={item} symbol={currencySymbol} />
          </p>
        ) : null}

        <VariantPills
          item={item}
          symbol={currencySymbol}
          className="rounded-full bg-[#c45c26] px-1.5 py-0.5 text-[9px] font-bold text-white"
        />

        {item.isPopular ? (
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8b3d12]">
            House favourite
          </p>
        ) : null}

        <ItemTags item={item} hidePopular className="justify-center" />

        <PlateSlot
          item={item}
          align="center"
          className="mt-2 [&_button]:border-[#d4a017]/50 [&_button]:bg-[#fff8ee] [&_button]:text-[#8b3d12] [&_button]:shadow-none [&_div]:border-[#d4a017]/40 [&_div]:bg-white [&_div]:text-[#3d2414]"
        />
      </div>
    </article>
  );
}

function CrossedCutlery({ catId }: { catId: number | string }) {
  return (
    <div aria-hidden className="relative mx-auto h-11 w-16">
      <BrassFork
        gradId={`thali-fork-mark-${catId}`}
        className="absolute left-1/2 top-0 h-11 w-[1.15rem] -translate-x-[70%] -rotate-[38deg] opacity-90"
      />
      <BrassSpoon
        gradId={`thali-spoon-mark-${catId}`}
        className="absolute left-1/2 top-0 h-11 w-[1.15rem] -translate-x-[30%] rotate-[38deg] opacity-90"
      />
    </div>
  );
}

export default function ThaliTheme({ categories, currencySymbol, onSelectItem }: ThemeViewProps) {
  return (
    <div className="space-y-12 overflow-x-clip">
      {categories.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28 space-y-4">
          <div className="text-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.32em] text-[#d4a017]">
              Brass thali
            </p>
            <div className="mt-1.5">
              <CrossedCutlery catId={cat.id} />
            </div>
            <h3 className="mt-1 text-xl font-black tracking-tight text-[#8b3d12] wrap-anywhere">
              {cat.name}
            </h3>
            <div className="mx-auto mt-2 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#f6e08a] via-[#d4a017] to-[#8b3d12]" />
          </div>

          {/* Full-width brass platter — cutlery watermark sits behind the dishes */}
          <div className="relative min-w-0 overflow-hidden rounded-[2.4rem] bg-gradient-to-br from-[#f6e08a] via-[#d4a017] to-[#8b3d12] p-[3px] shadow-[0_18px_40px_rgba(139,61,18,0.18)]">
            <div className="rounded-[2.25rem] bg-gradient-to-b from-[#fff4e4] to-[#f6ead8] p-[0.35rem]">
              <div className="relative rounded-[2rem] border border-[#d4a017]/35 bg-[#fff8ee] px-3 py-5 sm:px-5 sm:py-6">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-3 rounded-[1.7rem] border border-[#d4a017]/25"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-5 rounded-[1.45rem] border border-dashed border-[#d4a017]/20"
                />

                {/* Crossed brass cutlery watermark inside the platter */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                >
                  <BrassFork
                    gradId={`thali-fork-wm-${cat.id}`}
                    className="absolute h-[78%] w-10 -rotate-[32deg] opacity-[0.14] sm:w-12"
                  />
                  <BrassSpoon
                    gradId={`thali-spoon-wm-${cat.id}`}
                    className="absolute h-[78%] w-10 rotate-[32deg] opacity-[0.14] sm:w-12"
                  />
                </div>

                <div className="relative grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6">
                  {cat.items.map((item) => (
                    <ThaliDish
                      key={item.id}
                      item={item}
                      currencySymbol={currencySymbol}
                      onSelectItem={onSelectItem}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
