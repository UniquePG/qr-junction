"use client";

import { useRef } from "react";
import { Minus, Plus } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import { usePlate } from "@/components/menu/ordering/PlateContext";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";

function useSingleTapAction(delayMs = 120) {
  const lastAt = useRef(0);
  return (action: () => void) => {
    const now = Date.now();
    if (now - lastAt.current < delayMs) return;
    lastAt.current = now;
    action();
  };
}

export function PlateControl({
  label,
  quantity,
  onAdd,
  onChange,
  prominent = false,
}: {
  label: string;
  quantity: number;
  onAdd: () => void;
  onChange: (next: number) => void;
  /** Larger primary CTA for dish preview sticky footer. */
  prominent?: boolean;
}) {
  const i18n = useMenuLocaleOptional();
  const runOnce = useSingleTapAction();
  if (quantity <= 0) {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          runOnce(onAdd);
        }}
        className={
          prominent
            ? "inline-flex h-11 min-w-[7.5rem] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-none bg-[#1C1410] px-5 text-sm font-semibold text-white shadow-md"
            : "inline-flex h-8 max-w-full shrink-0 cursor-pointer items-center gap-1 rounded-full border border-current/15 bg-white/90 px-2.5 text-xs font-semibold text-slate-800 shadow-sm sm:px-3"
        }
      >
        <Plus className={prominent ? "h-4 w-4 shrink-0" : "h-3.5 w-3.5 shrink-0"} />
        {prominent ? (
          <span>{i18n?.t("add") || "Add"}</span>
        ) : (
          <>
            <span className="truncate sm:hidden">{i18n?.t("add") || "Add"}</span>
            <span className="hidden truncate sm:inline">{label}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div
      className={
        prominent
          ? "inline-flex h-11 shrink-0 items-center rounded-full border border-current/15 bg-white px-1 text-slate-900 shadow-md"
          : "inline-flex h-8 shrink-0 items-center rounded-full border border-current/15 bg-white text-slate-800 shadow-sm"
      }
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        aria-label="Remove one"
        onClick={() => runOnce(() => onChange(quantity - 1))}
        className={`flex cursor-pointer items-center justify-center rounded-full border-none bg-transparent ${
          prominent ? "h-9 w-9" : "h-8 w-8"
        }`}
      >
        <Minus className={prominent ? "h-4 w-4" : "h-3.5 w-3.5"} />
      </button>
      <span className={`text-center font-bold tabular-nums ${prominent ? "min-w-6 text-base" : "min-w-5 text-sm"}`}>
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Add one"
        onClick={() => runOnce(() => onChange(quantity + 1))}
        className={`flex cursor-pointer items-center justify-center rounded-full border-none bg-transparent ${
          prominent ? "h-9 w-9" : "h-8 w-8"
        }`}
      >
        <Plus className={prominent ? "h-4 w-4" : "h-3.5 w-3.5"} />
      </button>
    </div>
  );
}

export function DishOrderActions({
  item,
  variantLabel,
  onVariant,
  currencySymbol,
  sticky = false,
}: {
  item: MenuItem;
  variantLabel: string | null;
  onVariant: (label: string) => void;
  currencySymbol: string;
  /** Compact sticky-footer layout for the dish preview modal. */
  sticky?: boolean;
}) {
  const plate = usePlate();
  const i18n = useMenuLocaleOptional();
  if (!plate?.enabled) return null;
  const variants = item.variants?.length ? item.variants : null;
  const active = variants ? (variantLabel || variants[0]?.label || null) : null;
  const quantity = plate.quantity(item.id, active);
  return (
    <div className={sticky ? "space-y-3" : "space-y-3 border-t border-current/10 pt-4"}>
      {variants ? (
        <div className="space-y-2">
          <p className={`text-[11px] font-bold uppercase tracking-wider ${sticky ? "text-current/50" : "text-slate-500"}`}>
            {i18n?.t("choosePortion") || "Choose portion"}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {variants.map((variant) => {
              const selected = active === variant.label;
              return (
                <button
                  key={variant.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onVariant(variant.label)}
                  className={`min-h-12 cursor-pointer rounded-2xl border px-3 py-2 text-left transition ${
                    selected
                      ? "border-[#C4622D] bg-[#1C1410] text-white shadow-sm"
                      : sticky
                        ? "border-current/15 bg-transparent text-current"
                        : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
                  }`}
                >
                  <span className="block text-xs font-semibold uppercase tracking-wide">{variant.label}</span>
                  <span className={`mt-0.5 block text-base font-black ${selected ? "text-white" : ""}`}>
                    {currencySymbol}
                    {Number(variant.price).toFixed(0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <div className={sticky ? "flex items-center justify-between gap-3" : "flex justify-end"}>
        {sticky ? (
          <p className="min-w-0 text-[12px] font-medium text-current/55">
            {quantity > 0 ? `${quantity} in your order` : "Add to your order"}
          </p>
        ) : null}
        <PlateControl
          label={plate.addLabel}
          quantity={quantity}
          onAdd={() => plate.add(item, active)}
          onChange={(next) => plate.setQuantity(item, active, next)}
          prominent={sticky}
        />
      </div>
    </div>
  );
}

export function PlateSlot({
  item,
  className = "",
  align = "end",
  inline = false,
}: {
  item: MenuItem;
  className?: string;
  align?: "end" | "start" | "center";
  inline?: boolean;
}) {
  const plate = usePlate();
  if (!plate?.enabled) return null;
  const variants = item.variants?.length ? item.variants : null;
  const quantity = variants ? plate.quantityForItem(item.id) : plate.quantity(item.id, null);
  const justify = align === "start" ? "justify-start" : align === "center" ? "justify-center" : "justify-end";
  return (
    <div
      className={`${inline ? "inline-flex shrink-0" : `flex w-full min-w-0 ${justify}`} ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      <PlateControl
        label={plate.addLabel}
        quantity={quantity}
        onAdd={() => (variants ? plate.openItem(item) : plate.add(item, null))}
        onChange={(next) => {
          if (variants) {
            plate.openItem(item);
            return;
          }
          plate.setQuantity(item, null, next);
        }}
      />
    </div>
  );
}
