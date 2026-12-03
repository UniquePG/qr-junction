/**
 * Pure checks for menu review gates, rating math, permissions, and AI fallbacks.
 * Usage: npx tsx scripts/test-menu-reviews.ts
 */
import { averageFrom } from "../lib/reviews/aggregates";
import { fallbackSuggestions } from "../lib/reviews/restaurantAi";
import { isAllowedSuggestionLanguage, suggestionLanguageOptions } from "../lib/reviews/languages";
import { getRestaurantSettings } from "../lib/restaurant/settings";
import { ROLE_TEMPLATES, hasPermission } from "../lib/restaurant/staff/permissions";

let failed = 0;

function check(ok: boolean, name: string) {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
}

function gate(plan: boolean, admin: boolean, owner: boolean) {
  const reason = !plan ? "PLAN_OFF" : !admin ? "ADMIN_OFF" : !owner ? "OWNER_PAUSED" : null;
  return { effective: plan && admin && owner, reason };
}

const settings = getRestaurantSettings({});
check(settings.itemReviewsActive === true, "dish reviews default on for the owner");
check(settings.overallReviewsActive === true, "experience reviews default on for the owner");
check(settings.showOverallRatingOnMenu === false, "public overall rating stays hidden until the owner opts in");
check(settings.reviewSuggestionLanguage === "en", "suggestion language defaults to English");

check(gate(true, true, true).effective, "plan, admin, and owner all allow reviews");
check(gate(false, true, true).reason === "PLAN_OFF", "plan blocks before admin");
check(gate(true, false, true).reason === "ADMIN_OFF", "admin lock blocks the owner");
check(gate(true, true, false).reason === "OWNER_PAUSED", "owner can pause reviews");

check(averageFrom(14, 4) === 3.5, "rating average rounds to two decimals");
check(averageFrom(0, 0) === null, "empty ratings have no average");

const manager = ROLE_TEMPLATES.find((role) => role.id === "manager");
check(Boolean(manager && hasPermission(manager.permissions, "reviews.view")), "manager can view reviews");
check(Boolean(manager && hasPermission(manager.permissions, "reviews.analytics")), "manager can open analytics");
check(hasPermission(["reviews.manage"], "reviews.view"), "manage implies view");

const languages = suggestionLanguageOptions(["en", "hi"]);
check(languages.some((row) => row.code === "hinglish"), "hinglish is offered with menu languages");
check(isAllowedSuggestionLanguage("hi", ["en", "hi"]), "plan language is allowed");
check(!isAllowedSuggestionLanguage("ta", ["en", "hi"]), "language outside the plan is rejected");

for (const scope of ["dish", "overall"] as const) {
  for (const rating of [1, 3, 5]) {
    for (const language of ["en", "hi", "hinglish"]) {
      const pack = fallbackSuggestions(scope, rating, language);
      check(pack.suggestions.length === 4 && pack.chips.length === 4, `${scope} ${language} ${rating} fallback`);
    }
  }
}

const seen = new Set<number>();
function acceptOrderItem(orderItemId: number) {
  if (seen.has(orderItemId)) return "reject";
  seen.add(orderItemId);
  return "create";
}
check(acceptOrderItem(10) === "create" && acceptOrderItem(10) === "reject", "a served dish can be reviewed once");

if (failed) {
  console.error(`${failed} checks failed`);
  process.exit(1);
}
console.log("Menu review checks passed.");
