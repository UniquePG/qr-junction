import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { allows, requireWritable } from "@/lib/billing/guard";
import { resolveOne } from "@/lib/billing/resolve";
import { prisma } from "@/lib/prisma";
import { MENU_I18N_CODES } from "@/lib/menu/i18n/locales";
import { isAllowedSuggestionLanguage, suggestionLanguageOptions } from "@/lib/reviews/languages";
import { auditFromContext } from "@/lib/restaurant/audit";
import {
  resolveCallWaiterGate,
  resolveItemReviewsGate,
  resolveMenuItemSuggestionsGate,
  resolveOrderingGate,
  resolveOverallReviewsGate,
} from "@/lib/restaurant/gates";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";
import {
  getRestaurantSettings,
  isKnownSettingsKey,
  mergeRestaurantSettings,
  type RestaurantSettings,
} from "@/lib/restaurant/settings";

export const dynamic = "force-dynamic";

/** Day-to-day switches a floor manager can flip without full settings access. */
const OPERATIONS_KEYS = new Set(["acceptingOrders", "callWaiter"]);

async function menuLanguageCodes(ownerUserId: number) {
  const feature = await resolveOne(ownerUserId, "restaurant.menu.languages");
  if (!feature.shipped || !feature.enabled) return ["en"];
  if (feature.quota < 0) return [...MENU_I18N_CODES];
  const allowed = feature.allowlist.filter((code) => (MENU_I18N_CODES as readonly string[]).includes(code));
  return allowed.length ? allowed : ["en"];
}

async function buildSettingsPayload(
  ownerUserId: number,
  restaurant: {
    id: number;
    settings: unknown;
    orderingEnabled: boolean;
    callWaiterEnabled: boolean;
    itemReviewsEnabled: boolean;
    overallReviewsEnabled: boolean;
    menuItemSuggestionsEnabled: boolean;
  },
) {
  const settings = getRestaurantSettings(restaurant.settings);
  const [
    digitalBillAllowed,
    orderingGate,
    callWaiterGate,
    itemReviews,
    overallReviews,
    menuSuggestions,
    languages,
  ] = await Promise.all([
    allows(ownerUserId, "restaurant.orders.digital_bill"),
    resolveOrderingGate({
      userId: ownerUserId,
      orderingEnabled: restaurant.orderingEnabled,
      settings: restaurant.settings,
    }),
    resolveCallWaiterGate({
      userId: ownerUserId,
      callWaiterEnabled: restaurant.callWaiterEnabled,
      settings: restaurant.settings,
    }),
    resolveItemReviewsGate({
      userId: ownerUserId,
      itemReviewsEnabled: restaurant.itemReviewsEnabled,
      settings: restaurant.settings,
    }),
    resolveOverallReviewsGate({
      userId: ownerUserId,
      overallReviewsEnabled: restaurant.overallReviewsEnabled,
      settings: restaurant.settings,
    }),
    resolveMenuItemSuggestionsGate({
      userId: ownerUserId,
      menuItemSuggestionsEnabled: restaurant.menuItemSuggestionsEnabled,
      settings: restaurant.settings,
    }),
    menuLanguageCodes(ownerUserId),
  ]);

  return {
    success: true as const,
    settings: {
      ...settings,
      digitalBill: digitalBillAllowed ? settings.digitalBill : false,
      acceptingOrders: orderingGate.canManageAcceptingOrders ? settings.acceptingOrders : false,
      callWaiter: callWaiterGate.canManageCallWaiter ? settings.callWaiter : false,
      itemReviewsActive: itemReviews.canManage ? settings.itemReviewsActive : false,
      overallReviewsActive: overallReviews.canManage ? settings.overallReviewsActive : false,
      menuItemSuggestionsActive: menuSuggestions.canManage ? settings.menuItemSuggestionsActive : false,
      showOverallRatingOnMenu: overallReviews.canManage ? settings.showOverallRatingOnMenu : false,
    },
    suggestionLanguages: suggestionLanguageOptions(languages),
    entitlements: {
      digitalBill: digitalBillAllowed,
      ordering: orderingGate.planAllows,
      callWaiter: callWaiterGate.planAllows,
      itemReviews: itemReviews.planAllows,
      overallReviews: overallReviews.planAllows,
      menuItemSuggestions: menuSuggestions.planAllows,
    },
    capabilities: {
      orderingUnlocked: orderingGate.unlocked,
      canManageAcceptingOrders: orderingGate.canManageAcceptingOrders,
      orderingEffective: orderingGate.effective,
      orderingReason: orderingGate.reason,
      callWaiterUnlocked: callWaiterGate.unlocked,
      canManageCallWaiter: callWaiterGate.canManageCallWaiter,
      callWaiterEffective: callWaiterGate.effective,
      callWaiterReason: callWaiterGate.reason,
      itemReviewsUnlocked: itemReviews.unlocked,
      canManageItemReviews: itemReviews.canManage,
      itemReviewsEffective: itemReviews.effective,
      itemReviewsReason: itemReviews.reason,
      overallReviewsUnlocked: overallReviews.unlocked,
      canManageOverallReviews: overallReviews.canManage,
      overallReviewsEffective: overallReviews.effective,
      overallReviewsReason: overallReviews.reason,
      menuItemSuggestionsUnlocked: menuSuggestions.unlocked,
      canManageMenuItemSuggestions: menuSuggestions.canManage,
      menuItemSuggestionsEffective: menuSuggestions.effective,
      menuItemSuggestionsReason: menuSuggestions.reason,
    },
  };
}

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "settings.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    const restaurant = {
      id: ctx.restaurant.id,
      settings: ctx.restaurant.settings,
      orderingEnabled: ctx.restaurant.orderingEnabled,
      callWaiterEnabled: ctx.restaurant.callWaiterEnabled,
      itemReviewsEnabled: ctx.restaurant.itemReviewsEnabled,
      overallReviewsEnabled: ctx.restaurant.overallReviewsEnabled,
      menuItemSuggestionsEnabled: ctx.restaurant.menuItemSuggestionsEnabled,
    };

    const { cacheGetJson, cacheSetJson } = await import("@/lib/cache/redis");
    const { restaurantCacheKey, TTL } = await import("@/lib/cache/keys");
    const cacheKey = restaurantCacheKey(restaurant.id, "settings");
    const cached = await cacheGetJson<Awaited<ReturnType<typeof buildSettingsPayload>>>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const payload = await buildSettingsPayload(ctx.ownerUserId, restaurant);
    await cacheSetJson(cacheKey, payload, TTL.settings);
    return NextResponse.json(payload);
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    // Pausing orders / call-waiter alone only needs `settings.operations`.
    const bodyKeys = Object.keys(body || {});
    const operationsOnly =
      bodyKeys.length > 0 && bodyKeys.every((key) => OPERATIONS_KEYS.has(key));
    const auth = await restaurantAuth(
      request,
      operationsOnly ? ["settings.update", "settings.operations"] : "settings.update",
    );
    if (auth.error) return auth.error;
    const { ctx } = auth;
    await requireWritable(ctx.ownerUserId);

    const restaurant = {
      id: ctx.restaurant.id,
      settings: ctx.restaurant.settings,
      orderingEnabled: ctx.restaurant.orderingEnabled,
      callWaiterEnabled: ctx.restaurant.callWaiterEnabled,
      itemReviewsEnabled: ctx.restaurant.itemReviewsEnabled,
      overallReviewsEnabled: ctx.restaurant.overallReviewsEnabled,
      menuItemSuggestionsEnabled: ctx.restaurant.menuItemSuggestionsEnabled,
    };

    const patch: Partial<RestaurantSettings> = {};
    for (const [key, value] of Object.entries(body)) {
      if (!isKnownSettingsKey(key)) {
        return NextResponse.json({ error: `Unknown setting: ${key}` }, { status: 400 });
      }
      if (key === "reviewSuggestionLanguage") {
        if (typeof value !== "string" || !value.trim()) {
          return NextResponse.json({ error: "Choose a suggestion language." }, { status: 400 });
        }
        const languages = await menuLanguageCodes(ctx.ownerUserId);
        if (!isAllowedSuggestionLanguage(value, languages)) {
          return NextResponse.json({ error: "That language is not on this plan." }, { status: 403 });
        }
        patch.reviewSuggestionLanguage = value.trim().toLowerCase();
        continue;
      }
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: `${key} must be a boolean.` }, { status: 400 });
      }
      patch[key] = value;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    if (patch.digitalBill === true) {
      const allowed = await allows(ctx.ownerUserId, "restaurant.orders.digital_bill");
      if (!allowed) {
        return NextResponse.json(
          { error: "Digital bills require the Growth plan.", code: "PLAN_REQUIRED" },
          { status: 403 },
        );
      }
    }

    if (typeof patch.acceptingOrders === "boolean") {
      const orderingGate = await resolveOrderingGate({
        userId: ctx.ownerUserId,
        orderingEnabled: restaurant.orderingEnabled,
        settings: restaurant.settings,
      });
      if (!orderingGate.canManageAcceptingOrders) {
        return NextResponse.json(
          {
            error: "Ordering is not unlocked for this restaurant yet.",
            code: "ORDERING_LOCKED",
          },
          { status: 403 },
        );
      }
    }

    if (typeof patch.callWaiter === "boolean") {
      const callWaiterGate = await resolveCallWaiterGate({
        userId: ctx.ownerUserId,
        callWaiterEnabled: restaurant.callWaiterEnabled,
        settings: restaurant.settings,
      });
      if (!callWaiterGate.canManageCallWaiter) {
        return NextResponse.json(
          {
            error: "Call waiter is not unlocked for this restaurant yet.",
            code: "CALL_WAITER_LOCKED",
          },
          { status: 403 },
        );
      }
    }

    if (typeof patch.itemReviewsActive === "boolean") {
      const gate = await resolveItemReviewsGate({
        userId: ctx.ownerUserId,
        itemReviewsEnabled: restaurant.itemReviewsEnabled,
        settings: restaurant.settings,
      });
      if (!gate.canManage) {
        return NextResponse.json(
          { error: "Dish reviews are not unlocked for this restaurant yet.", code: "ITEM_REVIEWS_LOCKED" },
          { status: 403 },
        );
      }
    }

    if (typeof patch.overallReviewsActive === "boolean" || typeof patch.showOverallRatingOnMenu === "boolean") {
      const gate = await resolveOverallReviewsGate({
        userId: ctx.ownerUserId,
        overallReviewsEnabled: restaurant.overallReviewsEnabled,
        settings: restaurant.settings,
      });
      if (!gate.canManage) {
        return NextResponse.json(
          { error: "Experience reviews are not unlocked for this restaurant yet.", code: "OVERALL_REVIEWS_LOCKED" },
          { status: 403 },
        );
      }
    }

    if (typeof patch.menuItemSuggestionsActive === "boolean") {
      const gate = await resolveMenuItemSuggestionsGate({
        userId: ctx.ownerUserId,
        menuItemSuggestionsEnabled: restaurant.menuItemSuggestionsEnabled,
        settings: restaurant.settings,
      });
      if (!gate.canManage) {
        return NextResponse.json(
          {
            error: "Menu item suggestions are not unlocked for this restaurant yet.",
            code: "MENU_SUGGESTIONS_LOCKED",
          },
          { status: 403 },
        );
      }
    }

    const next = mergeRestaurantSettings(restaurant.settings, patch);
    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { settings: next as Prisma.InputJsonValue },
    });

    const { invalidateRestaurant } = await import("@/lib/cache/invalidate");
    await invalidateRestaurant(restaurant.id, { settings: true, ordersActive: true, overview: true });

    auditFromContext(ctx, {
      action: "settings.update",
      resourceType: "restaurant_settings",
      resourceId: restaurant.id,
      summary: `Updated settings: ${Object.entries(patch)
        .map(([key, value]) => `${key} ${value ? "on" : "off"}`)
        .join(", ")}`,
      meta: patch,
    });

    const payload = await buildSettingsPayload(ctx.ownerUserId, {
      id: restaurant.id,
      settings: next,
      orderingEnabled: restaurant.orderingEnabled,
      callWaiterEnabled: restaurant.callWaiterEnabled,
      itemReviewsEnabled: restaurant.itemReviewsEnabled,
      overallReviewsEnabled: restaurant.overallReviewsEnabled,
      menuItemSuggestionsEnabled: restaurant.menuItemSuggestionsEnabled,
    });
    return NextResponse.json(payload);
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
