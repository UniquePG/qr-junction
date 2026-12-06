import { prisma } from "@/lib/prisma";
import { tagsFromConfig } from "@/lib/menu/item-config";
import type { CatalogItem } from "./types";

export async function buildMenuCatalog(menuId: number, restaurantId: number): Promise<CatalogItem[]> {
  const categories = await prisma.menuCategory.findMany({
    where: { menuId, restaurantId },
    orderBy: { order: "asc" },
    select: {
      name: true,
      items: {
        where: { isAvailable: true },
        orderBy: { order: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          image: true,
          isVeg: true,
          isNonVeg: true,
          isVegan: true,
          isPopular: true,
          config: true,
          variants: true,
        },
      },
    },
  });

  const catalog: CatalogItem[] = [];
  for (const category of categories) {
    for (const item of category.items) {
      catalog.push({
        id: item.id,
        name: item.name,
        description: item.description,
        category: category.name,
        price: Number(item.price),
        image: item.image,
        isVeg: item.isVeg,
        isNonVeg: item.isNonVeg,
        isVegan: item.isVegan,
        isPopular: item.isPopular,
        tags: tagsFromConfig(item.config),
        variants: Array.isArray(item.variants)
          ? (item.variants as { label: string; price: number }[])
          : null,
      });
    }
  }
  return catalog;
}

export function catalogCompactForPrompt(catalog: CatalogItem[], excludeId: number) {
  return catalog
    .filter((item) => item.id !== excludeId)
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description?.slice(0, 120) || null,
      veg: item.isVeg,
      nonVeg: item.isNonVeg,
      tags: item.tags.slice(0, 4),
      price: item.price,
    }));
}
