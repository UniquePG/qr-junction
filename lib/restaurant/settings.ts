export type RestaurantSettings = {
  digitalBill?: boolean;
  orderSound?: boolean;
  /** Separate chime for call-waiter requests (not live orders). */
  waiterSound?: boolean;
  /** Owner ops switch. Missing/undefined means accepting (production-safe default). */
  acceptingOrders?: boolean;
  /** Owner ops switch for call waiter. Missing/undefined means on. */
  callWaiter?: boolean;
  /** Owner switch for dish reviews. Missing/undefined means on once unlocked. */
  itemReviewsActive?: boolean;
  /** Owner switch for overall experience reviews. Missing/undefined means on once unlocked. */
  overallReviewsActive?: boolean;
  /** Owner switch for dish pairing suggestions. Missing/undefined means on once unlocked. */
  menuItemSuggestionsActive?: boolean;
  /** Show the restaurant's overall star average on the public menu. */
  showOverallRatingOnMenu?: boolean;
  /** Language used for AI review phrases. Menu locale code or "hinglish". */
  reviewSuggestionLanguage?: string;
};

const BOOLEAN_KEYS = new Set([
  "digitalBill",
  "orderSound",
  "waiterSound",
  "acceptingOrders",
  "callWaiter",
  "itemReviewsActive",
  "overallReviewsActive",
  "menuItemSuggestionsActive",
  "showOverallRatingOnMenu",
]);

const KNOWN_KEYS = new Set([...BOOLEAN_KEYS, "reviewSuggestionLanguage"]);

export function getRestaurantSettings(raw: unknown): Required<RestaurantSettings> {
  const source =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    digitalBill: source.digitalBill === true,
    orderSound: source.orderSound === true,
    waiterSound: source.waiterSound === true,
    // Default ON when unset so existing restaurants keep accepting orders.
    acceptingOrders: source.acceptingOrders !== false,
    callWaiter: source.callWaiter !== false,
    itemReviewsActive: source.itemReviewsActive !== false,
    overallReviewsActive: source.overallReviewsActive !== false,
    menuItemSuggestionsActive: source.menuItemSuggestionsActive !== false,
    showOverallRatingOnMenu: source.showOverallRatingOnMenu === true,
    reviewSuggestionLanguage:
      typeof source.reviewSuggestionLanguage === "string" && source.reviewSuggestionLanguage.trim()
        ? source.reviewSuggestionLanguage.trim().toLowerCase()
        : "en",
  };
}

export function mergeRestaurantSettings(
  raw: unknown,
  patch: Partial<RestaurantSettings>,
): RestaurantSettings {
  const current = getRestaurantSettings(raw);
  const next: RestaurantSettings = { ...current };

  for (const [key, value] of Object.entries(patch)) {
    if (!KNOWN_KEYS.has(key)) continue;
    if (key === "reviewSuggestionLanguage") {
      if (typeof value === "string" && value.trim()) {
        next.reviewSuggestionLanguage = value.trim().toLowerCase();
      }
      continue;
    }
    if (typeof value !== "boolean") continue;
    (next as Record<string, boolean>)[key] = value;
  }

  return next;
}

export function isKnownSettingsKey(key: string): key is keyof RestaurantSettings {
  return KNOWN_KEYS.has(key);
}
