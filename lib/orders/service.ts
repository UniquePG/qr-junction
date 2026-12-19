import { Prisma } from "@prisma/client";
import { allows } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import { orderChannel, publishOrder, restaurantChannel } from "@/lib/orders/bus";
import { newCustomerPublicId, newOrderPublicId, newPublicToken } from "@/lib/orders/ids";
import { estimatePrepMinutes, stageWindowMinutes } from "@/lib/orders/eta";
import { quoteLines, type PriceQuote } from "@/lib/orders/pricing";
import { canMoveStatus, isTerminalStatus, type OrderChannel, type OrderStatus } from "@/lib/orders/status";
import {
  buildDeliveryWhatsAppMessage,
  buildWhatsAppOrderUrl,
  type WhatsAppOrderMessageInput,
} from "@/lib/orders/whatsappMessage";
import { loadPricingOffers } from "@/lib/offers/resolve";
import { normalizePhone, phoneLookupVariants } from "@/lib/phone";
import { isDigitalBillEffective } from "@/lib/restaurant/digitalBill";
import {
  assertDeliveryAddress,
  assertServiceArea,
  computeDeliveryFee,
  money2,
  normalizeDeliveryWhatsapp,
  resolveDeliveryGate,
} from "@/lib/restaurant/delivery";
import { resolveOrderingGate } from "@/lib/restaurant/gates";
import { resolveTableFromCode } from "@/lib/menu/tableCode";

export type OrderSource = "APP" | "WHATSAPP";
export { normalizePhone } from "@/lib/phone";

const ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] as const;
const DINE_IN_ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "READY"] as const;
const DELIVERY_ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] as const;

export type OrderLineInput = {
  menuItemId: number;
  variantLabel?: string | null;
  quantity: number;
};

export class OrderError extends Error {
  status: number;
  code: string;
  quote?: PriceQuote;
  constructor(status: number, code: string, message: string, quote?: PriceQuote) {
    super(message);
    this.status = status;
    this.code = code;
    this.quote = quote;
  }
}

/** Full include for single-order detail / mutations / guest tracker. */
const orderInclude = {
  customer: { select: { id: true, name: true, phone: true, publicId: true } },
  items: {
    orderBy: { id: "asc" as const },
    select: {
      id: true,
      name: true,
      variantLabel: true,
      listUnitPrice: true,
      unitPrice: true,
      quantity: true,
      menuItemId: true,
      offerIds: true,
      dishReview: { select: { id: true, rating: true, feedback: true } },
    },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    select: { status: true, note: true, createdAt: true },
  },
  menu: { select: { id: true, name: true } },
  restaurant: { select: { taxName: true, currency: true } },
} satisfies Prisma.MenuOrderInclude;

/** Kitchen board / payments list — capped events, no unused customer columns. */
const listInclude = {
  customer: { select: { name: true, phone: true, publicId: true } },
  items: {
    orderBy: { id: "asc" as const },
    select: {
      name: true,
      variantLabel: true,
      unitPrice: true,
      quantity: true,
    },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    select: { status: true, note: true, createdAt: true },
    take: 12,
  },
  menu: { select: { id: true, name: true } },
  restaurant: { select: { taxName: true, currency: true } },
} satisfies Prisma.MenuOrderInclude;

type OrderRow = Prisma.MenuOrderGetPayload<{ include: typeof orderInclude }>;
type ListOrderRow = Prisma.MenuOrderGetPayload<{ include: typeof listInclude }>;
type OrderDtoSource = OrderRow | ListOrderRow;

function money(value: Prisma.Decimal | number | string) {
  return Math.round(Number(value) * 100) / 100;
}

export function normalizeName(raw: string) {
  return String(raw || "").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function normalizeCustomerNote(raw: unknown) {
  const note = String(raw || "").replace(/\s+/g, " ").trim().slice(0, 160);
  return note || null;
}

export function toOrderDto(
  order: OrderDtoSource,
  extras?: {
    publicToken?: boolean;
    history?: unknown[];
    digitalBillEnabled?: boolean;
    experienceReview?: { id: number; rating: number; feedback: string } | null;
  },
) {
  const discount =
    "discount" in order && order.discount != null ? money(order.discount as Prisma.Decimal | number) : 0;
  const offersApplied =
    "offersApplied" in order && order.offersApplied != null ? order.offersApplied : null;
  const channel = ("channel" in order && order.channel === "DELIVERY" ? "DELIVERY" : "DINE_IN") as OrderChannel;
  const source =
    "source" in order && order.source === "WHATSAPP" ? ("WHATSAPP" as const) : ("APP" as const);
  const deliveryFee =
    "deliveryFee" in order && order.deliveryFee != null ? money(order.deliveryFee as Prisma.Decimal | number) : 0;
  return {
    publicId: order.publicId,
    status: order.status,
    channel,
    source,
    tableNumber: order.tableNumber,
    menuId: order.menuId,
    menuName: order.menu.name,
    customerName: order.customer.name,
    customerPhone: order.customer.phone,
    customerPublicId: order.customer.publicId,
    subtotal: money(order.subtotal),
    discount,
    offersApplied,
    tax: money(order.tax),
    deliveryFee,
    total: money(order.total),
    currency: order.currency,
    taxName: order.restaurant.taxName,
    customerNote: order.customerNote,
    rejectReason: order.rejectReason,
    payment: channel === "DELIVERY" ? "COD" : null,
    delivery:
      channel === "DELIVERY"
        ? {
            name: "deliveryName" in order ? order.deliveryName : null,
            phone: "deliveryPhone" in order ? order.deliveryPhone : null,
            addressLine1: "addressLine1" in order ? order.addressLine1 : null,
            addressLine2: "addressLine2" in order ? order.addressLine2 : null,
            city: "city" in order ? order.city : null,
            district: "district" in order ? order.district : null,
            state: "state" in order ? order.state : null,
            postalCode: "postalCode" in order ? order.postalCode : null,
            country: "country" in order ? order.country : null,
            notes: "deliveryNotes" in order ? order.deliveryNotes : null,
            fee: deliveryFee,
          }
        : null,
    expectedReadyAt: order.expectedReadyAt ? order.expectedReadyAt.toISOString() : null,
    stageDueAt: order.stageDueAt ? order.stageDueAt.toISOString() : null,
    paidAt: order.paidAt ? order.paidAt.toISOString() : null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    events: order.events.map((event) => ({
      status: event.status,
      note: event.note,
      createdAt: event.createdAt.toISOString(),
    })),
    items: order.items.map((item) => {
      const list =
        "listUnitPrice" in item && item.listUnitPrice != null
          ? money(item.listUnitPrice as Prisma.Decimal | number)
          : money(item.unitPrice);
      return {
        orderItemId: "id" in item ? item.id : undefined,
        menuItemId: "menuItemId" in item ? item.menuItemId : undefined,
        name: item.name,
        variantLabel: item.variantLabel,
        listUnitPrice: list,
        unitPrice: money(item.unitPrice),
        quantity: item.quantity,
        lineTotal: money(Number(item.unitPrice) * item.quantity),
        offerIds: "offerIds" in item ? item.offerIds : null,
        review:
          "dishReview" in item && item.dishReview
            ? { id: item.dishReview.id, rating: item.dishReview.rating, feedback: item.dishReview.feedback }
            : null,
      };
    }),
    ...(extras?.experienceReview !== undefined ? { experienceReview: extras.experienceReview } : {}),
    ...(extras?.publicToken ? { publicToken: order.publicToken } : {}),
    ...(extras?.history ? { history: extras.history } : {}),
    ...(typeof extras?.digitalBillEnabled === "boolean"
      ? { digitalBillEnabled: extras.digitalBillEnabled }
      : {}),
  };
}

async function placedCount(restaurantId: number) {
  return prisma.menuOrder.count({ where: { restaurantId, status: "PLACED" } });
}

function broadcast(order: OrderDtoSource, type: "order.placed" | "order.updated", count: number) {
  const dto = toOrderDto(order);
  publishOrder(restaurantChannel(order.restaurantId), { type, order: dto, placedCount: count });
  publishOrder(orderChannel(order.publicToken), { type, order: { ...dto, publicToken: order.publicToken } });
  void import("@/lib/cache/invalidate")
    .then((mod) => mod.invalidateActiveOrdersCache(order.restaurantId))
    .catch(() => undefined);
}

type Variant = { label?: string; price?: number };

function variantIndexFromI18n(i18n: Prisma.JsonValue | null | undefined, variantLabel: string) {
  if (!i18n || typeof i18n !== "object" || Array.isArray(i18n)) return -1;
  for (const entry of Object.values(i18n as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object") continue;
    const variants = (entry as { variants?: unknown }).variants;
    if (!Array.isArray(variants)) continue;
    const index = variants.findIndex(
      (row) =>
        row &&
        typeof row === "object" &&
        String((row as { label?: unknown }).label || "").trim() === variantLabel,
    );
    if (index >= 0) return index;
  }
  return -1;
}

function resolveUnitPrice(
  item: {
    price: Prisma.Decimal;
    variants: Prisma.JsonValue;
    name: string;
    i18n?: Prisma.JsonValue | null;
  },
  variantLabel: string | null,
) {
  const variants = Array.isArray(item.variants) ? (item.variants as Variant[]) : [];
  if (variants.length > 0) {
    const wanted = (variantLabel || "").trim();
    let matchIndex = variants.findIndex((variant) => String(variant.label || "").trim() === wanted);
    if (matchIndex < 0 && wanted) {
      matchIndex = variantIndexFromI18n(item.i18n, wanted);
    }
    const match = matchIndex >= 0 ? variants[matchIndex] : null;
    if (!match || match.price === undefined || Number.isNaN(Number(match.price))) {
      throw new OrderError(400, "VARIANT_REQUIRED", `Choose a size for ${item.name}.`);
    }
    // Always snapshot the English canonical label for the owner kitchen.
    return { unitPrice: Number(match.price), variantLabel: String(match.label).trim() };
  }
  if (variantLabel) {
    throw new OrderError(400, "UNKNOWN_VARIANT", `${item.name} does not have that size.`);
  }
  return { unitPrice: Number(item.price), variantLabel: null as string | null };
}

export async function quoteOrder(input: {
  restaurantId: number;
  menuId: number;
  lines: OrderLineInput[];
  channel?: OrderChannel;
  postalCode?: string | null;
}) {
  if (!input.lines.length) throw new OrderError(400, "EMPTY", "Add at least one dish.");
  if (input.lines.length > 40) throw new OrderError(400, "TOO_MANY", "This plate has too many lines.");
  const channel: OrderChannel = input.channel === "DELIVERY" ? "DELIVERY" : "DINE_IN";

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: input.restaurantId },
    select: {
      id: true,
      name: true,
      userId: true,
      orderingEnabled: true,
      deliveryEnabled: true,
      taxRate: true,
      taxName: true,
      currency: true,
      prepMinutes: true,
      settings: true,
      deliveryChannel: true,
    },
  });
  if (!restaurant) throw new OrderError(404, "NOT_FOUND", "Restaurant not found.");

  let deliveryFee = 0;
  let deliveryMinutes = 0;
  if (channel === "DELIVERY") {
    const deliveryGate = await resolveDeliveryGate({
      userId: restaurant.userId,
      deliveryEnabled: restaurant.deliveryEnabled,
      channel: restaurant.deliveryChannel,
    });
    if (!deliveryGate.effective) {
      const message =
        deliveryGate.reason === "OUTSIDE_HOURS"
          ? "Delivery is closed right now. Check the hours on this menu and try again later."
          : deliveryGate.reason === "OWNER_PAUSED"
            ? "This restaurant is not accepting delivery orders right now."
            : "Home delivery is off for this restaurant.";
      throw new OrderError(403, "DELIVERY_OFF", message);
    }
    if (deliveryGate.menuId && deliveryGate.menuId !== input.menuId) {
      throw new OrderError(400, "MENU", "This menu is not linked to delivery.");
    }
    const channelRow = restaurant.deliveryChannel!;
    if (input.postalCode && !assertServiceArea(input.postalCode, channelRow.servicePincodes)) {
      throw new OrderError(400, "AREA", "We do not deliver to this PIN code yet.");
    }
    deliveryMinutes = channelRow.deliveryMinutes || 0;
  } else {
    const orderingGate = await resolveOrderingGate({
      userId: restaurant.userId,
      orderingEnabled: restaurant.orderingEnabled,
      settings: restaurant.settings,
    });
    if (!orderingGate.effective) {
      const message =
        orderingGate.reason === "OWNER_PAUSED"
          ? "This restaurant is not accepting orders right now."
          : "Ordering is off for this restaurant.";
      throw new OrderError(403, "ORDERING_OFF", message);
    }
  }

  const menu = await prisma.menu.findFirst({
    where: { id: input.menuId, restaurantId: restaurant.id },
    select: { id: true },
  });
  if (!menu) throw new OrderError(404, "NOT_FOUND", "Menu not found.");

  const ids = [...new Set(input.lines.map((line) => line.menuItemId))];
  const items = await prisma.menuItem.findMany({
    where: { id: { in: ids }, category: { menuId: menu.id, restaurantId: restaurant.id } },
  });
  const byId = new Map(items.map((item) => [item.id, item]));

  const resolved = input.lines.map((line) => {
    const quantity = Math.floor(Number(line.quantity));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 20) {
      throw new OrderError(400, "QUANTITY", "Each dish must be between 1 and 20.");
    }
    const item = byId.get(line.menuItemId);
    if (!item) throw new OrderError(400, "UNKNOWN_ITEM", "A dish on this plate is not on the menu.");
    if (!item.isAvailable) throw new OrderError(409, "UNAVAILABLE", `${item.name} is not available.`);
    const priced = resolveUnitPrice(item, line.variantLabel?.trim() || null);
    return {
      menuItemId: item.id,
      name: item.name,
      variantLabel: priced.variantLabel,
      unitPrice: priced.unitPrice,
      quantity,
    };
  });

  const offers = await loadPricingOffers(restaurant.id, menu.id);
  const quote = quoteLines(
    resolved,
    Number(restaurant.taxRate),
    restaurant.taxName,
    restaurant.currency,
    offers,
  );

  if (channel === "DELIVERY" && restaurant.deliveryChannel) {
    const channelRow = restaurant.deliveryChannel;
    deliveryFee = computeDeliveryFee({
      subtotal: quote.subtotal,
      deliveryFee: channelRow.deliveryFee,
      freeDeliveryAbove: channelRow.freeDeliveryAbove,
    });
    quote.total = money(quote.total + deliveryFee);
    const minOrder = money2(channelRow.minOrderAmount);
    if (minOrder > 0 && quote.subtotal < minOrder) {
      throw new OrderError(
        400,
        "MIN_ORDER",
        `Minimum order is ${quote.currency} ${minOrder.toFixed(2)}.`,
        { ...quote, deliveryFee },
      );
    }
  }

  return {
    restaurant,
    menu,
    channel,
    deliveryFee,
    deliveryMinutes,
    quote: {
      ...quote,
      deliveryFee,
      payment: channel === "DELIVERY" ? ("COD" as const) : null,
    },
  };
}

async function uniqueCustomerId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const publicId = newCustomerPublicId();
    const existing = await prisma.customer.findUnique({ where: { publicId }, select: { id: true } });
    if (!existing) return publicId;
  }
  throw new OrderError(500, "ID", "Could not assign a customer id.");
}

async function uniqueOrderId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const publicId = newOrderPublicId();
    const existing = await prisma.menuOrder.findUnique({ where: { publicId }, select: { id: true } });
    if (!existing) return publicId;
  }
  throw new OrderError(500, "ID", "Could not assign an order id.");
}

export type DeliveryAddressInput = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  deliveryNotes?: string | null;
};

export async function createOrder(input: {
  restaurantId: number;
  menuId: number;
  /** Encrypted table code from the menu URL; the raw table name is never accepted. */
  tableCode?: string | null;
  channel?: OrderChannel;
  source?: OrderSource;
  customerName: string;
  customerPhone: string;
  note?: string | null;
  idempotencyKey: string;
  lines: OrderLineInput[];
  delivery?: DeliveryAddressInput | null;
}) {
  const channel: OrderChannel = input.channel === "DELIVERY" ? "DELIVERY" : "DINE_IN";
  const source: OrderSource = input.source === "WHATSAPP" ? "WHATSAPP" : "APP";
  const name = normalizeName(input.customerName);
  const phone = normalizePhone(input.customerPhone);
  const customerNote = normalizeCustomerNote(input.note);
  if (name.length < 1) throw new OrderError(400, "NAME", "Add the name for the kitchen.");
  if (phone.length < 11 || phone.length > 15) {
    throw new OrderError(400, "PHONE", "Add a valid mobile number with country code.");
  }
  const idempotencyKey = String(input.idempotencyKey || "").trim().slice(0, 80);
  if (idempotencyKey.length < 8) throw new OrderError(400, "IDEMPOTENCY", "Missing a send key.");

  if (source === "WHATSAPP" && channel !== "DELIVERY") {
    throw new OrderError(400, "SOURCE", "WhatsApp ordering is only available for delivery.");
  }

  let deliveryAddress: ReturnType<typeof assertDeliveryAddress> | null = null;
  if (channel === "DELIVERY") {
    if (input.tableCode) throw new OrderError(400, "CHANNEL", "Delivery orders cannot use a table code.");
    deliveryAddress = assertDeliveryAddress(input.delivery || {});
    if (!deliveryAddress.ok) throw new OrderError(400, "ADDRESS", deliveryAddress.error);
  }

  const existing = await prisma.menuOrder.findUnique({
    where: { restaurantId_idempotencyKey: { restaurantId: input.restaurantId, idempotencyKey } },
    include: orderInclude,
  });
  const priced = await quoteOrder({
    ...input,
    channel,
    postalCode: channel === "DELIVERY" && deliveryAddress?.ok ? deliveryAddress.address.postalCode : null,
  });
  const digitalBillEnabled = await isDigitalBillEffective(priced.restaurant.userId, priced.restaurant.settings);

  let whatsappDigits: string | null = null;
  if (source === "WHATSAPP") {
    const channelRow = priced.restaurant.deliveryChannel;
    const planAllows = await allows(priced.restaurant.userId, "restaurant.delivery.whatsapp");
    const deliveryWhatsapp = normalizeDeliveryWhatsapp(channelRow?.deliveryWhatsapp);
    if (!planAllows) {
      throw new OrderError(
        402,
        "PLAN_OFF",
        "WhatsApp delivery orders are not on this restaurant’s plan.",
      );
    }
    if (!channelRow?.whatsappOrderingEnabled || !deliveryWhatsapp) {
      throw new OrderError(403, "WHATSAPP_OFF", "WhatsApp ordering is not enabled for this restaurant.");
    }
    whatsappDigits = deliveryWhatsapp;
  }

  const whatsappUrlFor = (orderDto: ReturnType<typeof toOrderDto>) => {
    if (!whatsappDigits) return null;
    const messageInput: WhatsAppOrderMessageInput = {
      restaurantName: priced.restaurant.name,
      publicId: orderDto.publicId,
      createdAt: orderDto.createdAt,
      customerName: orderDto.customerName,
      customerPhone: orderDto.customerPhone,
      address: orderDto.delivery
        ? {
            addressLine1: orderDto.delivery.addressLine1,
            addressLine2: orderDto.delivery.addressLine2,
            city: orderDto.delivery.city,
            district: orderDto.delivery.district,
            state: orderDto.delivery.state,
            postalCode: orderDto.delivery.postalCode,
            country: orderDto.delivery.country,
            notes: orderDto.delivery.notes,
          }
        : null,
      items: orderDto.items.map((item) => ({
        name: item.name,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
      subtotal: orderDto.subtotal,
      discount: orderDto.discount,
      tax: orderDto.tax,
      taxName: orderDto.taxName,
      deliveryFee: orderDto.deliveryFee,
      total: orderDto.total,
      currency: orderDto.currency,
      customerNote: orderDto.customerNote,
    };
    return buildWhatsAppOrderUrl(whatsappDigits, buildDeliveryWhatsAppMessage(messageInput));
  };

  if (existing) {
    const orderDto = toOrderDto(existing, { publicToken: true, digitalBillEnabled });
    const whatsappUrl = whatsappUrlFor(orderDto);
    return {
      order: orderDto,
      created: false,
      ...(whatsappUrl ? { whatsappUrl } : {}),
    };
  }
  let tableNumber: string | null = null;
  if (channel === "DINE_IN" && input.tableCode) {
    const table = await resolveTableFromCode(input.tableCode, priced.restaurant.id);
    tableNumber = table?.tableNumber ?? null;
  }

  const address = deliveryAddress?.ok ? deliveryAddress.address : null;
  const deliveryNotes =
    channel === "DELIVERY"
      ? String(input.delivery?.deliveryNotes || "").replace(/\s+/g, " ").trim().slice(0, 160) || null
      : null;

  const order = await prisma.$transaction(async (tx) => {
    const phoneVariants = phoneLookupVariants(phone);
    const existingCustomer = await tx.customer.findFirst({
      where: { phone: { in: phoneVariants } },
      select: { id: true },
    });
    const customerAddressPatch =
      channel === "DELIVERY" && address
        ? {
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2,
            city: address.city,
            district: address.district,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
            deliveryNotes,
          }
        : {};
    const customer = existingCustomer
      ? await tx.customer.update({
          where: { id: existingCustomer.id },
          data: { name, phone, ...customerAddressPatch },
        })
      : await tx.customer.create({
          data: {
            phone,
            name,
            publicId: await uniqueCustomerId(),
            ...customerAddressPatch,
          },
        });
    const queueAhead = await tx.menuOrder.count({
      where: {
        restaurantId: priced.restaurant.id,
        status: { in: ["PLACED", "ACCEPTED", "PREPARING"] },
      },
    });
    const itemCount = priced.quote.lines.reduce((sum, line) => sum + line.quantity, 0);
    const readyAt = new Date(
      Date.now() +
        (estimatePrepMinutes({
          baseMinutes: priced.restaurant.prepMinutes,
          itemCount,
          queueAhead,
        }) +
          (priced.deliveryMinutes || 0)) *
          60_000,
    );
    const created = await tx.menuOrder.create({
      data: {
        publicId: await uniqueOrderId(),
        publicToken: newPublicToken(),
        idempotencyKey,
        restaurantId: priced.restaurant.id,
        menuId: priced.menu.id,
        customerId: customer.id,
        channel,
        source,
        tableNumber,
        status: "PLACED",
        expectedReadyAt: readyAt,
        stageDueAt: new Date(Date.now() + stageWindowMinutes("PLACED") * 60_000),
        subtotal: new Prisma.Decimal(priced.quote.subtotal),
        discount: new Prisma.Decimal(priced.quote.discount || 0),
        offersApplied: (priced.quote.offersApplied || []) as Prisma.InputJsonValue,
        tax: new Prisma.Decimal(priced.quote.tax),
        deliveryFee: channel === "DELIVERY" ? new Prisma.Decimal(priced.deliveryFee || 0) : null,
        total: new Prisma.Decimal(priced.quote.total),
        currency: priced.quote.currency,
        customerNote,
        deliveryName: channel === "DELIVERY" ? name : null,
        deliveryPhone: channel === "DELIVERY" ? phone : null,
        addressLine1: address?.addressLine1 ?? null,
        addressLine2: address?.addressLine2 ?? null,
        city: address?.city ?? null,
        district: address?.district ?? null,
        state: address?.state ?? null,
        postalCode: address?.postalCode ?? null,
        country: address?.country ?? null,
        deliveryNotes,
        items: {
          create: priced.quote.lines.map((line) => ({
            menuItemId: line.menuItemId,
            name: line.name,
            variantLabel: line.variantLabel,
            listUnitPrice: new Prisma.Decimal(line.listUnitPrice ?? line.unitPrice),
            unitPrice: new Prisma.Decimal(line.unitPrice),
            quantity: line.quantity,
            offerIds: (line.offerIds || []) as Prisma.InputJsonValue,
          })),
        },
        events: { create: { status: "PLACED" } },
      },
      include: orderInclude,
    });
    return created;
  });

  const count = await placedCount(order.restaurantId);
  broadcast(order, "order.placed", count);
  const orderDto = toOrderDto(order, { publicToken: true, digitalBillEnabled });
  const whatsappUrl = whatsappUrlFor(orderDto);
  return {
    order: orderDto,
    created: true,
    ...(whatsappUrl ? { whatsappUrl } : {}),
  };
}

export async function getOrderByToken(token: string) {
  const order = await prisma.menuOrder.findUnique({
    where: { publicToken: token },
    include: {
      ...orderInclude,
      restaurant: {
        select: { taxName: true, currency: true, userId: true, settings: true },
      },
    },
  });
  if (!order) return null;
  const [digitalBillEnabled, experience] = await Promise.all([
    isDigitalBillEffective(order.restaurant.userId, order.restaurant.settings),
    prisma.restaurantExperienceReview.findUnique({
      where: { orderId: order.id },
      select: { id: true, rating: true, feedback: true },
    }),
  ]);
  return toOrderDto(order, { publicToken: true, digitalBillEnabled, experienceReview: experience });
}

async function loadOwned(restaurantId: number, publicId: string) {
  const order = await prisma.menuOrder.findFirst({
    where: { publicId, restaurantId },
    include: orderInclude,
  });
  return order;
}

/** Lean ownership check for mutations — avoids shipping full items/events on every PATCH. */
async function loadOwnedLean(restaurantId: number, publicId: string) {
  return prisma.menuOrder.findFirst({
    where: { publicId, restaurantId },
    select: {
      id: true,
      publicId: true,
      publicToken: true,
      status: true,
      channel: true,
      restaurantId: true,
      rejectReason: true,
      restaurant: { select: { prepMinutes: true } },
    },
  });
}

async function loadOwnedListDto(restaurantId: number, publicId: string) {
  const order = await prisma.menuOrder.findFirst({
    where: { publicId, restaurantId },
    include: listInclude,
  });
  return order ? toOrderDto(order) : null;
}

async function updateOwnedOrder(
  id: number,
  restaurantId: number,
  data: Prisma.MenuOrderUpdateInput,
) {
  const updated = await prisma.menuOrder.update({
    where: { id },
    data,
    include: orderInclude,
  });
  const count = await placedCount(restaurantId);
  broadcast(updated, "order.updated", count);
  return { order: toOrderDto(updated), changed: true as const, placedCount: count };
}

/** Paid flag does not affect PLACED count — count in parallel with the write. */
async function updateOwnedOrderPaid(
  id: number,
  restaurantId: number,
  paid: boolean,
) {
  const [updated, count] = await Promise.all([
    prisma.menuOrder.update({
      where: { id },
      data: { paidAt: paid ? new Date() : null },
      include: orderInclude,
    }),
    placedCount(restaurantId),
  ]);
  broadcast(updated, "order.updated", count);
  return { order: toOrderDto(updated), changed: true as const, placedCount: count };
}

export async function listRestaurantOrders(restaurantId: number, ownerUserId: number) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true, userId: true, orderingEnabled: true, prepMinutes: true, settings: true },
  });
  if (!restaurant || restaurant.userId !== ownerUserId) {
    throw new OrderError(404, "NOT_FOUND", "Restaurant not found.");
  }

  const orderingGate = await resolveOrderingGate({
    userId: ownerUserId,
    orderingEnabled: restaurant.orderingEnabled,
    settings: restaurant.settings,
  });

  const { getCachedActiveOrders, setCachedActiveOrders } = await import("@/lib/cache/restaurantOrders");
  type BoardPayload = {
    orderingEnabled: boolean;
    acceptingOrders: boolean;
    orderingEffective: boolean;
    canManageAcceptingOrders: boolean;
    orderingReason: string | null;
    prepMinutes: number;
    digitalBillEnabled: boolean;
    placedCount: number;
    unpaidCount: number;
    finishedCount: number;
    orders: ReturnType<typeof toOrderDto>[];
  };
  const cached = await getCachedActiveOrders<BoardPayload>(restaurant.id);
  if (cached) return cached;

  const digitalBillEnabled = await isDigitalBillEffective(ownerUserId, restaurant.settings);
  const finishedWhere: Prisma.MenuOrderWhereInput = {
    restaurantId: restaurant.id,
    channel: "DINE_IN",
    status: { in: ["SERVED", "REJECTED"] },
  };
  const unpaidWhere: Prisma.MenuOrderWhereInput = {
    restaurantId: restaurant.id,
    channel: "DINE_IN",
    status: "SERVED",
    paidAt: null,
  };
  const [active, finished, finishedCount, nextPlacedCount, unpaidCount] = await Promise.all([
    prisma.menuOrder.findMany({
      where: {
        restaurantId: restaurant.id,
        channel: "DINE_IN",
        status: { in: [...DINE_IN_ACTIVE] },
      },
      include: listInclude,
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.menuOrder.findMany({
      where: finishedWhere,
      include: listInclude,
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.menuOrder.count({ where: finishedWhere }),
    prisma.menuOrder.count({
      where: { restaurantId: restaurant.id, channel: "DINE_IN", status: "PLACED" },
    }),
    prisma.menuOrder.count({ where: unpaidWhere }),
  ]);
  const payload: BoardPayload = {
    orderingEnabled: restaurant.orderingEnabled,
    acceptingOrders: orderingGate.acceptingOrders,
    orderingEffective: orderingGate.effective,
    canManageAcceptingOrders: orderingGate.canManageAcceptingOrders,
    orderingReason: orderingGate.reason,
    prepMinutes: restaurant.prepMinutes,
    digitalBillEnabled,
    placedCount: nextPlacedCount,
    unpaidCount,
    finishedCount,
    orders: [...active, ...finished].map((order) => toOrderDto(order, { digitalBillEnabled })),
  };
  await setCachedActiveOrders(restaurant.id, payload);
  return payload;
}

export async function listDeliveryOrders(restaurantId: number, ownerUserId: number) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      userId: true,
      deliveryEnabled: true,
      prepMinutes: true,
      settings: true,
      deliveryChannel: true,
      phone: true,
      whatsapp: true,
    },
  });
  if (!restaurant || restaurant.userId !== ownerUserId) {
    throw new OrderError(404, "NOT_FOUND", "Restaurant not found.");
  }

  const deliveryGate = await resolveDeliveryGate({
    userId: ownerUserId,
    deliveryEnabled: restaurant.deliveryEnabled,
    channel: restaurant.deliveryChannel,
  });
  const digitalBillEnabled = await isDigitalBillEffective(ownerUserId, restaurant.settings);
  const finishedWhere: Prisma.MenuOrderWhereInput = {
    restaurantId: restaurant.id,
    channel: "DELIVERY",
    status: { in: ["DELIVERED", "REJECTED"] },
  };
  const unpaidWhere: Prisma.MenuOrderWhereInput = {
    restaurantId: restaurant.id,
    channel: "DELIVERY",
    status: "DELIVERED",
    paidAt: null,
  };
  const [active, finished, finishedCount, nextPlacedCount, unpaidCount] = await Promise.all([
    prisma.menuOrder.findMany({
      where: {
        restaurantId: restaurant.id,
        channel: "DELIVERY",
        status: { in: [...DELIVERY_ACTIVE] },
      },
      include: listInclude,
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.menuOrder.findMany({
      where: finishedWhere,
      include: listInclude,
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.menuOrder.count({ where: finishedWhere }),
    prisma.menuOrder.count({
      where: { restaurantId: restaurant.id, channel: "DELIVERY", status: "PLACED" },
    }),
    prisma.menuOrder.count({ where: unpaidWhere }),
  ]);

  return {
    deliveryEnabled: restaurant.deliveryEnabled,
    acceptingOrders: deliveryGate.acceptingOrders,
    deliveryEffective: deliveryGate.effective,
    canManageDelivery: deliveryGate.canManage,
    deliveryReason: deliveryGate.reason,
    prepMinutes: restaurant.prepMinutes,
    digitalBillEnabled,
    placedCount: nextPlacedCount,
    unpaidCount,
    finishedCount,
    phone: restaurant.phone,
    whatsapp: restaurant.whatsapp,
    orders: [...active, ...finished].map((order) => toOrderDto(order, { digitalBillEnabled })),
  };
}

const PAYMENT_STATUSES = ["unpaid", "paid", "rejected", "all"] as const;
type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

function paymentStatusWhere(status: PaymentStatus): Prisma.MenuOrderWhereInput {
  if (status === "unpaid") return { status: "SERVED", paidAt: null };
  if (status === "paid") return { status: "SERVED", paidAt: { not: null } };
  if (status === "rejected") return { status: "REJECTED" };
  return { status: { in: ["SERVED", "REJECTED"] } };
}

function paymentPlaceWhere(place: string): Prisma.MenuOrderWhereInput | null {
  if (place === "counter") return { OR: [{ tableNumber: null }, { tableNumber: "" }] };
  if (place.startsWith("table:")) {
    const tableNumber = place.slice("table:".length).trim().slice(0, 40);
    return tableNumber ? { tableNumber } : null;
  }
  if (place.startsWith("menu:")) {
    const menuId = Number(place.slice("menu:".length));
    return Number.isInteger(menuId) && menuId > 0 ? { menuId } : null;
  }
  return null;
}

export async function listFinishedOrders(
  restaurantId: number,
  ownerUserId: number,
  input: { q?: string; from?: string; to?: string; status?: string; place?: string; page?: number; pageSize?: number },
) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { id: true, userId: true, settings: true },
  });
  if (!restaurant || restaurant.userId !== ownerUserId) {
    throw new OrderError(404, "NOT_FOUND", "Restaurant not found.");
  }
  const digitalBillEnabled = await isDigitalBillEffective(ownerUserId, restaurant.settings);
  const q = String(input.q || "").trim().slice(0, 80);
  const createdAt: Prisma.DateTimeFilter = {};
  const from = parseDay(input.from);
  const to = parseDay(input.to, true);
  if (from) createdAt.gte = from;
  if (to) createdAt.lte = to;
  const status = PAYMENT_STATUSES.includes(input.status as PaymentStatus) ? (input.status as PaymentStatus) : "unpaid";
  const pageSize = Math.min(24, Math.max(1, Math.round(Number(input.pageSize) || 12)));
  const requestedPage = Math.max(1, Math.round(Number(input.page) || 1));
  const shared: Prisma.MenuOrderWhereInput[] = [
    { restaurantId: restaurant.id },
    { channel: "DINE_IN" },
  ];
  if (createdAt.gte || createdAt.lte) shared.push({ createdAt });
  const place = paymentPlaceWhere(String(input.place || "").slice(0, 48));
  if (place) shared.push(place);
  if (q) {
    shared.push({
      OR: [
        { publicId: { contains: q, mode: "insensitive" } },
        { tableNumber: { contains: q, mode: "insensitive" } },
        { menu: { name: { contains: q, mode: "insensitive" } } },
        { customer: { name: { contains: q, mode: "insensitive" } } },
        { customer: { publicId: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  const whereFor = (next: PaymentStatus) => ({ AND: [...shared, paymentStatusWhere(next)] });

  const dateSql =
    from && to
      ? Prisma.sql`AND o.created_at >= ${from} AND o.created_at <= ${to}`
      : from
        ? Prisma.sql`AND o.created_at >= ${from}`
        : to
          ? Prisma.sql`AND o.created_at <= ${to}`
          : Prisma.empty;
  const placeSql = (() => {
    const value = String(input.place || "").slice(0, 48);
    if (value === "counter") {
      return Prisma.sql`AND (o.table_number IS NULL OR o.table_number = '')`;
    }
    if (value.startsWith("table:")) {
      const tableNumber = value.slice("table:".length).trim().slice(0, 40);
      return tableNumber ? Prisma.sql`AND o.table_number = ${tableNumber}` : Prisma.empty;
    }
    if (value.startsWith("menu:")) {
      const menuId = Number(value.slice("menu:".length));
      return Number.isInteger(menuId) && menuId > 0 ? Prisma.sql`AND o.menu_id = ${menuId}` : Prisma.empty;
    }
    return Prisma.empty;
  })();
  const qSql = q
    ? Prisma.sql`AND (
        o.public_id ILIKE ${`%${q}%`}
        OR COALESCE(o.table_number, '') ILIKE ${`%${q}%`}
        OR EXISTS (SELECT 1 FROM menus m WHERE m.id = o.menu_id AND m.name ILIKE ${`%${q}%`})
        OR EXISTS (
          SELECT 1 FROM customers c
          WHERE c.id = o.customer_id
            AND (c.name ILIKE ${`%${q}%`} OR c.public_id ILIKE ${`%${q}%`})
        )
      )`
    : Prisma.empty;

  const [countRow] = await prisma.$queryRaw<
    { unpaid: number; paid: number; rejected: number; all_count: number; unpaid_total: number }[]
  >`
    SELECT
      COUNT(*) FILTER (WHERE o.status::text = 'SERVED' AND o.paid_at IS NULL)::int AS unpaid,
      COUNT(*) FILTER (WHERE o.status::text = 'SERVED' AND o.paid_at IS NOT NULL)::int AS paid,
      COUNT(*) FILTER (WHERE o.status::text = 'REJECTED')::int AS rejected,
      COUNT(*) FILTER (WHERE o.status::text IN ('SERVED', 'REJECTED'))::int AS all_count,
      COALESCE(SUM(o.total) FILTER (WHERE o.status::text = 'SERVED' AND o.paid_at IS NULL), 0)::float AS unpaid_total
    FROM menu_orders o
    WHERE o.restaurant_id = ${restaurant.id}
      AND o.status::text IN ('SERVED', 'REJECTED')
      ${dateSql}
      ${placeSql}
      ${qSql}
  `;
  const unpaid = Number(countRow?.unpaid || 0);
  const paid = Number(countRow?.paid || 0);
  const rejected = Number(countRow?.rejected || 0);
  const all = Number(countRow?.all_count || 0);
  const unpaidTotal = Number(countRow?.unpaid_total || 0);

  const total = status === "unpaid" ? unpaid : status === "paid" ? paid : status === "rejected" ? rejected : all;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const orders = await prisma.menuOrder.findMany({
    where: whereFor(status),
    include: listInclude,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return {
    orders: orders.map((order) => toOrderDto(order, { digitalBillEnabled })),
    digitalBillEnabled,
    page,
    pageSize,
    total,
    unpaidTotal: money(unpaidTotal),
    counts: { unpaid, paid, rejected, all },
  };
}

export async function getRestaurantOrder(restaurantId: number, publicId: string) {
  const order = await loadOwned(restaurantId, publicId);
  if (!order) throw new OrderError(404, "NOT_FOUND", "Order not found.");
  const history = await prisma.menuOrder.findMany({
    where: {
      restaurantId: order.restaurantId,
      customerId: order.customerId,
      id: { not: order.id },
    },
    include: listInclude,
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return toOrderDto(order, { history: history.map((row) => toOrderDto(row)) });
}

export async function transitionOrder(
  restaurantId: number,
  publicId: string,
  next: OrderStatus,
  reason?: string,
  actorUserId?: number | null,
) {
  const order = await loadOwnedLean(restaurantId, publicId);
  if (!order) throw new OrderError(404, "NOT_FOUND", "Order not found.");
  const channel = (order.channel === "DELIVERY" ? "DELIVERY" : "DINE_IN") as OrderChannel;
  if (!canMoveStatus(order.status, next, channel)) {
    const [dto, count] = await Promise.all([
      loadOwnedListDto(restaurantId, publicId),
      placedCount(order.restaurantId),
    ]);
    if (!dto) throw new OrderError(404, "NOT_FOUND", "Order not found.");
    return { order: dto, changed: false, placedCount: count };
  }
  const note = next === "REJECTED" ? normalizeName(reason || "").slice(0, 160) || null : null;
  const terminal = isTerminalStatus(next);
  return updateOwnedOrder(order.id, order.restaurantId, {
    status: next,
    rejectReason: next === "REJECTED" ? note : order.rejectReason,
    stageDueAt: terminal
      ? null
      : new Date(Date.now() + stageWindowMinutes(next, order.restaurant.prepMinutes ?? 12) * 60_000),
    events: { create: { status: next, note, actorUserId: actorUserId ?? null } },
  });
}

function parseDay(value: string | undefined, end = false) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return null;
  if (end) date.setHours(23, 59, 59, 999);
  return date;
}

function readyMinutes(raw: number) {
  const minutes = Math.round(Number(raw));
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
    throw new OrderError(400, "ETA", "Ready time must be between 1 and 180 minutes.");
  }
  return minutes;
}

export async function setOrderReadyIn(restaurantId: number, publicId: string, minutes: number) {
  const order = await loadOwnedLean(restaurantId, publicId);
  if (!order) throw new OrderError(404, "NOT_FOUND", "Order not found.");
  if (isTerminalStatus(order.status)) {
    const [dto, count] = await Promise.all([
      loadOwnedListDto(restaurantId, publicId),
      placedCount(order.restaurantId),
    ]);
    if (!dto) throw new OrderError(404, "NOT_FOUND", "Order not found.");
    return { order: dto, changed: false, placedCount: count };
  }
  return updateOwnedOrder(order.id, order.restaurantId, {
    expectedReadyAt: new Date(Date.now() + readyMinutes(minutes) * 60_000),
  });
}

export async function setOrderStageDue(restaurantId: number, publicId: string, minutes: number) {
  const order = await loadOwnedLean(restaurantId, publicId);
  if (!order) throw new OrderError(404, "NOT_FOUND", "Order not found.");
  if (isTerminalStatus(order.status)) {
    const [dto, count] = await Promise.all([
      loadOwnedListDto(restaurantId, publicId),
      placedCount(order.restaurantId),
    ]);
    if (!dto) throw new OrderError(404, "NOT_FOUND", "Order not found.");
    return { order: dto, changed: false, placedCount: count };
  }
  return updateOwnedOrder(order.id, order.restaurantId, {
    stageDueAt: new Date(Date.now() + readyMinutes(minutes) * 60_000),
  });
}

export async function setOrderPaid(restaurantId: number, publicId: string, paid: boolean) {
  const order = await loadOwnedLean(restaurantId, publicId);
  if (!order) throw new OrderError(404, "NOT_FOUND", "Order not found.");
  const payable =
    order.channel === "DELIVERY" ? order.status === "DELIVERED" : order.status === "SERVED";
  if (!payable) {
    throw new OrderError(
      400,
      "PAYMENT",
      order.channel === "DELIVERY"
        ? "Mark payment after the order is delivered."
        : "Mark payment after the plate is served.",
    );
  }
  return updateOwnedOrderPaid(order.id, order.restaurantId, paid);
}

export async function setPrepMinutes(restaurantId: number, minutes: number) {
  const next = Math.round(Number(minutes));
  if (!Number.isFinite(next) || next < 5 || next > 90) {
    throw new OrderError(400, "ETA", "Usual kitchen time must be between 5 and 90 minutes.");
  }
  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId }, select: { id: true } });
  if (!restaurant) throw new OrderError(404, "NOT_FOUND", "Restaurant not found.");
  const updated = await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: { prepMinutes: next },
    select: { prepMinutes: true },
  });
  return updated;
}

export function isActiveStatus(status: string) {
  return (ACTIVE as readonly string[]).includes(status);
}
