import { NextResponse } from "next/server";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/auth/rateLimit";
import { cacheGetJson, cacheSetJson } from "@/lib/cache/redis";
import { prisma } from "@/lib/prisma";
import { allows } from "@/lib/billing/guard";
import { resolveItemReviewsGate, resolveOverallReviewsGate } from "@/lib/restaurant/gates";
import { fallbackSuggestions, generateMenuReviewSuggestions, type ReviewScope } from "@/lib/reviews/restaurantAi";
import { getRestaurantSettings } from "@/lib/restaurant/settings";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`review-suggest:${ip}`, 30, 60_000);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);

  const body = await request.json().catch(() => ({}));
  const restaurantId = Number(body.restaurantId);
  const rating = Number(body.rating);
  const scope: ReviewScope = body.scope === "overall" ? "overall" : "dish";
  if (!restaurantId || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Choose a rating first." }, { status: 400 });
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      name: true,
      userId: true,
      settings: true,
      itemReviewsEnabled: true,
      overallReviewsEnabled: true,
    },
  });
  if (!restaurant) return NextResponse.json({ error: "Menu not found." }, { status: 404 });

  const gate =
    scope === "dish"
      ? await resolveItemReviewsGate({
          userId: restaurant.userId,
          itemReviewsEnabled: restaurant.itemReviewsEnabled,
          settings: restaurant.settings,
        })
      : await resolveOverallReviewsGate({
          userId: restaurant.userId,
          overallReviewsEnabled: restaurant.overallReviewsEnabled,
          settings: restaurant.settings,
        });
  if (!gate.effective) {
    return NextResponse.json({ error: "Reviews are turned off.", code: "REVIEWS_OFF" }, { status: 403 });
  }

  const language = getRestaurantSettings(restaurant.settings).reviewSuggestionLanguage || "en";
  const itemName = typeof body.itemName === "string" ? body.itemName.slice(0, 80) : "";
  const variantLabel = typeof body.variantLabel === "string" ? body.variantLabel.slice(0, 40) : "";

  const aiOn = await allows(restaurant.userId, "restaurant.reviews.ai_suggestions");
  if (!aiOn) {
    return NextResponse.json({
      success: true,
      ...fallbackSuggestions(scope, rating, language),
    });
  }

  const cacheKey = `review-suggest:${restaurant.id}:${scope}:${rating}:${language}:${itemName.toLowerCase()}`;
  const cached = await cacheGetJson<{ suggestions: string[]; chips: string[] }>(cacheKey);
  if (cached) return NextResponse.json({ success: true, ...cached, ai: true });

  const pack = await generateMenuReviewSuggestions({
    scope,
    rating,
    language,
    restaurantName: restaurant.name,
    itemName,
    variantLabel,
  });
  if (pack.ai) await cacheSetJson(cacheKey, { suggestions: pack.suggestions, chips: pack.chips }, 60 * 30);
  return NextResponse.json({ success: true, ...pack });
}
