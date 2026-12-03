import { MENU_I18N_LABELS, MENU_I18N_NATIVE_LABELS, isMenuLocaleCode, type MenuLocaleCode } from "@/lib/menu/i18n/locales";

export const HINGLISH = "hinglish";

export type SuggestionLanguage = {
  code: string;
  label: string;
  nativeLabel: string;
};

export function suggestionLanguageOptions(menuCodes: string[]): SuggestionLanguage[] {
  const codes = new Set<string>(["en"]);
  for (const code of menuCodes) {
    if (isMenuLocaleCode(code)) codes.add(code);
  }
  const list: SuggestionLanguage[] = [...codes].map((code) => ({
    code,
    label: MENU_I18N_LABELS[code as MenuLocaleCode] || code,
    nativeLabel: MENU_I18N_NATIVE_LABELS[code as MenuLocaleCode] || code,
  }));
  const english = list.findIndex((row) => row.code === "en");
  list.splice(english + 1, 0, { code: HINGLISH, label: "Hinglish", nativeLabel: "Hinglish" });
  return list;
}

export function isAllowedSuggestionLanguage(code: string, menuCodes: string[]) {
  const normalized = code.trim().toLowerCase();
  if (normalized === HINGLISH || normalized === "en") return true;
  return menuCodes.some((item) => item === normalized);
}

export function languageInstruction(code: string) {
  switch (code) {
    case "hi":
      return "Hindi in Devanagari script";
    case "hinglish":
      return "Hinglish: casual Hindi written in Latin letters mixed with simple English, the way a customer texts";
    case "mr":
      return "Marathi in Devanagari script";
    case "gu":
      return "Gujarati in Gujarati script";
    case "bn":
      return "Bengali in Bengali script";
    case "ta":
      return "Tamil in Tamil script";
    case "te":
      return "Telugu in Telugu script";
    default:
      return "natural English";
  }
}
