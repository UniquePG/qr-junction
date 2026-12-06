import { allows } from "@/lib/billing/guard";
import { getRestaurantSettings } from "@/lib/restaurant/settings";

export type OrderingGateReason = "PLAN_OFF" | "ADMIN_OFF" | "OWNER_PAUSED" | null;

export type OrderingGateResult = {
  effective: boolean;
  unlocked: boolean;
  acceptingOrders: boolean;
  planAllows: boolean;
  canManageAcceptingOrders: boolean;
  reason: OrderingGateReason;
};

export type CallWaiterGateReason = "PLAN_OFF" | "ADMIN_OFF" | "OWNER_PAUSED" | null;

export type CallWaiterGateResult = {
  effective: boolean;
  unlocked: boolean;
  callWaiter: boolean;
  planAllows: boolean;
  canManageCallWaiter: boolean;
  reason: CallWaiterGateReason;
};

export function getAcceptingOrders(settingsRaw: unknown): boolean {
  return getRestaurantSettings(settingsRaw).acceptingOrders;
}

export function getCallWaiterEnabled(settingsRaw: unknown): boolean {
  return getRestaurantSettings(settingsRaw).callWaiter;
}

export function isOrderingUnlocked(orderingEnabled: boolean | null | undefined): boolean {
  return orderingEnabled === true;
}

export function isCallWaiterUnlocked(callWaiterEnabled: boolean | null | undefined): boolean {
  return callWaiterEnabled === true;
}

/**
 * Dual-authority ordering gate:
 * plan entitlement AND admin unlock AND owner accepting preference.
 */
export async function resolveOrderingGate(input: {
  userId: number;
  orderingEnabled: boolean;
  settings: unknown;
}): Promise<OrderingGateResult> {
  const unlocked = isOrderingUnlocked(input.orderingEnabled);
  const acceptingOrders = getAcceptingOrders(input.settings);
  const planAllows = await allows(input.userId, "restaurant.ordering");
  const canManageAcceptingOrders = unlocked && planAllows;

  let reason: OrderingGateReason = null;
  if (!planAllows) reason = "PLAN_OFF";
  else if (!unlocked) reason = "ADMIN_OFF";
  else if (!acceptingOrders) reason = "OWNER_PAUSED";

  return {
    effective: planAllows && unlocked && acceptingOrders,
    unlocked,
    acceptingOrders,
    planAllows,
    canManageAcceptingOrders,
    reason,
  };
}

export async function isOrderingEffective(input: {
  userId: number;
  orderingEnabled: boolean;
  settings: unknown;
}): Promise<boolean> {
  const gate = await resolveOrderingGate(input);
  return gate.effective;
}

/**
 * Call waiter gate: plan entitlement AND admin unlock AND owner toggle.
 */
export async function resolveCallWaiterGate(input: {
  userId: number;
  callWaiterEnabled: boolean;
  settings: unknown;
}): Promise<CallWaiterGateResult> {
  const unlocked = isCallWaiterUnlocked(input.callWaiterEnabled);
  const callWaiter = getCallWaiterEnabled(input.settings);
  const planAllows = await allows(input.userId, "restaurant.call_waiter");
  const canManageCallWaiter = unlocked && planAllows;

  let reason: CallWaiterGateReason = null;
  if (!planAllows) reason = "PLAN_OFF";
  else if (!unlocked) reason = "ADMIN_OFF";
  else if (!callWaiter) reason = "OWNER_PAUSED";

  return {
    effective: planAllows && unlocked && callWaiter,
    unlocked,
    callWaiter,
    planAllows,
    canManageCallWaiter,
    reason,
  };
}

export type ReviewGateReason = "PLAN_OFF" | "ADMIN_OFF" | "OWNER_PAUSED" | null;

export type ReviewGateResult = {
  effective: boolean;
  unlocked: boolean;
  ownerEnabled: boolean;
  planAllows: boolean;
  canManage: boolean;
  reason: ReviewGateReason;
};

function reviewGate(input: {
  planAllows: boolean;
  unlocked: boolean;
  ownerEnabled: boolean;
}): ReviewGateResult {
  let reason: ReviewGateReason = null;
  if (!input.planAllows) reason = "PLAN_OFF";
  else if (!input.unlocked) reason = "ADMIN_OFF";
  else if (!input.ownerEnabled) reason = "OWNER_PAUSED";
  return {
    effective: input.planAllows && input.unlocked && input.ownerEnabled,
    unlocked: input.unlocked,
    ownerEnabled: input.ownerEnabled,
    planAllows: input.planAllows,
    canManage: input.planAllows && input.unlocked,
    reason,
  };
}

/** Dish reviews: plan AND admin unlock AND owner switch. */
export async function resolveItemReviewsGate(input: {
  userId: number;
  itemReviewsEnabled: boolean;
  settings: unknown;
}): Promise<ReviewGateResult> {
  const settings = getRestaurantSettings(input.settings);
  const planAllows = await allows(input.userId, "restaurant.orders.item_reviews");
  return reviewGate({
    planAllows,
    unlocked: input.itemReviewsEnabled === true,
    ownerEnabled: settings.itemReviewsActive,
  });
}

/** Overall experience reviews: plan AND admin unlock AND owner switch. */
export async function resolveOverallReviewsGate(input: {
  userId: number;
  overallReviewsEnabled: boolean;
  settings: unknown;
}): Promise<ReviewGateResult> {
  const settings = getRestaurantSettings(input.settings);
  const planAllows = await allows(input.userId, "restaurant.reviews.overall");
  return reviewGate({
    planAllows,
    unlocked: input.overallReviewsEnabled === true,
    ownerEnabled: settings.overallReviewsActive,
  });
}

export async function resolveReviewCapabilities(input: {
  userId: number;
  itemReviewsEnabled: boolean;
  overallReviewsEnabled: boolean;
  settings: unknown;
}) {
  const [itemReviews, overallReviews, aiSuggestions, aiAnalytics] = await Promise.all([
    resolveItemReviewsGate(input),
    resolveOverallReviewsGate(input),
    allows(input.userId, "restaurant.reviews.ai_suggestions"),
    allows(input.userId, "restaurant.reviews.ai_analytics"),
  ]);
  return { itemReviews, overallReviews, aiSuggestions, aiAnalytics };
}

/** Dish pairing suggestions: plan AND admin unlock AND owner switch. */
export async function resolveMenuItemSuggestionsGate(input: {
  userId: number;
  menuItemSuggestionsEnabled: boolean;
  settings: unknown;
}): Promise<ReviewGateResult> {
  const settings = getRestaurantSettings(input.settings);
  const planAllows = await allows(input.userId, "restaurant.menu.item_suggestions");
  return reviewGate({
    planAllows,
    unlocked: input.menuItemSuggestionsEnabled === true,
    ownerEnabled: settings.menuItemSuggestionsActive,
  });
}
