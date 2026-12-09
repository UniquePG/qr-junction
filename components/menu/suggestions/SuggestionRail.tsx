"use client";

import { Plus } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import type { ThemeChrome } from "@/components/menu/themeChrome";
import { usePlate } from "@/components/menu/ordering/PlateContext";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";
import type { GuestSuggestionItem } from "@/lib/menu/suggestions/types";
import { toast } from "@/lib/toast";
import { getSuggestionThemeVoice } from "./themeVoice";
import { logSuggestionEvent, useMenuSuggestions } from "./useMenuSuggestions";

function toMenuItem(item: GuestSuggestionItem): MenuItem {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    image: item.image,
    variants: item.variants || null,
    config: null,
    isAvailable: true,
    isVeg: item.isVeg,
    isNonVeg: item.isNonVeg,
    isVegan: item.isVegan,
    isPopular: false,
  };
}

function SuggestionSkeleton({
  chrome,
  layout,
  title,
}: {
  chrome: ThemeChrome;
  layout: string;
  title: string;
}) {
  const rounded =
    layout === "ticket" || layout === "magazine" || layout === "playbill" || layout === "book"
      ? "rounded-sm"
      : layout === "thali"
        ? "rounded-full"
        : layout === "polaroid" || layout === "stamp"
          ? "rounded-md"
          : "rounded-2xl";

  const cardShell =
    layout === "book"
      ? "border border-[#d4c4a8] bg-[#fffaf2] shadow-[2px_3px_0_rgba(28,20,16,0.06)]"
      : layout === "neon"
        ? "border border-[#3a1d55] bg-[#12091f]"
        : layout === "board"
          ? "border border-[#2a2f3a] bg-[#12151c]"
          : layout === "chalk"
            ? "border border-white/10 bg-black/20"
            : `${chrome.empty} border`;

  const pulseBar =
    layout === "book"
      ? "bg-[#e8d9c4]"
      : layout === "neon"
        ? "bg-[#3a1d55]"
        : layout === "board"
          ? "bg-[#2a2f3a]"
          : "bg-current/15";

  const waitingLabel =
    layout === "book"
      ? "Finding the next page…"
      : layout === "neon"
        ? "Scanning the night…"
        : layout === "board"
          ? "Writing the specials…"
          : layout === "ticket" || layout === "playbill"
            ? "Checking the programme…"
            : layout === "thali"
              ? "Choosing a side…"
              : "Finding the best match…";

  return (
    <div className="space-y-2.5" aria-busy="true" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className={`truncate ${chrome.modalMuted}`}>{title}</p>
        <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${chrome.modalMuted}`}>
          <span
            className={`h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70`}
          />
          {waitingLabel}
        </span>
      </div>
      <div className="flex gap-2.5 overflow-hidden">
        {[0, 1, 2].map((key) => (
          <div key={key} className={`w-[8.85rem] shrink-0 overflow-hidden ${rounded} ${cardShell}`}>
            <div className={`h-20 w-full animate-pulse ${pulseBar}`} />
            <div className="space-y-2 p-2.5">
              <div className={`h-3 w-[80%] animate-pulse rounded ${pulseBar}`} />
              <div className={`h-2.5 w-[55%] animate-pulse rounded ${pulseBar}`} />
              <div className={`mt-1 h-6 w-full animate-pulse rounded ${pulseBar}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuggestionRail({
  sourceItemId,
  chrome,
  currencySymbol,
  compact = false,
  className = "",
  surface = "dish",
  themeId,
}: {
  sourceItemId: number;
  chrome: ThemeChrome;
  currencySymbol: string;
  compact?: boolean;
  className?: string;
  surface?: "dish" | "cart";
  /** Optional override; defaults to the live guest menu theme. */
  themeId?: string;
}) {
  const locale = useMenuLocaleOptional();
  const plate = usePlate();
  const restaurantId = locale?.restaurant?.id;
  const menuId = locale?.menu?.id;
  const resolvedTheme = themeId || locale?.menu?.theme || "modern";
  const voice = getSuggestionThemeVoice(resolvedTheme);
  const enabled = Boolean(locale?.restaurant?.menuItemSuggestionsEnabled && plate?.enabled);

  const plateItemIds = plate?.lines.map((line) => line.item.id) || [];
  const { loading, items } = useMenuSuggestions({
    enabled,
    restaurantId: restaurantId || 0,
    menuId: menuId || 0,
    itemId: sourceItemId,
    plateItemIds,
  });

  if (!enabled) return null;

  const title = surface === "cart" ? voice.cartTitle : voice.dishTitle;

  if (loading) {
    return (
      <div className={className}>
        <SuggestionSkeleton chrome={chrome} layout={voice.layout} title={title} />
      </div>
    );
  }
  if (!items.length) return null;

  const onAdd = (item: GuestSuggestionItem) => {
    if (!plate || !restaurantId || !menuId) return;
    const menuItem = toMenuItem(item);
    if (menuItem.variants?.length) {
      plate.openItem(menuItem);
      toast.info(`Choose a portion for ${item.name}`);
    } else {
      plate.add(menuItem, null);
      toast.success(`${item.name} added to your cart`);
    }
    logSuggestionEvent({
      restaurantId,
      menuId,
      sourceItemId,
      suggestedItemId: item.id,
      event: "ADD",
    });
  };

  const gap = voice.layout === "polaroid" || voice.layout === "stamp" ? "gap-3.5" : "gap-2.5";

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-3">
        <p className={`${voice.titleClass} ${chrome.modalMuted}`}>{title}</p>
        {voice.layout === "board" ? (
          <span className={`font-mono text-[9px] uppercase tracking-[0.18em] ${chrome.modalMuted}`}>Live board</span>
        ) : null}
        {voice.layout === "playbill" ? (
          <span className={`font-serif text-[10px] italic ${chrome.modalMuted}`}>Programme</span>
        ) : null}
      </div>

      <div
        className={`-mx-1 mt-2.5 flex ${gap} overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        {items.map((item, index) => {
          const reason = item.reason || voice.emptyReason;
          const cardTone = voice.cardClass.includes("bg-") ? voice.cardClass : `${voice.cardClass} ${chrome.card}`;

          return (
            <article
              key={item.id}
              className={`w-[8.85rem] shrink-0 overflow-hidden ${cardTone} ${compact ? "" : ""}`}
            >
              {voice.showIndex && voice.indexLabel ? (
                <p className={`px-2.5 pt-2 text-[9px] font-bold uppercase tracking-[0.14em] ${chrome.modalMuted}`}>
                  {voice.indexLabel(index)}
                </p>
              ) : null}

              <div
                className={`relative overflow-hidden ${voice.imageClass} ${
                  voice.layout === "thali" || voice.layout === "polaroid" ? "" : "w-full"
                } ${chrome.empty}`}
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-bold opacity-40">
                    {item.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                {voice.layout === "neon" ? (
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(232,121,249,0.22),transparent_55%)]" />
                ) : null}
                {voice.layout === "lantern" ? (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-orange-900/25 to-transparent" />
                ) : null}
              </div>

              <div className={`space-y-1.5 ${voice.layout === "polaroid" ? "px-2 pb-2.5 pt-1.5" : "p-2.5"}`}>
                <p
                  className={`line-clamp-2 text-[12px] font-semibold leading-snug ${
                    voice.layout === "polaroid" ? "text-center font-serif" : ""
                  } ${voice.layout === "board" ? "font-mono uppercase tracking-wide" : ""}`}
                >
                  {item.name}
                </p>
                {reason ? (
                  <p className={`line-clamp-2 ${voice.reasonClass} ${chrome.modalMuted}`}>{reason}</p>
                ) : null}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`text-[12px] font-bold tabular-nums ${
                      voice.layout === "board" ? "font-mono text-amber-100" : ""
                    }`}
                  >
                    {currencySymbol}
                    {Number(item.price).toFixed(0)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item)}
                    className={`inline-flex cursor-pointer items-center gap-0.5 border px-2 py-1 text-[10px] font-bold ${
                      voice.ctaClass.includes("bg-") || voice.ctaClass.includes("text-")
                        ? voice.ctaClass
                        : `${voice.ctaClass} ${chrome.menuChip}`
                    }`}
                  >
                    <Plus className="h-3 w-3" />
                    {voice.addLabel}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Cart strip with theme-specific “complete the plate” voice. */
export function CartSuggestionStrip({
  chrome,
  currencySymbol,
  themeId,
}: {
  chrome: ThemeChrome;
  currencySymbol: string;
  themeId?: string;
}) {
  const locale = useMenuLocaleOptional();
  const plate = usePlate();
  const last = plate?.lines[plate.lines.length - 1];
  if (!last) return null;
  return (
    <SuggestionRail
      sourceItemId={last.item.id}
      chrome={chrome}
      currencySymbol={currencySymbol}
      compact
      surface="cart"
      themeId={themeId || locale?.menu?.theme}
      className="border-t border-current/10 pt-3"
    />
  );
}
