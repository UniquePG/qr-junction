import { NextResponse } from "next/server";
import { requireWritable } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import { clearSuggestionCache } from "@/lib/menu/suggestions";
import { auditFromContext } from "@/lib/restaurant/audit";
import { resolveMenuItemSuggestionsGate } from "@/lib/restaurant/gates";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "menu.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    const { searchParams } = new URL(request.url);
    const sourceItemId = Number(searchParams.get("sourceItemId") || 0);

    const rows = await prisma.menuItemSuggestionBlacklist.findMany({
      where: {
        restaurantId: ctx.restaurant.id,
        ...(sourceItemId ? { sourceItemId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        sourceItemId: true,
        blockedItemId: true,
        createdAt: true,
        sourceItem: { select: { id: true, name: true } },
        blockedItem: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json({ success: true, blacklist: rows });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

export async function POST(request: Request) {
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

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const sourceItemId = Number(body.sourceItemId);
    const blockedItemId = Number(body.blockedItemId);
    if (!sourceItemId || !blockedItemId || sourceItemId === blockedItemId) {
      return NextResponse.json({ error: "Invalid source/blocked item ids." }, { status: 400 });
    }

    const items = await prisma.menuItem.findMany({
      where: {
        id: { in: [sourceItemId, blockedItemId] },
        category: { restaurantId: ctx.restaurant.id },
      },
      select: { id: true, category: { select: { menuId: true } } },
    });
    if (items.length !== 2) {
      return NextResponse.json({ error: "Both items must belong to this restaurant." }, { status: 400 });
    }

    const row = await prisma.menuItemSuggestionBlacklist.upsert({
      where: {
        sourceItemId_blockedItemId: { sourceItemId, blockedItemId },
      },
      create: {
        restaurantId: ctx.restaurant.id,
        sourceItemId,
        blockedItemId,
      },
      update: {},
      select: { id: true, sourceItemId: true, blockedItemId: true },
    });

    await prisma.menuItemSuggestionPair.deleteMany({
      where: { sourceItemId, suggestedItemId: blockedItemId },
    });

    const source = items.find((item) => item.id === sourceItemId);
    if (source) await clearSuggestionCache(source.category.menuId, sourceItemId);

    auditFromContext(ctx, {
      action: "item.suggestions_blacklist",
      resourceType: "menu_item",
      resourceId: sourceItemId,
      summary: `Blacklisted suggestion ${blockedItemId} for item ${sourceItemId}`,
      meta: { sourceItemId, blockedItemId },
    });

    return NextResponse.json({ success: true, blacklist: row });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await restaurantAuth(request, "menu.update");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    await requireWritable(ctx.ownerUserId);

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const id = Number(body.id);
    const sourceItemId = Number(body.sourceItemId);
    const blockedItemId = Number(body.blockedItemId);

    const existing = id
      ? await prisma.menuItemSuggestionBlacklist.findFirst({
          where: { id, restaurantId: ctx.restaurant.id },
        })
      : sourceItemId && blockedItemId
        ? await prisma.menuItemSuggestionBlacklist.findFirst({
            where: { restaurantId: ctx.restaurant.id, sourceItemId, blockedItemId },
          })
        : null;

    if (!existing) return NextResponse.json({ error: "Blacklist entry not found." }, { status: 404 });

    await prisma.menuItemSuggestionBlacklist.delete({ where: { id: existing.id } });

    const source = await prisma.menuItem.findFirst({
      where: { id: existing.sourceItemId, category: { restaurantId: ctx.restaurant.id } },
      select: { category: { select: { menuId: true } } },
    });
    if (source) await clearSuggestionCache(source.category.menuId, existing.sourceItemId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
