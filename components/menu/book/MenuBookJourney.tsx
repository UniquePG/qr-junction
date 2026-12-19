"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import type { GuestOfferView } from "@/lib/offers/types";
import type { MenuCategory, MenuItem } from "@/components/menu/types";
import {
  MenuLocaleProvider,
  useMenuLocale,
  type GuestLocaleOption,
} from "@/components/menu/i18n/MenuLocaleProvider";
import { MenuReviewProvider } from "@/components/menu/reviews/ReviewModal";
import { PlateProvider } from "@/components/menu/ordering/PlateContext";
import { DeliveryMenuBanner } from "@/components/menu/ordering/DeliveryIncentiveStrip";
import {
  DeliveryHoursStrip,
  type DeliveryHoursView,
} from "@/components/menu/ordering/DeliveryHoursStrip";
import { DishOrderActions } from "@/components/menu/ordering/PlateControl";
import { RealisticBook } from "@/components/menu/book/RealisticBook";
import { BookPlateChrome } from "@/components/menu/book/BookPlateChrome";
import {
  BookFilterSidebar,
  countBookFilters,
  EMPTY_BOOK_FILTERS,
  filterBookCategories,
  type BookFilterState,
} from "@/components/menu/book/BookFilters";
import { buildBookLeaves } from "@/components/menu/book/paginate";
import { getMenuTheme } from "@/components/menu/themeCatalog";
import { ItemTags } from "@/components/menu/ItemTags";
import { SuggestionRail } from "@/components/menu/suggestions/SuggestionRail";
import { getThemeChrome } from "@/components/menu/themeChrome";
import "@/components/menu/book/book.css";

type Restaurant = {
  id: number;
  name: string;
  description: string | null;
  logoUrl: string | null;
  coverImage: string | null;
  currency: string;
  taxRate: unknown;
  taxName: string;
  orderingEnabled?: boolean;
  callWaiterEnabled?: boolean;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  itemReviewsEnabled?: boolean;
  overallReviewsEnabled?: boolean;
  menuItemSuggestionsEnabled?: boolean;
  showOverallRatingOnMenu?: boolean;
  ratingAvg?: number | null;
  ratingCount?: number;
  aiSuggestions?: boolean;
  reviewSuggestionLanguage?: string;
};

type Menu = {
  id: number;
  name: string;
  description: string | null;
  theme: string;
  categories: MenuCategory[];
};

export type MenuBookJourneyProps = {
  restaurant: Restaurant;
  menu: Menu;
  tableNumber: string | null;
  tableCode?: string | null;
  layoutPreview?: string | null;
  locales?: GuestLocaleOption[];
  offers?: GuestOfferView | null;
  channel?: "DINE_IN" | "DELIVERY";
  deliveryPricing?: {
    minOrderAmount: number | null;
    deliveryFee: number | null;
    freeDeliveryAbove: number | null;
  } | null;
  deliverySchedule?: DeliveryHoursView | null;
  whatsappOrdering?: boolean;
};

function currencyFor(code: string) {
  return code === "USD" ? "$" : code === "EUR" ? "€" : "₹";
}

function SheetVegMark() {
  return (
    <span
      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-emerald-700 bg-white"
      aria-label="Veg"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
    </span>
  );
}

function SheetNonVegMark() {
  return (
    <span
      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-red-700 bg-white"
      aria-label="Non-veg"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-red-700" />
    </span>
  );
}

function BookDishSheet({
  item,
  currencySymbol,
  orderingEnabled,
  onClose,
}: {
  item: MenuItem;
  currencySymbol: string;
  orderingEnabled: boolean;
  onClose: () => void;
}) {
  const [variant, setVariant] = useState<string | null>(item.variants?.[0]?.label ?? null);
  useEffect(() => {
    setVariant(item.variants?.[0]?.label ?? null);
  }, [item]);

  return (
    <div className="fixed inset-0 z-[85] flex items-end justify-center bg-black/70 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="menu-book-paper flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[#c4a574]/45 shadow-2xl sm:rounded-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-44 w-full shrink-0 bg-[#1a100c] sm:h-52">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ebe0ce] text-[#8a3f1a]">
              <span className="text-3xl font-semibold">{item.name.slice(0, 1).toUpperCase()}</span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#a08b7c]">Photo coming soon</span>
            </div>
          )}
          {item.isVeg || item.isNonVeg ? (
            <div className="menu-book-diet-seal left-3 top-3">
              {item.isVeg ? <SheetVegMark /> : null}
              {item.isNonVeg ? <SheetNonVegMark /> : null}
            </div>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-sm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a3f1a]">Dish</p>
            <h3 className="mt-1 min-w-0 text-xl font-semibold text-[#1c1410]">{item.name}</h3>
            <ItemTags item={item} size="md" className="mt-2.5" />
          </div>
          {item.description ? <p className="text-sm leading-relaxed text-[#6b5a50]">{item.description}</p> : null}
          <p className="text-lg font-bold text-[#8a3f1a]">
            {currencySymbol}
            {Number(item.price).toFixed(0)}
          </p>
          {orderingEnabled ? (
            <div className="border-t border-[#e0d0b8] pt-3">
              <SuggestionRail
                sourceItemId={item.id}
                chrome={getThemeChrome("menu-book")}
                currencySymbol={currencySymbol}
                themeId="menu-book"
              />
            </div>
          ) : null}
        </div>

        {orderingEnabled ? (
          <div className="shrink-0 border-t border-[#e0d0b8] bg-[#fffaf2] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <DishOrderActions
              item={item}
              variantLabel={variant}
              onVariant={setVariant}
              currencySymbol={currencySymbol}
              sticky
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MenuBookInner({
  tableNumber,
  tableCode,
  layoutPreview,
  fallbackCategories,
  channel,
  deliveryPricing,
  deliverySchedule,
  whatsappOrdering,
}: {
  tableNumber: string | null;
  tableCode: string | null;
  layoutPreview?: string | null;
  fallbackCategories: MenuCategory[];
  channel: "DINE_IN" | "DELIVERY";
  deliveryPricing: {
    minOrderAmount: number | null;
    deliveryFee: number | null;
    freeDeliveryAbove: number | null;
  } | null;
  deliverySchedule: DeliveryHoursView | null;
  whatsappOrdering: boolean;
}) {
  const { restaurant, menu } = useMenuLocale();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [filters, setFilters] = useState<BookFilterState>(EMPTY_BOOK_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [focusCategoryId, setFocusCategoryId] = useState<number | null>(null);

  const orderingEnabled = !layoutPreview && Boolean(restaurant.orderingEnabled);
  const callWaiter = useMemo(() => {
    if (channel === "DELIVERY" || layoutPreview || !restaurant.callWaiterEnabled || !tableNumber) {
      return null;
    }
    return {
      restaurantId: restaurant.id,
      tableNumber,
      tableCode,
    };
  }, [channel, layoutPreview, restaurant.callWaiterEnabled, restaurant.id, tableNumber, tableCode]);
  const currencySymbol = currencyFor(restaurant.currency);

  const categories = useMemo(() => {
    const fromLocale = (menu.categories || []) as MenuCategory[];
    if (fromLocale.some((cat) => (cat.items || []).length > 0)) return fromLocale;
    return fallbackCategories || [];
  }, [menu.categories, fallbackCategories]);

  const filterCount = countBookFilters(filters);
  const filteredCategories = useMemo(
    () => filterBookCategories(categories, filters),
    [categories, filters],
  );
  const pages = useMemo(() => buildBookLeaves(filteredCategories), [filteredCategories]);

  const socials = {
    phone: restaurant.phone,
    whatsapp: restaurant.whatsapp,
    email: restaurant.email,
    website: restaurant.website,
    instagram: restaurant.instagram,
  };

  useEffect(() => {
    const id = "menu-book-cormorant";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap";
    document.head.appendChild(link);
  }, []);

  return (
    <MenuReviewProvider
      restaurantId={restaurant.id}
      restaurantName={restaurant.name}
      menuId={menu.id}
      tableCode={tableCode}
      itemReviews={Boolean(restaurant.itemReviewsEnabled) && !layoutPreview}
      overallReviews={
        channel !== "DELIVERY" && Boolean(restaurant.overallReviewsEnabled) && !layoutPreview
      }
      aiSuggestions={Boolean(restaurant.aiSuggestions)}
      language={restaurant.reviewSuggestionLanguage || "en"}
    >
      <PlateProvider
        enabled={orderingEnabled}
        theme="menu-book"
        restaurantId={restaurant.id}
        menuId={menu.id}
        tableNumber={channel === "DELIVERY" ? null : tableNumber}
        tableCode={channel === "DELIVERY" ? null : tableCode}
        channel={channel}
        deliveryPricing={channel === "DELIVERY" ? deliveryPricing : null}
        whatsappOrdering={channel === "DELIVERY" && whatsappOrdering}
        currencySymbol={currencySymbol}
        chrome="none"
        onOpenItem={setSelectedItem}
      >
        <div className="menu-book-root relative flex flex-col">
          {layoutPreview ? (
            <div className="shrink-0 px-3 py-2 text-center text-[11px] font-bold leading-snug bg-[#001B50] text-white">
              Previewing {getMenuTheme(layoutPreview).name} — not applied to guests yet
            </div>
          ) : null}

          {channel === "DELIVERY" ? (
            <div className="shrink-0 space-y-2 border-b border-[#c4a574]/40 bg-[#f7f0e4]/95 px-3 py-2 backdrop-blur-sm">
              <DeliveryHoursStrip schedule={deliverySchedule} className="rounded-md" />
              <DeliveryMenuBanner currencySymbol={currencySymbol} className="rounded-md" />
            </div>
          ) : null}

          <div className="relative min-h-0 flex-1 pb-[4.25rem]">
            <RealisticBook
              leaves={pages}
              cover={{
                restaurantName: restaurant.name,
                menuName: menu.name,
                menuDescription: menu.description,
                logoUrl: restaurant.logoUrl,
                ratingAvg: restaurant.showOverallRatingOnMenu ? restaurant.ratingAvg : null,
                ratingCount: restaurant.ratingCount,
                tableNumber,
                phone: restaurant.phone,
                whatsapp: restaurant.whatsapp,
                email: restaurant.email,
                website: restaurant.website,
                instagram: restaurant.instagram,
              }}
              currencySymbol={currencySymbol}
              socials={socials}
              onOpenItem={setSelectedItem}
              filterCount={filterCount}
              onOpenFilters={() => setFiltersOpen(true)}
              callWaiter={callWaiter}
              onJumpToCategory={setFocusCategoryId}
              focusCategoryId={focusCategoryId}
              onFocusCategoryHandled={() => setFocusCategoryId(null)}
            />
          </div>

          <BookFilterSidebar
            open={filtersOpen}
            filters={filters}
            categories={categories}
            onChange={setFilters}
            onClose={() => setFiltersOpen(false)}
            onReset={() => {
              setFilters(EMPTY_BOOK_FILTERS);
              setFocusCategoryId(null);
            }}
            onJumpToCategory={(categoryId) => {
              setFocusCategoryId(categoryId);
              setFiltersOpen(false);
            }}
          />

          <BookPlateChrome />
          {selectedItem ? (
            <BookDishSheet
              item={selectedItem}
              currencySymbol={currencySymbol}
              orderingEnabled={orderingEnabled}
              onClose={() => setSelectedItem(null)}
            />
          ) : null}
        </div>
      </PlateProvider>
    </MenuReviewProvider>
  );
}

export default function MenuBookJourney(props: MenuBookJourneyProps) {
  return (
    <MenuLocaleProvider
      restaurantId={props.restaurant.id}
      locales={props.locales || []}
      restaurant={props.restaurant}
      menu={props.menu}
    >
      <MenuBookInner
        tableNumber={props.tableNumber}
        tableCode={props.tableCode ?? null}
        layoutPreview={props.layoutPreview}
        fallbackCategories={props.menu.categories || []}
        channel={props.channel || "DINE_IN"}
        deliveryPricing={props.deliveryPricing ?? null}
        deliverySchedule={props.deliverySchedule ?? null}
        whatsappOrdering={Boolean(props.whatsappOrdering)}
      />
    </MenuLocaleProvider>
  );
}
