import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const feature = await prisma.featureDefinition.findUnique({
  where: { key: "restaurant.menu.item_suggestions" },
});
const limits = await prisma.planLimit.findMany({
  where: { featureKey: "restaurant.menu.item_suggestions" },
  include: { plan: { select: { code: true } } },
});

console.log(
  JSON.stringify(
    {
      feature,
      limits: limits.map((row) => ({ plan: row.plan.code, enabled: row.enabled })),
    },
    null,
    2,
  ),
);

await prisma.$disconnect();
