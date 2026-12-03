import { prisma } from "@/lib/prisma";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

type SortKey = "newest" | "oldest" | "highest" | "lowest";

function orderFor(sort: SortKey): Array<Record<string, "asc" | "desc">> {
  if (sort === "oldest") return [{ createdAt: "asc" }, { id: "asc" }];
  if (sort === "highest") return [{ rating: "desc" }, { createdAt: "desc" }];
  if (sort === "lowest") return [{ rating: "asc" }, { createdAt: "desc" }];
  return [{ createdAt: "desc" }, { id: "desc" }];
}

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "reviews.view");
    if (auth.error) return auth.error;
    const restaurantId = auth.ctx.restaurant.id;
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") === "dish" ? "dish" : "overall";
    const rating = Number(searchParams.get("rating") || 0);
    const q = (searchParams.get("q") || "").trim();
    const sortParam = searchParams.get("sort");
    const sort: SortKey =
      sortParam === "oldest" || sortParam === "highest" || sortParam === "lowest" ? sortParam : "newest";
    const requestedPage = Math.max(1, Math.floor(Number(searchParams.get("page") || 1)) || 1);
    const ratingFilter = rating >= 1 && rating <= 5 ? { rating } : {};

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { ratingAvg: true, ratingCount: true, reviewAiAnalysis: true },
    });

    const experienceWhere: Prisma.RestaurantExperienceReviewWhereInput = {
      restaurantId,
      ...ratingFilter,
      ...(q
        ? {
            OR: [
              { feedback: { contains: q, mode: "insensitive" } },
              { guestName: { contains: q, mode: "insensitive" } },
              { tableNumber: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const dishWhere: Prisma.DishReviewWhereInput = {
      restaurantId,
      ...ratingFilter,
      ...(q
        ? {
            OR: [
              { feedback: { contains: q, mode: "insensitive" } },
              { itemName: { contains: q, mode: "insensitive" } },
              { tableNumber: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [experienceCount, dishCount, experienceDistribution, dishDistribution, topDishes] = await Promise.all([
      prisma.restaurantExperienceReview.count({ where: { restaurantId } }),
      prisma.dishReview.count({ where: { restaurantId } }),
      prisma.restaurantExperienceReview.groupBy({ by: ["rating"], where: { restaurantId }, _count: { _all: true } }),
      prisma.dishReview.groupBy({ by: ["rating"], where: { restaurantId }, _count: { _all: true } }),
      prisma.menuItem.findMany({
        where: { category: { restaurantId }, ratingCount: { gt: 0 } },
        orderBy: [{ ratingAvg: "desc" }, { ratingCount: "desc" }],
        take: 8,
        select: { id: true, name: true, ratingAvg: true, ratingCount: true, image: true },
      }),
    ]);

    const total =
      scope === "dish"
        ? await prisma.dishReview.count({ where: dishWhere })
        : await prisma.restaurantExperienceReview.count({ where: experienceWhere });
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(requestedPage, totalPages);
    const skip = (page - 1) * PAGE_SIZE;

    const [experienceRows, dishRows] = await Promise.all([
      scope === "overall"
        ? prisma.restaurantExperienceReview.findMany({
            where: experienceWhere,
            orderBy: orderFor(sort),
            skip,
            take: PAGE_SIZE,
            include: { order: { select: { publicId: true } } },
          })
        : Promise.resolve([]),
      scope === "dish"
        ? prisma.dishReview.findMany({
            where: dishWhere,
            orderBy: orderFor(sort),
            skip,
            take: PAGE_SIZE,
            include: { order: { select: { publicId: true } }, customer: { select: { name: true } } },
          })
        : Promise.resolve([]),
    ]);

    const since = new Date();
    since.setDate(since.getDate() - 14);
    const trend = await prisma.$queryRaw<Array<{ day: Date; avg: number; kind: string }>>`
      SELECT date_trunc('day', created_at) AS day, AVG(rating)::float AS avg, 'overall' AS kind
      FROM restaurant_experience_reviews
      WHERE restaurant_id = ${restaurantId} AND created_at >= ${since}
      GROUP BY 1
      UNION ALL
      SELECT date_trunc('day', created_at) AS day, AVG(rating)::float AS avg, 'dish' AS kind
      FROM dish_reviews
      WHERE restaurant_id = ${restaurantId} AND created_at >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const buckets = (rows: Array<{ rating: number; _count: { _all: number } }>) =>
      [1, 2, 3, 4, 5].map((star) => ({
        star,
        count: rows.find((row) => row.rating === star)?._count._all || 0,
      }));
    const dishAverage = dishCount
      ? dishDistribution.reduce((sum, row) => sum + row.rating * row._count._all, 0) / dishCount
      : null;

    return NextResponse.json({
      success: true,
      summary: {
        overallAverage: restaurant?.ratingAvg == null ? null : Number(restaurant.ratingAvg),
        overallCount: restaurant?.ratingCount || 0,
        experienceCount,
        dishCount,
        dishAverage: dishAverage == null ? null : Math.round(dishAverage * 100) / 100,
        insights: restaurant?.reviewAiAnalysis || null,
      },
      distribution: buckets(experienceDistribution),
      dishDistribution: buckets(dishDistribution),
      topDishes: topDishes.map((dish) => ({
        ...dish,
        ratingAvg: dish.ratingAvg == null ? null : Number(dish.ratingAvg),
      })),
      attentionDishes: [...topDishes]
        .filter((dish) => dish.ratingAvg != null && Number(dish.ratingAvg) < 4)
        .sort((a, b) => Number(a.ratingAvg) - Number(b.ratingAvg))
        .slice(0, 5)
        .map((dish) => ({ ...dish, ratingAvg: Number(dish.ratingAvg) })),
      trend: trend.map((row) => ({
        day: new Date(row.day).toISOString().slice(0, 10),
        avg: Math.round(Number(row.avg) * 10) / 10,
        kind: row.kind,
      })),
      experience: experienceRows.map((row) => ({
        id: row.id,
        rating: row.rating,
        feedback: row.feedback,
        sentiment: row.sentiment,
        category: row.category,
        urgency: row.urgency,
        aiReply: row.aiReply,
        guestName: row.guestName,
        guestPhone: row.guestPhone,
        tableNumber: row.tableNumber,
        orderPublicId: row.order?.publicId || null,
        createdAt: row.createdAt.toISOString(),
      })),
      dishes: dishRows.map((row) => ({
        id: row.id,
        itemName: row.itemName,
        menuItemId: row.menuItemId,
        variantLabel: row.variantLabel,
        rating: row.rating,
        feedback: row.feedback,
        sentiment: row.sentiment,
        selectedSuggestions: row.selectedSuggestions,
        guestName: row.customer?.name || null,
        tableNumber: row.tableNumber,
        orderPublicId: row.order?.publicId || null,
        createdAt: row.createdAt.toISOString(),
      })),
      scope,
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages,
    });
  } catch (error) {
    return restaurantErrorResponse(error, "Could not load reviews.");
  }
}
