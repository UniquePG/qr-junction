"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { Sparkles, Check, Download, Minus, Pencil, Plus, X } from "lucide-react";
import { waitingLine } from "@/lib/orders/banter";
import { formatTableLabel, orderCallCode } from "@/lib/orders/displayId";
import { customerStatusCopy } from "@/lib/orders/status";
import { waitLabel } from "@/lib/orders/eta";
import type { LiveOrder, PlateLine } from "@/components/menu/ordering/PlateContext";
import { usePlate } from "@/components/menu/ordering/PlateContext";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";
import { useMenuReview } from "@/components/menu/reviews/ReviewModal";
import { CartSuggestionStrip } from "@/components/menu/suggestions/SuggestionRail";
import { getThemeChrome } from "@/components/menu/themeChrome";
import { useDeliveryPinLookup } from "@/components/menu/ordering/useDeliveryPinLookup";
import {
  DeliveryIncentiveStrip,
  estimateDeliveryFee,
} from "@/components/menu/ordering/DeliveryIncentiveStrip";
import { PhoneNumberInput } from "@/components/ui/PhoneNumberInput";
import { formatDisplayPhone, isValidGuestPhone } from "@/lib/phone";
import { GuestOrderDetails } from "@/components/menu/ordering/GuestOrderDetails";

const DINE_IN_STEPS = ["PLACED", "ACCEPTED", "PREPARING", "READY", "SERVED"] as const;
const DELIVERY_STEPS = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

function money(symbol: string, value: number) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

function prettyPhone(value: string) {
  const digits = phoneDigits(value);
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return value.trim();
}

function dishName(order: LiveOrder) {
  const first = order.items[0];
  if (!first) return "Your plate";
  return order.items.length > 1 ? `${first.name} and more` : first.name;
}

function whenLabel(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function eventTime(order: LiveOrder, status: string) {
  return order.events?.find((event) => event.status === status)?.createdAt || null;
}

function linesReviewed(order: LiveOrder, dishReviewed?: (orderItemId: number) => boolean) {
  const lines = order.items.filter((row) => row.orderItemId);
  return lines.length > 0 && lines.every((row) => Boolean(row.review?.rating) || dishReviewed?.(row.orderItemId as number));
}

function NyeDrawer({
  title,
  subtitle,
  onClose,
  busy,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  busy?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
      onClick={() => !busy && onClose()}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.4rem] border border-[#dbbf88]/35 bg-[#243049] text-[#faf6ec] shadow-[0_24px_80px_rgba(0,0,0,0.7)] sm:h-auto sm:max-h-[88dvh] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(219,191,136,0.14),transparent_50%)]" />
        <div className="relative flex items-start justify-between gap-3 border-b border-[#dbbf88]/2 px-5 pb-3.5 pt-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#dbbf88]">{subtitle}</p>
            <h2 className="nye-2027-display mt-1 text-[1.55rem] font-semibold leading-tight tracking-tight text-[#faf6ec]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#dbbf88]/35 bg-[#1c2438]/8 text-[#faf6ec] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-7 pt-4">{children}</div>
        {footer ? (
          <div
            className="relative border-t border-[#dbbf88]/25 bg-[#1c2438]/95 px-5 pt-2.5 shadow-[0_-8px_28px_rgba(0,0,0,0.3)]"
            style={{ paddingBottom: "max(0.65rem, env(safe-area-inset-bottom))" }}
          >
            {footer}
          </div>
        ) : null}
      </aside>
    </div>
  );
}

function NyeOrderLeaf({
  order,
  currencySymbol,
  now,
  statusCopy,
  billBusyId,
  onDownloadBill,
}: {
  order: LiveOrder;
  currencySymbol: string;
  now: number;
  statusCopy: (status: string, rejectReason?: string | null) => string;
  billBusyId: string | null;
  onDownloadBill: (order: LiveOrder) => void;
}) {
  const reviews = useMenuReview();
  const wait = waitLabel(order.expectedReadyAt, now);
  const isDelivery = order.channel === "DELIVERY";
  const stepIds = isDelivery ? DELIVERY_STEPS : DINE_IN_STEPS;
  const steps = stepIds.map((id) => ({
    id,
    label:
      id === "PLACED"
        ? "Sent"
        : id === "ACCEPTED"
          ? "Accepted"
          : id === "PREPARING"
            ? "Cooking"
            : id === "READY"
              ? isDelivery
                ? "Packed"
                : "Ready"
              : id === "OUT_FOR_DELIVERY"
                ? "On the way"
                : id === "DELIVERED"
                  ? "Delivered"
                  : "Served",
  }));
  const stepIndex = steps.findIndex((step) => step.id === order.status);
  const finishedAt = eventTime(order, isDelivery ? "DELIVERED" : "SERVED");
  const live = !["SERVED", "REJECTED", "DELIVERED"].includes(order.status);

  return (
    <article className="overflow-hidden rounded-2xl border border-[#dbbf88]/3 bg-[#2a344c] shadow-sm">
      <div className="grid gap-0 sm:grid-cols-2">
        <div className="border-b border-[#dbbf88]/2 p-3.5 sm:border-b-0 sm:border-r">
          <div className="flex items-start justify-between gap-2">
            <p className="font-mono text-[11px] font-semibold tracking-wide text-[#dbbf88]">
              {orderCallCode(order.publicId, order.tableNumber)}
            </p>
            {live ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#dbbf88]/4 bg-[#1c2438]/8 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#dbbf88]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#dbbf88] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#dbbf88]" />
                </span>
                Live
              </span>
            ) : null}
          </div>
          <p className="nye-2027-display mt-2 text-[1.25rem] font-semibold leading-snug text-[#faf6ec]">
            {statusCopy(order.status, order.rejectReason)}
          </p>
          <p className="mt-1 text-[11px] text-[#c4b396]">
            {whenLabel(order.createdAt)}
            {finishedAt ? ` · ${isDelivery ? "Delivered" : "Served"} ${whenLabel(finishedAt)}` : ""}
          </p>
          {order.status === "REJECTED" ? (
            <p className="mt-2 text-[12px] text-[#c4b396]">
              {waitingLine(order.status, order.publicId, dishName(order), order.rejectReason)}
            </p>
          ) : (
            <ol className="mt-4 flex items-start gap-1.5">
              {steps.map((step, index) => {
                const reached = stepIndex >= index && stepIndex >= 0;
                const current = step.id === order.status;
                return (
                  <li key={step.id} className="min-w-0 flex-1 text-center">
                    <div
                      className={`mx-auto h-1.5 rounded-full transition ${
                        current
                          ? "bg-[#dbbf88] shadow-[0_0_10px_rgba(219,191,136,0.55)]"
                          : reached
                            ? "bg-[#dbbf88]/75"
                            : "bg-[#4a556e]"
                      }`}
                    />
                    <p
                      className={`mt-1.5 truncate text-[9px] font-semibold leading-tight ${
                        current
                          ? "text-[#dbbf88]"
                          : reached
                            ? "text-[#d4c4a0]"
                            : "text-[#7a8499]"
                      }`}
                    >
                      {step.label}
                    </p>
                    {current ? (
                      <span className="mt-1 inline-block h-1 w-1 rounded-full bg-[#dbbf88]" aria-hidden />
                    ) : (
                      <span className="mt-1 inline-block h-1 w-1" aria-hidden />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
          {live && wait ? (
            <p className="mt-3 text-[12px] font-semibold text-[#faf6ec]">
              {wait.short} <span className="font-normal text-[#c4b396]">{wait.clock}</span>
            </p>
          ) : null}
          {order.paidAt && order.digitalBillEnabled ? (
            <button
              type="button"
              disabled={billBusyId === order.publicId}
              onClick={() => void onDownloadBill(order)}
              className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-[#1c2438] bg-[#1c2438] px-3 text-[12px] font-semibold text-[#F5E6C8] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {billBusyId === order.publicId ? "Preparing…" : "Download bill"}
            </button>
          ) : null}
        </div>

        <div className="p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E4C789]">On this plate</p>
          <ul className="mt-2 space-y-1.5">
            {order.items.map((item, index) => (
              <li key={`${order.publicId}-${index}`} className="flex items-start justify-between gap-2 text-[13px]">
                <span className="min-w-0 truncate text-[#F5E6C8]">
                  {item.name}
                  <span className="ml-1 text-[11px] text-[#C9B896]">×{item.quantity}</span>
                </span>
                <span className="shrink-0 tabular-nums font-semibold">{money(currencySymbol, item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-dashed border-[#E4C789] pt-2 text-[12px] text-[#C9B896]">
            <div className="flex justify-between">
              <span>Item total</span>
              <span className="tabular-nums">{money(currencySymbol, order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>{order.taxName || "Tax"}</span>
              <span className="tabular-nums">{money(currencySymbol, order.tax)}</span>
            </div>
            {order.channel === "DELIVERY" || order.payment === "COD" || Number(order.deliveryFee || 0) > 0 ? (
              <div className="flex justify-between">
                <span>
                  Delivery fee
                  {Number(order.deliveryFee || 0) <= 0 ? (
                    <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                      Free
                    </span>
                  ) : null}
                </span>
                <span
                  className={`tabular-nums ${
                    Number(order.deliveryFee || 0) <= 0 ? "text-emerald-700" : ""
                  }`}
                >
                  {money(currencySymbol, Number(order.deliveryFee || 0))}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-[13px] font-bold text-[#F5E6C8]">
              <span>Total</span>
              <span className="tabular-nums">{money(currencySymbol, order.total)}</span>
            </div>
          </div>

          {order.status === "SERVED" && reviews?.openDish && order.publicToken ? (
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  const lines = order.items
                    .filter((row) => row.orderItemId)
                    .map((row) => ({
                      orderItemId: row.orderItemId as number,
                      menuItemId: row.menuItemId,
                      name: row.name,
                      variantLabel: row.variantLabel,
                      publicToken: order.publicToken,
                      rating: row.review?.rating,
                      feedback: row.review?.feedback,
                    }));
                  if (!lines.length) return;
                  const start = lines.findIndex((row) => !row.rating && !reviews.dishReviewed?.(row.orderItemId));
                  reviews.openDish?.(lines, start < 0 ? 0 : start);
                }}
                className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-sm border border-[#E4C789] bg-[#2f3a52] text-[13px] font-semibold text-[#F5E6C8]"
              >
                {linesReviewed(order, reviews.dishReviewed) ? "Dishes reviewed" : "Rate all dishes"}
              </button>
              {reviews.openOverall ? (
                <button
                  type="button"
                  onClick={() =>
                    reviews.openOverall?.({
                      publicToken: order.publicToken,
                      guestName: order.customerName || undefined,
                      rating: order.experienceReview?.rating,
                      feedback: order.experienceReview?.feedback,
                    })
                  }
                  className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-sm border-none bg-[#1c2438] text-[13px] font-semibold text-[#F5E6C8]"
                >
                  {order.experienceReview?.rating ? "Already reviewed" : "Rate your dining experience"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <GuestOrderDetails order={order} tone="nye" />
    </article>
  );
}

export function Nye2027PlateChrome() {
  const plate = usePlate();
  const i18n = useMenuLocaleOptional();
  const nyeTheme = i18n?.menu?.theme || "nye-2027";
  const [billBusyId, setBillBusyId] = useState<string | null>(null);
  const qtyTapAt = useRef(0);
  const liveOrders = plate?.liveOrders || [];
  const lines = plate?.lines || [];
  const quote = plate?.quote || null;

  const sortedOrders = useMemo(
    () => [...liveOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [liveOrders],
  );

  const bumpQuantity = (
    item: PlateLine["item"],
    variantLabel: string | null,
    quantity: number,
  ) => {
    const now = Date.now();
    if (now - qtyTapAt.current < 120) return;
    qtyTapAt.current = now;
    plate?.setQuantity(item, variantLabel, quantity);
  };

  if (!plate?.enabled) return null;

  const {
    count,
    quoteError,
    sending,
    currencySymbol,
    tableNumber,
    customer,
    note,
    hasSavedIdentity,
    editingIdentity,
    identityLocked,
    cartOpen,
    trackerOpen,
    now,
    openConfirm,
    openTracker,
    closeCart,
    closeTracker,
    setCustomer,
    setNote,
    editIdentity,
    saveIdentity,
    cancelIdentity,
    send,
  } = plate;

  const statusCopy = (status: string, rejectReason?: string | null) =>
    customerStatusCopy(status, rejectReason, plate.channel === "DELIVERY" ? "DELIVERY" : "DINE_IN");

  async function downloadGuestBill(order: LiveOrder) {
    if (!order.publicToken || !order.paidAt || !order.digitalBillEnabled) return;
    setBillBusyId(order.publicId);
    try {
      const res = await fetch(
        `/api/public/orders/${encodeURIComponent(order.publicId)}/bill?token=${encodeURIComponent(order.publicToken)}`,
      );
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bill-${order.publicId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setBillBusyId(null);
    }
  }

  const done = new Set(["SERVED", "DELIVERED", "REJECTED"]);
  const currentOrders = sortedOrders.filter((order) => !done.has(order.status));
  const active = currentOrders[0];
  const showCartDock = count > 0 && !cartOpen && !trackerOpen;
  const isDelivery = plate.channel === "DELIVERY";
  const delivery = plate.delivery;
  const setDelivery = plate.setDelivery;
  const pinLookup = useDeliveryPinLookup(isDelivery ? delivery : undefined, setDelivery);
  const identityReady = customer.name.trim().length > 0 && isValidGuestPhone(customer.phone);
  const deliveryReady =
    !isDelivery ||
    Boolean(
      delivery &&
        delivery.addressLine1.trim().length >= 4 &&
        delivery.city.trim().length >= 2 &&
        delivery.state.trim().length >= 2 &&
        delivery.postalCode.replace(/\s+/g, "").length >= 4,
    );
  const showIdentityFields = !hasSavedIdentity || editingIdentity;

  const plateEmpty = lines.length === 0;
  const quoteMatchesPlate =
    !!quote &&
    quote.lines.length === lines.length &&
    lines.every((line) =>
      quote.lines.some(
        (row) =>
          row.menuItemId === line.item.id &&
          (row.variantLabel || "") === (line.variantLabel || "") &&
          row.quantity === line.quantity,
      ),
    );
  const localSubtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const subtotal = plateEmpty ? 0 : quoteMatchesPlate ? quote?.subtotal ?? localSubtotal : localSubtotal;
  const discount = plateEmpty || !quoteMatchesPlate ? 0 : quote?.discount ?? 0;
  const deliveryPricing = plate.deliveryPricing;
  const estimatedDeliveryFee =
    isDelivery && !plateEmpty ? estimateDeliveryFee(subtotal, deliveryPricing) : 0;
  const quotedHasFee = Boolean(quoteMatchesPlate && quote && quote.deliveryFee != null);
  const deliveryFee = plateEmpty
    ? 0
    : quotedHasFee
      ? Number(quote?.deliveryFee || 0)
      : estimatedDeliveryFee;
  const total = plateEmpty
    ? 0
    : quotedHasFee
      ? Number(quote?.total ?? subtotal + deliveryFee)
      : quoteMatchesPlate && quote
        ? Number(quote.total) + deliveryFee
        : localSubtotal + deliveryFee;

  const showOrderChip = !cartOpen && !trackerOpen && (Boolean(active) || liveOrders.length > 0);

  return (
    <>
      {/* Bottom dock — never overlays book page headers */}
      {(showOrderChip || showCartDock) && (
        <div
          className="pointer-events-none fixed inset-x-0 z-[60] px-3"
          style={{ bottom: "max(0.65rem, env(safe-area-inset-bottom))" }}
        >
          <div className="pointer-events-auto mx-auto flex max-w-lg items-stretch gap-2">
            {showOrderChip ? (
              <button
                type="button"
                onClick={openTracker}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border border-[#E4C789]/55 bg-[#343f58] px-3 py-2.5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
              >
                {active ? (
                  <>
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E4C789] opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E4C789]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[#E4C789]">
                        {statusCopy(active.status)}
                      </span>
                      <span className="block truncate text-[12px] text-[#F5E6C8]">
                        {waitingLine(active.status, active.publicId, dishName(active), active.rejectReason)}
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 text-[13px] font-semibold text-[#F5E6C8]">Your midnight plate</span>
                    <span className="rounded-full bg-[#E4C789] px-2 py-0.5 text-[11px] font-bold text-[#1c2438]">
                      {liveOrders.length}
                    </span>
                  </>
                )}
              </button>
            ) : (
              <div className="min-w-0 flex-1" />
            )}

            {showCartDock ? (
              <button
                type="button"
                onClick={openConfirm}
                aria-label={`Your midnight plate, ${count} items`}
                className="relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-[#E4C789] bg-[#1c2438] text-[#F5E6C8] shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
              >
                <Sparkles className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E4C789] px-1 text-[11px] font-bold text-[#1c2438]">
                  {count}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {cartOpen ? (
        <NyeDrawer
          title="Your midnight plate"
          subtitle={
            isDelivery ? "Home delivery · Cash on delivery" : formatTableLabel(tableNumber) || "Midnight table"
          }
          onClose={closeCart}
          busy={sending}
          footer={
            <div className="space-y-2">
              {quoteError ? <p className="text-sm text-red-300">{quoteError}</p> : null}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#c4b396]">
                    {count} {count === 1 ? "item" : "items"} · to pay
                  </p>
                  <p className="nye-2027-display text-[1.45rem] font-semibold leading-none tabular-nums text-[#faf6ec]">
                    {money(currencySymbol, total)}
                    {discount > 0 ? (
                      <span className="ml-2 align-middle font-sans text-[11px] font-semibold text-emerald-300">
                        Saved {money(currencySymbol, discount)}
                      </span>
                    ) : null}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={
                    sending ||
                    lines.length === 0 ||
                    !identityReady ||
                    !deliveryReady ||
                    (hasSavedIdentity && editingIdentity)
                  }
                  onClick={send}
                  className={`flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-none px-4 text-[12px] font-bold tracking-wide transition disabled:opacity-45 ${
                    isDelivery && plate.whatsappOrdering
                      ? "bg-[#25D366] text-white hover:bg-[#1ebe57]"
                      : "bg-[#dbbf88] text-[#1c2438] hover:bg-[#edd9b0]"
                  }`}
                >
                  {sending
                    ? "Sending…"
                    : isDelivery && plate.whatsappOrdering
                      ? "Send on WhatsApp"
                      : isDelivery
                        ? "Place order"
                        : "Toast the kitchen"}
                </button>
              </div>
            </div>
          }
        >
          {plateEmpty ? (
            <div className="px-2 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#dbbf88]/35 bg-[#1c2438]">
                <Sparkles className="h-6 w-6 text-[#dbbf88]" />
              </div>
              <p className="nye-2027-display mt-4 text-xl font-semibold text-[#faf6ec]">
                Your midnight plate is empty
              </p>
              <p className="mt-1.5 text-sm text-[#d4c4a0]">Add a dish from the 2027 menu to begin.</p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#dbbf88]">
                  Tonight&apos;s selections
                </p>
                <p className="text-[11px] text-[#c4b396]">
                  {count} {count === 1 ? "dish" : "dishes"}
                </p>
              </div>
              <ul className="space-y-3">
                {lines.map((line: PlateLine) => {
                  const quoted = quoteMatchesPlate
                    ? quote?.lines.find(
                        (row) =>
                          row.menuItemId === line.item.id &&
                          (row.variantLabel || "") === (line.variantLabel || ""),
                      )
                    : undefined;
                  const unit = quoted?.unitPrice ?? line.unitPrice;
                  const lineTotal = quoted?.lineTotal ?? line.unitPrice * line.quantity;
                  return (
                    <li
                      key={line.key}
                      className="overflow-hidden rounded-2xl border border-[#dbbf88]/25 bg-[#2a344c]/95"
                    >
                      <div className="flex gap-3 p-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#dbbf88]/2 bg-[#1c2438]">
                          {line.item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={line.item.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <span className="nye-2027-display text-lg text-[#dbbf88]/55">
                                {line.item.name.slice(0, 1).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-semibold leading-snug text-[#faf6ec]">
                            {line.item.name}
                          </p>
                          {line.variantLabel ? (
                            <p className="mt-0.5 text-xs text-[#c4b396]">{line.variantLabel}</p>
                          ) : null}
                          <p className="mt-1 text-[12px] tabular-nums text-[#d4c4a0]">
                            {money(currencySymbol, unit)} each
                          </p>
                        </div>
                        <p className="shrink-0 text-right text-[15px] font-semibold tabular-nums text-[#dbbf88]">
                          {money(currencySymbol, lineTotal)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-[#dbbf88]/15 bg-[#1c2438]/45 px-3 py-2">
                        <span className="text-[11px] font-medium text-[#c4b396]">Quantity</span>
                        <div className="flex h-9 items-center gap-1 rounded-full border border-[#dbbf88]/35 bg-[#2a344c] px-1">
                          <button
                            type="button"
                            onClick={() => bumpQuantity(line.item, line.variantLabel, line.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[#faf6ec]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[1.5rem] text-center text-sm font-bold tabular-nums text-[#faf6ec]">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => bumpQuantity(line.item, line.variantLabel, line.quantity + 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-[#faf6ec]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <CartSuggestionStrip
                  chrome={getThemeChrome(nyeTheme)}
                  currencySymbol={currencySymbol}
                  themeId={nyeTheme}
                />
              </div>

              {isDelivery && deliveryPricing ? (
                <DeliveryIncentiveStrip
                  currencySymbol={currencySymbol}
                  pricing={deliveryPricing}
                  subtotal={subtotal}
                  variant="cart"
                  className="mt-5 rounded-2xl"
                />
              ) : null}

              <section className="mt-6 overflow-hidden rounded-2xl border border-[#dbbf88]/3 bg-[#1c2438]/7">
                <div className="border-b border-[#dbbf88]/2 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#dbbf88]">
                    Price breakdown
                  </p>
                </div>
                <div className="space-y-2.5 px-4 py-3.5 text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#d4c4a0]">Item total</span>
                    <span className="tabular-nums font-medium text-[#faf6ec]">
                      {money(currencySymbol, subtotal + discount)}
                    </span>
                  </div>
                  {discount > 0 ? (
                    <div className="flex items-center justify-between gap-3 text-emerald-300">
                      <span>Discount</span>
                      <span className="tabular-nums font-medium">
                        −{money(currencySymbol, discount)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#d4c4a0]">
                      {quoteMatchesPlate ? quote?.taxName || "Tax" : "Tax"}
                      {quoteMatchesPlate && quote ? ` · ${quote.taxRate}%` : ""}
                    </span>
                    <span className="tabular-nums font-medium text-[#faf6ec]">
                      {money(currencySymbol, quoteMatchesPlate ? quote?.tax ?? 0 : 0)}
                    </span>
                  </div>
                  {isDelivery ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#d4c4a0]">
                        Delivery fee
                        {deliveryFee <= 0 ? (
                          <span className="ml-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                            Free
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={`tabular-nums font-medium ${
                          deliveryFee <= 0 ? "text-emerald-300" : "text-[#faf6ec]"
                        }`}
                      >
                        {money(currencySymbol, deliveryFee)}
                      </span>
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#dbbf88]/25 bg-[#2a344c] px-4 py-3.5">
                  <span className="text-[14px] font-semibold text-[#faf6ec]">To pay</span>
                  <span className="nye-2027-display text-xl font-semibold tabular-nums text-[#dbbf88]">
                    {money(currencySymbol, total)}
                  </span>
                </div>
              </section>

              <section className="mt-6 rounded-2xl border border-[#dbbf88]/25 bg-[#2a344c]/85 px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#dbbf88]">
                    Your details
                  </p>
                  {hasSavedIdentity && !showIdentityFields ? (
                    <button
                      type="button"
                      onClick={editIdentity}
                      className="inline-flex cursor-pointer items-center gap-1 border-none bg-transparent text-xs font-semibold text-[#dbbf88]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  ) : null}
                </div>
                {!showIdentityFields ? (
                  <div className="mt-3">
                    <p className="text-[15px] font-semibold text-[#faf6ec]">{customer.name}</p>
                    <p className="mt-0.5 text-sm text-[#d4c4a0]">{formatDisplayPhone(customer.phone)}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#d4c4a0]/80">
                      Saved on this phone — tap Edit anytime to change.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      Name
                      <input
                        value={customer.name}
                        onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      Mobile number
                      <PhoneNumberInput
                        value={customer.phone}
                        onChange={(phone) => setCustomer({ ...customer, phone })}
                        tone="nye"
                      />
                    </label>
                    {hasSavedIdentity ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={cancelIdentity}
                          className="h-10 flex-1 cursor-pointer rounded-full border border-[#dbbf88]/35 bg-[#1c2438] text-sm font-semibold text-[#faf6ec]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={saveIdentity}
                          className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border-none bg-[#dbbf88] text-sm font-semibold text-[#1c2438]"
                        >
                          <Check className="h-4 w-4" />
                          Save
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
                {isDelivery && delivery && setDelivery ? (
                  <div className="mt-5 space-y-3 border-t border-[#dbbf88]/2 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#dbbf88]">
                      Delivery address · COD
                    </p>
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      PIN code
                      <input
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={delivery.postalCode}
                        onChange={(event) =>
                          setDelivery({
                            ...delivery,
                            postalCode: event.target.value.replace(/\D/g, "").slice(0, 6),
                          })
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                        placeholder="6-digit PIN"
                      />
                    </label>
                    {pinLookup.note ? (
                      <p className="text-[11px] leading-relaxed text-[#dbbf88]">
                        {pinLookup.looking ? "Looking up this PIN…" : pinLookup.note}
                      </p>
                    ) : (
                      <p className="text-[11px] leading-relaxed text-[#c4b396]">
                        Enter PIN to autofill city, district, and state.
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-xs font-medium text-[#d4c4a0]">
                        City
                        <input
                          value={delivery.city}
                          onChange={(event) => setDelivery({ ...delivery, city: event.target.value })}
                          className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#d4c4a0]">
                        District
                        <input
                          value={delivery.district}
                          onChange={(event) =>
                            setDelivery({ ...delivery, district: event.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      State
                      <input
                        value={delivery.state}
                        onChange={(event) => setDelivery({ ...delivery, state: event.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      Address line
                      <input
                        value={delivery.addressLine1}
                        onChange={(event) =>
                          setDelivery({ ...delivery, addressLine1: event.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                        placeholder="House / street"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#d4c4a0]">
                      Landmark / line 2
                      <input
                        value={delivery.addressLine2}
                        onChange={(event) =>
                          setDelivery({ ...delivery, addressLine2: event.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                        placeholder="Optional"
                      />
                    </label>
                  </div>
                ) : null}
                <label className="mt-5 block text-xs font-medium text-[#d4c4a0]">
                  Note for the kitchen
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value.slice(0, 160))}
                    rows={2}
                    maxLength={160}
                    placeholder="Less spice, no onion…"
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#dbbf88]/3 bg-[#1c2438] px-3.5 py-2.5 text-sm text-[#faf6ec] outline-none focus:border-[#dbbf88]/55"
                  />
                </label>
              </section>
            </>
          )}
        </NyeDrawer>
      ) : null}

      {trackerOpen ? (
        <NyeDrawer
          title="Open on the table"
          subtitle={
            sortedOrders.length
              ? `${sortedOrders.length} ${sortedOrders.length === 1 ? "order" : "orders"} · latest first`
              : "No plates yet"
          }
          onClose={closeTracker}
        >
          <div className="space-y-4">
            <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#dbbf88]">
              Live midnight plates · status & dishes
            </p>
            {sortedOrders.map((order) => (
              <NyeOrderLeaf
                key={order.publicId}
                order={order}
                currencySymbol={currencySymbol}
                now={now}
                statusCopy={statusCopy}
                billBusyId={billBusyId}
                onDownloadBill={downloadGuestBill}
              />
            ))}
            {!sortedOrders.length ? (
              <p className="py-10 text-center text-sm text-[#C9B896]">No orders from this visit yet.</p>
            ) : null}
          </div>
        </NyeDrawer>
      ) : null}
    </>
  );
}
