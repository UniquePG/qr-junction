import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await restaurantAuth(request, ["reviews.view", "menu.view"]);
    if (auth.error) return auth.error;
    const { id } = await params;
    const itemId = Number(id);
    if (!itemId) return NextResponse.json({ error: "Missing dish." }, { status: 400 });

    const item = await prisma.menuItem.findFirst({
      where: { id: itemId, category: { restaurantId: auth.ctx.restaurant.id } },
      select: {
        id: true,
        name: true,
        showRatingOnMenu: true,
        ratingAvg: true,
        ratingCount: true,
      },
    });
    if (!item) return NextResponse.json({ error: "Dish not found." }, { status: 404 });

    const reviews = await prisma.dishReview.findMany({
      where: { menuItemId: item.id, restaurantId: auth.ctx.restaurant.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        rating: true,
        feedback: true,
        selectedSuggestions: true,
        sentiment: true,
        variantLabel: true,
        tableNumber: true,
        createdAt: true,
        order: { select: { publicId: true } },
        customer: { select: { name: true } },
      },
    });

    const counts = [0, 0, 0, 0, 0];
    for (const review of reviews) {
      if (review.rating >= 1 && review.rating <= 5) counts[review.rating - 1] += 1;
    }
    const fullCounts = await prisma.dishReview.groupBy({
      by: ["rating"],
      where: { menuItemId: item.id },
      _count: { _all: true },
    });
    const breakdown = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: fullCounts.find((row) => row.rating === star)?._count._all || 0,
    }));

    return NextResponse.json({
      success: true,
      item: {
        ...item,
        ratingAvg: item.ratingAvg == null ? null : Number(item.ratingAvg),
      },
      breakdown,
      reviews: reviews.map((review) => ({
        ...review,
        createdAt: review.createdAt.toISOString(),
        sampled: counts.length > 0,
      })),
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not load dish reviews.");
  }
}
