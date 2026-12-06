import { NextResponse } from "next/server";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/auth/rateLimit";
import { prisma } from "@/lib/prisma";
import { resolveMenuItemSuggestionsGate, resolveOrderingGate } from "@/lib/restaurant/gates";
import { logSuggestionEvents, resolveGuestSuggestions } from "@/lib/menu/suggestions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`menu-suggest:${ip}`, 60, 60_000);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);

  const { searchParams } = new URL(request.url);
  const restaurantId = Number(searchParams.get("restaurantId"));
  const menuId = Number(searchParams.get("menuId"));
  const itemId = Number(searchParams.get("itemId"));
  const plateRaw = searchParams.get("plateItemIds") || "";
  const sessionKey = (searchParams.get("sessionKey") || "").slice(0, 64) || null;
  const plateItemIds = plateRaw
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0)
    .slice(0, 40);

  if (!restaurantId || !menuId || !itemId) {
    return NextResponse.json({ error: "restaurantId, menuId, and itemId are required." }, { status: 400 });
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      userId: true,
      settings: true,
      orderingEnabled: true,
      menuItemSuggestionsEnabled: true,
    },
  });
  if (!restaurant) return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });

  const [orderingGate, suggestionsGate] = await Promise.all([
    resolveOrderingGate({
      userId: restaurant.userId,
      orderingEnabled: restaurant.orderingEnabled,
      settings: restaurant.settings,
    }),
    resolveMenuItemSuggestionsGate({
      userId: restaurant.userId,
      menuItemSuggestionsEnabled: restaurant.menuItemSuggestionsEnabled,
      settings: restaurant.settings,
    }),
  ]);

  if (!orderingGate.effective || !suggestionsGate.effective) {
    return NextResponse.json({ success: true, mode: "off", items: [] });
  }

  const menu = await prisma.menu.findFirst({
    where: { id: menuId, restaurantId },
    select: { id: true },
  });
  if (!menu) return NextResponse.json({ error: "Menu not found." }, { status: 404 });

  const payload = await resolveGuestSuggestions({
    restaurantId,
    menuId,
    itemId,
    plateItemIds,
  });

  if (!payload) return NextResponse.json({ success: true, mode: "off", items: [] });

  if (payload.items.length) {
    logSuggestionEvents(
      payload.items.map((item) => ({
        restaurantId,
        menuId,
        sourceItemId: itemId,
        suggestedItemId: item.id,
        event: "IMPRESSION" as const,
        sessionKey,
      })),
    );
  }

  return NextResponse.json({ success: true, ...payload });
}
