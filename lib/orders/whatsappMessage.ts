export type WhatsAppOrderMessageInput = {
  restaurantName?: string | null;
  publicId: string;
  createdAt?: string | Date | null;
  customerName: string;
  customerPhone: string;
  address: {
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    district?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
    notes?: string | null;
  } | null;
  items: Array<{
    name: string;
    variantLabel?: string | null;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discount?: number;
  tax: number;
  taxName?: string | null;
  deliveryFee?: number;
  total: number;
  currency: string;
  customerNote?: string | null;
};

const RULE = "────────────────────";
const RULE_HEAVY = "════════════════════";

function money(currency: string, value: number) {
  const amount = Math.round(Number(value) * 100) / 100;
  return `${currency} ${amount.toFixed(2)}`;
}

function padLabel(label: string, width = 12) {
  return label.length >= width ? `${label} ` : `${label}${" ".repeat(width - label.length)}`;
}

function formatOrderDateTime(raw?: string | Date | null) {
  const date = raw ? new Date(raw) : new Date();
  if (Number.isNaN(date.getTime())) {
    const fallback = new Date();
    return {
      date: fallback.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      time: fallback.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };
  }
  return {
    date: date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      weekday: "short",
    }),
    time: date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  };
}

function addressLines(address: WhatsAppOrderMessageInput["address"]) {
  if (!address) return ["—"];
  const lines = [
    address.addressLine1,
    address.addressLine2,
    [address.city, address.district].filter(Boolean).join(", "),
    [address.state, address.postalCode].filter(Boolean).join(" — "),
    address.country,
  ]
    .map((line) => String(line || "").trim())
    .filter(Boolean);
  return lines.length ? lines : ["—"];
}

function prettyPhone(raw: string) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return String(raw || "").trim() || "—";
}

/** Receipt-style plain-text body for wa.me prefilled delivery orders. */
export function buildDeliveryWhatsAppMessage(input: WhatsAppOrderMessageInput) {
  const { date, time } = formatOrderDateTime(input.createdAt);
  const restaurant = String(input.restaurantName || "").trim() || "Restaurant";
  const taxLabel = String(input.taxName || "Tax").trim() || "Tax";
  const itemCount = input.items.reduce((sum, item) => sum + item.quantity, 0);

  const itemBlock = input.items.flatMap((item, index) => {
    const name = String(item.name || "Item").trim();
    const variant = String(item.variantLabel || "").trim();
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const unit = money(input.currency, item.unitPrice);
    const line = money(input.currency, item.lineTotal);
    const title = variant ? `▪️ *${qty}× ${name}* (${variant})` : `▪️ *${qty}× ${name}*`;
    // NBSP + tree mark so WhatsApp keeps the nested indent (normal spaces collapse).
    const nested = `\u00A0\u00A0\u00A0\u00A0└ @ ${unit}  →  *${line}*`;
    const rows = [title, nested];
    if (index < input.items.length - 1) rows.push("");
    return rows;
  });

  const billRows = [
    `${padLabel("Subtotal")}${money(input.currency, input.subtotal)}`,
  ];
  if ((input.discount || 0) > 0) {
    billRows.push(`${padLabel("Discount")}−${money(input.currency, input.discount || 0)}`);
  }
  billRows.push(
    (input.deliveryFee || 0) > 0
      ? `${padLabel("Delivery")}${money(input.currency, input.deliveryFee || 0)}`
      : `${padLabel("Delivery")}Free`,
  );
  if ((input.tax || 0) > 0) {
    billRows.push(`${padLabel(taxLabel)}${money(input.currency, input.tax)}`);
  }

  const parts = [
    RULE_HEAVY,
    `*${restaurant}*`,
    "DELIVERY ORDER RECEIPT",
    RULE_HEAVY,
    `${padLabel("Order #")}${input.publicId}`,
    `${padLabel("Date")}${date}`,
    `${padLabel("Time")}${time}`,
    `${padLabel("Items")}${itemCount}`,
    RULE,
    "*CUSTOMER*",
    `${padLabel("Name")}${input.customerName}`,
    `${padLabel("Phone")}${prettyPhone(input.customerPhone)}`,
    RULE,
    "*DELIVER TO*",
    ...addressLines(input.address),
    RULE,
    `*ORDER ITEMS* (${itemCount})`,
    RULE,
    ...itemBlock,
    RULE,
    "*BILL*",
    ...billRows,
    RULE,
    `*TOTAL*  ${money(input.currency, input.total)}`,
    `${padLabel("Payment")}Cash on delivery`,
  ];

  const note = String(input.customerNote || "").trim();
  const deliveryNotes = String(input.address?.notes || "").trim();
  if (note || deliveryNotes) {
    parts.push(RULE, "*NOTES*");
    if (note) parts.push(`Kitchen: ${note}`);
    if (deliveryNotes) parts.push(`Delivery: ${deliveryNotes}`);
  }

  parts.push(RULE_HEAVY, "_Thank you for your order._", RULE_HEAVY);
  return parts.join("\n");
}

export function buildWhatsAppOrderUrl(phoneDigits: string, message: string) {
  const digits = String(phoneDigits || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
