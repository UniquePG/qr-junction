import { restaurantService } from "@/lib/api";
import {
  RESTAURANT_ONBOARDING_PATH,
  SUITE_PATHS,
  type SuiteId,
} from "@/lib/auth/suites";

/** Resolve where Continue should land after a suite pick. */
export async function resolveSuiteDestination(suite: SuiteId): Promise<string> {
  if (suite !== "RESTAURANT") {
    return SUITE_PATHS[suite];
  }

  try {
    const res = await restaurantService.getProfile({ fields: "shell" });
    if (!res.ok) {
      // No restaurant context yet → onboarding.
      if (res.status === 404) return RESTAURANT_ONBOARDING_PATH;
      const data = await res.json().catch(() => null);
      if (data?.restaurant == null) return RESTAURANT_ONBOARDING_PATH;
    } else {
      const data = await res.json().catch(() => null);
      if (!data?.restaurant) return RESTAURANT_ONBOARDING_PATH;
    }
  } catch {
    return RESTAURANT_ONBOARDING_PATH;
  }

  return SUITE_PATHS.RESTAURANT;
}
