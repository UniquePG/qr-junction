'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Sparkles,
  Utensils,
  X,
  Compass,
  Star,
  Flame,
  Languages,
  ChevronDown,
  Check,
} from 'lucide-react';
import { getThemeChrome } from '@/components/menu/themeChrome';
import { getMenuTheme, isMenuTheme } from '@/components/menu/themeCatalog';
import EditorialTheme from '@/components/menu/themes/EditorialTheme';
import TicketTheme from '@/components/menu/themes/TicketTheme';
import NeonTheme from '@/components/menu/themes/NeonTheme';
import ThaliTheme from '@/components/menu/themes/ThaliTheme';
import GardenTheme from '@/components/menu/themes/GardenTheme';
import PolaroidTheme from '@/components/menu/themes/PolaroidTheme';
import BoardTheme from '@/components/menu/themes/BoardTheme';
import LanternTheme from '@/components/menu/themes/LanternTheme';
import StampTheme from '@/components/menu/themes/StampTheme';
import BentoTheme from '@/components/menu/themes/BentoTheme';
import PlaybillTheme from '@/components/menu/themes/PlaybillTheme';
import StreetTheme from '@/components/menu/themes/StreetTheme';
import GourmetTheme from '@/components/menu/themes/GourmetTheme';
import CafeTheme from '@/components/menu/themes/CafeTheme';
import PremiumTheme from '@/components/menu/themes/PremiumTheme';
import MinimalTheme from '@/components/menu/themes/MinimalTheme';
import ModernTheme from '@/components/menu/themes/ModernTheme';
import { PlateProvider } from '@/components/menu/ordering/PlateContext';
import { MenuReviewProvider, useMenuReview } from '@/components/menu/reviews/ReviewModal';
import { DishRatingBadge } from '@/components/menu/reviews/DishRatingBadge';
import { PlateOrderStrip } from '@/components/menu/ordering/PlateChrome';
import { DeliveryMenuBanner } from '@/components/menu/ordering/DeliveryIncentiveStrip';
import { type DeliveryHoursView } from '@/components/menu/ordering/DeliveryHoursStrip';
import { MenuPlaceDetails } from '@/components/menu/PlaceDetails';
import { OfferProvider } from '@/components/menu/offers/OfferContext';
import { CollectionStrip, OfferRail } from '@/components/menu/offers/OfferRail';
import { CallWaiterButton } from '@/components/menu/CallWaiterButton';
import { DishPreviewModal } from '@/components/menu/DishPreviewModal';
import { MenuWelcomeOverlay } from '@/components/menu/MenuWelcomeOverlay';
import {
  MenuLocaleProvider,
  useMenuLocale,
  type GuestLocaleOption,
} from '@/components/menu/i18n/MenuLocaleProvider';
import { formatTableLabel } from '@/lib/orders/displayId';
import type { GuestOfferView } from '@/lib/offers/types';

type PriceConstraint =
  | { kind: 'exact'; value: number }
  | { kind: 'max'; value: number }
  | { kind: 'min'; value: number };

function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}.\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePriceNumber(raw: string) {
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function pricesClose(a: number, b: number) {
  return Math.abs(a - b) < 0.009;
}

function itemPriceList(item: MenuItem): number[] {
  const prices: number[] = [];
  const base = Number(item.price);
  if (Number.isFinite(base)) prices.push(base);
  for (const variant of item.variants || []) {
    const price = Number(variant.price);
    if (Number.isFinite(price)) prices.push(price);
  }
  return prices;
}

function parseMenuSearch(raw: string): { tokens: string[]; price: PriceConstraint | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { tokens: [], price: null };

  const currencyStripped = trimmed
    .replace(/[₹$€£]/g, ' ')
    .replace(/\brs\.?\b/gi, ' ')
    .replace(/\binr\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const onlyPrice = currencyStripped.match(/^(\d+(?:\.\d+)?)$/);
  if (onlyPrice) {
    const value = parsePriceNumber(onlyPrice[1]);
    return { tokens: [], price: value == null ? null : { kind: 'exact', value } };
  }

  let working = currencyStripped;
  let price: PriceConstraint | null = null;

  const maxMatch = working.match(
    /\b(?:under|below|upto|up\s*to|less\s*than|max|at\s*most|<=|<)\s*(\d+(?:\.\d+)?)\b/i,
  );
  const minMatch = working.match(
    /\b(?:over|above|from|at\s*least|min|more\s*than|>=|>)\s*(\d+(?:\.\d+)?)\b/i,
  );

  if (maxMatch) {
    const value = parsePriceNumber(maxMatch[1]);
    if (value != null) {
      price = { kind: 'max', value };
      working = working.replace(maxMatch[0], ' ');
    }
  } else if (minMatch) {
    const value = parsePriceNumber(minMatch[1]);
    if (value != null) {
      price = { kind: 'min', value };
      working = working.replace(minMatch[0], ' ');
    }
  } else {
    const trailingPrice = working.match(/(?:^|\s)(\d+(?:\.\d+)?)(?:\s*)$/);
    if (trailingPrice) {
      const value = parsePriceNumber(trailingPrice[1]);
      const before = working.slice(0, trailingPrice.index).trim();
      if (value != null && before.length > 0) {
        price = { kind: 'exact', value };
        working = before;
      }
    }
  }

  const tokens = normalizeSearchText(working)
    .split(' ')
    .filter((token) => token.length > 0);

  return { tokens, price };
}

function matchesPriceConstraint(prices: number[], constraint: PriceConstraint | null) {
  if (!constraint) return true;
  if (!prices.length) return false;
  if (constraint.kind === 'exact') return prices.some((price) => pricesClose(price, constraint.value));
  if (constraint.kind === 'max') return prices.some((price) => price <= constraint.value + 0.009);
  return prices.some((price) => price >= constraint.value - 0.009);
}

function itemMatchesMenuSearch(
  item: MenuItem,
  categoryName: string,
  query: string,
  tagLabels: string[],
) {
  const parsed = parseMenuSearch(query);
  if (!parsed.tokens.length && !parsed.price) return true;

  const prices = itemPriceList(item);
  if (!matchesPriceConstraint(prices, parsed.price)) return false;
  if (!parsed.tokens.length) return true;

  const haystack = normalizeSearchText(
    [
      item.name,
      item.description || '',
      categoryName,
      ...(item.variants || []).map((variant) => variant.label),
      ...(item.config?.tags || []),
      ...tagLabels,
      item.isVeg || item.isVegan ? 'veg vegetarian' : '',
      item.isNonVeg ? 'nonveg non-veg non vegetarian' : '',
      item.isVegan ? 'vegan' : '',
      item.isPopular ? 'popular bestseller' : '',
    ].join(' '),
  );

  return parsed.tokens.every((token) => haystack.includes(token));
}

interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: any; // Decimal type from Prisma
  variants?: { label: string; price: number }[] | null;
  config?: { tags?: string[] } | null;
  i18n?: unknown;
  image: string | null;
  isAvailable: boolean;
  isVeg: boolean;
  isNonVeg: boolean;
  isVegan: boolean;
  isPopular: boolean;
  showRatingOnMenu?: boolean;
  ratingAvg?: number | null;
  ratingCount?: number;
}

interface MenuCategory {
  id: number;
  name: string;
  i18n?: unknown;
  items: MenuItem[];
}

interface Restaurant {
  id: number;
  name: string;
  description: string | null;
  i18n?: unknown;
  logoUrl: string | null;
  coverImage: string | null;
  currency: string;
  taxRate: any; // Decimal type
  taxName: string;
  orderingEnabled?: boolean;
  orderingPaused?: boolean;
  orderingUnlocked?: boolean;
  callWaiterEnabled?: boolean;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  openingHours?: unknown;
  showOpeningHours?: boolean;
  itemReviewsEnabled?: boolean;
  overallReviewsEnabled?: boolean;
  menuItemSuggestionsEnabled?: boolean;
  showOverallRatingOnMenu?: boolean;
  ratingAvg?: number | null;
  ratingCount?: number;
  aiSuggestions?: boolean;
  reviewSuggestionLanguage?: string;
}

interface Menu {
  id: number;
  name: string;
  description: string | null;
  theme: string;
  i18n?: unknown;
  categories: MenuCategory[];
}

interface CustomerMenuViewProps {
  restaurant: Restaurant;
  menu: Menu;
  tableNumber: string | null;
  /** Opaque encrypted table code, sent to ordering and waiter APIs. */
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
}

function RateExperienceButton({ compact = false }: { compact?: boolean }) {
  const reviews = useMenuReview();
  if (!reviews?.openOverall) return null;
  const openOverall = reviews.openOverall;
  const already = reviews.visitReviewed;
  return (
    <button
      type="button"
      onClick={() => openOverall()}
      className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12px] font-semibold ${
        already
          ? "border-emerald-200/80 bg-emerald-50 text-emerald-800"
          : compact
            ? "border-current/12 bg-transparent text-current"
            : "border-[#E7DDD2] bg-white text-[#1C1410]"
      }`}
    >
      {already ? <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden /> : <Star className="h-3.5 w-3.5 shrink-0" />}
      {already ? "Reviewed" : "Rate visit"}
    </button>
  );
}

export default function CustomerMenuView(props: CustomerMenuViewProps) {
  return (
    <MenuLocaleProvider
      restaurantId={props.restaurant.id}
      locales={props.locales || []}
      restaurant={props.restaurant}
      menu={props.menu}
    >
      <CustomerMenuViewInner
        tableNumber={props.tableNumber}
        tableCode={props.tableCode ?? null}
        layoutPreview={props.layoutPreview}
        offers={props.offers}
        channel={props.channel || "DINE_IN"}
        deliveryPricing={props.deliveryPricing ?? null}
        deliverySchedule={props.deliverySchedule ?? null}
        whatsappOrdering={Boolean(props.whatsappOrdering)}
      />
    </MenuLocaleProvider>
  );
}

function CustomerMenuViewInner({
  tableNumber,
  tableCode,
  layoutPreview,
  offers,
  channel,
  deliveryPricing,
  deliverySchedule,
  whatsappOrdering,
}: {
  tableNumber: string | null;
  tableCode: string | null;
  layoutPreview?: string | null;
  offers?: GuestOfferView | null;
  channel: "DINE_IN" | "DELIVERY";
  deliveryPricing: {
    minOrderAmount: number | null;
    deliveryFee: number | null;
    freeDeliveryAbove: number | null;
  } | null;
  deliverySchedule: DeliveryHoursView | null;
  whatsappOrdering: boolean;
}) {
  const { restaurant, menu, t, tagLabel, locales, locale, setLocale } = useMenuLocale();
  const [search, setSearch] = useState('');
  const [dietFilter, setDietFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');
  const [popularFilter, setPopularFilter] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [langMenuStyle, setLangMenuStyle] = useState<React.CSSProperties>({});
  const [welcomeOpen, setWelcomeOpen] = useState(Boolean(layoutPreview));
  const langRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLUListElement>(null);
  const orderingEnabled = !layoutPreview && Boolean(restaurant.orderingEnabled);

  useEffect(() => {
    setSelectedVariant(selectedItem?.variants?.[0]?.label ?? null);
  }, [selectedItem]);

  useLayoutEffect(() => {
    if (!langOpen) return;
    const place = () => {
      const trigger = langRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const menuWidth = Math.max(168, rect.width);
      const gap = 6;
      const estimatedHeight = Math.min(locales.length * 44 + 8, 280);
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;
      const left = Math.min(
        Math.max(8, rect.right - menuWidth),
        window.innerWidth - menuWidth - 8,
      );
      setLangMenuStyle({
        position: 'fixed',
        left,
        width: menuWidth,
        zIndex: 80,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + gap, top: 'auto' }
          : { top: rect.bottom + gap, bottom: 'auto' }),
        maxHeight: Math.max(120, openUp ? rect.top - gap - 8 : spaceBelow - 8),
      });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [langOpen, locales.length]);

  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (langRef.current?.contains(target)) return;
      if (langMenuRef.current?.contains(target)) return;
      setLangOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [langOpen]);

  const currencySymbol = useMemo(() => {
    switch (restaurant.currency) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'AED': return 'AED ';
      default: return '₹';
    }
  }, [restaurant.currency]);

  // Filter items in each category
  const filteredCategories = useMemo(() => {
    return menu.categories.map((cat) => {
      const items = cat.items.filter((item) => {
        if (!item.isAvailable) return false;

        const tagLabels = (item.config?.tags || []).map((tagId) =>
          tagLabel(tagId, tagId.replace(/_/g, ' ')),
        );
        const matchesSearch = itemMatchesMenuSearch(item, cat.name, search, tagLabels);

        let matchesDiet = true;
        if (dietFilter === 'VEG') {
          matchesDiet = item.isVeg || item.isVegan;
        } else if (dietFilter === 'NON_VEG') {
          matchesDiet = item.isNonVeg;
        }

        const matchesPopular = !popularFilter || item.isPopular;

        return matchesSearch && matchesDiet && matchesPopular;
      });

      return {
        ...cat,
        items
      };
    }).filter(cat => cat.items.length > 0);
  }, [menu.categories, search, dietFilter, popularFilter, tagLabel]);

  const handleCategoryClick = (id: number) => {
    setActiveCategoryId(id);
    const el = document.getElementById(`cat-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!filteredCategories.length) {
      setActiveCategoryId(null);
      return;
    }
    if (!activeCategoryId || !filteredCategories.some((cat) => cat.id === activeCategoryId)) {
      setActiveCategoryId(filteredCategories[0].id);
    }
  }, [filteredCategories, activeCategoryId]);

  const allItems = useMemo(
    () => menu.categories.flatMap((cat) => cat.items),
    [menu.categories],
  );

  const dietOptions = useMemo(() => {
    const available = allItems.filter((item) => item.isAvailable);
    const hasVeg = available.some((item) => item.isVeg || item.isVegan);
    const hasNonVeg = available.some((item) => item.isNonVeg);
    return { hasVeg, hasNonVeg, showDietFilter: hasVeg && hasNonVeg };
  }, [allItems]);

  useEffect(() => {
    if (!dietOptions.showDietFilter && dietFilter !== 'ALL') {
      setDietFilter('ALL');
    }
  }, [dietOptions.showDietFilter, dietFilter]);

  const jumpToOfferItem = (itemId: number) => {
    const item = allItems.find((row) => row.id === itemId);
    if (item) {
      setSelectedVariant(item.variants?.[0]?.label ?? null);
      setSelectedItem(item);
    }
  };

  const taxRate = parseFloat(restaurant.taxRate?.toString() || '0');
  const theme = menu.theme || 'modern';
  const chrome = getThemeChrome(theme);
  const hideCover = theme === 'ticket' || theme === 'neon' || theme === 'board' || theme === 'lantern' || theme === 'playbill';
  const pageRef = useRef<HTMLDivElement>(null);

  // Keep document canvas in sync with the theme so overscroll never flashes white.
  useLayoutEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const bg = getComputedStyle(el).backgroundColor;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.backgroundColor;
    const prevBody = body.style.backgroundColor;
    html.style.backgroundColor = bg;
    body.style.backgroundColor = bg;
    return () => {
      html.style.backgroundColor = prevHtml;
      body.style.backgroundColor = prevBody;
    };
  }, [theme, chrome.page]);

  // 1. MODERN CARD LAYOUT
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
      language={restaurant.reviewSuggestionLanguage || locale}
    >
    <PlateProvider
      enabled={orderingEnabled}
      theme={theme}
      restaurantId={restaurant.id}
      menuId={menu.id}
      tableNumber={channel === "DELIVERY" ? null : tableNumber}
      tableCode={channel === "DELIVERY" ? null : tableCode}
      channel={channel}
      deliveryPricing={channel === "DELIVERY" ? deliveryPricing : null}
      whatsappOrdering={channel === "DELIVERY" && whatsappOrdering}
      currencySymbol={currencySymbol}
      onOpenItem={(item) => {
        setSelectedVariant(item.variants?.[0]?.label ?? null);
        setSelectedItem(item);
      }}
    >
    <OfferProvider value={offers} items={allItems} theme={theme}>
    <div
      ref={pageRef}
      className={`relative min-h-dvh overflow-x-clip font-sans transition-colors duration-300 ${orderingEnabled ? "pb-24" : ""} ${chrome.page}`}
    >
      <MenuWelcomeOverlay
        theme={theme}
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        logoUrl={restaurant.logoUrl}
        disabled={Boolean(layoutPreview)}
        onGateChange={setWelcomeOpen}
      />
      <div
        className={`transition-opacity duration-300 ease-out ${
          welcomeOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!welcomeOpen}
      >
      {layoutPreview && (
        <div className="sticky top-0 z-40 px-3 py-2 text-center text-[11px] font-bold leading-snug bg-[#001B50] text-white wrap-anywhere">
          Previewing {getMenuTheme(layoutPreview).name} — not applied to guests yet
        </div>
      )}
      {/* Cover — full-bleed brand plane */}
      <div className={`relative w-full overflow-hidden bg-slate-200 ${hideCover ? "h-14 sm:h-16" : "h-40 sm:h-52"}`}>
        {restaurant.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={restaurant.coverImage} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/10" />
      </div>

      {/* Brand header card */}
      <div className={`relative z-10 mx-auto max-w-4xl px-3 sm:px-4 ${hideCover ? "mt-3" : "-mt-14 sm:-mt-16"}`}>
        <section className={`overflow-visible rounded-[1.35rem] border shadow-[0_18px_40px_rgba(15,23,42,0.12)] transition-all duration-300 ${chrome.card}`}>
          <div className={`px-4 pb-4 sm:px-5 sm:pb-5 ${hideCover ? "pt-4 sm:pt-5" : "pt-3 sm:pt-4"}`}>
            <div className="flex items-start gap-3.5">
              <div
                className={`relative z-20 h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(15,23,42,0.18)] ring-2 ring-white sm:h-20 sm:w-20 ${
                  hideCover ? "" : "-mt-11 sm:-mt-12"
                }`}
              >
                {restaurant.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={restaurant.logoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
                    <Utensils className="h-7 w-7" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <h1 className={`text-[1.35rem] font-bold leading-[1.15] tracking-tight wrap-anywhere sm:text-[1.65rem] ${chrome.title}`}>
                  {restaurant.name}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {restaurant.showOverallRatingOnMenu && restaurant.ratingCount ? (
                    <DishRatingBadge rating={restaurant.ratingAvg} count={restaurant.ratingCount} />
                  ) : null}
                  <span className={`inline-flex max-w-full truncate rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${chrome.menuChip}`}>
                    {menu.name}
                  </span>
                </div>
                {menu.description ? (
                  <p className={`mt-1.5 line-clamp-2 text-[13px] leading-snug ${chrome.modalMuted}`} title={menu.description}>
                    {menu.description}
                  </p>
                ) : null}
              </div>
            </div>

            {(tableNumber ||
              (channel !== "DELIVERY" && !layoutPreview && restaurant.overallReviewsEnabled)) ? (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {tableNumber ? (
                  <div className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-800">
                    <Compass className="h-3.5 w-3.5 shrink-0" />
                    {formatTableLabel(tableNumber)}
                  </div>
                ) : null}
                {tableNumber && !layoutPreview && restaurant.callWaiterEnabled ? (
                  <CallWaiterButton
                    restaurantId={restaurant.id}
                    tableNumber={tableNumber}
                    tableCode={tableCode}
                    themeClassName="h-9 shrink-0 border-current/12 bg-black/[0.03] px-3 text-[12px] font-semibold text-current"
                  />
                ) : null}
                {channel !== "DELIVERY" && !layoutPreview && restaurant.overallReviewsEnabled ? (
                  <RateExperienceButton compact />
                ) : null}
              </div>
            ) : null}

            <MenuPlaceDetails
              phone={restaurant.phone}
              whatsapp={restaurant.whatsapp}
              email={restaurant.email}
              website={restaurant.website}
              instagram={restaurant.instagram}
              hours={
                channel === "DELIVERY"
                  ? null
                  : restaurant.showOpeningHours
                    ? restaurant.openingHours
                    : null
              }
              deliverySchedule={channel === "DELIVERY" ? deliverySchedule : null}
              muted={chrome.modalMuted}
            />
          </div>
        </section>
      </div>

      {/* Sticky Filters & Search */}
      <div className={`sticky top-0 z-30 mt-6 overflow-visible border-b backdrop-blur-md transition-all duration-300 ${chrome.sticky}`}>
        <div className="relative mx-auto max-w-4xl space-y-2.5 overflow-visible px-4 py-3">
          <PlateOrderStrip />
          {channel === "DELIVERY" ? (
            <DeliveryMenuBanner currencySymbol={currencySymbol} />
          ) : null}
          {/* Search + language */}
          <div className="flex items-stretch gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t('searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && search) {
                    e.preventDefault();
                    setSearch('');
                  }
                }}
                className={`h-11 w-full min-w-0 rounded-2xl border py-0 pl-10 text-sm font-sans transition-all focus:outline-none focus:ring-2 ${
                  search.trim() ? 'pr-10' : 'pr-3'
                } ${chrome.input} [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden`}
              />
              {search.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={t('clearSearch')}
                  title={t('clearSearch')}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-black/5 hover:text-slate-700 active:scale-95"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              ) : null}
            </div>
            {locales.length > 1 ? (
              <div ref={langRef} className="relative z-10 shrink-0">
                <button
                  type="button"
                  id="menu-locale"
                  aria-haspopup="listbox"
                  aria-expanded={langOpen}
                  aria-label={t('language')}
                  title={t('language')}
                  onClick={() => setLangOpen((open) => !open)}
                  className={`inline-flex h-11 items-center gap-1.5 rounded-2xl border px-2.5 transition active:scale-[0.98] ${chrome.input}`}
                >
                  <Languages className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
                  <span className="text-[11px] font-bold uppercase tracking-wide sm:text-xs">
                    {locale.toUpperCase()}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 shrink-0 opacity-50 transition-transform ${langOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                {langOpen && typeof document !== 'undefined'
                  ? createPortal(
                      <ul
                        ref={langMenuRef}
                        role="listbox"
                        aria-labelledby="menu-locale"
                        style={langMenuStyle}
                        className={`overflow-y-auto overscroll-contain rounded-2xl border py-1 shadow-2xl ${chrome.modal}`}
                      >
                        {locales.map((option) => {
                          const selected = option.code === locale;
                          return (
                            <li key={option.code} role="option" aria-selected={selected}>
                              <button
                                type="button"
                                onClick={() => {
                                  setLocale(option.code);
                                  setLangOpen(false);
                                }}
                                className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition ${
                                  selected
                                    ? 'bg-black/[0.07] font-bold opacity-100'
                                    : 'font-medium opacity-75 hover:bg-black/[0.04] hover:opacity-100'
                                }`}
                              >
                                <span className="min-w-0 flex-1 truncate">
                                  {option.nativeLabel || option.label}
                                </span>
                                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider opacity-55">
                                  {option.code}
                                </span>
                                {selected ? (
                                  <Check className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
                                ) : (
                                  <span className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>,
                      document.body,
                    )
                  : null}
              </div>
            ) : null}
          </div>

          {/* Diet filter only when menu has both veg and non-veg dishes */}
          {dietOptions.showDietFilter ? (
            <div
              className={`flex w-full items-center rounded-full border p-0.5 ${chrome.input}`}
              role="group"
              aria-label="Diet filter"
            >
              {(
                [
                  { id: 'ALL' as const, label: t('filterAll'), mark: null },
                  { id: 'VEG' as const, label: t('filterVeg'), mark: 'veg' as const },
                  { id: 'NON_VEG' as const, label: t('filterNonVeg'), mark: 'nonveg' as const },
                ]
              ).map((opt) => {
                const on = dietFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDietFilter(opt.id)}
                    className={`inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-2 text-[12px] font-bold transition active:scale-[0.98] ${
                      on
                        ? chrome.dietPill(opt.id, true)
                        : 'border-transparent bg-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    {opt.mark === 'veg' ? (
                      <span
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-emerald-600 bg-white"
                        aria-hidden
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      </span>
                    ) : null}
                    {opt.mark === 'nonveg' ? (
                      <span
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-red-600 bg-white"
                        aria-hidden
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                      </span>
                    ) : null}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Bestsellers + categories */}
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setPopularFilter(!popularFilter)}
              className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition active:scale-[0.98] sm:text-xs ${
                chrome.popularPill(popularFilter)
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden />
              {t('filterBestsellers')}
            </button>

            {filteredCategories.length > 0 ? (
              <>
                <span className="h-4 w-px shrink-0 bg-current opacity-15" aria-hidden />
                {filteredCategories.map((cat) => {
                  const active = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      className={`inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[11px] font-bold transition active:scale-[0.98] sm:text-xs ${
                        chrome.catPill(active)
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Categories & Items Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {!search.trim() ? (
          <div className="mb-8 space-y-4">
            <OfferRail
              offers={offers}
              theme={theme}
              currencySymbol={currencySymbol}
              orderingEnabled={orderingEnabled}
              onJumpToItem={jumpToOfferItem}
            />
            <CollectionStrip
              offers={offers}
              theme={theme}
              currencySymbol={currencySymbol}
              onJumpToItem={jumpToOfferItem}
            />
          </div>
        ) : null}
        {filteredCategories.length === 0 ? (
          <div className={`text-center py-20 border rounded-3xl p-8 ${chrome.empty}`}>
            <Utensils className="w-12 h-12 text-slate-300 mx-auto mb-4 animate-pulse" />
            <h3 className="font-bold text-lg mb-1">{t('emptyTitle')}</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">{t('emptyBody')}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {theme === 'minimal' && (
              <MinimalTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'premium' && (
              <PremiumTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'cafe' && (
              <CafeTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {(theme === 'modern' || !isMenuTheme(theme)) && (
              <ModernTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'gourmet' && (
              <GourmetTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'street' && (
              <StreetTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'editorial' && (
              <EditorialTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'ticket' && (
              <TicketTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'neon' && (
              <NeonTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'thali' && (
              <ThaliTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'garden' && (
              <GardenTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'polaroid' && (
              <PolaroidTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'board' && (
              <BoardTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'lantern' && (
              <LanternTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'stamp' && (
              <StampTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'bento' && (
              <BentoTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
            {theme === 'playbill' && (
              <PlaybillTheme categories={filteredCategories} currencySymbol={currencySymbol} onSelectItem={setSelectedItem} offers={offers} />
            )}
          </div>
        )}
      </main>

      {/* Tax & Footer Details */}
      <footer className={`mt-10 border-t px-4 py-8 text-center text-xs space-y-2 transition-all duration-300 ${chrome.footer}`}>
        <p className="font-black uppercase tracking-widest text-[10px]">
          {restaurant.name}
        </p>
        <p>Currently viewing: {menu.name}</p>
        {taxRate > 0 && (
          <p>Subject to local taxes: {restaurant.taxName} of {taxRate}% included or added at checkout.</p>
        )}
        {tableNumber && (
          <p className="font-bold">Dining Location: {formatTableLabel(tableNumber)}</p>
        )}
        <p className="pt-4 opacity-70">Powered by QR Junction Menu Suite</p>
      </footer>

      {selectedItem ? (
        <DishPreviewModal
          item={selectedItem}
          chrome={chrome}
          currencySymbol={currencySymbol}
          orderingEnabled={orderingEnabled}
          variantLabel={selectedVariant}
          onVariant={setSelectedVariant}
          onClose={() => setSelectedItem(null)}
        />
      ) : null}
      </div>
    </div>
    </OfferProvider>
    </PlateProvider>
    </MenuReviewProvider>
  );
}
