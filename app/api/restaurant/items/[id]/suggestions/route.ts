import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireWritable } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import {
  MAX_MANUAL_SUGGESTIONS,
  normalizeManualItemIds,
  normalizeSuggestionMode,
  suggestionsFromConfig,
  withSuggestions,
} from "@/lib/menu/item-config";
import {
  clearSuggestionCache,
  regenerateAiSuggestions,
  syncManualPairs,
} from "@/lib/menu/suggestions";
import { auditFromContext } from "@/lib/restaurant/audit";
import { resolveMenuItemSuggestionsGate } from "@/lib/restaurant/gates";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

export const dynamic = "force-dynamic";

async function loadItem(restaurantId: number, itemId: number) {
  return prisma.menuItem.findFirst({
    where: { id: itemId, category: { restaurantId } },
    select: {
      id: true,
      name: true,
      config: true,
      category: { select: { menuId: true, restaurantId: true } },
    },
  });
}

async function pairsForItem(restaurantId: number, sourceItemId: number) {
  const [pairs, blacklist] = await Promise.all([
    prisma.menuItemSuggestionPair.findMany({
      where: { restaurantId, sourceItemId },
      orderBy: [{ confidence: "desc" }, { id: "asc" }],
      select: {
        id: true,
        suggestedItemId: true,
        source: true,
        confidence: true,
        reason: true,
        suggestedItem: { select: { id: true, name: true, image: true, price: true, isAvailable: true } },
      },
    }),
    prisma.menuItemSuggestionBlacklist.findMany({
      where: { restaurantId, sourceItemId },
      select: {
        id: true,
        blockedItemId: true,
        blockedItem: { select: { id: true, name: true } },
      },
    }),
  ]);
  return { pairs, blacklist };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await restaurantAuth(request, "menu.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    const itemId = Number((await params).id);
    if (!itemId) return NextResponse.json({ error: "Invalid item id." }, { status: 400 });

    const item = await loadItem(ctx.restaurant.id, itemId);
    if (!item) return NextResponse.json({ error: "Item not found." }, { status: 404 });

    const suggestions = suggestionsFromConfig(item.config);
    const detail = await pairsForItem(ctx.restaurant.id, item.id);
    return NextResponse.json({
      success: true,
      itemId: item.id,
      menuId: item.category.menuId,
      suggestions,
      ...detail,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await restaurantAuth(request, "menu.update");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    await requireWritable(ctx.ownerUserId);

    const gate = await resolveMenuItemSuggestionsGate({
      userId: ctx.ownerUserId,
      menuItemSuggestionsEnabled: ctx.restaurant.menuItemSuggestionsEnabled,
      settings: ctx.restaurant.settings,
    });
    if (!gate.canManage) {
      return NextResponse.json(
        { error: "Menu item suggestions are not unlocked for this restaurant yet." },
        { status: 403 },
      );
    }

    const itemId = Number((await params).id);
    if (!itemId) return NextResponse.json({ error: "Invalid item id." }, { status: 400 });

    const item = await loadItem(ctx.restaurant.id, itemId);
    if (!item) return NextResponse.json({ error: "Item not found." }, { status: 404 });

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const regenerate = body.regenerate === true;
    const current = suggestionsFromConfig(item.config);

    if (regenerate) {
      const result = await regenerateAiSuggestions({
        restaurantId: ctx.restaurant.id,
        menuId: item.category.menuId,
        sourceItemId: item.id,
      });
      auditFromContext(ctx, {
        action: "item.suggestions_regenerate",
        resourceType: "menu_item",
        resourceId: item.id,
        summary: `Regenerated AI suggestions for ${item.name}`,
        meta: { count: result.candidates.length },
      });
      const detail = await pairsForItem(ctx.restaurant.id, item.id);
      return NextResponse.json({
        success: true,
        itemId: item.id,
        menuId: item.category.menuId,
        suggestions: current,
        regenerated: result.candidates,
        ...detail,
      });
    }

    const mode =
      body.mode !== undefined ? normalizeSuggestionMode(body.mode) : current.mode;
    let manualItemIds =
      body.manualItemIds !== undefined
        ? normalizeManualItemIds(body.manualItemIds, MAX_MANUAL_SUGGESTIONS)
        : current.manualItemIds || [];

    if (manualItemIds.length) {
      const valid = await prisma.menuItem.findMany({
        where: {
          id: { in: manualItemIds },
          isAvailable: true,
          category: { menuId: item.category.menuId, restaurantId: ctx.restaurant.id },
          NOT: { id: item.id },
        },
        select: { id: true },
      });
      const validSet = new Set(valid.map((row) => row.id));
      manualItemIds = manualItemIds.filter((id) => validSet.has(id));
    }

    const nextConfig = withSuggestions(item.config, { mode, manualItemIds });
    await prisma.menuItem.update({
      where: { id: item.id },
      data: { config: (nextConfig || {}) as Prisma.InputJsonValue },
    });

    if (mode === "manual") {
      await syncManualPairs({
        restaurantId: ctx.restaurant.id,
        menuId: item.category.menuId,
        sourceItemId: item.id,
        manualItemIds,
      });
    } else {
      await clearSuggestionCache(item.category.menuId, item.id);
    }

    const { invalidateRestaurant } = await import("@/lib/cache/invalidate");
    await invalidateRestaurant(ctx.restaurant.id, { menu: item.category.menuId });

    auditFromContext(ctx, {
      action: "item.suggestions_update",
      resourceType: "menu_item",
      resourceId: item.id,
      summary: `Updated suggestions for ${item.name} (${mode})`,
      meta: { mode, manualItemIds },
    });

    const detail = await pairsForItem(ctx.restaurant.id, item.id);
    return NextResponse.json({
      success: true,
      itemId: item.id,
      menuId: item.category.menuId,
      suggestions: { mode, manualItemIds },
      ...detail,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
