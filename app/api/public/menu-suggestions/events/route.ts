import { NextResponse } from "next/server";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/auth/rateLimit";
import { prisma } from "@/lib/prisma";
import { resolveMenuItemSuggestionsGate, resolveOrderingGate } from "@/lib/restaurant/gates";
import { logSuggestionEvents } from "@/lib/menu/suggestions";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`menu-suggest-event:${ip}`, 80, 60_000);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const restaurantId = Number(body.restaurantId);
  const menuId = Number(body.menuId);
  const sourceItemId = Number(body.sourceItemId);
  const suggestedItemId = Number(body.suggestedItemId);
  const event = body.event === "ADD" || body.event === "DISMISS" ? body.event : null;
  const sessionKey =
    typeof body.sessionKey === "string" ? body.sessionKey.trim().slice(0, 64) : null;

  if (!restaurantId || !menuId || !sourceItemId || !suggestedItemId || !event) {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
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
    return NextResponse.json({ success: true });
  }

  logSuggestionEvents([
    {
      restaurantId,
      menuId,
      sourceItemId,
      suggestedItemId,
      event,
      sessionKey,
    },
  ]);

  return NextResponse.json({ success: true });
}
