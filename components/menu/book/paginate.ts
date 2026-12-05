import type { MenuCategory, MenuItem } from "@/components/menu/types";

export type BookTocEntry = {
  categoryId: number;
  name: string;
  itemCount: number;
  chapterIndex: number;
};

export type BookLeaf =
  | { kind: "toc"; key: string; entries: BookTocEntry[] }
  | { kind: "category"; key: string; categoryId: number; name: string }
  | { kind: "items"; key: string; categoryId: number; categoryName: string; items: MenuItem[] };

export type BookSpread = {
  index: number;
  left: BookLeaf | null;
  right: BookLeaf | null;
};

const ITEMS_PER_PAGE = 2;

/** Leaves = contents + category chapter pages + dish pages with up to 2 items each. */
export function buildBookLeaves(categories: MenuCategory[]): BookLeaf[] {
  const leaves: BookLeaf[] = [];
  const entries: BookTocEntry[] = [];
  const chapters: Array<{ category: MenuCategory; items: MenuItem[] }> = [];

  for (const category of categories || []) {
    const items = (category.items || []).filter((item) => item && item.isAvailable !== false);
    if (!items.length) continue;
    chapters.push({ category, items });
    entries.push({
      categoryId: category.id,
      name: category.name,
      itemCount: items.length,
      chapterIndex: entries.length + 1,
    });
  }

  if (entries.length) {
    leaves.push({
      kind: "toc",
      key: "toc",
      entries,
    });
  }

  for (const { category, items } of chapters) {
    leaves.push({
      kind: "category",
      key: `cat-${category.id}`,
      categoryId: category.id,
      name: category.name,
    });

    for (let i = 0; i < items.length; i += ITEMS_PER_PAGE) {
      const chunk = items.slice(i, i + ITEMS_PER_PAGE);
      leaves.push({
        kind: "items",
        key: `items-${category.id}-${chunk[0]?.id || i}`,
        categoryId: category.id,
        categoryName: category.name,
        items: chunk,
      });
    }
  }

  return leaves;
}

/** Pair leaves into open-book spreads (left + right page). */
export function buildBookSpreads(categories: MenuCategory[]): BookSpread[] {
  const leaves = buildBookLeaves(categories);
  const spreads: BookSpread[] = [];

  for (let i = 0; i < leaves.length; i += 2) {
    spreads.push({
      index: spreads.length,
      left: leaves[i] || null,
      right: leaves[i + 1] || null,
    });
  }

  if (!spreads.length) {
    spreads.push({ index: 0, left: null, right: null });
  }

  return spreads;
}

