import type { MenuCategory, MenuItem } from "@/components/menu/types";
import { chapterTitleFor } from "@/components/menu/nye2027/chapterLabels";

export type EveningAct =
  | {
      kind: "programme";
      key: "programme";
      entries: Array<{
        actIndex: number;
        categoryId: number;
        chapter: string;
        name: string;
        itemCount: number;
      }>;
    }
  | {
      kind: "collection";
      key: "collection";
      items: MenuItem[];
    }
  | {
      kind: "course";
      key: string;
      categoryId: number;
      chapter: string;
      name: string;
      actNumber: number;
      items: MenuItem[];
    }
  | {
      kind: "cheers";
      key: "cheers";
    };

export function buildEveningActs(categories: MenuCategory[]): EveningAct[] {
  const courses: Array<{
    category: MenuCategory;
    items: MenuItem[];
    chapter: string;
  }> = [];

  (categories || []).forEach((category, index) => {
    const items = (category.items || []).filter((item) => item && item.isAvailable !== false);
    if (!items.length) return;
    courses.push({
      category,
      items,
      chapter: chapterTitleFor(category.name, index),
    });
  });

  const popular = courses
    .flatMap((course) => course.items)
    .filter((item) => item.isPopular);
  const withPhoto = courses.flatMap((course) => course.items).filter((item) => item.image);
  const collection =
    popular.length >= 2 ? popular.slice(0, 10) : withPhoto.slice(0, 8);

  const acts: EveningAct[] = [];

  acts.push({
    kind: "programme",
    key: "programme",
    entries: courses.map((course) => ({
      actIndex: 0,
      categoryId: course.category.id,
      chapter: course.chapter,
      name: course.category.name,
      itemCount: course.items.length,
    })),
  });

  if (collection.length) {
    acts.push({
      kind: "collection",
      key: "collection",
      items: collection,
    });
  }

  courses.forEach((course, index) => {
    acts.push({
      kind: "course",
      key: `course-${course.category.id}`,
      categoryId: course.category.id,
      chapter: course.chapter,
      name: course.category.name,
      actNumber: index + 1,
      items: course.items,
    });
  });

  acts.push({ kind: "cheers", key: "cheers" });
  return acts;
}

export function actLabel(act: EveningAct, index: number) {
  if (act.kind === "programme") return "Programme";
  if (act.kind === "collection") return "2027 Collection";
  if (act.kind === "course") return act.chapter;
  return "Cheers";
}

export function actShortLabel(act: EveningAct, index: number) {
  if (act.kind === "programme") return "I";
  if (act.kind === "collection") return "★";
  if (act.kind === "course") return roman(act.actNumber + 1);
  return "✦";
}

function roman(n: number) {
  const map = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  return map[n] || String(n);
}
