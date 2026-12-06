import { prisma } from "@/lib/prisma";
import { cacheDel, cacheGetJson, cacheSetJson } from "@/lib/cache/redis";
import { suggestionsFromConfig } from "@/lib/menu/item-config";
import { buildMenuCatalog } from "./catalog";
import { suggestForItem } from "./ai";
import type {
  CatalogItem,
  GuestSuggestionItem,
  GuestSuggestionPayload,
  SuggestionMode,
} from "./types";
import { SUGGESTION_CACHE_TTL_SEC, SUGGESTION_UI_LIMIT } from "./types";

function cacheKey(menuId: number, itemId: number) {
  return `menu-suggestions:${menuId}:${itemId}`;
}

async function loadBlacklistIds(restaurantId: number, sourceItemId: number) {
  const rows = await prisma.menuItemSuggestionBlacklist.findMany({
    where: { restaurantId, sourceItemId },
    select: { blockedItemId: true },
  });
  return rows.map((row) => row.blockedItemId);
}

function toGuestItems(
  ids: Array<{ id: number; reason: string | null }>,
  byId: Map<number, CatalogItem>,
  excludeIds: Set<number>,
): GuestSuggestionItem[] {
  const items: GuestSuggestionItem[] = [];
  for (const entry of ids) {
    if (excludeIds.has(entry.id)) continue;
    const item = byId.get(entry.id);
    if (!item) continue;
    items.push({
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      image: item.image,
      isVeg: item.isVeg,
      isNonVeg: item.isNonVeg,
      isVegan: item.isVegan,
      reason: entry.reason,
      variants: item.variants,
    });
    if (items.length >= SUGGESTION_UI_LIMIT) break;
  }
  return items;
}

async function persistAiPairs(input: {
  restaurantId: number;
  menuId: number;
  sourceItemId: number;
  candidates: Array<{ id: number; confidence: number; reason: string }>;
}) {
  await prisma.menuItemSuggestionPair.deleteMany({
    where: { sourceItemId: input.sourceItemId, source: "AI" },
  });
  if (!input.candidates.length) return;
  await prisma.menuItemSuggestionPair.createMany({
    data: input.candidates.map((candidate) => ({
      restaurantId: input.restaurantId,
      menuId: input.menuId,
      sourceItemId: input.sourceItemId,
      suggestedItemId: candidate.id,
      source: "AI" as const,
      confidence: candidate.confidence,
      reason: candidate.reason,
    })),
    skipDuplicates: true,
  });
}

async function loadAiPairs(sourceItemId: number) {
  return prisma.menuItemSuggestionPair.findMany({
    where: { sourceItemId, source: "AI" },
    orderBy: [{ confidence: "desc" }, { id: "asc" }],
    select: { suggestedItemId: true, confidence: true, reason: true },
  });
}

export async function clearSuggestionCache(menuId: number, itemId: number) {
  await cacheDel(cacheKey(menuId, itemId));
}

export async function regenerateAiSuggestions(input: {
  restaurantId: number;
  menuId: number;
  sourceItemId: number;
}) {
  await clearSuggestionCache(input.menuId, input.sourceItemId);
  await prisma.menuItemSuggestionPair.deleteMany({
    where: { sourceItemId: input.sourceItemId, source: "AI" },
  });

  const catalog = await buildMenuCatalog(input.menuId, input.restaurantId);
  const sourceItem = catalog.find((item) => item.id === input.sourceItemId);
  if (!sourceItem) return { candidates: [] as Array<{ id: number; confidence: number; reason: string }> };

  const blacklistIds = await loadBlacklistIds(input.restaurantId, input.sourceItemId);
  const { candidates } = await suggestForItem({ sourceItem, catalog, blacklistIds });
  await persistAiPairs({
    restaurantId: input.restaurantId,
    menuId: input.menuId,
    sourceItemId: input.sourceItemId,
    candidates,
  });
  return { candidates };
}

export async function resolveGuestSuggestions(input: {
  restaurantId: number;
  menuId: number;
  itemId: number;
  plateItemIds?: number[];
  forceRefresh?: boolean;
}): Promise<GuestSuggestionPayload | null> {
  const source = await prisma.menuItem.findFirst({
    where: {
      id: input.itemId,
      isAvailable: true,
      category: { menuId: input.menuId, restaurantId: input.restaurantId },
    },
    select: { id: true, config: true },
  });
  if (!source) return null;

  const mode: SuggestionMode = suggestionsFromConfig(source.config).mode;
  if (mode === "off") return { mode, items: [] };

  const key = cacheKey(input.menuId, input.itemId);
  if (!input.forceRefresh && !input.plateItemIds?.length) {
    const cached = await cacheGetJson<GuestSuggestionPayload>(key);
    if (cached && cached.mode === mode) return cached;
  }

  const catalog = await buildMenuCatalog(input.menuId, input.restaurantId);
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const blacklistIds = await loadBlacklistIds(input.restaurantId, input.itemId);
  const exclude = new Set<number>([input.itemId, ...blacklistIds, ...(input.plateItemIds || [])]);

  let ranked: Array<{ id: number; reason: string | null }> = [];

  if (mode === "manual") {
    const manualIds = suggestionsFromConfig(source.config).manualItemIds || [];
    ranked = manualIds.map((id) => ({ id, reason: "Chef pick for this dish" }));
  } else {
    let pairs = await loadAiPairs(input.itemId);
    if (!pairs.length || input.forceRefresh) {
      const sourceItem = byId.get(input.itemId);
      if (sourceItem) {
        const { candidates } = await suggestForItem({
          sourceItem,
          catalog,
          blacklistIds,
        });
        await persistAiPairs({
          restaurantId: input.restaurantId,
          menuId: input.menuId,
          sourceItemId: input.itemId,
          candidates,
        });
        pairs = candidates.map((candidate) => ({
          suggestedItemId: candidate.id,
          confidence: candidate.confidence,
          reason: candidate.reason,
        }));
      }
    }
    ranked = pairs.map((pair) => ({
      id: pair.suggestedItemId,
      reason: pair.reason,
    }));
  }

  const payload: GuestSuggestionPayload = {
    mode,
    items: toGuestItems(ranked, byId, exclude),
  };

  if (!input.plateItemIds?.length) {
    await cacheSetJson(key, payload, SUGGESTION_CACHE_TTL_SEC);
  }
  return payload;
}

export async function logSuggestionEvents(
  rows: Array<{
    restaurantId: number;
    menuId: number;
    sourceItemId: number;
    suggestedItemId: number;
    event: "IMPRESSION" | "ADD" | "DISMISS";
    sessionKey?: string | null;
  }>,
) {
  if (!rows.length) return;
  void prisma.menuItemSuggestionEvent
    .createMany({
      data: rows.map((row) => ({
        restaurantId: row.restaurantId,
        menuId: row.menuId,
        sourceItemId: row.sourceItemId,
        suggestedItemId: row.suggestedItemId,
        event: row.event,
        sessionKey: row.sessionKey || null,
      })),
    })
    .catch(() => undefined);
}

export async function syncManualPairs(input: {
  restaurantId: number;
  menuId: number;
  sourceItemId: number;
  manualItemIds: number[];
}) {
  await prisma.menuItemSuggestionPair.deleteMany({
    where: { sourceItemId: input.sourceItemId, source: "MANUAL" },
  });
  if (!input.manualItemIds.length) return;
  await prisma.menuItemSuggestionPair.createMany({
    data: input.manualItemIds.map((suggestedItemId) => ({
      restaurantId: input.restaurantId,
      menuId: input.menuId,
      sourceItemId: input.sourceItemId,
      suggestedItemId,
      source: "MANUAL" as const,
      confidence: 1,
      reason: "Chef pick for this dish",
    })),
    skipDuplicates: true,
  });
  await clearSuggestionCache(input.menuId, input.sourceItemId);
}
