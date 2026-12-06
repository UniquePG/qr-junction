import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const base = "http://localhost:3000";

async function getSuggestions(itemId) {
  const res = await fetch(
    `${base}/api/public/menu-suggestions?restaurantId=3&menuId=4&itemId=${itemId}&sessionKey=edgeqa`,
  );
  return res.json();
}

const restaurant = await prisma.restaurant.findUnique({
  where: { id: 3 },
  select: { settings: true, menuItemSuggestionsEnabled: true },
});
console.log("before", {
  unlocked: restaurant.menuItemSuggestionsEnabled,
  active: restaurant.settings?.menuItemSuggestionsActive,
});

console.log("manual322", await getSuggestions(322));
console.log("ai323", await getSuggestions(323));

const blacklist = await prisma.menuItemSuggestionBlacklist.findMany({
  where: { restaurantId: 3, sourceItemId: 322 },
});
console.log("blacklist322", blacklist);

// Owner gate off
const settingsOff = { ...(restaurant.settings || {}), menuItemSuggestionsActive: false };
await prisma.restaurant.update({
  where: { id: 3 },
  data: { settings: settingsOff },
});
console.log("ownerOff", await getSuggestions(322));

// Restore owner, admin unlock off
await prisma.restaurant.update({
  where: { id: 3 },
  data: {
    settings: { ...(restaurant.settings || {}), menuItemSuggestionsActive: true },
    menuItemSuggestionsEnabled: false,
  },
});
console.log("adminUnlockOff", await getSuggestions(322));

// Restore both on
await prisma.restaurant.update({
  where: { id: 3 },
  data: {
    settings: { ...(restaurant.settings || {}), menuItemSuggestionsActive: true },
    menuItemSuggestionsEnabled: true,
  },
});
console.log("restored", await getSuggestions(322));

// Item mode off
const item = await prisma.menuItem.findUnique({ where: { id: 322 }, select: { config: true } });
const config = typeof item?.config === "object" && item.config ? { ...item.config } : {};
await prisma.menuItem.update({
  where: { id: 322 },
  data: {
    config: {
      ...config,
      suggestions: { ...(config.suggestions || {}), mode: "off", manualItemIds: config.suggestions?.manualItemIds || [] },
    },
  },
});
console.log("itemModeOff", await getSuggestions(322));

// Restore manual mode
await prisma.menuItem.update({
  where: { id: 322 },
  data: {
    config: {
      ...config,
      suggestions: {
        mode: "manual",
        manualItemIds: config.suggestions?.manualItemIds?.length
          ? config.suggestions.manualItemIds
          : [323, 324],
      },
    },
  },
});
console.log("itemModeManualRestored", await getSuggestions(322));

const events = await prisma.menuItemSuggestionEvent.groupBy({
  by: ["event"],
  where: { restaurantId: 3 },
  _count: true,
});
console.log("eventCounts", events);

await prisma.$disconnect();
