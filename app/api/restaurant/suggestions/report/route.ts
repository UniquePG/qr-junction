import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "menu.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;

    const { searchParams } = new URL(request.url);
    const menuId = Number(searchParams.get("menuId") || 0);
    const days = Math.min(90, Math.max(1, Number(searchParams.get("days") || 30)));
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const events = await prisma.menuItemSuggestionEvent.groupBy({
      by: ["sourceItemId", "suggestedItemId", "event"],
      where: {
        restaurantId: ctx.restaurant.id,
        createdAt: { gte: since },
        ...(menuId ? { menuId } : {}),
      },
      _count: { _all: true },
    });

    const pairKeys = new Map<string, { sourceItemId: number; suggestedItemId: number; impressions: number; adds: number; dismisses: number }>();
    for (const row of events) {
      const key = `${row.sourceItemId}:${row.suggestedItemId}`;
      const current = pairKeys.get(key) || {
        sourceItemId: row.sourceItemId,
        suggestedItemId: row.suggestedItemId,
        impressions: 0,
        adds: 0,
        dismisses: 0,
      };
      if (row.event === "IMPRESSION") current.impressions += row._count._all;
      if (row.event === "ADD") current.adds += row._count._all;
      if (row.event === "DISMISS") current.dismisses += row._count._all;
      pairKeys.set(key, current);
    }

    const ids = new Set<number>();
    for (const row of pairKeys.values()) {
      ids.add(row.sourceItemId);
      ids.add(row.suggestedItemId);
    }

    const [items, pairs, blacklist] = await Promise.all([
      ids.size
        ? prisma.menuItem.findMany({
            where: { id: { in: [...ids] }, category: { restaurantId: ctx.restaurant.id } },
            select: { id: true, name: true, image: true },
          })
        : Promise.resolve([]),
      prisma.menuItemSuggestionPair.findMany({
        where: {
          restaurantId: ctx.restaurant.id,
          ...(menuId ? { menuId } : {}),
        },
        select: {
          sourceItemId: true,
          suggestedItemId: true,
          source: true,
          confidence: true,
        },
      }),
      prisma.menuItemSuggestionBlacklist.findMany({
        where: { restaurantId: ctx.restaurant.id },
        select: { sourceItemId: true, blockedItemId: true },
      }),
    ]);

    const itemById = new Map(items.map((item) => [item.id, item]));
    const pairMeta = new Map(
      pairs.map((pair) => [`${pair.sourceItemId}:${pair.suggestedItemId}`, pair]),
    );
    const blocked = new Set(blacklist.map((row) => `${row.sourceItemId}:${row.blockedItemId}`));

    const rows = [...pairKeys.values()]
      .map((row) => {
        const meta = pairMeta.get(`${row.sourceItemId}:${row.suggestedItemId}`);
        const impressions = row.impressions;
        const adds = row.adds;
        return {
          sourceItemId: row.sourceItemId,
          suggestedItemId: row.suggestedItemId,
          sourceItem: itemById.get(row.sourceItemId) || null,
          suggestedItem: itemById.get(row.suggestedItemId) || null,
          impressions,
          adds,
          dismisses: row.dismisses,
          ctr: impressions > 0 ? Number((adds / impressions).toFixed(3)) : 0,
          pairSource: meta?.source || null,
          confidence: meta?.confidence ?? null,
          blacklisted: blocked.has(`${row.sourceItemId}:${row.suggestedItemId}`),
        };
      })
      .sort((a, b) => b.impressions - a.impressions || b.adds - a.adds);

    return NextResponse.json({
      success: true,
      days,
      menuId: menuId || null,
      rows,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
