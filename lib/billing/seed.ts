import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FEATURES, PLAN_SEEDS, type PlanCode } from "./catalog";

let catalogReady: Promise<void> | null = null;

export function ensureCatalog() {
  if (!catalogReady) {
    catalogReady = writeCatalog().catch((error) => {
      catalogReady = null;
      throw error;
    });
  }
  return catalogReady;
}

/** Skip ~169 upserts when the catalog is already present (normal production path). */
async function catalogLooksSeeded() {
  const expectedFeatures = FEATURES.length;
  const expectedPlans = PLAN_SEEDS.length;
  const expectedLimits = expectedFeatures * expectedPlans;
  const [featureCount, planCount, limitCount, definedKeys] = await Promise.all([
    prisma.featureDefinition.count(),
    prisma.plan.count({
      where: { code: { in: PLAN_SEEDS.map((plan) => plan.code) } },
    }),
    prisma.planLimit.count(),
    prisma.featureDefinition.findMany({ select: { key: true } }),
  ]);
  if (
    featureCount < expectedFeatures ||
    planCount < expectedPlans ||
    limitCount < expectedLimits
  ) {
    return false;
  }
  // Count alone misses newly added catalog keys after a prior seed.
  const keySet = new Set(definedKeys.map((row) => row.key));
  return FEATURES.every((feature) => keySet.has(feature.key));
}

const FREE_RESTAURANT_BOOTSTRAP_KEYS = [
  "restaurant.menu.count",
  "restaurant.menu.items_per_menu",
  "restaurant.tables",
] as const;

/** Keep Free restaurant setup quotas aligned with catalog (avoids stale quota: 0). */
async function syncFreeRestaurantBootstrapLimits() {
  const free = await prisma.plan.findUnique({ where: { code: "free" } });
  if (!free) return;

  for (const key of FREE_RESTAURANT_BOOTSTRAP_KEYS) {
    const feature = FEATURES.find((item) => item.key === key);
    if (!feature) continue;
    const limit = feature.limits.free;
    await prisma.planLimit.upsert({
      where: { planId_featureKey: { planId: free.id, featureKey: key } },
      update: {
        enabled: limit.enabled,
        quota: limit.quota,
        allowlist: limit.allowlist as Prisma.InputJsonValue,
        ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
      },
      create: {
        planId: free.id,
        featureKey: key,
        enabled: limit.enabled,
        quota: limit.quota,
        allowlist: limit.allowlist as Prisma.InputJsonValue,
        ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
      },
    });
  }
}

/** Upsert one catalog feature + its plan limits so new keys appear in Admin → Plans without a full reseed. */
async function syncCatalogFeature(key: string) {
  const feature = FEATURES.find((item) => item.key === key);
  if (!feature) return;

  await prisma.featureDefinition.upsert({
    where: { key: feature.key },
    update: {
      suite: feature.suite,
      kind: feature.kind,
      label: feature.label,
      shipped: feature.shipped,
      early: feature.early,
      sortOrder: feature.sortOrder,
    },
    create: {
      key: feature.key,
      suite: feature.suite,
      kind: feature.kind,
      label: feature.label,
      shipped: feature.shipped,
      early: feature.early,
      sortOrder: feature.sortOrder,
    },
  });

  for (const planSeed of PLAN_SEEDS) {
    const plan = await prisma.plan.findUnique({ where: { code: planSeed.code } });
    if (!plan) continue;
    const limit = feature.limits[planSeed.code as PlanCode];
    await prisma.planLimit.upsert({
      where: { planId_featureKey: { planId: plan.id, featureKey: key } },
      update: {
        enabled: limit.enabled,
        quota: limit.quota,
        allowlist: limit.allowlist as Prisma.InputJsonValue,
        ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
      },
      create: {
        planId: plan.id,
        featureKey: key,
        enabled: limit.enabled,
        quota: limit.quota,
        allowlist: limit.allowlist as Prisma.InputJsonValue,
        ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
      },
    });
  }
}

async function writeCatalog() {
  if (await catalogLooksSeeded()) {
    await syncFreeRestaurantBootstrapLimits();
    // Keep home delivery + WhatsApp ordering visible/editable on Admin → Plans after catalog adds.
    await syncCatalogFeature("restaurant.delivery");
    await syncCatalogFeature("restaurant.delivery.whatsapp");
    return;
  }

  for (const feature of FEATURES) {
    await prisma.featureDefinition.upsert({
      where: { key: feature.key },
      update: {
        suite: feature.suite,
        kind: feature.kind,
        label: feature.label,
        shipped: feature.shipped,
        early: feature.early,
        sortOrder: feature.sortOrder,
      },
      create: {
        key: feature.key,
        suite: feature.suite,
        kind: feature.kind,
        label: feature.label,
        shipped: feature.shipped,
        early: feature.early,
        sortOrder: feature.sortOrder,
      },
    });
  }

  for (const plan of PLAN_SEEDS) {
    const saved = await prisma.plan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        sortOrder: plan.sortOrder,
      },
      create: {
        code: plan.code,
        scope: "ACCOUNT",
        name: plan.name,
        monthlyPricePaise: plan.monthlyPricePaise,
        yearlyPricePaise: plan.yearlyPricePaise,
        isPublic: plan.isPublic,
        active: true,
        sortOrder: plan.sortOrder,
      },
    });

    for (const feature of FEATURES) {
      const limit = feature.limits[plan.code as PlanCode];
      const syncFreeRestaurantBootstrap =
        plan.code === "free" &&
        (FREE_RESTAURANT_BOOTSTRAP_KEYS as readonly string[]).includes(feature.key);
      await prisma.planLimit.upsert({
        where: { planId_featureKey: { planId: saved.id, featureKey: feature.key } },
        // Keep existing rows (admin plan edits); only create missing feature×plan limits.
        // Exception: free restaurant bootstrap quotas — sync from catalog.
        update: syncFreeRestaurantBootstrap
          ? {
              enabled: limit.enabled,
              quota: limit.quota,
              allowlist: limit.allowlist as Prisma.InputJsonValue,
              ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
            }
          : {},
        create: {
          planId: saved.id,
          featureKey: feature.key,
          enabled: limit.enabled,
          quota: limit.quota,
          allowlist: limit.allowlist as Prisma.InputJsonValue,
          ...(limit.config ? { config: limit.config as Prisma.InputJsonValue } : {}),
        },
      });
    }
  }
}

export async function ensureAccountSubscription(userId: number) {
  await ensureCatalog();
  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (existing) return existing;
  const free = await prisma.plan.findUnique({ where: { code: "free" } });
  if (!free) throw new Error("Free plan is missing.");
  return prisma.subscription.create({
    data: {
      userId,
      planId: free.id,
      status: "ACTIVE",
      source: "SIGNUP",
      graceDays: free.graceDays,
    },
  });
}
