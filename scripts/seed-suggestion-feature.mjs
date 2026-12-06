import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const KEY = "restaurant.menu.item_suggestions";

await prisma.featureDefinition.upsert({
  where: { key: KEY },
  update: {
    suite: "restaurant",
    kind: "BOOLEAN",
    label: "Menu item suggestions",
    shipped: true,
    early: false,
    sortOrder: 215,
  },
  create: {
    key: KEY,
    suite: "restaurant",
    kind: "BOOLEAN",
    label: "Menu item suggestions",
    shipped: true,
    early: false,
    sortOrder: 215,
  },
});

const plans = await prisma.plan.findMany({
  where: { code: { in: ["free", "starter", "growth", "legacy"] } },
  select: { id: true, code: true },
});

for (const plan of plans) {
  const enabled = plan.code === "growth" || plan.code === "legacy";
  const existing = await prisma.planLimit.findUnique({
    where: { planId_featureKey: { planId: plan.id, featureKey: KEY } },
  });
  if (existing) {
    await prisma.planLimit.update({
      where: { planId_featureKey: { planId: plan.id, featureKey: KEY } },
      data: { enabled },
    });
  } else {
    await prisma.planLimit.create({
      data: {
        planId: plan.id,
        featureKey: KEY,
        enabled,
        quota: 0,
        allowlist: [],
      },
    });
  }
  console.log(`plan ${plan.code}: enabled=${enabled}`);
}

console.log("seeded", KEY);
await prisma.$disconnect();
