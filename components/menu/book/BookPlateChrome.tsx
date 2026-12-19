"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, Check, Download, Minus, Pencil, Plus, X } from "lucide-react";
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

const STEP_IDS = ["PLACED", "ACCEPTED", "PREPARING", "READY", "SERVED"] as const;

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

function BookDrawer({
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
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4" onClick={() => !busy && onClose()}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="menu-book-paper relative flex h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[#c4a574]/45 shadow-[0_20px_80px_rgba(0,0,0,0.55)] sm:h-auto sm:max-h-[88dvh] sm:rounded-md"
        onClick={(event) => event.stopPropagation()}
        style={{ transform: "perspective(1200px) rotateX(1.5deg)" }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#1a100c]/25 to-transparent" />
        <div className="flex items-start justify-between gap-3 border-b border-[#d4c4a8] px-5 pb-3 pt-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a3f1a]">{subtitle}</p>
            <h2 className="mt-1 font-semibold tracking-tight text-[#1c1410] text-[1.35rem]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#d4c4a8] bg-white text-[#1c1410] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-3">{children}</div>
        {footer ? (
          <div
            className="border-t border-[#d4c4a8] bg-[#f7f0e4]/95 px-5 pt-4"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            {footer}
          </div>
        ) : null}
      </aside>
    </div>
  );
}

function OrderLeaf({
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
  const steps = STEP_IDS.map((id) => ({
    id,
    label:
      id === "PLACED"
        ? "Sent"
        : id === "ACCEPTED"
          ? "Accepted"
          : id === "PREPARING"
            ? "Cooking"
            : id === "READY"
              ? "On the way"
              : "At the table",
  }));
  const stepIndex = steps.findIndex((step) => step.id === order.status);
  const servedAt = eventTime(order, "SERVED");

  return (
    <article className="overflow-hidden rounded-md border border-[#d4c4a8] bg-[#fffaf2] shadow-sm">
      <div className="grid gap-0 sm:grid-cols-2">
        <div className="border-b border-[#d4c4a8] p-3.5 sm:border-b-0 sm:border-r">
          <p className="font-mono text-[11px] font-semibold tracking-wide text-[#8a3f1a]">
            {orderCallCode(order.publicId, order.tableNumber)}
          </p>
          <p className="mt-1 text-[14px] font-bold text-[#1c1410]">{statusCopy(order.status, order.rejectReason)}</p>
          <p className="mt-1 text-[11px] text-[#6b5a50]">
            {whenLabel(order.createdAt)}
            {servedAt ? ` · Served ${whenLabel(servedAt)}` : ""}
          </p>
          {order.status === "REJECTED" ? (
            <p className="mt-2 text-[12px] text-[#6b5a50]">
              {waitingLine(order.status, order.publicId, dishName(order), order.rejectReason)}
            </p>
          ) : (
            <ol className="mt-3 flex items-center gap-1">
              {steps.map((step, index) => {
                const done = stepIndex >= index && stepIndex >= 0;
                const current = step.id === order.status;
                return (
                  <li key={step.id} className="min-w-0 flex-1">
                    <div className={`h-0.5 rounded-full ${done ? "bg-[#8a3f1a]" : "bg-[#e7ddd2]"}`} />
                    <p className={`mt-1 truncate text-[9px] font-semibold ${current ? "text-[#8a3f1a]" : "text-[#a08b7c]"}`}>
                      {step.label}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
          {!["SERVED", "REJECTED"].includes(order.status) && wait ? (
            <p className="mt-2 text-[12px] font-semibold text-[#1c1410]">
              {wait.short} <span className="font-normal text-[#8a7366]">{wait.clock}</span>
            </p>
          ) : null}
          {order.paidAt && order.digitalBillEnabled ? (
            <button
              type="button"
              disabled={billBusyId === order.publicId}
              onClick={() => void onDownloadBill(order)}
              className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-[#1c1410] bg-[#1c1410] px-3 text-[12px] font-semibold text-white disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {billBusyId === order.publicId ? "Preparing…" : "Download bill"}
            </button>
          ) : null}
        </div>

        <div className="p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a3f1a]">In this chapter</p>
          <ul className="mt-2 space-y-1.5">
            {order.items.map((item, index) => (
              <li key={`${order.publicId}-${index}`} className="flex items-start justify-between gap-2 text-[13px]">
                <span className="min-w-0 truncate text-[#1c1410]">
                  {item.name}
                  <span className="ml-1 text-[11px] text-[#a08b7c]">×{item.quantity}</span>
                </span>
                <span className="shrink-0 tabular-nums font-semibold">{money(currencySymbol, item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-dashed border-[#d4c4a8] pt-2 text-[12px] text-[#6b5a50]">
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
            <div className="flex justify-between text-[13px] font-bold text-[#1c1410]">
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
                className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-sm border border-[#d4c4a8] bg-white text-[13px] font-semibold text-[#1c1410]"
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
                  className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-sm border-none bg-[#1c1410] text-[13px] font-semibold text-white"
                >
                  {order.experienceReview?.rating ? "Already reviewed" : "Rate your dining experience"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <GuestOrderDetails order={order} tone="book" />
    </article>
  );
}

export function BookPlateChrome() {
  const plate = usePlate();
  const i18n = useMenuLocaleOptional();
  const bookTheme = i18n?.menu?.theme || "menu-book";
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
  const previousOrders = sortedOrders.filter((order) => done.has(order.status));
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
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border border-[#c4a574]/55 bg-[#f7f0e4] px-3 py-2.5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
              >
                {active ? (
                  <>
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8a3f1a] opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8a3f1a]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a3f1a]">
                        {statusCopy(active.status)}
                      </span>
                      <span className="block truncate text-[12px] text-[#1c1410]">
                        {waitingLine(active.status, active.publicId, dishName(active), active.rejectReason)}
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 text-[13px] font-semibold text-[#1c1410]">Your order book</span>
                    <span className="rounded-full bg-[#1c1410] px-2 py-0.5 text-[11px] font-bold text-white">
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
                aria-label={`Your order book, ${count} items`}
                className="relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-[#c4a574] bg-[#1c1410] text-[#f7f0e4] shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
              >
                <BookOpen className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8a3f1a] px-1 text-[11px] font-bold text-white">
                  {count}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {cartOpen ? (
        <BookDrawer
          title="Your order book"
          subtitle={
            isDelivery ? "Home delivery · Cash on delivery" : formatTableLabel(tableNumber) || "Kitchen ledger"
          }
          onClose={closeCart}
          busy={sending}
          footer={
            <div className="space-y-3">
              {quoteError ? <p className="text-sm text-red-700">{quoteError}</p> : null}
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8a7366]">
                    {count} {count === 1 ? "line" : "lines"}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold text-[#1c1410]">{money(currencySymbol, total)}</p>
                  {discount > 0 ? (
                    <p className="text-xs font-semibold text-emerald-700">Saved {money(currencySymbol, discount)}</p>
                  ) : null}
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
                  className={`h-12 min-w-[9.5rem] flex-1 cursor-pointer rounded-sm border-none px-5 text-sm font-semibold text-white disabled:opacity-45 ${
                    isDelivery && plate.whatsappOrdering ? "bg-[#25D366]" : "bg-[#1c1410]"
                  }`}
                >
                  {sending
                    ? "Sending…"
                    : isDelivery && plate.whatsappOrdering
                      ? "Send on WhatsApp"
                      : isDelivery
                        ? "Place delivery order"
                        : "Send to kitchen"}
                </button>
              </div>
            </div>
          }
        >
          {plateEmpty ? (
            <div className="px-2 py-16 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-[#a08b7c]" />
              <p className="mt-3 text-base font-semibold text-[#1c1410]">This shelf is empty</p>
              <p className="mt-1 text-sm text-[#8a7366]">Inscribe a dish from the menu book.</p>
            </div>
          ) : (
            <>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a3f1a]">Shelf of selections</p>
              <ul className="space-y-2">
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
                      className="flex items-start gap-3 rounded-md border border-[#e7ddd2] bg-[#fffaf2] px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-semibold text-[#1c1410]">{line.item.name}</p>
                        {line.variantLabel ? (
                          <p className="text-xs text-[#8a7366]">{line.variantLabel}</p>
                        ) : null}
                        <p className="mt-1 text-[13px] font-medium tabular-nums">{money(currencySymbol, unit)}</p>
                      </div>
                      <div className="flex w-[6.5rem] flex-col items-stretch gap-1">
                        <div className="flex h-9 items-center justify-between rounded-sm border border-[#d4c4a8] bg-white px-0.5">
                          <button
                            type="button"
                            onClick={() => bumpQuantity(line.item, line.variantLabel, line.quantity - 1)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center border-none bg-transparent"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-sm font-bold tabular-nums">{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() => bumpQuantity(line.item, line.variantLabel, line.quantity + 1)}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center border-none bg-transparent"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-right text-sm font-semibold tabular-nums">{money(currencySymbol, lineTotal)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <CartSuggestionStrip
                chrome={getThemeChrome(bookTheme)}
                currencySymbol={currencySymbol}
                themeId={bookTheme}
              />

              {isDelivery && deliveryPricing ? (
                <DeliveryIncentiveStrip
                  currencySymbol={currencySymbol}
                  pricing={deliveryPricing}
                  subtotal={subtotal}
                  variant="cart"
                  className="mt-4 rounded-md"
                />
              ) : null}

              <section className="mt-5 overflow-hidden rounded-md border border-[#d4c4a8] bg-[#fffaf2]">
                <div className="border-b border-[#d4c4a8] px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a7366]">
                    Price breakdown
                  </p>
                </div>
                <div className="space-y-2 px-3.5 py-3 text-sm text-[#6b5a50]">
                  <div className="flex items-center justify-between gap-3">
                    <span>Item total</span>
                    <span className="tabular-nums font-medium text-[#1c1410]">
                      {money(currencySymbol, subtotal + discount)}
                    </span>
                  </div>
                  {discount > 0 ? (
                    <div className="flex items-center justify-between gap-3 text-emerald-700">
                      <span>Discount</span>
                      <span className="tabular-nums font-medium">
                        −{money(currencySymbol, discount)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-3">
                    <span>
                      {quoteMatchesPlate ? quote?.taxName || "Tax" : "Tax"}
                      {quoteMatchesPlate && quote ? ` · ${quote.taxRate}%` : ""}
                    </span>
                    <span className="tabular-nums font-medium text-[#1c1410]">
                      {money(currencySymbol, quoteMatchesPlate ? quote?.tax ?? 0 : 0)}
                    </span>
                  </div>
                  {isDelivery ? (
                    <div className="flex items-center justify-between gap-3">
                      <span>
                        Delivery fee
                        {deliveryFee <= 0 ? (
                          <span className="ml-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                            Free
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={`tabular-nums font-medium ${
                          deliveryFee <= 0 ? "text-emerald-700" : "text-[#1c1410]"
                        }`}
                      >
                        {money(currencySymbol, deliveryFee)}
                      </span>
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#d4c4a8] bg-white px-3.5 py-3">
                  <span className="text-[15px] font-bold text-[#1c1410]">To pay</span>
                  <span className="text-lg font-bold tabular-nums text-[#1c1410]">
                    {money(currencySymbol, total)}
                  </span>
                </div>
              </section>

              <section className="mt-5 border-t border-[#d4c4a8] pt-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a7366]">Your details</p>
                  {hasSavedIdentity && !showIdentityFields ? (
                    <button
                      type="button"
                      onClick={editIdentity}
                      className="inline-flex cursor-pointer items-center gap-1 border-none bg-transparent text-xs font-semibold text-[#8a3f1a]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  ) : null}
                </div>
                {!showIdentityFields ? (
                  <div className="mt-3">
                    <p className="text-[15px] font-semibold text-[#1c1410]">{customer.name}</p>
                    <p className="mt-0.5 text-sm text-[#6b5a50]">{formatDisplayPhone(customer.phone)}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#8a7366]">
                      Saved on this phone — tap Edit anytime to change.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <label className="block text-xs font-medium text-[#6b5a50]">
                      Name
                      <input
                        value={customer.name}
                        onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                        className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#6b5a50]">
                      Mobile number
                      <PhoneNumberInput
                        value={customer.phone}
                        onChange={(phone) => setCustomer({ ...customer, phone })}
                        tone="book"
                      />
                    </label>
                    {hasSavedIdentity ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={cancelIdentity}
                          className="h-10 flex-1 cursor-pointer rounded-sm border border-[#d4c4a8] bg-white text-sm font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={saveIdentity}
                          className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-sm border-none bg-[#1c1410] text-sm font-semibold text-white"
                        >
                          <Check className="h-4 w-4" />
                          Save
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
                {isDelivery && delivery && setDelivery ? (
                  <div className="mt-5 space-y-3 border-t border-[#d4c4a8] pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a7366]">
                      Delivery address · COD
                    </p>
                    <label className="block text-xs font-medium text-[#6b5a50]">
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
                        className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                        placeholder="6-digit PIN"
                      />
                    </label>
                    {pinLookup.note ? (
                      <p className="text-[11px] leading-relaxed text-[#8a3f1a]">
                        {pinLookup.looking ? "Looking up this PIN…" : pinLookup.note}
                      </p>
                    ) : (
                      <p className="text-[11px] leading-relaxed text-[#a08b7c]">
                        Enter PIN to autofill city, district, and state.
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-xs font-medium text-[#6b5a50]">
                        City
                        <input
                          value={delivery.city}
                          onChange={(event) => setDelivery({ ...delivery, city: event.target.value })}
                          className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#6b5a50]">
                        District
                        <input
                          value={delivery.district}
                          onChange={(event) =>
                            setDelivery({ ...delivery, district: event.target.value })
                          }
                          className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-[#6b5a50]">
                      State
                      <input
                        value={delivery.state}
                        onChange={(event) => setDelivery({ ...delivery, state: event.target.value })}
                        className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#6b5a50]">
                      Address line
                      <input
                        value={delivery.addressLine1}
                        onChange={(event) =>
                          setDelivery({ ...delivery, addressLine1: event.target.value })
                        }
                        className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                        placeholder="House / street"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#6b5a50]">
                      Landmark / line 2
                      <input
                        value={delivery.addressLine2}
                        onChange={(event) =>
                          setDelivery({ ...delivery, addressLine2: event.target.value })
                        }
                        className="mt-1.5 w-full rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                        placeholder="Optional"
                      />
                    </label>
                  </div>
                ) : null}
                <label className="mt-5 block text-xs font-medium text-[#6b5a50]">
                  Note for the kitchen
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value.slice(0, 160))}
                    rows={2}
                    maxLength={160}
                    placeholder="Less spice, no onion…"
                    className="mt-1.5 w-full resize-none rounded-md border border-[#d4c4a8] bg-white px-3.5 py-2.5 text-sm outline-none"
                  />
                </label>
              </section>
            </>
          )}
        </BookDrawer>
      ) : null}

      {trackerOpen ? (
        <BookDrawer
          title="Open on the table"
          subtitle={
            currentOrders.length
              ? `${currentOrders.length} current${previousOrders.length ? ` · ${previousOrders.length} previous` : ""}`
              : previousOrders.length
                ? `${previousOrders.length} previous`
                : "No plates yet"
          }
          onClose={closeTracker}
        >
          <div className="space-y-4">
            <p className="text-center text-[12px] italic text-[#6b5a50]">
              An open book of your orders — status on the left leaf, dishes on the right.
            </p>
            {currentOrders.map((order) => (
              <OrderLeaf
                key={order.publicId}
                order={order}
                currencySymbol={currencySymbol}
                now={now}
                statusCopy={statusCopy}
                billBusyId={billBusyId}
                onDownloadBill={downloadGuestBill}
              />
            ))}
            {previousOrders.map((order) => (
              <OrderLeaf
                key={order.publicId}
                order={order}
                currencySymbol={currencySymbol}
                now={now}
                statusCopy={statusCopy}
                billBusyId={billBusyId}
                onDownloadBill={downloadGuestBill}
              />
            ))}
            {!currentOrders.length && !previousOrders.length ? (
              <p className="py-10 text-center text-sm text-[#8a7366]">No orders from this visit yet.</p>
            ) : null}
          </div>
        </BookDrawer>
      ) : null}
    </>
  );
}
