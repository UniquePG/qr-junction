import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export function averageFrom(sum: number, count: number) {
  if (!count) return null;
  return Math.round((sum / count) * 100) / 100;
}

export async function recomputeItemRating(menuItemId: number | null, db: Prisma.TransactionClient | typeof prisma = prisma) {
  if (!menuItemId) return;
  const rows = await db.dishReview.findMany({
    where: { menuItemId },
    select: { rating: true },
  });
  const count = rows.length;
  const avg = averageFrom(rows.reduce((sum, row) => sum + row.rating, 0), count);
  await db.menuItem.update({
    where: { id: menuItemId },
    data: { ratingAvg: avg, ratingCount: count },
  });
}

export async function recomputeRestaurantRating(restaurantId: number, db: Prisma.TransactionClient | typeof prisma = prisma) {
  const rows = await db.restaurantExperienceReview.findMany({
    where: { restaurantId },
    select: { rating: true },
  });
  const count = rows.length;
  const avg = averageFrom(rows.reduce((sum, row) => sum + row.rating, 0), count);
  await db.restaurant.update({
    where: { id: restaurantId },
    data: { ratingAvg: avg, ratingCount: count },
  });
}
