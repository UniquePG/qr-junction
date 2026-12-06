export type SuggestionMode = "off" | "ai" | "manual";

export type CatalogItem = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  image: string | null;
  isVeg: boolean;
  isNonVeg: boolean;
  isVegan: boolean;
  isPopular: boolean;
  tags: string[];
  variants?: { label: string; price: number }[] | null;
};

export type AiCandidate = {
  id: number;
  confidence: number;
  reason: string;
};

export type GuestSuggestionItem = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  isVeg: boolean;
  isNonVeg: boolean;
  isVegan: boolean;
  reason: string | null;
  variants?: { label: string; price: number }[] | null;
};

export type GuestSuggestionPayload = {
  mode: SuggestionMode;
  items: GuestSuggestionItem[];
};

export const SUGGESTION_CONFIDENCE_FLOOR = 0.75;
export const SUGGESTION_UI_LIMIT = 3;
export const SUGGESTION_AI_CANDIDATE_LIMIT = 5;
export const SUGGESTION_CACHE_TTL_SEC = 45 * 60;
