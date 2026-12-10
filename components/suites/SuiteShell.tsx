"use client";

import { useAuth } from "@/components/AuthContext";
import { SuiteBackProvider, useSuiteBackAction } from "@/components/suites/SuiteBack";
import { ArrowLeft, Bell, LayoutDashboard, LogOut, MoreHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useOrderAlerts } from "@/components/orders/OrderAlerts";
import { WaiterRequestsSheet } from "@/components/orders/WaiterRequestsSheet";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";

export type SuiteNavGroup = "Floor" | "Grow" | "Team" | "Account";

export type SuiteNavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  mobile?: boolean;
  soon?: boolean;
  center?: boolean;
  match?: string[];
  /** Optional sidebar section label (restaurant suite). */
  group?: SuiteNavGroup | string;
};

export type SuiteTheme = {
  background: string;
  sidebar: string;
  sidebarBorder: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  card: string;
  eyebrow: string;
  title: string;
};

export type SuitePlace = {
  name: string;
  logoUrl?: string | null;
  detail?: string | null;
  href?: string;
};

function placeInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const source = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : parts[0]?.slice(0, 2) || "R";
  return source.toUpperCase();
}

function PlaceAvatar({
  place,
  className,
}: {
  place: SuitePlace;
  className: string;
}) {
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-[#1C1410] text-white ${className}`}>
      {place.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={place.logoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[10px] font-semibold tracking-wide sm:text-[11px]">
          {placeInitials(place.name)}
        </span>
      )}
    </span>
  );
}

/** Quiet café atmosphere for restaurant sidebar — decorative only. */
function DiningSidebarMotif({ accent }: { accent: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* top-right warm lamp wash */}
      <span
        className="suite-ember absolute -right-10 -top-8 h-36 w-36 rounded-full blur-3xl"
        style={{ background: `color-mix(in srgb, ${accent} 55%, #F0B429)` }}
      />
      {/* soft plate watermark */}
      <span
        className="suite-plate-drift absolute -right-8 top-[42%] h-40 w-40 rounded-full border-[10px] opacity-[0.14]"
        style={{ borderColor: accent }}
      />
      <span
        className="absolute -right-2 top-[42%] h-24 w-24 -translate-y-1/2 rounded-full border border-dashed opacity-[0.16]"
        style={{ borderColor: accent }}
      />
      {/* rising steam */}
      <svg
        className="suite-steam absolute right-5 top-3 h-14 w-11 opacity-90"
        viewBox="0 0 44 56"
        fill="none"
      >
        <path
          d="M10 50c0-9 7-11 7-20S10 19 10 10"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M22 50c0-9 7-11 7-20S22 19 22 10"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M34 50c0-9 7-11 7-20S34 19 34 10"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {/* bottom ember */}
      <span
        className="suite-ember absolute -bottom-12 -left-8 h-40 w-40 rounded-full blur-3xl"
        style={{ background: `color-mix(in srgb, ${accent} 40%, transparent)`, animationDelay: "1.2s" }}
      />
      {/* tiny coffee cup silhouette near bottom */}
      <svg
        className="absolute bottom-[5.75rem] left-1/2 h-7 w-8 -translate-x-1/2 text-[#F6EDE3] opacity-[0.16]"
        viewBox="0 0 32 28"
        fill="none"
      >
        <path
          d="M4 8h18v10a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V8Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path d="M22 11h3a3 3 0 0 1 0 6h-3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 4.5c1.2-1.5 2.4-1.5 3.6 0M12 4.5c1.2-1.5 2.4-1.5 3.6 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function splitDock(items: SuiteNavItem[]) {
  const center = items.find((item) => item.center) ?? items[Math.floor(items.length / 2)] ?? null;
  const sides = center ? items.filter((item) => item.href !== center.href) : items;
  const midpoint = Math.ceil(sides.length / 2);
  return { center, left: sides.slice(0, midpoint), right: sides.slice(midpoint) };
}

function DockSlot({
  label,
  icon: Icon,
  active,
  theme,
  href,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  theme: SuiteTheme;
  href?: string;
  onClick: () => void;
}) {
  const body = (
    <>
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-150"
        style={{
          background: active ? `color-mix(in srgb, ${theme.accent} 16%, white)` : "transparent",
          color: active ? theme.accent : theme.text,
          opacity: active ? 1 : 0.58,
        }}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.25 : 1.75} />
      </span>
      <span
        className="max-w-full truncate text-[10px] font-medium leading-none"
        style={{ color: active ? theme.accent : theme.text, opacity: active ? 1 : 0.58 }}
      >
        {label}
      </span>
    </>
  );

  const className =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-none bg-transparent px-0.5 py-1 no-underline cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95";

  if (href) {
    return (
      <Link
        href={href}
        prefetch={false}
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={className}
        style={{ outlineColor: theme.accent }}
      >
        {body}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className} style={{ outlineColor: theme.accent, color: theme.text }}>
      {body}
    </button>
  );
}

function MobileDock({
  theme,
  items,
  isActive,
  moreOpen,
  onMore,
  onNavigate,
}: {
  theme: SuiteTheme;
  items: SuiteNavItem[];
  isActive: (item: SuiteNavItem) => boolean;
  moreOpen: boolean;
  onMore: () => void;
  onNavigate: () => void;
}) {
  const alerts = useOrderAlerts();
  const { center, left, right } = splitDock(items);
  const CenterIcon = center?.icon;
  const centerActive = center ? isActive(center) : false;

  return (
    <nav
      className="suite-chrome md:hidden fixed inset-x-0 z-40 px-3 pointer-events-none"
      style={{ bottom: "max(0.7rem, env(safe-area-inset-bottom))" }}
      aria-label="Suite navigation"
    >
      <div className="pointer-events-auto relative mx-auto max-w-md">
        <div className="flex h-[78px] items-end rounded-[2rem] border border-black/[0.06] bg-white/95 px-1.5 pb-2 shadow-[0_16px_40px_rgba(28,20,16,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md">
          <div className="flex min-w-0 flex-1 items-end">
            {left.map((item) => (
              <DockSlot
                key={item.href}
                label={item.name}
                icon={item.icon}
                active={isActive(item)}
                theme={theme}
                href={item.href}
                onClick={onNavigate}
              />
            ))}
          </div>

          {center && CenterIcon ? (
            <Link
              href={center.href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={centerActive ? "page" : undefined}
              className="relative flex h-full w-[4.75rem] shrink-0 flex-col items-center justify-end pb-1 no-underline focus-visible:outline-none"
            >
              <span
                className="absolute left-1/2 top-0 flex h-[62px] w-[62px] -translate-x-1/2 -translate-y-[54%] items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
                style={{
                  background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, white 28%, ${theme.accent}), ${theme.accent})`,
                  color: theme.accentText,
                  boxShadow: `0 12px 22px color-mix(in srgb, ${theme.accent} 38%, transparent), 0 0 0 5px white`,
                }}
              >
                <CenterIcon className="h-7 w-7" strokeWidth={2.1} />
                {center.href.endsWith("/orders") && alerts.placedCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#C4622D] shadow-sm">
                    {alerts.placedCount}
                  </span>
                ) : center.soon ? (
                  <span
                    className="absolute -right-2 -top-1 rounded-full bg-white px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide shadow-sm"
                    style={{ color: theme.accent }}
                  >
                    Soon
                  </span>
                ) : null}
              </span>
              <span
                className="max-w-full truncate text-[10px] font-semibold leading-none"
                style={{ color: centerActive ? theme.accent : theme.text, opacity: centerActive ? 1 : 0.72 }}
              >
                {center.name}
              </span>
            </Link>
          ) : (
            <div className="w-[4.75rem] shrink-0" />
          )}

          <div className="flex min-w-0 flex-1 items-end">
            {right.map((item) => (
              <DockSlot
                key={item.href}
                label={item.name}
                icon={item.icon}
                active={isActive(item)}
                theme={theme}
                href={item.href}
                onClick={onNavigate}
              />
            ))}
            <DockSlot
              label="More"
              icon={MoreHorizontal}
              active={moreOpen}
              theme={theme}
              onClick={onMore}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}

export function SuiteShell({
  theme,
  items,
  place,
  children,
  showWaiterControl,
}: {
  theme: SuiteTheme;
  items: SuiteNavItem[];
  place?: SuitePlace | null;
  children: React.ReactNode;
  showWaiterControl?: boolean;
}) {
  return (
    <SuiteBackProvider>
      <SuiteShellFrame theme={theme} items={items} place={place} showWaiterControl={showWaiterControl}>
        {children}
      </SuiteShellFrame>
    </SuiteBackProvider>
  );
}

function SuiteShellFrame({
  theme,
  items,
  place,
  children,
  showWaiterControl: showWaiterControlProp,
}: {
  theme: SuiteTheme;
  items: SuiteNavItem[];
  place?: SuitePlace | null;
  children: React.ReactNode;
  showWaiterControl?: boolean;
}) {
  const pathname = usePathname();
  const alerts = useOrderAlerts();
  const { user, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [waiterOpen, setWaiterOpen] = useState(false);
  const suiteBack = useSuiteBackAction();
  const suiteHome = pathname.startsWith("/dashboard/restaurant")
    ? "/dashboard/restaurant"
    : pathname.startsWith("/dashboard/reviews")
      ? "/dashboard/reviews"
      : "/dashboard";
  const nested = pathname.startsWith(`${suiteHome}/`);
  const stepBack = Boolean(suiteBack?.active) || nested;
  const showWaiterControl =
    showWaiterControlProp ?? suiteHome === "/dashboard/restaurant";
  const waiterPending = alerts.waiterPendingCount > 0;

  const isActive = (item: SuiteNavItem) => {
    if (item.match?.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return true;
    }
    if (pathname === item.href) return true;
    if (item.href !== "/dashboard/reviews" && item.href !== "/dashboard/restaurant") {
      return pathname.startsWith(`${item.href}/`);
    }
    return false;
  };

  const activeItem = items.find(isActive);
  const mobileItems = items.filter((item) => item.mobile);
  const overflowItems = items.filter((item) => !item.mobile);

  const navLink = (item: SuiteNavItem) => {
    const Icon = item.icon;
    const active = isActive(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch={false}
        onClick={() => setMoreOpen(false)}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors no-underline"
        style={{
          background: active ? theme.accent : "transparent",
          color: active ? theme.accentText : theme.muted,
        }}
      >
        <Icon className="w-4 h-4" />
        <span className="truncate">{item.name}</span>
        {item.href.endsWith("/orders") && alerts.placedCount > 0 ? (
          <span className="ml-auto min-w-5 rounded-full bg-white px-1.5 text-center text-[10px] font-bold text-[#C4622D]">{alerts.placedCount}</span>
        ) : item.soon ? (
          <span className="ml-auto text-[10px] uppercase tracking-wide opacity-70">Soon</span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="suite-shell h-dvh flex overflow-hidden print:h-auto print:overflow-visible print:block" style={{ background: theme.background, color: theme.text }}>
      <aside
        className="suite-chrome relative hidden md:flex flex-col w-64 shrink-0 h-full border-r"
        style={{ background: theme.sidebar, borderColor: theme.sidebarBorder, color: "#F8F4EF" }}
      >
        {place ? <DiningSidebarMotif accent={theme.accent} /> : null}
        <div className="relative z-[1] px-4 pt-4 pb-4 border-b" style={{ borderColor: theme.sidebarBorder }}>
          <Link
            href="/dashboard"
            prefetch={false}
            className="inline-flex items-center gap-1.5 px-1 text-xs no-underline"
            style={{ color: theme.muted }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          {place ? (
            <Link
              href={place.href || suiteHome}
              prefetch={false}
              className="group relative mt-3 block overflow-hidden rounded-2xl px-3 py-3.5 ring-1 ring-white/12 no-underline transition hover:ring-white/25"
              style={{
                background:
                  "linear-gradient(145deg, color-mix(in srgb, " +
                  theme.accent +
                  " 28%, transparent), rgba(255,255,255,0.07) 48%, rgba(255,255,255,0.02))",
              }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full opacity-35 blur-2xl transition duration-500 group-hover:opacity-55"
                style={{ background: theme.accent }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-10 left-4 h-20 w-20 rounded-full opacity-20 blur-2xl"
                style={{ background: "#F0B429" }}
              />
              {/* steam over place card — speeds slightly on hover */}
              <svg
                aria-hidden
                className="suite-steam pointer-events-none absolute right-3 top-2 h-8 w-7 opacity-50 transition group-hover:opacity-80"
                viewBox="0 0 44 56"
                fill="none"
              >
                <path d="M10 50c0-9 7-11 7-20S10 19 10 10" stroke={theme.accent} strokeWidth="2.2" strokeLinecap="round" />
                <path d="M22 50c0-9 7-11 7-20S22 19 22 10" stroke={theme.accent} strokeWidth="2.2" strokeLinecap="round" />
                <path d="M34 50c0-9 7-11 7-20S34 19 34 10" stroke={theme.accent} strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <div className="relative flex items-center gap-3">
                <PlaceAvatar place={place} className="h-12 w-12 rounded-2xl ring-2 ring-white/20 shadow-lg" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: theme.accent }}>
                    {theme.eyebrow}
                  </p>
                  <p className="mt-0.5 truncate text-[15px] font-semibold leading-tight text-white">{place.name}</p>
                  <p className="mt-1 truncate text-xs" style={{ color: theme.muted }}>
                    {place.detail || "Your place"}
                  </p>
                </div>
              </div>
            </Link>
          ) : (
            <>
              <p className="mt-4 px-1 text-[11px] uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
                {theme.eyebrow}
              </p>
              <h1 className="mt-1 px-1 text-lg font-semibold text-white">{theme.title}</h1>
            </>
          )}
        </div>
        <nav className="relative z-[1] flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {(() => {
            const hasGroups = items.some((item) => item.group);
            if (!hasGroups) {
              return <div className="space-y-1">{items.map((item) => navLink(item))}</div>;
            }
            const order: string[] = [];
            const buckets = new Map<string, SuiteNavItem[]>();
            for (const item of items) {
              const key = item.group || "More";
              if (!buckets.has(key)) {
                buckets.set(key, []);
                order.push(key);
              }
              buckets.get(key)!.push(item);
            }
            return (
              <div className="space-y-4">
                {order.map((group) => (
                  <div key={group}>
                    <p
                      className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: theme.muted, opacity: 0.75 }}
                    >
                      {group}
                    </p>
                    <div className="space-y-0.5">{buckets.get(group)!.map((item) => navLink(item))}</div>
                  </div>
                ))}
              </div>
            );
          })()}
        </nav>
        <div className="relative z-[1] p-4 border-t" style={{ borderColor: theme.sidebarBorder }}>
          <p className="text-sm text-white truncate">{user?.displayName || "Account"}</p>
          <p className="text-xs truncate mb-3" style={{ color: theme.muted }}>{user?.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm cursor-pointer"
            style={{ borderColor: theme.sidebarBorder, color: "#F8F4EF", background: "transparent" }}
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <header
          className={`suite-chrome relative shrink-0 overflow-hidden border-b ${place ? "min-h-[3.5rem] sm:min-h-[4.25rem]" : "min-h-14"}`}
          style={{
            borderColor: place ? "#E8D9CC" : theme.sidebarBorder,
            background: place
              ? "linear-gradient(180deg, #FFFBF7 0%, #FBF6F0 72%, #F7F0E8 100%)"
              : "#ffffff",
          }}
        >
          {place ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-[min(52%,22rem)] opacity-90"
              style={{
                background:
                  "radial-gradient(ellipse 90% 120% at 100% 50%, color-mix(in srgb, " +
                  theme.accent +
                  " 14%, transparent), transparent 70%)",
              }}
            />
          ) : null}
          <div className="relative flex items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-5 sm:py-2.5 md:px-6 md:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
              {suiteBack?.active ? (
                <button
                  type="button"
                  onClick={suiteBack.run}
                  aria-label="Back"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8D9CC] bg-white/80 shadow-sm cursor-pointer transition hover:border-[#E0B896] hover:bg-white sm:h-10 sm:w-10 sm:rounded-2xl"
                  style={{ color: theme.accent }}
                >
                  <ArrowLeft className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" />
                </button>
              ) : (
                <Link
                  href={nested ? suiteHome : "/dashboard"}
                  aria-label="Back"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8D9CC] bg-white/80 shadow-sm no-underline transition hover:border-[#E0B896] hover:bg-white sm:h-10 sm:w-10 sm:rounded-2xl ${stepBack ? "" : "md:hidden"}`}
                  style={{ color: theme.accent }}
                >
                  <ArrowLeft className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" />
                </Link>
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={
                    place
                      ? "truncate text-[11px] font-semibold tracking-tight sm:text-xs"
                      : "truncate text-[9px] font-semibold uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.18em]"
                  }
                  style={{ color: place ? theme.accent : theme.text, opacity: place ? 0.95 : 0.5 }}
                >
                  {place?.name || theme.eyebrow}
                </p>
                <h2
                  className="mt-0.5 truncate text-[15px] font-bold tracking-tight sm:text-lg"
                  style={{ color: theme.text }}
                >
                  {activeItem?.name || theme.title}
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {showWaiterControl ? (
                <button
                  type="button"
                  onClick={() => {
                    // Same tap unlocks waiter autoplay (separate from live-order sound).
                    if (alerts.waiterSoundPreferred) alerts.enableWaiterSound();
                    setWaiterOpen(true);
                  }}
                  aria-label="Waiter requests"
                  className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold cursor-pointer shadow-sm transition sm:h-10 sm:w-auto sm:gap-1.5 sm:rounded-2xl sm:px-3.5 ${
                    waiterPending
                      ? "border-[#C4622D]/45 bg-[#FFF1E8] text-[#C4622D] animate-[waiterBadgePulse_1.6s_ease-in-out_infinite]"
                      : "border-[#E8D9CC] bg-white/90 text-[#1C1410] hover:border-[#E0B896] hover:bg-white"
                  }`}
                >
                  <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Waiter</span>
                  {waiterPending ? (
                    <span className="absolute -right-1 -top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-[#C4622D] px-1 text-[9px] font-bold leading-4 text-white sm:static sm:min-w-5 sm:px-1.5 sm:text-[10px] sm:leading-normal">
                      {alerts.waiterPendingCount}
                    </span>
                  ) : null}
                </button>
              ) : null}
              {place ? (
                <Link
                  href={place.href || suiteHome}
                  aria-label={`${place.name} profile`}
                  className="group flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E8D9CC] bg-white shadow-sm no-underline transition hover:border-[#E0B896] hover:shadow-md sm:h-auto sm:w-auto sm:max-w-[16rem] sm:gap-2 sm:rounded-2xl sm:py-1 sm:pl-1 sm:pr-3"
                >
                  <PlaceAvatar
                    place={place}
                    className="h-full w-full rounded-[0.4rem] sm:h-9 sm:w-9 sm:rounded-xl sm:ring-1 sm:ring-[#E8D9CC]"
                  />
                  <span className="hidden min-w-0 sm:block">
                    <span className="block max-w-[10rem] truncate text-sm font-bold leading-tight md:max-w-[14rem]" style={{ color: theme.text }}>
                      {place.name}
                    </span>
                    {place.detail ? (
                      <span className="mt-0.5 block max-w-[10rem] truncate text-[11px] leading-tight text-[#8A776C] md:max-w-[14rem]">
                        {place.detail}
                      </span>
                    ) : (
                      <span className="mt-0.5 block truncate text-[11px] leading-tight text-[#8A776C]">Profile</span>
                    )}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>
          {place ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E0B896]/70 to-transparent"
            />
          ) : null}
        </header>
        <main className="suite-shell-main flex-1 min-h-0 overflow-y-auto p-3 md:p-8 pb-32 md:pb-8 print:overflow-visible print:h-auto print:p-0">
          {children}
        </main>
      </div>

      <MobileDock
        theme={theme}
        items={mobileItems}
        isActive={isActive}
        moreOpen={moreOpen}
        onMore={() => setMoreOpen(true)}
        onNavigate={() => setMoreOpen(false)}
      />

      {showWaiterControl ? (
        <WaiterRequestsSheet open={waiterOpen} onClose={() => setWaiterOpen(false)} />
      ) : null}

      {moreOpen ? (
        <div className="suite-chrome md:hidden fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-black/40 border-none cursor-pointer"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
          />
          <div className="absolute bottom-0 inset-x-0 max-h-[80dvh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold" style={{ color: theme.text }}>More</p>
              <button type="button" onClick={() => setMoreOpen(false)} className="cursor-pointer border-none bg-transparent p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              {(() => {
                const order: string[] = [];
                const buckets = new Map<string, SuiteNavItem[]>();
                for (const item of overflowItems) {
                  const key = item.group || "";
                  if (!buckets.has(key)) {
                    buckets.set(key, []);
                    order.push(key);
                  }
                  buckets.get(key)!.push(item);
                }
                return order.map((group) => (
                  <div key={group || "more"}>
                    {group ? (
                      <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A776C]">
                        {group}
                      </p>
                    ) : null}
                    <div className="space-y-1">
                      {buckets.get(group)!.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            prefetch={false}
                            onClick={() => setMoreOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium no-underline"
                            style={{
                              color: theme.text,
                              background: isActive(item) ? theme.accent + "14" : "transparent",
                            }}
                          >
                            <Icon className="h-4 w-4" />
                            {item.name}
                            {item.soon ? (
                              <span className="ml-auto text-[10px] uppercase tracking-wide" style={{ color: theme.accent }}>
                                Soon
                              </span>
                            ) : null}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ));
              })()}
              <div className="space-y-1 border-t border-[#E7DDD2] pt-3">
                <Link
                  href="/dashboard"
                  prefetch={false}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium no-underline"
                  style={{ color: theme.text }}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Main dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-none bg-transparent px-3 py-3 text-sm"
                  style={{ color: theme.text }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
