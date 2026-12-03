import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allows } from "@/lib/billing/guard";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";
import { generateRestaurantReviewInsights, type ReviewInsight } from "@/lib/reviews/restaurantAi";

export const dynamic = "force-dynamic";

const COOLDOWN_MS = 10 * 60 * 1000;

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "reviews.analytics");
    if (auth.error) return auth.error;
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: auth.ctx.restaurant.id },
      select: { reviewAiAnalysis: true },
    });
    const allowed = await allows(auth.ctx.ownerUserId, "restaurant.reviews.ai_analytics");
    return NextResponse.json({
      success: true,
      allowed,
      insights: restaurant?.reviewAiAnalysis || null,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not load insights.");
  }
}

export async function POST(request: Request) {
  try {
    const auth = await restaurantAuth(request, "reviews.analytics");
    if (auth.error) return auth.error;
    const allowed = await allows(auth.ctx.ownerUserId, "restaurant.reviews.ai_analytics");
    if (!allowed) {
      return NextResponse.json(
        { error: "AI review analysis is not on this plan.", code: "PLAN_REQUIRED" },
        { status: 402 },
      );
    }

    const current = await prisma.restaurant.findUnique({
      where: { id: auth.ctx.restaurant.id },
      select: { name: true, reviewAiAnalysis: true },
    });
    const previous = current?.reviewAiAnalysis as ReviewInsight | null;
    if (previous?.generatedAt && Date.now() - new Date(previous.generatedAt).getTime() < COOLDOWN_MS) {
      return NextResponse.json({ success: true, insights: previous, cached: true });
    }

    const [experience, dishes] = await Promise.all([
      prisma.restaurantExperienceReview.findMany({
        where: { restaurantId: auth.ctx.restaurant.id },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { rating: true, feedback: true, sentiment: true },
      }),
      prisma.menuItem.findMany({
        where: { category: { restaurantId: auth.ctx.restaurant.id }, ratingCount: { gt: 0 } },
        orderBy: { ratingCount: "desc" },
        take: 12,
        select: {
          name: true,
          ratingAvg: true,
          ratingCount: true,
          dishReviews: {
            orderBy: { createdAt: "desc" },
            take: 3,
            select: { feedback: true },
          },
        },
      }),
    ]);

    const insights = await generateRestaurantReviewInsights({
      restaurantName: current?.name || "Restaurant",
      experience,
      dishes: dishes.map((dish) => ({
        name: dish.name,
        ratingAvg: dish.ratingAvg == null ? null : Number(dish.ratingAvg),
        ratingCount: dish.ratingCount,
        notes: dish.dishReviews.map((review) => review.feedback).filter(Boolean),
      })),
    });

    await prisma.restaurant.update({
      where: { id: auth.ctx.restaurant.id },
      data: { reviewAiAnalysis: insights },
    });
    return NextResponse.json({ success: true, insights });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not refresh insights.");
  }
}
