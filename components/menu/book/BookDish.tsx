"use client";

import { Sparkles, UtensilsCrossed } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import { BookAddControl } from "@/components/menu/book/BookAddControl";
import { ItemTags } from "@/components/menu/ItemTags";
import { tagsForItem } from "@/lib/menu/item-config";

function VegMark({ size = "sm" }: { size?: "sm" | "md" }) {
  const box = size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";
  const dot = size === "md" ? "h-[7px] w-[7px]" : "h-1.5 w-1.5";
  return (
    <span
      className={`inline-flex ${box} shrink-0 items-center justify-center rounded-[2px] border border-emerald-700 bg-white`}
      aria-label="Veg"
    >
      <span className={`${dot} rounded-full bg-emerald-700`} />
    </span>
  );
}

function NonVegMark({ size = "sm" }: { size?: "sm" | "md" }) {
  const box = size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";
  const dot = size === "md" ? "h-[7px] w-[7px]" : "h-1.5 w-1.5";
  return (
    <span
      className={`inline-flex ${box} shrink-0 items-center justify-center rounded-[2px] border border-red-700 bg-white`}
      aria-label="Non-veg"
    >
      <span className={`${dot} rounded-full bg-red-700`} />
    </span>
  );
}

/** Paper seal on the photo — stays aligned no matter how long the dish name runs. */
function DietSeal({ isVeg, isNonVeg }: { isVeg?: boolean | null; isNonVeg?: boolean | null }) {
  if (!isVeg && !isNonVeg) return null;
  return (
    <div className="menu-book-diet-seal">
      {isVeg ? <VegMark size="md" /> : null}
      {isNonVeg ? <NonVegMark size="md" /> : null}
    </div>
  );
}

function DishImagePlaceholder({ name }: { name: string }) {
  const initial = name.trim().slice(0, 1).toUpperCase() || "M";
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, #f7f0e4 0%, #ebe0ce 55%, #e0d2bc 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[14%] rounded-full border border-dashed border-[#c4a574]/45"
      />
      <div
        aria-hidden
        className="absolute inset-[24%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.65), transparent 55%), radial-gradient(circle at 60% 70%, rgba(196,165,116,0.25), transparent 60%)",
        }}
      />
      <div className="relative z-[1] flex flex-col items-center gap-1.5 px-2 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1c1410]/8 text-[#8a3f1a] shadow-inner">
          <UtensilsCrossed className="h-5 w-5" strokeWidth={1.6} />
        </span>
        <p className="text-[18px] font-semibold leading-none tracking-wide text-[#8a3f1a]">{initial}</p>
        <p className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#a08b7c]">
          <Sparkles className="h-2.5 w-2.5" />
          Chef&apos;s plate
        </p>
      </div>
    </div>
  );
}

function PhotoFrame({
  item,
  className,
}: {
  item: MenuItem;
  className?: string;
}) {
  return (
    <div className={`menu-book-photo-frame relative ${className || ""}`}>
      <div aria-hidden className="menu-book-photo-shadow" />
      <div className="menu-book-photo-mat">
        <div className="menu-book-photo-bevel">
          <div className="menu-book-photo-glass">
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <DishImagePlaceholder name={item.name} />
            )}
            <DietSeal isVeg={item.isVeg} isNonVeg={item.isNonVeg} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Zig-zag row (multi-item pages) or stacked column (single-item pages).
 */
export function BookDish({
  item,
  currencySymbol,
  onOpen,
  imageSide = "left",
  layout = "row",
}: {
  item: MenuItem;
  currencySymbol: string;
  onOpen: (item: MenuItem) => void;
  imageSide?: "left" | "right";
  layout?: "row" | "column";
}) {
  const price = Number(item.price);
  const hasVariants = Boolean(item.variants?.length);
  const hasTags = tagsForItem(item).length > 0;
  const imageLeft = imageSide === "left";
  const solo = layout === "column";

  const copy = (
    <div className={`flex min-w-0 flex-col ${solo ? "items-center px-1 text-center" : "flex-1 justify-center py-1 text-left"}`}>
      <h3
        className={`min-w-0 font-semibold uppercase leading-snug tracking-wide text-[#1c1410] ${
          solo ? "text-[17px] sm:text-[18px]" : "text-[14px] sm:text-[15px]"
        }`}
      >
        {item.name}
      </h3>

      {item.description ? (
        <p
          className={`mt-1.5 leading-relaxed text-[#6b5a50] ${
            solo ? "line-clamp-4 max-w-[36ch] text-[12px]" : "line-clamp-3 text-[11px]"
          }`}
        >
          {item.description}
        </p>
      ) : null}

      {hasTags ? (
        <ItemTags
          item={item}
          size="sm"
          className={`mt-2 ${solo ? "justify-center" : ""}`}
        />
      ) : null}

      <div className={`mt-3 flex flex-wrap items-center gap-2 ${solo ? "w-full max-w-xs justify-between" : "justify-between"}`}>
        <p className={`font-bold tabular-nums text-[#1c1410] ${solo ? "text-[18px]" : "text-[16px]"}`}>
          {hasVariants ? (
            <span className="mr-1 text-[9px] font-semibold uppercase tracking-wider text-[#a08b7c]">from</span>
          ) : null}
          {currencySymbol}
          {price.toFixed(0)}
        </p>
        <div onClick={(event) => event.stopPropagation()}>
          <BookAddControl item={item} />
        </div>
      </div>
    </div>
  );

  if (solo) {
    return (
      <article
        className="flex h-full min-h-0 cursor-pointer flex-col gap-3.5"
        onClick={() => onOpen(item)}
      >
        <PhotoFrame item={item} className="min-h-0 w-full flex-[1.35] basis-0" />
        <div className="shrink-0 pb-1">{copy}</div>
      </article>
    );
  }

  return (
    <article
      className={`flex h-full min-h-0 cursor-pointer items-stretch gap-3.5 sm:gap-4 ${imageLeft ? "flex-row" : "flex-row-reverse"}`}
      onClick={() => onOpen(item)}
    >
      <PhotoFrame
        item={item}
        className="h-full min-h-[9.5rem] w-[52%] max-w-none shrink-0 sm:w-[54%]"
      />
      {copy}
    </article>
  );
}
