"use client";

import { Bike, Check, ShoppingBag } from "lucide-react";
import { usePlate, type DeliveryPricing } from "@/components/menu/ordering/PlateContext";

function money(symbol: string, value: number) {
  return `${symbol}${Number(value || 0).toFixed(value % 1 === 0 ? 0 : 2)}`;
}

export function estimateDeliveryFee(
  subtotal: number,
  pricing: DeliveryPricing | null | undefined,
): number {
  if (!pricing) return 0;
  const fee = Math.round(Number(pricing.deliveryFee || 0) * 100) / 100;
  const freeAbove =
    pricing.freeDeliveryAbove == null ? null : Math.round(Number(pricing.freeDeliveryAbove) * 100) / 100;
  if (freeAbove != null && freeAbove > 0 && subtotal >= freeAbove) return 0;
  return fee;
}

type DeliveryIncentiveStripProps = {
  currencySymbol: string;
  pricing: DeliveryPricing | null | undefined;
  /** Item subtotal (before tax / fee). Pass explicitly for cart; menu reads from plate. */
  subtotal?: number;
  variant?: "menu" | "cart";
  className?: string;
};

export function DeliveryIncentiveStrip({
  currencySymbol,
  pricing,
  subtotal: subtotalProp,
  variant = "menu",
  className = "",
}: DeliveryIncentiveStripProps) {
  const plate = usePlate();
  if (!pricing || plate?.channel !== "DELIVERY") return null;

  const minOrder = Math.round(Number(pricing.minOrderAmount || 0) * 100) / 100;
  const fee = Math.round(Number(pricing.deliveryFee || 0) * 100) / 100;
  const freeAbove =
    pricing.freeDeliveryAbove == null
      ? null
      : Math.round(Number(pricing.freeDeliveryAbove) * 100) / 100;

  if (minOrder <= 0 && fee <= 0 && (freeAbove == null || freeAbove <= 0)) return null;

  const plateSubtotal =
    plate?.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0) ?? 0;
  const subtotal = subtotalProp != null ? subtotalProp : plateSubtotal;
  const appliedFee = estimateDeliveryFee(subtotal, pricing);
  const freeUnlocked = freeAbove != null && freeAbove > 0 && subtotal >= freeAbove;
  const towardFree =
    freeAbove != null && freeAbove > 0 ? Math.max(0, freeAbove - subtotal) : null;
  const towardMin = minOrder > 0 ? Math.max(0, minOrder - subtotal) : 0;
  const freeProgress =
    freeAbove != null && freeAbove > 0
      ? Math.min(100, Math.round((Math.min(subtotal, freeAbove) / freeAbove) * 100))
      : 0;

  const isCart = variant === "cart";

  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        freeUnlocked
          ? "border-emerald-200/90 bg-gradient-to-br from-emerald-50 via-white to-[#FAF7F3]"
          : towardMin > 0
            ? "border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-[#FAF7F3]"
            : "border-[#E7DDD2] bg-gradient-to-br from-[#FFF8F1] via-white to-[#FAF7F3]"
      } ${className}`}
    >
      <div className={`flex items-start gap-3 ${isCart ? "px-3.5 py-3" : "px-3.5 py-3"}`}>
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            freeUnlocked
              ? "bg-emerald-600 text-white"
              : towardMin > 0
                ? "bg-amber-500 text-white"
                : "bg-[#1C1410] text-white"
          }`}
        >
          {freeUnlocked ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <Bike className="h-4 w-4" />}
        </span>

        <div className="min-w-0 flex-1">
          {freeUnlocked ? (
            <p className="text-[13px] font-semibold leading-snug text-emerald-800">
              Free delivery unlocked on this plate
            </p>
          ) : towardFree != null && towardFree > 0 ? (
            <p className="text-[13px] font-semibold leading-snug text-[#1C1410]">
              Add{" "}
              <span className="text-[#C4622D]">{money(currencySymbol, towardFree)}</span> more for free
              delivery
            </p>
          ) : fee > 0 ? (
            <p className="text-[13px] font-semibold leading-snug text-[#1C1410]">
              Delivery fee {money(currencySymbol, fee)} applies
            </p>
          ) : (
            <p className="text-[13px] font-semibold leading-snug text-[#1C1410]">Home delivery</p>
          )}

          <p className="mt-0.5 text-[11px] leading-relaxed text-[#8A7366]">
            {towardMin > 0 ? (
              <>
                Need {money(currencySymbol, towardMin)} more to hit the{" "}
                {money(currencySymbol, minOrder)} minimum
                {appliedFee > 0 ? ` · then ${money(currencySymbol, appliedFee)} delivery` : null}
              </>
            ) : freeUnlocked ? (
              <>
                {minOrder > 0 ? `Min order ${money(currencySymbol, minOrder)} met` : "Order ready to send"}
                {" · "}cash on delivery
              </>
            ) : (
              <>
                {minOrder > 0 ? `Min ${money(currencySymbol, minOrder)}` : null}
                {minOrder > 0 && fee > 0 ? " · " : null}
                {fee > 0 && freeAbove != null && freeAbove > 0
                  ? `${money(currencySymbol, fee)} delivery under ${money(currencySymbol, freeAbove)}`
                  : fee > 0
                    ? `${money(currencySymbol, fee)} delivery`
                    : freeAbove != null && freeAbove > 0
                      ? `Free above ${money(currencySymbol, freeAbove)}`
                      : null}
              </>
            )}
          </p>

          {freeAbove != null && freeAbove > 0 && !freeUnlocked ? (
            <div className="mt-2.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-[#EDE6DE]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C4622D] to-[#E08A4F] transition-[width] duration-500 ease-out"
                  style={{ width: `${freeProgress}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A08B7C]">
                <span className="inline-flex items-center gap-1">
                  <ShoppingBag className="h-3 w-3" />
                  {money(currencySymbol, subtotal)}
                </span>
                <span>Free at {money(currencySymbol, freeAbove)}</span>
              </div>
            </div>
          ) : null}

          {freeUnlocked && freeAbove != null && freeAbove > 0 ? (
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-emerald-100">
              <div className="h-full w-full rounded-full bg-emerald-500" />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Sticky menu strip — lives near filters, delivery channel only. */
export function DeliveryMenuBanner({
  currencySymbol,
  className = "",
}: {
  currencySymbol: string;
  className?: string;
}) {
  const plate = usePlate();
  if (!plate?.enabled || plate.channel !== "DELIVERY" || !plate.deliveryPricing) return null;
  if (plate.cartOpen || plate.trackerOpen) return null;

  return (
    <DeliveryIncentiveStrip
      currencySymbol={currencySymbol}
      pricing={plate.deliveryPricing}
      variant="menu"
      className={className}
    />
  );
}
