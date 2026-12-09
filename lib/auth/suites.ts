export type SuiteId = "PLATFORM" | "RESTAURANT" | "REVIEWS";

export const SUITE_SESSION_COOKIE = "qj_suite_session";

export const SUITE_PATHS: Record<SuiteId, string> = {
  PLATFORM: "/dashboard",
  RESTAURANT: "/dashboard/restaurant",
  REVIEWS: "/dashboard/reviews",
};

export const CHOOSE_SUITE_PATH = "/dashboard/choose-suite";
export const RESTAURANT_ONBOARDING_PATH = "/dashboard/onboarding/restaurant";

export function isSuiteId(value: unknown): value is SuiteId {
  return value === "PLATFORM" || value === "RESTAURANT" || value === "REVIEWS";
}

export function suitePath(suite: SuiteId): string {
  return SUITE_PATHS[suite];
}

export function parseSuiteCookie(raw: string | null | undefined): SuiteId | null {
  if (!raw) return null;
  const value = raw.trim().toUpperCase();
  return isSuiteId(value) ? value : null;
}

/** Paths that must never bounce back to the suite chooser. */
export function isSuiteFlowPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === CHOOSE_SUITE_PATH ||
    pathname.startsWith(`${CHOOSE_SUITE_PATH}/`) ||
    pathname === RESTAURANT_ONBOARDING_PATH ||
    pathname.startsWith("/dashboard/onboarding/")
  );
}

export type PostAuthUser = {
  defaultSuite?: SuiteId | null;
  restaurantAccess?: { kind?: string | null } | null;
};

/**
 * Where a verified non-admin user should land after auth.
 * Staff → restaurant. Default suite → that suite. Else choose-suite.
 */
export function postAuthDestination(user: PostAuthUser): string {
  if (user.restaurantAccess?.kind === "staff") {
    return SUITE_PATHS.RESTAURANT;
  }
  if (isSuiteId(user.defaultSuite)) {
    return suitePath(user.defaultSuite);
  }
  return CHOOSE_SUITE_PATH;
}

export function readBrowserSuiteSession(): SuiteId | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${SUITE_SESSION_COOKIE}=([^;]*)`));
  return parseSuiteCookie(match ? decodeURIComponent(match[1]) : null);
}

export function writeBrowserSuiteSession(suite: SuiteId | null) {
  if (typeof document === "undefined") return;
  if (!suite) {
    document.cookie = `${SUITE_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    return;
  }
  // Session cookie — cleared on browser close / logout.
  document.cookie = `${SUITE_SESSION_COOKIE}=${encodeURIComponent(suite)}; Path=/; SameSite=Lax`;
}
