import { after } from "next/server";
import { NextResponse } from "next/server";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/auth/rateLimit";
import { allows } from "@/lib/billing/guard";
import { prisma } from "@/lib/prisma";
import { resolveTableFromCode } from "@/lib/menu/tableCode";
import { resolveItemReviewsGate, resolveOverallReviewsGate } from "@/lib/restaurant/gates";
import { analyzeExperienceReview } from "@/lib/reviews/restaurantAi";
import { ReviewError, submitDishReview, submitExperienceReview } from "@/lib/reviews/submit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`review-submit:${ip}`, 20, 60_000);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);

  const body = await request.json().catch(() => ({}));
  const kind = body.kind === "overall" ? "overall" : body.kind === "dish" ? "dish" : "";
  const rating = Number(body.rating);
  if (!kind || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choose a star rating." }, { status: 400 });
  }

  try {
    if (kind === "dish") {
      const token = String(body.publicToken || "");
      const orderItemId = Number(body.orderItemId);
      if (!token || !orderItemId) return NextResponse.json({ error: "Missing dish." }, { status: 400 });
      const order = await prisma.menuOrder.findUnique({
        where: { publicToken: token },
        select: {
          restaurant: {
            select: { userId: true, itemReviewsEnabled: true, settings: true },
          },
        },
      });
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
      const gate = await resolveItemReviewsGate({
        userId: order.restaurant.userId,
        itemReviewsEnabled: order.restaurant.itemReviewsEnabled,
        settings: order.restaurant.settings,
      });
      if (!gate.effective) return NextResponse.json({ error: "Dish reviews are off.", code: "REVIEWS_OFF" }, { status: 403 });
      const review = await submitDishReview({
        publicToken: token,
        orderItemId,
        rating,
        feedback: body.feedback,
        selectedSuggestions: body.selectedSuggestions,
        suggestionLanguage: body.suggestionLanguage,
      });
      const line = await prisma.menuOrderItem.findUnique({
        where: { id: orderItemId },
        select: { order: { select: { restaurantId: true, menuId: true } } },
      });
      if (line) {
        const { invalidateRestaurant } = await import("@/lib/cache/invalidate");
        await invalidateRestaurant(line.order.restaurantId, { menu: line.order.menuId });
      }
      return NextResponse.json({ success: true, review });
    }

    const restaurantId = Number(body.restaurantId);
    if (!restaurantId) return NextResponse.json({ error: "Missing restaurant." }, { status: 400 });
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: {
        id: true,
        name: true,
        userId: true,
        settings: true,
        overallReviewsEnabled: true,
      },
    });
    if (!restaurant) return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
    const gate = await resolveOverallReviewsGate({
      userId: restaurant.userId,
      overallReviewsEnabled: restaurant.overallReviewsEnabled,
      settings: restaurant.settings,
    });
    if (!gate.effective) {
      return NextResponse.json({ error: "Experience reviews are off.", code: "REVIEWS_OFF" }, { status: 403 });
    }

    let tableNumber: string | null = null;
    if (typeof body.tableCode === "string" && body.tableCode) {
      const table = await resolveTableFromCode(body.tableCode, restaurantId);
      tableNumber = table?.tableNumber || null;
    }

    const review = await submitExperienceReview({
      restaurantId,
      menuId: Number(body.menuId) || null,
      publicToken: typeof body.publicToken === "string" ? body.publicToken : null,
      tableNumber,
      rating,
      feedback: body.feedback,
      selectedSuggestions: body.selectedSuggestions,
      suggestionLanguage: body.suggestionLanguage,
      guestName: body.guestName,
      guestPhone: body.guestPhone,
      guestSessionKey: body.guestSessionKey,
    });

    const aiOn = await allows(restaurant.userId, "restaurant.reviews.ai_analytics");
    if (aiOn) {
      after(async () => {
        const analysis = await analyzeExperienceReview({
          restaurantName: restaurant.name,
          rating,
          feedback: String(body.feedback || ""),
          suggestions: Array.isArray(body.selectedSuggestions) ? body.selectedSuggestions.map(String) : [],
        });
        await prisma.restaurantExperienceReview.update({
          where: { id: review.id },
          data: {
            sentiment: analysis.sentiment,
            category: analysis.category,
            urgency: analysis.urgency,
            aiReply: analysis.aiReply,
            aiAnalysis: analysis.aiAnalysis,
          },
        });
      });
    }

    const { invalidateRestaurant } = await import("@/lib/cache/invalidate");
    await invalidateRestaurant(restaurantId, { profile: true, menu: Number(body.menuId) || "all" });
    return NextResponse.json({ success: true, review });
  } catch (error) {
    if (error instanceof ReviewError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    console.error(error);
    return NextResponse.json({ error: "Could not save this review." }, { status: 500 });
  }
}
