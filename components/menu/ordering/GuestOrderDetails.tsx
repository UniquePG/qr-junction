"use client";

import { useState } from "react";
import { formatDisplayPhone } from "@/lib/phone";
import type { LiveOrder } from "@/components/menu/ordering/PlateContext";

export type GuestOrderDetailsTone = "light" | "book" | "nye";

export function guestOrderName(order: LiveOrder) {
  return String(order.delivery?.name || order.customerName || "").trim();
}

export function guestOrderPhone(order: LiveOrder) {
  return String(order.delivery?.phone || order.customerPhone || "").trim();
}

export function guestDeliveryAddress(order: LiveOrder) {
  const d = order.delivery;
  if (!d) return "";
  return [d.addressLine1, d.addressLine2, d.city, d.district, d.state, d.postalCode, d.country]
    .filter(Boolean)
    .join(", ");
}

const TONE = {
  light: {
    button: "text-[#C4622D]",
    panel: "border-[#EDE6DE] bg-[#FBF8F4]",
    label: "text-[#8A7366]",
    value: "text-[#1C1410]",
    muted: "text-[#6B5A50]",
    note: "bg-white text-[#2A211C]",
    divider: "border-[#EDE6DE]",
  },
  book: {
    button: "text-[#8a3f1a]",
    panel: "border-[#d4c4a8] bg-[#fff7ea]",
    label: "text-[#8a7366]",
    value: "text-[#1c1410]",
    muted: "text-[#6b5a50]",
    note: "bg-white text-[#2a211c]",
    divider: "border-[#d4c4a8]",
  },
  nye: {
    button: "text-[#dbbf88]",
    panel: "border-[#dbbf88]/30 bg-[#1c2438]",
    label: "text-[#c4b396]",
    value: "text-[#faf6ec]",
    muted: "text-[#c9b896]",
    note: "bg-[#2a344c] text-[#f5e6c8]",
    divider: "border-[#dbbf88]/25",
  },
} as const;

export function GuestOrderDetails({
  order,
  tone = "light",
}: {
  order: LiveOrder;
  tone?: GuestOrderDetailsTone;
}) {
  const [open, setOpen] = useState(false);
  const styles = TONE[tone];
  const name = guestOrderName(order);
  const phone = guestOrderPhone(order);
  const address = guestDeliveryAddress(order);
  const isDelivery = order.channel === "DELIVERY" || Boolean(order.delivery);

  return (
    <div className={`border-t ${styles.divider}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex h-10 w-full cursor-pointer items-center justify-center border-none bg-transparent text-[13px] font-semibold ${styles.button}`}
        aria-expanded={open}
      >
        {open ? "Hide details" : "View details"}
      </button>
      {open ? (
        <div className={`space-y-3 border-t px-3.5 py-3 ${styles.panel} ${styles.divider}`}>
          <section>
            <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${styles.label}`}>
              Your details
            </p>
            <dl className="mt-2 space-y-2 text-[13px]">
              <div>
                <dt className={`text-[11px] ${styles.muted}`}>Name</dt>
                <dd className={`mt-0.5 font-semibold ${styles.value}`}>{name || "—"}</dd>
              </div>
              <div>
                <dt className={`text-[11px] ${styles.muted}`}>Phone</dt>
                <dd className={`mt-0.5 font-semibold ${styles.value}`}>
                  {phone ? (
                    <a href={`tel:${phone.replace(/\D/g, "")}`} className={`no-underline ${styles.value}`}>
                      {formatDisplayPhone(phone)}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              {isDelivery ? (
                <div>
                  <dt className={`text-[11px] ${styles.muted}`}>Delivery address</dt>
                  <dd className={`mt-0.5 leading-relaxed ${styles.value}`}>{address || "—"}</dd>
                </div>
              ) : order.tableNumber ? (
                <div>
                  <dt className={`text-[11px] ${styles.muted}`}>Table</dt>
                  <dd className={`mt-0.5 font-semibold ${styles.value}`}>{order.tableNumber}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          {order.delivery?.notes ? (
            <p className={`rounded-xl px-3 py-2 text-[12px] leading-relaxed ${styles.note}`}>
              <span className="font-semibold">Delivery note · </span>
              {order.delivery.notes}
            </p>
          ) : null}
          {order.customerNote ? (
            <p className={`rounded-xl px-3 py-2 text-[12px] leading-relaxed ${styles.note}`}>
              <span className="font-semibold">Kitchen note · </span>
              {order.customerNote}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
