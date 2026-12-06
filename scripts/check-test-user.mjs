import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const r = await prisma.restaurant.findFirst({
  where: { userId: 100 },
  select: {
    id: true,
    name: true,
    menuItemSuggestionsEnabled: true,
    settings: true,
    menus: { select: { id: true, name: true } },
    tables: { select: { id: true, tableNumber: true, menuId: true, qrCode: { select: { shortCode: true } } }, take: 5 },
  },
});
console.log(JSON.stringify(r, null, 2));

const items = await prisma.menuItem.findMany({
  where: { category: { restaurantId: 3 } },
  take: 15,
  select: {
    id: true,
    name: true,
    config: true,
    category: { select: { name: true, menuId: true } },
  },
  orderBy: { id: "asc" },
});
console.log(
  "items",
  JSON.stringify(
    items.map((i) => ({
      id: i.id,
      name: i.name,
      menuId: i.category.menuId,
      category: i.category.name,
      suggestions: i.config?.suggestions ?? null,
    })),
    null,
    2,
  ),
);

const pairs = await prisma.menuItemSuggestionPair.findMany({
  where: { restaurantId: 3 },
  take: 20,
  orderBy: { updatedAt: "desc" },
});
console.log(
  "pairs",
  pairs.map((p) => ({
    sourceItemId: p.sourceItemId,
    suggestedItemId: p.suggestedItemId,
    confidence: p.confidence,
    source: p.source,
  })),
);

const blacklist = await prisma.menuItemSuggestionBlacklist.findMany({
  where: { restaurantId: 3 },
  take: 20,
});
console.log("blacklist", blacklist);

const events = await prisma.menuItemSuggestionEvent.findMany({
  where: { restaurantId: 3 },
  orderBy: { createdAt: "desc" },
  take: 10,
});
console.log(
  "events",
  events.map((e) => ({
    event: e.event,
    sourceItemId: e.sourceItemId,
    suggestedItemId: e.suggestedItemId,
    createdAt: e.createdAt,
  })),
);

await prisma.$disconnect();
