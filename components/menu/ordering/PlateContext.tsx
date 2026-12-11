"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { MenuItem } from "@/components/menu/types";
import { newIdempotencyKey } from "@/components/menu/ordering/ids";
import { openLiveSocket } from "@/lib/live/client";
import { PlateChrome } from "@/components/menu/ordering/PlateChrome";
import { addLabelForTheme } from "@/components/menu/ordering/wording";

export type PlateLine = {
  key: string;
  item: MenuItem;
  variantLabel: string | null;
  unitPrice: number;
  quantity: number;
};

export type LiveOrder = {
  publicId: string;
  publicToken: string;
  status: string;
  channel?: "DINE_IN" | "DELIVERY";
  tableNumber: string | null;
  customerName?: string | null;
  subtotal: number;
  tax: number;
  deliveryFee?: number;
  total: number;
  currency: string;
  taxName: string;
  customerNote?: string | null;
  rejectReason: string | null;
  expectedReadyAt: string | null;
  paidAt?: string | null;
  payment?: string | null;
  digitalBillEnabled?: boolean;
  items: Array<{
    orderItemId?: number;
    menuItemId?: number | null;
    name: string;
    variantLabel: string | null;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    review?: { id: number; rating: number; feedback: string } | null;
  }>;
  experienceReview?: { id: number; rating: number; feedback: string } | null;
  events?: Array<{ status: string; note: string | null; createdAt: string }>;
  createdAt: string;
};

type Quote = {
  lines: Array<{
    menuItemId: number;
    name: string;
    variantLabel: string | null;
    unitPrice: number;
    listUnitPrice?: number;
    quantity: number;
    lineTotal: number;
    offerIds?: number[];
  }>;
  subtotal: number;
  discount?: number;
  offersApplied?: Array<{ offerId: number; title: string; amount: number }>;
  tax: number;
  total: number;
  currency: string;
  taxName: string;
  taxRate: number;
  deliveryFee?: number;
  payment?: string | null;
};

export type DeliveryAddressDraft = {
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  country: string;
  deliveryNotes: string;
};

export type DeliveryPricing = {
  minOrderAmount: number | null;
  deliveryFee: number | null;
  freeDeliveryAbove: number | null;
};

const EMPTY_DELIVERY: DeliveryAddressDraft = {
  addressLine1: "",
  addressLine2: "",
  city: "",
  district: "",
  state: "",
  postalCode: "",
  country: "India",
  deliveryNotes: "",
};

type PlateApi = {
  enabled: boolean;
  addLabel: string;
  lines: PlateLine[];
  count: number;
  add: (item: MenuItem, variantLabel: string | null) => void;
  setQuantity: (item: MenuItem, variantLabel: string | null, quantity: number) => void;
  quantity: (itemId: number, variantLabel: string | null) => number;
  quantityForItem: (itemId: number) => number;
  openItem: (item: MenuItem) => void;
  openConfirm: () => void;
  openTracker: () => void;
  closeCart: () => void;
  closeTracker: () => void;
  cartOpen: boolean;
  trackerOpen: boolean;
  now: number;
  liveOrders: LiveOrder[];
  quote: Quote | null;
  quoteError: string;
  sending: boolean;
  currencySymbol: string;
  tableNumber: string | null;
  channel: "DINE_IN" | "DELIVERY";
  deliveryPricing: DeliveryPricing | null;
  customer: { name: string; phone: string };
  delivery: DeliveryAddressDraft;
  note: string;
  hasSavedIdentity: boolean;
  editingIdentity: boolean;
  identityLocked: boolean;
  setCustomer: (next: { name: string; phone: string }) => void;
  setDelivery: (next: DeliveryAddressDraft) => void;
  setNote: (next: string) => void;
  editIdentity: () => void;
  saveIdentity: () => void;
  cancelIdentity: () => void;
  send: () => void;
};

const PlateContext = createContext<PlateApi | null>(null);

export function usePlate() {
  return useContext(PlateContext);
}

function lineKey(itemId: number, variantLabel: string | null) {
  return `${itemId}:${variantLabel || ""}`;
}

function unitPrice(item: MenuItem, variantLabel: string | null) {
  if (variantLabel && item.variants?.length) {
    const match = item.variants.find((variant) => variant.label === variantLabel);
    return Number(match?.price ?? item.price);
  }
  return Number(item.price);
}

/** Keep dish ids when a live status event arrives without them. A lean payload used to wipe every line, so a freshly served order looked already reviewed and the sheet would not open. */
function mergeLiveOrder(previous: LiveOrder, incoming: LiveOrder): LiveOrder {
  const incomingItems = Array.isArray(incoming.items) ? incoming.items : previous.items;
  const items = incomingItems.map((item, index) => {
    const prior =
      previous.items.find((row) => item.orderItemId && row.orderItemId === item.orderItemId) ||
      previous.items[index];
    const lean = item.orderItemId == null;
    return {
      ...prior,
      ...item,
      orderItemId: item.orderItemId ?? prior?.orderItemId,
      menuItemId: item.menuItemId ?? prior?.menuItemId,
      review: lean ? prior?.review ?? null : item.review ?? null,
    };
  });
  return {
    ...previous,
    ...incoming,
    publicToken: incoming.publicToken || previous.publicToken,
    experienceReview: "experienceReview" in incoming ? incoming.experienceReview : previous.experienceReview,
    items,
  };
}

const CUSTOMER_KEY = "qj-customer";
function ordersKey(restaurantId: number) {
  return `qj-orders:${restaurantId}`;
}

function readCustomer() {
  if (typeof window === "undefined") return { name: "", phone: "" };
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || "{}");
    return { name: String(parsed.name || ""), phone: String(parsed.phone || "") };
  } catch {
    return { name: "", phone: "" };
  }
}

function identityComplete(value: { name: string; phone: string }) {
  return value.name.trim().length > 0 && value.phone.replace(/\D/g, "").length >= 10;
}

export function PlateProvider({
  enabled,
  theme,
  restaurantId,
  menuId,
  tableNumber,
  tableCode = null,
  channel = "DINE_IN",
  deliveryPricing = null,
  currencySymbol,
  onOpenItem,
  chrome = "default",
  children,
}: {
  enabled: boolean;
  theme: string;
  restaurantId: number;
  menuId: number;
  tableNumber: string | null;
  tableCode?: string | null;
  channel?: "DINE_IN" | "DELIVERY";
  deliveryPricing?: DeliveryPricing | null;
  currencySymbol: string;
  onOpenItem: (item: MenuItem) => void;
  chrome?: "default" | "none";
  children: React.ReactNode;
}) {
  const [lines, setLines] = useState<PlateLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "" });
  const [savedCustomer, setSavedCustomer] = useState({ name: "", phone: "" });
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryAddressDraft>(EMPTY_DELIVERY);
  const [note, setNote] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendKey, setSendKey] = useState("");
  const [liveOrders, setLiveOrders] = useState<LiveOrder[]>([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const stored = readCustomer();
    setCustomer(stored);
    setSavedCustomer(stored);
    setEditingIdentity(!identityComplete(stored));
    try {
      const stored = JSON.parse(localStorage.getItem(ordersKey(restaurantId)) || "[]");
      if (Array.isArray(stored) && stored.length) {
        void Promise.all(
          stored.slice(0, 20).map(async (row: { publicToken?: string }) => {
            if (!row.publicToken) return null;
            const response = await fetch(`/api/public/orders?token=${encodeURIComponent(row.publicToken)}`);
            if (!response.ok) return null;
            const data = await response.json();
            return data.order as LiveOrder;
          }),
        ).then((rows) => {
          const next = rows.filter((row): row is LiveOrder => Boolean(row));
          next.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setLiveOrders(next);
        });
      }
    } catch {
      // ignore a bad local cache
    }
  }, [restaurantId]);

  const add = useCallback((item: MenuItem, variantLabel: string | null) => {
    if (item.variants?.length && !variantLabel) {
      onOpenItem(item);
      return;
    }
    const key = lineKey(item.id, variantLabel);
    setLines((current) => {
      const found = current.find((line) => line.key === key);
      if (found) {
        return current.map((line) => line.key === key ? { ...line, quantity: Math.min(20, line.quantity + 1) } : line);
      }
      return [...current, { key, item, variantLabel, unitPrice: unitPrice(item, variantLabel), quantity: 1 }];
    });
  }, [onOpenItem]);

  const setQuantity = useCallback((item: MenuItem, variantLabel: string | null, quantity: number) => {
    const key = lineKey(item.id, variantLabel);
    setLines((current) => {
      if (quantity <= 0) return current.filter((line) => line.key !== key);
      const next = Math.min(20, quantity);
      const found = current.find((line) => line.key === key);
      if (!found) return [...current, { key, item, variantLabel, unitPrice: unitPrice(item, variantLabel), quantity: next }];
      return current.map((line) => line.key === key ? { ...line, quantity: next } : line);
    });
  }, []);

  const quantity = useCallback((itemId: number, variantLabel: string | null) => {
    return lines.find((line) => line.key === lineKey(itemId, variantLabel))?.quantity ?? 0;
  }, [lines]);

  const quantityForItem = useCallback((itemId: number) => {
    return lines.filter((line) => line.item.id === itemId).reduce((sum, line) => sum + line.quantity, 0);
  }, [lines]);

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  const refreshQuote = useCallback(async () => {
    setQuoteError("");
    const response = await fetch("/api/public/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteOnly: true,
        restaurantId,
        menuId,
        channel,
        delivery: channel === "DELIVERY" ? delivery : undefined,
        items: lines.map((line) => ({
          menuItemId: line.item.id,
          variantLabel: line.variantLabel,
          quantity: line.quantity,
        })),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      // Keep priced quote when present (e.g. MIN_ORDER) so fee/totals still show.
      setQuote(data.quote || null);
      setQuoteError(data.message || data.error || "This plate needs a look.");
      return;
    }
    setQuote(data.quote);
  }, [channel, delivery, lines, menuId, restaurantId]);

  const openCart = useCallback(() => {
    setSendKey(newIdempotencyKey());
    setTrackerOpen(false);
    setCartOpen(true);
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    if (!lines.length) {
      setQuote(null);
      setQuoteError("");
      return;
    }
    void refreshQuote();
  }, [cartOpen, lines, refreshQuote]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const locked = cartOpen || trackerOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, trackerOpen]);

  const remember = useCallback((order: LiveOrder) => {
    const stored = (() => {
      try {
        return JSON.parse(localStorage.getItem(ordersKey(restaurantId)) || "[]");
      } catch {
        return [];
      }
    })();
    const next = [{ publicToken: order.publicToken, publicId: order.publicId }, ...stored.filter((row: { publicToken?: string }) => row.publicToken !== order.publicToken)].slice(0, 20);
    localStorage.setItem(ordersKey(restaurantId), JSON.stringify(next));
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    setSavedCustomer(customer);
    setEditingIdentity(false);
    setLiveOrders((current) => [order, ...current.filter((row) => row.publicId !== order.publicId)]);
  }, [customer, restaurantId]);

  const send = useCallback(async () => {
    setSending(true);
    setQuoteError("");
    try {
      const response = await fetch("/api/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          menuId,
          channel,
          tableCode: channel === "DINE_IN" ? tableCode : null,
          customerName: customer.name,
          customerPhone: customer.phone,
          note,
          idempotencyKey: sendKey,
          delivery: channel === "DELIVERY" ? delivery : undefined,
          items: lines.map((line) => ({
            menuItemId: line.item.id,
            variantLabel: line.variantLabel,
            quantity: line.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setQuoteError(data.message || data.error || "The kitchen did not get this plate.");
        if (data.code === "UNAVAILABLE" || data.code === "UNKNOWN_ITEM") void refreshQuote();
        return;
      }
      setLines([]);
      setNote("");
      setCartOpen(false);
      setTrackerOpen(true);
      remember(data.order);
    } finally {
      setSending(false);
    }
  }, [channel, customer, delivery, lines, menuId, note, refreshQuote, remember, restaurantId, sendKey, tableCode]);

  const watchKey = liveOrders
    .filter(
      (order) =>
        order.status !== "REJECTED" &&
        order.status !== "DELIVERED" &&
        !(order.status === "SERVED" && order.paidAt),
    )
    .map((order) => order.publicToken)
    .join("|");

  useEffect(() => {
    if (!watchKey) return;
    const tokens = watchKey.split("|");
    const connection = openLiveSocket({ role: "guest", tokens: () => tokens }, (event) => {
      if ((event.type !== "order.updated" && event.type !== "order.placed") || !event.order?.publicId) return;
      const incoming = event.order as LiveOrder;
      setLiveOrders((current) =>
        current.map((row) => (row.publicId === incoming.publicId ? mergeLiveOrder(row, incoming) : row)),
      );
    });
    return () => connection.close();
  }, [watchKey]);

  const openTracker = useCallback(() => {
    setCartOpen(false);
    setTrackerOpen(true);
  }, []);

  const identityLocked = liveOrders.some(
    (order) => !["SERVED", "DELIVERED", "REJECTED"].includes(order.status),
  );

  const closeCart = useCallback(() => {
    if (sending) return;
    if (identityComplete(savedCustomer)) {
      setCustomer(savedCustomer);
      setEditingIdentity(false);
    }
    setCartOpen(false);
  }, [savedCustomer, sending]);

  const closeTracker = useCallback(() => setTrackerOpen(false), []);

  const saveIdentity = useCallback(() => {
    if (!identityComplete(customer) || identityLocked) return;
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    setSavedCustomer(customer);
    setEditingIdentity(false);
  }, [customer, identityLocked]);

  const editIdentity = useCallback(() => {
    if (identityLocked) return;
    setEditingIdentity(true);
  }, [identityLocked]);

  const cancelIdentity = useCallback(() => {
    setCustomer(savedCustomer);
    setEditingIdentity(false);
  }, [savedCustomer]);

  const api = useMemo<PlateApi>(() => ({
    enabled,
    addLabel: addLabelForTheme(theme),
    lines,
    count,
    add,
    setQuantity,
    quantity,
    quantityForItem,
    openItem: onOpenItem,
    openConfirm: openCart,
    openTracker,
    closeCart,
    closeTracker,
    cartOpen,
    trackerOpen,
    now,
    liveOrders,
    quote,
    quoteError,
    sending,
    currencySymbol,
    tableNumber,
    channel,
    deliveryPricing,
    customer,
    delivery,
    note,
    hasSavedIdentity: identityComplete(savedCustomer),
    editingIdentity: editingIdentity && identityComplete(savedCustomer),
    identityLocked,
    setCustomer,
    setDelivery,
    setNote,
    editIdentity,
    saveIdentity,
    cancelIdentity,
    send: () => void send(),
  }), [
    add,
    cancelIdentity,
    cartOpen,
    channel,
    closeCart,
    closeTracker,
    count,
    currencySymbol,
    customer,
    delivery,
    deliveryPricing,
    editIdentity,
    editingIdentity,
    enabled,
    identityLocked,
    lines,
    liveOrders,
    note,
    now,
    onOpenItem,
    openCart,
    openTracker,
    quantity,
    quantityForItem,
    quote,
    quoteError,
    saveIdentity,
    savedCustomer,
    send,
    sending,
    setQuantity,
    tableNumber,
    theme,
    trackerOpen,
  ]);

  const showDefaultChrome = enabled && chrome === "default";

  return (
    <PlateContext.Provider value={enabled ? api : { ...api, enabled: false }}>
      {children}
      {showDefaultChrome ? (
        <PlateChrome
          count={count}
          lines={lines}
          quote={quote}
          quoteError={quoteError}
          sending={sending}
          currencySymbol={currencySymbol}
          tableNumber={tableNumber}
          channel={channel}
          customer={customer}
          delivery={delivery}
          note={note}
          hasSavedIdentity={identityComplete(savedCustomer)}
          editingIdentity={editingIdentity && identityComplete(savedCustomer)}
          identityLocked={identityLocked}
          cartOpen={cartOpen}
          trackerOpen={trackerOpen}
          liveOrders={liveOrders}
          now={now}
          onOpenCart={openCart}
          onCloseCart={closeCart}
          onOpenTracker={openTracker}
          onCloseTracker={closeTracker}
          onQuantity={(line, next) => setQuantity(line.item, line.variantLabel, next)}
          onCustomer={setCustomer}
          onDelivery={setDelivery}
          onNote={setNote}
          onEditIdentity={editIdentity}
          onSaveIdentity={saveIdentity}
          onCancelIdentity={cancelIdentity}
          onSend={() => void send()}
        />
      ) : null}
    </PlateContext.Provider>
  );
}
