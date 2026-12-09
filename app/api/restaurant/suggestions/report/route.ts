import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

export const dynamic = "force-dynamic";

const PAGE_SIZES = new Set([10, 25, 50, 100]);

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "menu.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;

    const { searchParams } = new URL(request.url);
    const menuId = Number(searchParams.get("menuId") || 0);
    const days = Math.min(90, Math.max(1, Number(searchParams.get("days") || 30)));
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const rawSize = Number(searchParams.get("pageSize") || 25);
    const pageSize = PAGE_SIZES.has(rawSize) ? rawSize : 25;
    const sourceItemId = Number(searchParams.get("sourceItemId") || 0);
    const suggestedItemId = Number(searchParams.get("suggestedItemId") || 0);
    const sortByRaw = (searchParams.get("sortBy") || "impressions").trim();
    const sortDirRaw = (searchParams.get("sortDir") || "desc").trim().toLowerCase();
    const sortBy = [
      "impressions",
      "adds",
      "ctr",
      "source",
      "suggested",
      "type",
      "confidence",
    ].includes(sortByRaw)
      ? sortByRaw
      : "impressions";
    const sortDir = sortDirRaw === "asc" ? "asc" : "desc";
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

    const pairKeys = new Map<
      string,
      { sourceItemId: number; suggestedItemId: number; impressions: number; adds: number; dismisses: number }
    >();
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

    const mappedRows = [...pairKeys.values()].map((row) => {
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
    });

    const compareText = (a: string, b: string) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

    const allRows = mappedRows.sort((a, b) => {
      let result = 0;
      switch (sortBy) {
        case "adds":
          result = a.adds - b.adds;
          break;
        case "ctr":
          result = a.ctr - b.ctr;
          break;
        case "source":
          result = compareText(a.sourceItem?.name || "", b.sourceItem?.name || "");
          break;
        case "suggested":
          result = compareText(a.suggestedItem?.name || "", b.suggestedItem?.name || "");
          break;
        case "type":
          result = compareText(
            a.blacklisted ? "blocked" : a.pairSource || "",
            b.blacklisted ? "blocked" : b.pairSource || "",
          );
          break;
        case "confidence":
          result = (a.confidence ?? -1) - (b.confidence ?? -1);
          break;
        case "impressions":
        default:
          result = a.impressions - b.impressions;
          break;
      }
      if (result === 0) result = b.impressions - a.impressions || b.adds - a.adds;
      return sortDir === "asc" ? result : -result;
    });

    const sourceOptionsMap = new Map<number, { id: number; name: string }>();
    const suggestedOptionsMap = new Map<number, { id: number; name: string }>();
    for (const row of allRows) {
      if (!sourceOptionsMap.has(row.sourceItemId)) {
        sourceOptionsMap.set(row.sourceItemId, {
          id: row.sourceItemId,
          name: row.sourceItem?.name || `Dish #${row.sourceItemId}`,
        });
      }
      if (!suggestedOptionsMap.has(row.suggestedItemId)) {
        suggestedOptionsMap.set(row.suggestedItemId, {
          id: row.suggestedItemId,
          name: row.suggestedItem?.name || `Dish #${row.suggestedItemId}`,
        });
      }
    }

    const byName = (a: { name: string }, b: { name: string }) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

    const sourceOptions = [...sourceOptionsMap.values()].sort(byName);
    const suggestedOptions = [...suggestedOptionsMap.values()].sort(byName);

    const filteredRows = allRows.filter((row) => {
      if (sourceItemId > 0 && row.sourceItemId !== sourceItemId) return false;
      if (suggestedItemId > 0 && row.suggestedItemId !== suggestedItemId) return false;
      return true;
    });

    const total = filteredRows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const rows = filteredRows.slice(start, start + pageSize);

    const totalImpressions = filteredRows.reduce((sum, row) => sum + row.impressions, 0);
    const totalAdds = filteredRows.reduce((sum, row) => sum + row.adds, 0);
    const blockedCount = filteredRows.filter((row) => row.blacklisted).length;

    return NextResponse.json({
      success: true,
      days,
      menuId: menuId || null,
      sourceItemId: sourceItemId || null,
      suggestedItemId: suggestedItemId || null,
      sortBy,
      sortDir,
      page: safePage,
      pageSize,
      total,
      totalPages,
      summary: {
        pairs: total,
        impressions: totalImpressions,
        adds: totalAdds,
        ctr: totalImpressions > 0 ? Number((totalAdds / totalImpressions).toFixed(3)) : 0,
        blocked: blockedCount,
      },
      filters: {
        sourceOptions,
        suggestedOptions,
      },
      rows,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
