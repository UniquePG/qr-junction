import type { GuestOfferView } from "@/lib/offers/types";

export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: any;
  variants?: { label: string; price: number }[] | null;
  config?: { tags?: string[] } | null;
  image: string | null;
  isAvailable: boolean;
  isVeg: boolean;
  isNonVeg: boolean;
  isVegan: boolean;
  isPopular: boolean;
  showRatingOnMenu?: boolean;
  ratingAvg?: number | null;
  ratingCount?: number;
};

export type MenuCategory = {
  id: number;
  name: string;
  items: MenuItem[];
};

export type ThemeViewProps = {
  categories: MenuCategory[];
  currencySymbol: string;
  onSelectItem: (item: MenuItem) => void;
  /** Optional — themes may ignore; CustomerMenuView still renders OfferRail. */
  offers?: GuestOfferView | null;
};

export type ThemeGroup = "classic" | "new" | "paper" | "night" | "playful" | "premium";

export type MenuThemeMeta = {
  id: string;
  name: string;
  group: ThemeGroup;
  desc: string;
  vibe: string;
};
