"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GuestOfferView } from "@/lib/offers/types";
import type { MenuCategory, MenuItem } from "@/components/menu/types";
import {
  MenuLocaleProvider,
  useMenuLocale,
  type GuestLocaleOption,
} from "@/components/menu/i18n/MenuLocaleProvider";
import { MenuReviewProvider } from "@/components/menu/reviews/ReviewModal";
import { PlateProvider } from "@/components/menu/ordering/PlateContext";
import { OfferProvider } from "@/components/menu/offers/OfferContext";
import { getMenuTheme } from "@/components/menu/themeCatalog";
import type { DeliveryHoursView } from "@/components/menu/ordering/DeliveryHoursStrip";
import { Nye2027Invitation } from "@/components/menu/nye2027/Nye2027Invitation";
import { Nye2027Evening } from "@/components/menu/nye2027/Nye2027Evening";
import { Nye2027DishSheet } from "@/components/menu/nye2027/Nye2027DishSheet";
import { Nye2027PlateChrome } from "@/components/menu/nye2027/Nye2027PlateChrome";
import "@/components/menu/nye2027/nye2027.css";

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

export type Nye2027JourneyProps = {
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

function Nye2027Inner({
  tableNumber,
  tableCode,
  layoutPreview,
  fallbackCategories,
  channel,
  deliveryPricing,
  deliverySchedule,
  whatsappOrdering,
  offers,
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
  offers: GuestOfferView | null;
}) {
  const { restaurant, menu } = useMenuLocale();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [eveningOpen, setEveningOpen] = useState(Boolean(layoutPreview));

  const orderingEnabled = !layoutPreview && Boolean(restaurant.orderingEnabled);
  const currencySymbol = currencyFor(restaurant.currency);

  const onInvitationOpened = useCallback(() => setEveningOpen(true), []);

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

  const categories = useMemo(() => {
    const fromLocale = (menu.categories || []) as MenuCategory[];
    if (fromLocale.some((cat) => (cat.items || []).length > 0)) return fromLocale;
    return fallbackCategories || [];
  }, [menu.categories, fallbackCategories]);

  const allItems = useMemo(
    () => categories.flatMap((category) => category.items || []),
    [categories],
  );

  useEffect(() => {
    const id = "nye-2027-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Outfit:wght@400;500;600;700&display=swap";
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
        theme="nye-2027"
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
        <OfferProvider value={offers} items={allItems} theme="nye-2027">
          <div className="nye-2027-root relative flex h-dvh max-h-dvh flex-col overflow-hidden">
            {layoutPreview ? (
              <div className="shrink-0 bg-[#001B50] px-3 py-2 text-center text-[11px] font-bold leading-snug text-white">
                Previewing {getMenuTheme(layoutPreview).name} — not applied to guests yet
              </div>
            ) : null}

            <Nye2027Invitation
              restaurantId={restaurant.id}
              restaurantName={restaurant.name}
              logoUrl={restaurant.logoUrl}
              coverImage={restaurant.coverImage}
              disabled={Boolean(layoutPreview)}
              onOpened={onInvitationOpened}
            />

            {eveningOpen ? (
              <Nye2027Evening
                ready={eveningOpen}
                categories={categories}
                currencySymbol={currencySymbol}
                orderingEnabled={orderingEnabled}
                onSelectItem={setSelectedItem}
                host={{
                  restaurantName: restaurant.name,
                  menuName: menu.name,
                  menuDescription: menu.description,
                  logoUrl: restaurant.logoUrl,
                  tableNumber: channel === "DELIVERY" ? null : tableNumber,
                  channel,
                  callWaiter,
                  showRateVisit:
                    channel !== "DELIVERY" &&
                    !layoutPreview &&
                    Boolean(restaurant.overallReviewsEnabled),
                  phone: restaurant.phone,
                  whatsapp: restaurant.whatsapp,
                  email: restaurant.email,
                  website: restaurant.website,
                  instagram: restaurant.instagram,
                  deliverySchedule,
                }}
              />
            ) : null}

            <Nye2027PlateChrome />
            {selectedItem ? (
              <Nye2027DishSheet
                item={selectedItem}
                currencySymbol={currencySymbol}
                orderingEnabled={orderingEnabled}
                onClose={() => setSelectedItem(null)}
              />
            ) : null}
          </div>
        </OfferProvider>
      </PlateProvider>
    </MenuReviewProvider>
  );
}

export default function Nye2027Journey(props: Nye2027JourneyProps) {
  return (
    <MenuLocaleProvider
      restaurantId={props.restaurant.id}
      locales={props.locales || []}
      restaurant={props.restaurant}
      menu={props.menu}
    >
      <Nye2027Inner
        tableNumber={props.tableNumber}
        tableCode={props.tableCode ?? null}
        layoutPreview={props.layoutPreview}
        fallbackCategories={props.menu.categories || []}
        channel={props.channel || "DINE_IN"}
        deliveryPricing={props.deliveryPricing ?? null}
        deliverySchedule={props.deliverySchedule ?? null}
        whatsappOrdering={Boolean(props.whatsappOrdering)}
        offers={props.offers ?? null}
      />
    </MenuLocaleProvider>
  );
}
