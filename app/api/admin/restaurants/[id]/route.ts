import { NextResponse } from "next/server";
import { forbidden, requireAdmin } from "@/lib/adminAuth";
import { allows } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return forbidden();

  const { id } = await params;
  const restaurantId = Number(id);
  if (!restaurantId) {
    return NextResponse.json({ error: "Invalid restaurant id." }, { status: 400 });
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    include: {
      user: { select: { id: true, email: true, name: true } },
      menus: {
        include: {
          categories: {
            orderBy: { order: "asc" },
            include: {
              items: { orderBy: { order: "asc" } },
            },
          },
          _count: { select: { tables: true } },
        },
      },
      tables: {
        include: {
          qrCode: {
            select: { id: true, shortCode: true, totalScans: true, uniqueScans: true, status: true },
          },
          menu: { select: { id: true, name: true } },
        },
      },
      qrCodes: {
        where: { status: { not: "DELETED" } },
        select: {
          id: true,
          name: true,
          type: true,
          shortCode: true,
          totalScans: true,
          uniqueScans: true,
          status: true,
        },
      },
    },
  });

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    restaurant: {
      ...restaurant,
      scans: restaurant.qrCodes.reduce((sum, qr) => sum + qr.totalScans, 0),
      itemCount: restaurant.menus.reduce(
        (sum, menu) => sum + menu.categories.reduce((inner, cat) => inner + cat.items.length, 0),
        0,
      ),
    },
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(request);
  if (!admin) return forbidden();

  const { id } = await params;
  const restaurantId = Number(id);
  if (!restaurantId) {
    return NextResponse.json({ error: "Invalid restaurant id." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const hasOrdering = typeof body.orderingEnabled === "boolean";
  const hasDelivery = typeof body.deliveryEnabled === "boolean";
  const hasCallWaiter = typeof body.callWaiterEnabled === "boolean";
  const hasItemReviews = typeof body.itemReviewsEnabled === "boolean";
  const hasOverallReviews = typeof body.overallReviewsEnabled === "boolean";
  const hasMenuSuggestions = typeof body.menuItemSuggestionsEnabled === "boolean";
  if (
    !hasOrdering &&
    !hasDelivery &&
    !hasCallWaiter &&
    !hasItemReviews &&
    !hasOverallReviews &&
    !hasMenuSuggestions
  ) {
    return NextResponse.json(
      { error: "Provide a feature unlock boolean." },
      { status: 400 },
    );
  }

  try {
    const current = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { userId: true },
    });
    if (!current) return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });

    if (hasOrdering && body.orderingEnabled && !(await allows(current.userId, "restaurant.ordering"))) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include live orders. Grant an override first.",
          feature: "restaurant.ordering",
        },
        { status: 402 },
      );
    }

    if (hasDelivery && body.deliveryEnabled && !(await allows(current.userId, "restaurant.delivery"))) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include home delivery. Grant an override first.",
          feature: "restaurant.delivery",
        },
        { status: 402 },
      );
    }

    if (
      hasCallWaiter &&
      body.callWaiterEnabled &&
      !(await allows(current.userId, "restaurant.call_waiter"))
    ) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include call waiter. Grant an override first.",
          feature: "restaurant.call_waiter",
        },
        { status: 402 },
      );
    }

    if (
      hasItemReviews &&
      body.itemReviewsEnabled &&
      !(await allows(current.userId, "restaurant.orders.item_reviews"))
    ) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include dish reviews. Grant an override first.",
          feature: "restaurant.orders.item_reviews",
        },
        { status: 402 },
      );
    }

    if (
      hasOverallReviews &&
      body.overallReviewsEnabled &&
      !(await allows(current.userId, "restaurant.reviews.overall"))
    ) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include experience reviews. Grant an override first.",
          feature: "restaurant.reviews.overall",
        },
        { status: 402 },
      );
    }

    if (
      hasMenuSuggestions &&
      body.menuItemSuggestionsEnabled &&
      !(await allows(current.userId, "restaurant.menu.item_suggestions"))
    ) {
      return NextResponse.json(
        {
          error: "plan_limit",
          message: "This plan does not include menu item suggestions. Grant an override first.",
          feature: "restaurant.menu.item_suggestions",
        },
        { status: 402 },
      );
    }

    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        ...(hasOrdering ? { orderingEnabled: body.orderingEnabled } : {}),
        ...(hasDelivery ? { deliveryEnabled: body.deliveryEnabled } : {}),
        ...(hasCallWaiter ? { callWaiterEnabled: body.callWaiterEnabled } : {}),
        ...(hasItemReviews ? { itemReviewsEnabled: body.itemReviewsEnabled } : {}),
        ...(hasOverallReviews ? { overallReviewsEnabled: body.overallReviewsEnabled } : {}),
        ...(hasMenuSuggestions ? { menuItemSuggestionsEnabled: body.menuItemSuggestionsEnabled } : {}),
      },
      select: {
        id: true,
        name: true,
        orderingEnabled: true,
        deliveryEnabled: true,
        callWaiterEnabled: true,
        itemReviewsEnabled: true,
        overallReviewsEnabled: true,
        menuItemSuggestionsEnabled: true,
      },
    });
    const { invalidateRestaurant } = await import("@/lib/cache/invalidate");
    await invalidateRestaurant(restaurant.id, {
      settings: true,
      ordersActive: true,
      overview: true,
      menu: "all",
    });
    return NextResponse.json({ success: true, restaurant });
  } catch {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }
}
