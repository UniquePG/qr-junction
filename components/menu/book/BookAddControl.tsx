"use client";

import { useRef } from "react";
import { Minus, Plus } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import { usePlate } from "@/components/menu/ordering/PlateContext";

/** Ignore a second click that arrives from the book shell's pointer pipeline. */
function useSingleTapAction(delayMs = 120) {
  const lastAt = useRef(0);
  return (action: () => void) => {
    const now = Date.now();
    if (now - lastAt.current < delayMs) return;
    lastAt.current = now;
    action();
  };
}

export function BookAddControl({ item }: { item: MenuItem }) {
  const plate = usePlate();
  const runOnce = useSingleTapAction();
  if (!plate?.enabled || !item.isAvailable) return null;

  const variants = item.variants?.length ? item.variants : null;
  const quantity = variants ? plate.quantityForItem(item.id) : plate.quantity(item.id, null);

  if (quantity <= 0) {
    return (
      <button
        type="button"
        aria-label={plate.addLabel}
        onClick={(event) => {
          event.stopPropagation();
          runOnce(() => {
            if (variants) plate.openItem(item);
            else plate.add(item, null);
          });
        }}
        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-[#8a3f1a]/45 bg-[#1c1410] px-2 text-[#f7f0e4] transition hover:bg-[#2a1810]"
      >
        <Plus className="h-3 w-3" strokeWidth={2.25} />
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">Add</span>
      </button>
    );
  }

  return (
    <div
      className="inline-flex h-7 items-center gap-0.5 rounded-sm border border-[#8a3f1a]/35 bg-[#f7f0e4] px-0.5"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        aria-label="Remove one"
        onClick={(event) => {
          event.stopPropagation();
          runOnce(() => {
            if (variants) {
              plate.openItem(item);
              return;
            }
            plate.setQuantity(item, null, quantity - 1);
          });
        }}
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-none bg-transparent text-[#8a3f1a]"
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="min-w-4 text-center text-[12px] font-bold tabular-nums text-[#1c1410]">{quantity}</span>
      <button
        type="button"
        aria-label="Add one"
        onClick={(event) => {
          event.stopPropagation();
          runOnce(() => {
            if (variants) {
              plate.openItem(item);
              return;
            }
            plate.setQuantity(item, null, quantity + 1);
          });
        }}
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-none bg-transparent text-[#8a3f1a]"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}
