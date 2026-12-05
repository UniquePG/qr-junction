import { prisma } from "@/lib/prisma";
import { recomputeItemRating, recomputeRestaurantRating } from "@/lib/reviews/aggregates";
import { classifyDishSentiment } from "@/lib/reviews/restaurantAi";
import { Prisma } from "@prisma/client";

export class ReviewError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function textList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, 6);
}

function clip(value: unknown, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function submitDishReview(input: {
  publicToken: string;
  orderItemId: number;
  rating: number;
  feedback?: string;
  selectedSuggestions?: unknown;
  suggestionLanguage?: string;
}) {
  const order = await prisma.menuOrder.findUnique({
    where: { publicToken: input.publicToken },
    select: {
      id: true,
      status: true,
      restaurantId: true,
      menuId: true,
      customerId: true,
      tableNumber: true,
      items: {
        where: { id: input.orderItemId },
        select: { id: true, menuItemId: true, name: true, variantLabel: true },
      },
    },
  });
  if (!order) throw new ReviewError(404, "NOT_FOUND", "This order could not be found.");
  if (order.status !== "SERVED") throw new ReviewError(409, "NOT_SERVED", "You can rate a dish after it is served.");
  const line = order.items[0];
  if (!line) throw new ReviewError(404, "NOT_FOUND", "That dish is not on this order.");

  const suggestions = textList(input.selectedSuggestions);
  const feedback = clip(input.feedback, 500);
  const review = await prisma.$transaction(async (tx) => {
    const existing = await tx.dishReview.findUnique({ where: { orderItemId: line.id }, select: { id: true } });
    if (existing) {
      throw new ReviewError(409, "ALREADY_REVIEWED", "You have already reviewed this dish.");
    }
    const menuItemId = line.menuItemId
      ? (await tx.menuItem.findUnique({ where: { id: line.menuItemId }, select: { id: true } }))?.id ?? null
      : null;
    const saved = await tx.dishReview.create({
      data: {
        restaurantId: order.restaurantId,
        menuId: order.menuId,
        menuItemId,
        itemName: line.name,
        variantLabel: line.variantLabel,
        orderId: order.id,
        orderItemId: line.id,
        customerId: order.customerId,
        tableNumber: order.tableNumber,
        rating: input.rating,
        feedback,
        selectedSuggestions: suggestions as Prisma.InputJsonValue,
        suggestionLanguage: clip(input.suggestionLanguage, 16) || null,
        sentiment: classifyDishSentiment(input.rating),
        aiTags: suggestions as Prisma.InputJsonValue,
      },
    });
    await recomputeItemRating(menuItemId, tx);
    return saved;
  });

  return {
    id: review.id,
    orderItemId: review.orderItemId,
    menuItemId: review.menuItemId,
    rating: review.rating,
    feedback: review.feedback,
  };
}

export async function submitExperienceReview(input: {
  restaurantId: number;
  menuId?: number | null;
  publicToken?: string | null;
  tableNumber?: string | null;
  rating: number;
  feedback?: string;
  selectedSuggestions?: unknown;
  suggestionLanguage?: string;
  guestName?: string;
  guestPhone?: string;
  guestSessionKey?: string;
}) {
  const suggestions = textList(input.selectedSuggestions);
  const feedback = clip(input.feedback, 500);
  let order: { id: number; restaurantId: number; menuId: number; customerId: number; tableNumber: string | null; status: string } | null = null;
  if (input.publicToken) {
    order = await prisma.menuOrder.findUnique({
      where: { publicToken: input.publicToken },
      select: { id: true, restaurantId: true, menuId: true, customerId: true, tableNumber: true, status: true },
    });
    if (!order || order.restaurantId !== input.restaurantId) {
      throw new ReviewError(404, "NOT_FOUND", "This order could not be found.");
    }
    if (order.status !== "SERVED") throw new ReviewError(409, "NOT_SERVED", "You can rate the visit after the order is served.");
  }

  const data = {
    rating: input.rating,
    feedback,
    selectedSuggestions: suggestions as Prisma.InputJsonValue,
    suggestionLanguage: clip(input.suggestionLanguage, 16) || null,
    aspectTags: suggestions as Prisma.InputJsonValue,
    sentiment: classifyDishSentiment(input.rating),
    guestName: clip(input.guestName, 80) || null,
    guestPhone: clip(input.guestPhone, 32) || null,
    tableNumber: order?.tableNumber || input.tableNumber || null,
    menuId: order?.menuId || input.menuId || null,
    customerId: order?.customerId || null,
  };

  // Ignore the shared "guest" fallback — it collides across browsers and blocks every later save.
  const rawSession = clip(input.guestSessionKey, 64);
  const session = rawSession && rawSession !== "guest" ? rawSession : "";
  const review = await prisma.$transaction(async (tx) => {
    // Order-linked visits: one experience review per order.
    // Walk-ins (no order): dedupe by guest session only for this restaurant.
    const already = order
      ? await tx.restaurantExperienceReview.findUnique({ where: { orderId: order.id }, select: { id: true } })
      : session
        ? await tx.restaurantExperienceReview.findFirst({
            where: { restaurantId: input.restaurantId, guestSessionKey: session, orderId: null },
            select: { id: true },
          })
        : null;
    if (already) {
      throw new ReviewError(409, "ALREADY_REVIEWED", "You have already reviewed the restaurant.");
    }
    const saved = await tx.restaurantExperienceReview.create({
      data: {
        ...data,
        restaurantId: input.restaurantId,
        orderId: order?.id ?? null,
        guestSessionKey: session || null,
      },
    });
    await recomputeRestaurantRating(input.restaurantId, tx);
    return saved;
  });

  return {
    id: review.id,
    rating: review.rating,
    feedback: review.feedback,
  };
}
