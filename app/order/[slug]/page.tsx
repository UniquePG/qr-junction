import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import CustomerMenuView from "@/app/menu/[slug]/[menuId]/CustomerMenuView";
import MenuBookJourney from "@/components/menu/book/MenuBookJourney";
import Nye2027Journey from "@/components/menu/nye2027/Nye2027Journey";
import { Metadata } from "next";
import { isMenuTheme } from "@/components/menu/themeCatalog";
import { guestRestaurantSelect, toGuestRestaurant } from "@/lib/restaurant/guest";
import { loadGuestLocales } from "@/lib/menu/i18n/guestLocales";
import { resolveGuestOffers } from "@/lib/offers/resolve";
import { allows } from "@/lib/billing/guard";
import {
  deliveryHoursSummary,
  isWhatsAppOrderingEffective,
  resolveDeliveryGate,
} from "@/lib/restaurant/delivery";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ previewTheme?: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const channel = await prisma.restaurantDeliveryChannel.findUnique({
    where: { shareSlug: slug },
    include: { restaurant: { select: { name: true, description: true, logoUrl: true } } },
  });
  if (!channel) return { title: "Delivery — QR Junction" };
  return {
    title: `${channel.restaurant.name} · Home delivery`,
    description:
      channel.restaurant.description || `Order home delivery from ${channel.restaurant.name}.`,
    openGraph: {
      title: `${channel.restaurant.name} · Home delivery`,
      images: channel.restaurant.logoUrl ? [{ url: channel.restaurant.logoUrl }] : [],
    },
  };
}

export default async function PublicDeliveryOrderPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { previewTheme } = await searchParams;
  const layoutPreview = isMenuTheme(previewTheme) ? previewTheme : null;

  const channel = await prisma.restaurantDeliveryChannel.findUnique({
    where: { shareSlug: slug },
    include: {
      restaurant: {
        select: {
          ...guestRestaurantSelect,
          deliveryEnabled: true,
        },
      },
    },
  });

  if (!channel || !channel.menuId) notFound();

  const menu = await prisma.menu.findUnique({
    where: { id: channel.menuId },
    include: {
      categories: {
        orderBy: { order: "asc" },
        include: {
          items: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!menu || menu.restaurantId !== channel.restaurantId) notFound();

  const restaurantRow = channel.restaurant;
  const deliveryGate = await resolveDeliveryGate({
    userId: restaurantRow.userId,
    deliveryEnabled: restaurantRow.deliveryEnabled,
    channel,
  });
  const whatsappPlanAllows = await allows(restaurantRow.userId, "restaurant.delivery.whatsapp");
  const whatsappOrdering = isWhatsAppOrderingEffective({
    planAllows: whatsappPlanAllows,
    whatsappOrderingEnabled: channel.whatsappOrderingEnabled,
    deliveryWhatsapp: channel.deliveryWhatsapp,
    deliveryEffective: deliveryGate.effective,
  });

  const locales = await loadGuestLocales(restaurantRow.id);
  const guestRestaurant = await toGuestRestaurant(restaurantRow);
  const offerItems = menu.categories.flatMap((cat) =>
    cat.items.map((item) => ({
      id: item.id,
      categoryId: cat.id,
      price: Number(item.price),
    })),
  );
  const offers = await resolveGuestOffers({
    restaurantId: restaurantRow.id,
    menuId: menu.id,
    items: offerItems,
  });

  if (!guestRestaurant.itemReviewsEnabled) {
    for (const category of menu.categories) {
      for (const item of category.items) {
        item.showRatingOnMenu = false;
        item.ratingAvg = null;
        item.ratingCount = 0;
      }
    }
  } else {
    for (const category of menu.categories) {
      for (const item of category.items) {
        if (!item.showRatingOnMenu) {
          item.ratingAvg = null;
          item.ratingCount = 0;
        }
      }
    }
  }

  const theme = layoutPreview || channel.theme || menu.theme || "modern";
  const serializedRestaurant = JSON.parse(
    JSON.stringify({
      ...guestRestaurant,
      // Delivery storefront uses the delivery gate, not dine-in acceptingOrders.
      orderingEnabled: deliveryGate.effective,
      orderingPaused:
        deliveryGate.reason === "OWNER_PAUSED" || deliveryGate.reason === "OUTSIDE_HOURS",
      orderingUnlocked: deliveryGate.unlocked && deliveryGate.planAllows,
      callWaiterEnabled: false,
      phone: restaurantRow.phone,
      whatsapp: restaurantRow.whatsapp,
    }),
  );
  const serializedMenu = JSON.parse(
    JSON.stringify({
      ...menu,
      theme,
    }),
  );
  const serializedOffers = JSON.parse(JSON.stringify(offers));
  const deliveryPricing = {
    minOrderAmount: channel.minOrderAmount == null ? null : Number(channel.minOrderAmount),
    deliveryFee: channel.deliveryFee == null ? null : Number(channel.deliveryFee),
    freeDeliveryAbove:
      channel.freeDeliveryAbove == null ? null : Number(channel.freeDeliveryAbove),
  };
  const deliverySchedule = deliveryHoursSummary(channel.scheduleMode, channel.scheduleHours);
  const sharedProps = {
    restaurant: serializedRestaurant,
    menu: serializedMenu,
    tableNumber: null as string | null,
    tableCode: null as string | null,
    layoutPreview,
    locales,
    offers: serializedOffers,
    channel: "DELIVERY" as const,
    deliveryPricing,
    deliverySchedule,
    whatsappOrdering,
  };

  if (theme === "menu-book") {
    return <MenuBookJourney {...sharedProps} />;
  }

  if (theme === "nye-2027") {
    return <Nye2027Journey {...sharedProps} />;
  }

  return <CustomerMenuView {...sharedProps} />;
}
