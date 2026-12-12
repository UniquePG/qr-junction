"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import { ItemTags } from "@/components/menu/ItemTags";
import { DishOrderActions } from "@/components/menu/ordering/PlateControl";
import { SuggestionRail } from "@/components/menu/suggestions/SuggestionRail";
import { getThemeChrome } from "@/components/menu/themeChrome";
import { DietMark } from "@/components/menu/shared";

export function Nye2027DishSheet({
  item,
  currencySymbol,
  orderingEnabled,
  onClose,
}: {
  item: MenuItem;
  currencySymbol: string;
  orderingEnabled: boolean;
  onClose: () => void;
}) {
  const [variant, setVariant] = useState<string | null>(item.variants?.[0]?.label ?? null);
  useEffect(() => {
    setVariant(item.variants?.[0]?.label ?? null);
  }, [item]);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center bg-black/80 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.6rem] border border-[#dbbf88]/3 bg-[#2a344c] shadow-[0_24px_80px_rgba(0,0,0,0.7)] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-[52vw] max-h-72 min-h-52 w-full shrink-0 bg-[#343f58] sm:h-64">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#3d4863] to-[#1c2438]">
              <span className="nye-2027-display text-5xl font-semibold text-[#dbbf88]/55">
                {item.name.slice(0, 1).toUpperCase()}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a344c] via-transparent to-black/25" />
          {item.isPopular ? (
            <span className="absolute left-4 top-4 rounded-full border border-[#dbbf88]/45 bg-[#1c2438]/7 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#dbbf88] backdrop-blur-sm">
              Chef&apos;s special
            </span>
          ) : null}
          {item.isVeg || item.isNonVeg || item.isVegan ? (
            <span className="absolute right-14 top-4 drop-shadow-sm">
              <DietMark item={item} size="md" />
            </span>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#dbbf88]">
              Midnight plate
            </p>
            <h3 className="nye-2027-display mt-1 text-[1.7rem] font-semibold tracking-tight text-[#faf6ec]">
              {item.name}
            </h3>
            <ItemTags item={item} size="md" className="mt-2.5" />
          </div>
          {item.description ? (
            <p className="text-sm leading-relaxed text-[#c4b396]">{item.description}</p>
          ) : (
            <p className="text-sm italic leading-relaxed text-[#c4b396]">
              Created exclusively for our New Year&apos;s celebration.
            </p>
          )}
          <p className="nye-2027-display text-2xl font-semibold tabular-nums text-[#dbbf88]">
            {currencySymbol}
            {Number(item.price).toFixed(0)}
          </p>
          {orderingEnabled ? (
            <div className="border-t border-[#dbbf88]/15 pt-3">
              <SuggestionRail
                sourceItemId={item.id}
                chrome={getThemeChrome("nye-2027")}
                currencySymbol={currencySymbol}
                themeId="nye-2027"
              />
            </div>
          ) : null}
        </div>

        {orderingEnabled ? (
          <div
            className="shrink-0 border-t border-[#dbbf88]/2 bg-[#1c2438] px-5 pt-3"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <DishOrderActions
              item={item}
              variantLabel={variant}
              onVariant={setVariant}
              currencySymbol={currencySymbol}
              sticky
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
