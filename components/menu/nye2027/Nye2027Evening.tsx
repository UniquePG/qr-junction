"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Hand, Utensils } from "lucide-react";
import type { MenuCategory, MenuItem } from "@/components/menu/types";
import { DietMark, ItemPrice } from "@/components/menu/shared";
import { ItemTags } from "@/components/menu/ItemTags";
import { PlateSlot } from "@/components/menu/ordering/PlateControl";
import { CallWaiterButton } from "@/components/menu/CallWaiterButton";
import { formatTableLabel } from "@/lib/orders/displayId";
import { useMenuReview } from "@/components/menu/reviews/ReviewModal";
import {
  DeliveryHoursStrip,
  type DeliveryHoursView,
} from "@/components/menu/ordering/DeliveryHoursStrip";
import { DeliveryMenuBanner } from "@/components/menu/ordering/DeliveryIncentiveStrip";
import { MenuPlaceDetails } from "@/components/menu/PlaceDetails";
import {
  actLabel,
  actShortLabel,
  buildEveningActs,
  type EveningAct,
} from "@/components/menu/nye2027/buildEveningActs";
import {
  EMPTY_NYE_FILTERS,
  filterNyeCategories,
  type NyeFilterState,
} from "@/components/menu/nye2027/Nye2027Filters";
import { Search, X } from "lucide-react";
import { useMenuLocaleOptional } from "@/components/menu/i18n/MenuLocaleProvider";

type Host = {
  restaurantName: string;
  menuName: string;
  menuDescription: string | null;
  logoUrl: string | null;
  tableNumber: string | null;
  channel: "DINE_IN" | "DELIVERY";
  callWaiter?: { restaurantId: number; tableNumber: string; tableCode?: string | null } | null;
  showRateVisit: boolean;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  deliverySchedule?: DeliveryHoursView | null;
};

function RateChip() {
  const reviews = useMenuReview();
  if (!reviews?.openOverall) return null;
  return (
    <button
      type="button"
      onClick={() => reviews.openOverall?.()}
      className="h-8 rounded-full border border-[#dbbf88]/3 bg-[#2a344c] px-3 text-[11px] font-semibold text-[#faf6ec]"
    >
      {reviews.visitReviewed ? "Reviewed" : "Rate visit"}
    </button>
  );
}

function DishTile({
  item,
  currencySymbol,
  orderingEnabled,
  onOpen,
  large = false,
}: {
  item: MenuItem;
  currencySymbol: string;
  orderingEnabled: boolean;
  onOpen: (item: MenuItem) => void;
  large?: boolean;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(item);
        }
      }}
      className={`group overflow-hidden rounded-[1.15rem] border border-[#dbbf88]/22 bg-[#2a344c] text-left outline-none transition hover:border-[#dbbf88]/45 focus-visible:ring-2 focus-visible:ring-[#dbbf88]/40 ${
        large ? "" : "flex gap-3 p-2.5"
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-[#343f58] ${
          large ? "h-44 w-full" : "h-[4.6rem] w-[4.6rem] rounded-xl"
        }`}
      >
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3d4863] to-[#1c2438]">
            <span className="nye-2027-display text-2xl text-[#dbbf88]/45">
              {item.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        )}
        {large ? <div className="absolute inset-0 bg-gradient-to-t from-[#2a344c] via-transparent to-transparent" /> : null}
        {item.isPopular ? (
          <span className="absolute left-2 top-2 rounded-full border border-[#dbbf88]/45 bg-[#1c2438]/75 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#dbbf88]">
            Special
          </span>
        ) : null}
        {item.isVeg || item.isNonVeg || item.isVegan ? (
          <span className="absolute right-2 top-2 drop-shadow-sm">
            <DietMark item={item} size={large ? "md" : "sm"} />
          </span>
        ) : null}
      </div>
      <div className={`min-w-0 flex-1 ${large ? "space-y-1.5 px-3.5 py-3" : "flex flex-col"}`}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`nye-2027-display min-w-0 font-semibold leading-snug text-[#faf6ec] wrap-anywhere ${large ? "text-[1.2rem]" : "text-[1.02rem]"}`}>
            {item.name}
          </h3>
          <span className="nye-2027-display shrink-0 font-semibold tabular-nums text-[#dbbf88]">
            <ItemPrice item={item} symbol={currencySymbol} />
          </span>
        </div>
        {item.description ? (
          <p className={`text-[#c4b396] ${large ? "line-clamp-2 text-[12px]" : "line-clamp-1 text-[11px]"}`}>
            {item.description}
          </p>
        ) : null}
        {large ? <ItemTags item={item} /> : null}
        {orderingEnabled ? (
          <div className={`flex justify-end ${large ? "pt-1" : "mt-auto pt-1"}`}>
            <PlateSlot item={item} inline={!large} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

function ActShell({
  children,
  eyebrow,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-[#dbbf88]/15 px-4 pb-2.5 pt-2.5 text-center sm:px-5">
        <div className="mx-auto flex max-w-md items-center justify-center gap-2.5">
          <span className="h-px min-w-[1.25rem] flex-1 bg-gradient-to-r from-transparent to-[#dbbf88]/45" />
          <p className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#dbbf88]">
            {eyebrow}
          </p>
          <span className="h-px min-w-[1.25rem] flex-1 bg-gradient-to-l from-transparent to-[#dbbf88]/45" />
        </div>
        <h2 className="nye-2027-display mt-1 text-[1.35rem] font-semibold leading-tight tracking-tight text-[#faf6ec] sm:text-[1.45rem]">
          {title}
          {subtitle ? (
            <span className="ml-2 align-middle text-[11px] font-sans font-medium tracking-normal text-[#c4b396]">
              · {subtitle}
            </span>
          ) : null}
        </h2>
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 sm:px-5"
        style={{
          // Clear floating act navigator + midnight plate dock so last dishes/icons stay visible
          paddingBottom: "max(12.5rem, calc(env(safe-area-inset-bottom) + 10.5rem))",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function ProgrammeAct({
  act,
  host,
  currencySymbol,
  onJump,
}: {
  act: Extract<EveningAct, { kind: "programme" }>;
  host: Host;
  currencySymbol: string;
  onJump: (categoryId: number) => void;
}) {
  return (
    <ActShell eyebrow="The evening begins" title="Programme" subtitle="Swipe the night">
      <div className="mx-auto max-w-md space-y-4">
        <div className="rounded-[1.25rem] border border-[#dbbf88]/25 bg-[#2a344c]/9 px-4 py-4 text-center">
          <div className="mx-auto h-14 w-14 overflow-hidden rounded-full border border-[#dbbf88]/35 bg-[#1c2438]">
            {host.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={host.logoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#dbbf88]">
                <Utensils className="h-5 w-5" />
              </div>
            )}
          </div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#dbbf88]">
            Hosted by
          </p>
          <h3 className="nye-2027-display mt-1 text-[1.45rem] font-semibold text-[#faf6ec]">
            {host.restaurantName}
          </h3>
          <p className="mt-1 text-[13px] font-medium text-[#e8d9b5]">{host.menuName}</p>
          {host.menuDescription ? (
            <p className="mt-2 text-[13px] leading-relaxed text-[#d4c4a0]">{host.menuDescription}</p>
          ) : null}

          {(host.tableNumber || host.callWaiter || host.showRateVisit) ? (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {host.tableNumber ? (
                <span className="inline-flex h-8 items-center rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 text-[11px] font-semibold text-emerald-200">
                  {formatTableLabel(host.tableNumber)}
                </span>
              ) : null}
              {host.callWaiter ? (
                <CallWaiterButton
                  restaurantId={host.callWaiter.restaurantId}
                  tableNumber={host.callWaiter.tableNumber}
                  tableCode={host.callWaiter.tableCode}
                  themeClassName="h-8 border-[#dbbf88]/3 bg-[#1c2438] px-3 text-[11px] font-semibold text-[#faf6ec]"
                />
              ) : null}
              {host.showRateVisit ? <RateChip /> : null}
            </div>
          ) : null}
        </div>

        {host.channel === "DELIVERY" ? (
          <div className="space-y-2">
            <DeliveryHoursStrip schedule={host.deliverySchedule} className="rounded-xl" />
            <DeliveryMenuBanner currencySymbol={currencySymbol} className="rounded-xl" />
          </div>
        ) : null}

        <ol className="space-y-2">
          {act.entries.map((entry, index) => (
            <li key={entry.categoryId}>
              <button
                type="button"
                onClick={() => onJump(entry.categoryId)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#dbbf88]/2 bg-[#2a344c] px-3.5 py-3 text-left transition hover:border-[#dbbf88]/45"
              >
                <span className="nye-2027-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dbbf88]/35 text-sm font-semibold text-[#dbbf88]">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#dbbf88]">
                    {entry.chapter}
                  </span>
                  <span className="mt-0.5 block truncate text-[14px] font-semibold text-[#faf6ec]">
                    {entry.name}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] text-[#c4b396]">{entry.itemCount} dishes</span>
              </button>
            </li>
          ))}
        </ol>

        <MenuPlaceDetails
          phone={host.phone}
          whatsapp={host.whatsapp}
          email={host.email}
          website={host.website}
          instagram={host.instagram}
          hours={null}
          deliverySchedule={host.channel === "DELIVERY" ? host.deliverySchedule : null}
          muted="text-[#c4b396]"
        />
      </div>
    </ActShell>
  );
}

function CollectionAct({
  act,
  currencySymbol,
  orderingEnabled,
  onOpen,
}: {
  act: Extract<EveningAct, { kind: "collection" }>;
  currencySymbol: string;
  orderingEnabled: boolean;
  onOpen: (item: MenuItem) => void;
}) {
  return (
    <ActShell
      eyebrow="Celebration specials"
      title="The 2027 Collection"
      subtitle="Tonight only"
    >
      <div className="mx-auto max-w-md space-y-3">
        {act.items.map((item) => (
          <DishTile
            key={item.id}
            item={item}
            currencySymbol={currencySymbol}
            orderingEnabled={orderingEnabled}
            onOpen={onOpen}
            large
          />
        ))}
      </div>
    </ActShell>
  );
}

function CourseAct({
  act,
  currencySymbol,
  orderingEnabled,
  onOpen,
}: {
  act: Extract<EveningAct, { kind: "course" }>;
  currencySymbol: string;
  orderingEnabled: boolean;
  onOpen: (item: MenuItem) => void;
}) {
  return (
    <ActShell
      eyebrow={`Act ${act.actNumber} · ${act.chapter}`}
      title={act.name}
      subtitle={`${act.items.length} plates`}
    >
      <div className="mx-auto max-w-md space-y-2.5">
        {act.items.map((item) => (
          <DishTile
            key={item.id}
            item={item}
            currencySymbol={currencySymbol}
            orderingEnabled={orderingEnabled}
            onOpen={onOpen}
            large={Boolean(item.isPopular || item.image)}
          />
        ))}
      </div>
    </ActShell>
  );
}

function CheersAct({ restaurantName }: { restaurantName: string }) {
  const after =
    typeof window !== "undefined" &&
    new Date().getFullYear() >= 2027 &&
    (new Date().getMonth() > 0 || new Date().getDate() >= 1);

  return (
    <div
      className="flex h-full min-h-0 flex-col items-center justify-center px-6 text-center"
      style={{ paddingBottom: "max(8rem, calc(env(safe-area-inset-bottom) + 6rem))" }}
    >
      <div className="nye-2027-frame w-full max-w-sm rounded-[1.4rem] border border-[#dbbf88]/3 bg-[#2a344c]/85 px-6 py-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#dbbf88]">
          {after ? "Happy New Year" : "Cheers to 2027"}
        </p>
        <h2 className="nye-2027-display mt-4 text-[2.2rem] font-semibold leading-tight text-[#faf6ec]">
          {after ? "A new beginning" : "Thank you for celebrating with us"}
        </h2>
        <p className="mx-auto mt-4 max-w-[16rem] text-[14px] leading-relaxed text-[#c4b396]">
          A new year. A new beginning. Wonderful flavours.
        </p>
        <div className="nye-2027-ornament mt-6 text-[10px]">✦</div>
        <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[#dbbf88]/8">{restaurantName}</p>
      </div>
    </div>
  );
}

export function Nye2027Evening({
  ready,
  categories,
  host,
  currencySymbol,
  orderingEnabled,
  onSelectItem,
}: {
  ready: boolean;
  categories: MenuCategory[];
  host: Host;
  currencySymbol: string;
  orderingEnabled: boolean;
  onSelectItem: (item: MenuItem) => void;
}) {
  const i18n = useMenuLocaleOptional();
  const [filters, setFilters] = useState<NyeFilterState>(EMPTY_NYE_FILTERS);
  const [searchOpen, setSearchOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(true);
  const drag = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pageStripRef = useRef<HTMLDivElement>(null);
  const activePageRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(
    () => filterNyeCategories(categories, { ...filters, categoryId: null }),
    [categories, filters],
  );
  const acts = useMemo(() => buildEveningActs(filtered), [filtered]);
  const total = acts.length;
  const current = acts[index] || acts[0];

  const go = useCallback(
    (next: number) => {
      if (!total) return;
      setIndex(Math.max(0, Math.min(total - 1, next)));
      setHint(false);
    },
    [total],
  );

  useEffect(() => {
    if (index > total - 1) setIndex(Math.max(0, total - 1));
  }, [index, total]);

  useEffect(() => {
    const strip = pageStripRef.current;
    const active = activePageRef.current;
    if (!strip || !active) return;
    const left = active.offsetLeft - strip.clientWidth / 2 + active.offsetWidth / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [index, total]);

  useEffect(() => {
    if (!ready || !hint) return;
    const id = window.setTimeout(() => setHint(false), 4200);
    return () => window.clearTimeout(id);
  }, [ready, hint]);

  function jumpToCategory(categoryId: number) {
    const at = acts.findIndex(
      (act) => act.kind === "course" && act.categoryId === categoryId,
    );
    if (at >= 0) go(at);
  }

  return (
    <div
      className={`nye-evening relative flex min-h-0 flex-1 flex-col ${ready ? "nye-2027-stage-enter" : "opacity-0"}`}
    >
      {/* Slim top tools */}
      <div className="relative z-20 flex shrink-0 items-center gap-2 border-b border-[#dbbf88]/15 bg-[#1c2438]/9 px-3 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold ${
            searchOpen || filters.query
              ? "border-[#dbbf88] bg-[#dbbf88]/15 text-[#faf6ec]"
              : "border-[#dbbf88]/25 text-[#c4b396]"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Find
        </button>
        {(
          [
            { id: "all" as const, label: "All" },
            { id: "veg" as const, label: "Veg" },
            { id: "nonveg" as const, label: "Non-veg" },
          ] as const
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setFilters((f) => ({ ...f, diet: option.id }))}
            className={`h-8 cursor-pointer rounded-full border px-2.5 text-[11px] font-semibold ${
              filters.diet === option.id
                ? "border-[#dbbf88] bg-[#dbbf88] text-[#1c2438]"
                : "border-[#dbbf88]/2 text-[#c4b396]"
            }`}
          >
            {option.label}
          </button>
        ))}
        {i18n && i18n.locales.length > 1 ? (
          <select
            value={i18n.locale}
            onChange={(event) => i18n.setLocale(event.target.value as typeof i18n.locale)}
            className="ml-auto h-8 max-w-[5.5rem] cursor-pointer rounded-full border border-[#dbbf88]/25 bg-[#2a344c] px-2 text-[10px] font-semibold text-[#faf6ec]"
          >
            {i18n.locales.map((locale) => (
              <option key={locale.code} value={locale.code}>
                {locale.nativeLabel || locale.label}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {searchOpen ? (
        <div className="relative z-20 border-b border-[#dbbf88]/15 bg-[#1c2438] px-3 py-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b396]" />
            <input
              autoFocus
              type="search"
              value={filters.query}
              onChange={(event) => setFilters((f) => ({ ...f, query: event.target.value }))}
              placeholder="Search dishes across the evening"
              className="h-10 w-full rounded-xl border border-[#dbbf88]/25 bg-[#2a344c] py-0 pl-10 pr-10 text-sm text-[#faf6ec] outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query ? (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, query: "" }))}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#c4b396]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Full-viewport acts — swipe like turning the night */}
      <div
        ref={viewportRef}
        className="relative min-h-0 flex-1 touch-pan-y overflow-hidden"
        onTouchStart={(event) => {
          drag.current = {
            x: event.changedTouches[0]?.clientX ?? 0,
            y: event.changedTouches[0]?.clientY ?? 0,
            active: true,
          };
        }}
        onTouchEnd={(event) => {
          const start = drag.current;
          drag.current = null;
          if (!start?.active) return;
          const endX = event.changedTouches[0]?.clientX ?? start.x;
          const endY = event.changedTouches[0]?.clientY ?? start.y;
          const dx = endX - start.x;
          const dy = endY - start.y;
          if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
          if (dx < 0) go(index + 1);
          else go(index - 1);
        }}
      >
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] will-change-transform"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {acts.map((act) => (
            <div key={act.key} className="h-full w-full min-w-full shrink-0">
              {act.kind === "programme" ? (
                <ProgrammeAct
                  act={act}
                  host={host}
                  currencySymbol={currencySymbol}
                  onJump={jumpToCategory}
                />
              ) : null}
              {act.kind === "collection" ? (
                <CollectionAct
                  act={act}
                  currencySymbol={currencySymbol}
                  orderingEnabled={orderingEnabled}
                  onOpen={onSelectItem}
                />
              ) : null}
              {act.kind === "course" ? (
                <CourseAct
                  act={act}
                  currencySymbol={currencySymbol}
                  orderingEnabled={orderingEnabled}
                  onOpen={onSelectItem}
                />
              ) : null}
              {act.kind === "cheers" ? <CheersAct restaurantName={host.restaurantName} /> : null}
            </div>
          ))}
        </div>

        {hint && ready ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#dbbf88]/35 bg-[#1c2438]/85 px-3 py-1.5 text-[11px] text-[#faf6ec] backdrop-blur-sm">
              <Hand className="h-3.5 w-3.5 text-[#dbbf88]" />
              Swipe to turn the night
            </div>
          </div>
        ) : null}
      </div>

      {/* Act navigator — like book page chrome */}
      <div
        className="nye-evening-nav absolute inset-x-0 z-30 px-3"
        style={{ bottom: "max(4.75rem, calc(env(safe-area-inset-bottom) + 3.75rem))" }}
      >
        <div className="mx-auto flex w-full max-w-lg items-center gap-1.5 overflow-hidden rounded-2xl border border-[#dbbf88]/3 bg-[#2a344c]/95 px-1.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <button
            type="button"
            aria-label="Previous act"
            disabled={index <= 0}
            onClick={() => go(index - 1)}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#dbbf88]/25 text-[#faf6ec] disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 overflow-hidden text-center">
            <div className="flex items-center justify-center gap-2 px-1">
              <p className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#dbbf88]">
                {current ? actLabel(current, index) : "Evening"}
              </p>
              <span className="shrink-0 tabular-nums text-[10px] font-semibold text-[#c4b396]">
                {Math.min(index + 1, total)}/{total}
              </span>
            </div>
            <div
              ref={pageStripRef}
              className="mt-1.5 flex max-w-full items-center gap-1 overflow-x-auto overscroll-x-contain px-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="mx-auto flex w-max items-center gap-1">
                {acts.map((act, i) => (
                  <button
                    key={act.key}
                    ref={i === index ? activePageRef : undefined}
                    type="button"
                    aria-label={`Go to ${actLabel(act, i)}`}
                    aria-current={i === index ? "page" : undefined}
                    onClick={() => go(i)}
                    className={`flex h-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[9px] font-bold transition ${
                      i === index
                        ? "min-w-6 bg-[#dbbf88] px-1.5 text-[#1c2438]"
                        : "min-w-5 bg-[#dbbf88]/2 px-1 text-[#c4b396]"
                    }`}
                  >
                    {actShortLabel(act, i)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next act"
            disabled={index >= total - 1}
            onClick={() => go(index + 1)}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#dbbf88]/25 text-[#faf6ec] disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
