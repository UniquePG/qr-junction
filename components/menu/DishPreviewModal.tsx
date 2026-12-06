"use client";

import { Sparkles, Utensils, X } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import type { ThemeChrome } from "@/components/menu/themeChrome";
import { ItemTags } from "@/components/menu/ItemTags";
import { ItemPrice } from "@/components/menu/shared";
import { DishOrderActions } from "@/components/menu/ordering/PlateControl";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";
import { SuggestionRail } from "@/components/menu/suggestions/SuggestionRail";

function VegMark() {
  return (
    <span
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-emerald-600 bg-white"
      aria-label="Veg"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-600" />
    </span>
  );
}

function NonVegMark() {
  return (
    <span
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-red-600 bg-white"
      aria-label="Non-veg"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
    </span>
  );
}

export function DishPreviewModal({
  item,
  chrome,
  currencySymbol,
  orderingEnabled,
  variantLabel,
  onVariant,
  onClose,
}: {
  item: MenuItem;
  chrome: ThemeChrome;
  currencySymbol: string;
  orderingEnabled: boolean;
  variantLabel: string | null;
  onVariant: (label: string) => void;
  onClose: () => void;
}) {
  const i18n = useMenuLocaleOptional();
  const variants = item.variants?.length ? item.variants : null;
  const fromPrice = variants
    ? Math.min(...variants.map((variant) => Number(variant.price)))
    : null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        className={`relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[1.5rem] shadow-2xl sm:rounded-[1.5rem] ${chrome.modal}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-black/55 text-white shadow-md backdrop-blur-sm transition hover:bg-black/70"
        >
          <X className="h-4 w-4" />
        </button>

        {item.image ? (
          <div className="relative h-52 w-full shrink-0 overflow-hidden bg-slate-200 sm:h-72">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
          </div>
        ) : (
          <div
            className={`flex h-36 w-full shrink-0 items-center justify-center border-b sm:h-44 ${chrome.empty}`}
          >
            <Utensils className="h-10 w-10 opacity-50" />
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-3 pt-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              {item.isVeg ? <span className="mt-1"><VegMark /></span> : null}
              {item.isNonVeg ? <span className="mt-1"><NonVegMark /></span> : null}
              <div className="min-w-0 flex-1">
                <h3 className={`text-[1.35rem] font-bold leading-tight tracking-tight wrap-anywhere ${chrome.title}`}>
                  {item.name}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {variants && fromPrice != null ? (
                    orderingEnabled ? (
                      <p className={`text-[15px] font-semibold ${chrome.modalMuted}`}>
                        From {currencySymbol}
                        {fromPrice.toFixed(0)}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {variants.map((variant) => (
                          <div
                            key={variant.label}
                            className={`flex min-w-[4.5rem] flex-col items-center rounded-xl border px-2.5 py-1.5 ${chrome.empty}`}
                          >
                            <span className={`text-[9px] font-semibold uppercase tracking-wider ${chrome.modalMuted}`}>
                              {variant.label}
                            </span>
                            <span className="text-sm font-black">
                              {currencySymbol}
                              {Number(variant.price).toFixed(0)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <p className="text-lg font-black tabular-nums">
                      <ItemPrice item={item} symbol={currencySymbol} />
                    </p>
                  )}
                  {item.isPopular ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      <Sparkles className="h-3 w-3 fill-amber-500 text-amber-500" />
                      Bestseller
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <ItemTags item={item} hidePopular size="md" className="!mt-0" />

            {item.description ? (
              <div className="rounded-2xl border border-current/8 bg-black/[0.02] px-3.5 py-3">
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${chrome.modalMuted}`}>
                  {i18n?.t("dishDescription") || "Description"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed opacity-90">{item.description}</p>
              </div>
            ) : null}

            {orderingEnabled ? (
              <SuggestionRail
                sourceItemId={item.id}
                chrome={chrome}
                currencySymbol={currencySymbol}
                className="pt-1"
              />
            ) : null}
          </div>
        </div>

        {orderingEnabled ? (
          <div className="shrink-0 border-t border-current/10 bg-inherit px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <DishOrderActions
              item={item}
              variantLabel={variantLabel}
              onVariant={onVariant}
              currencySymbol={currencySymbol}
              sticky
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
