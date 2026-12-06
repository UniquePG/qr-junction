/** Restaurant-wide QR stand / card design (tables + menu QR). */

export type QrCardBorderStyle = "none" | "thin" | "thick" | "double" | "dashed";

export type QrCardFrameId =
  | "plain"
  | "matte"
  | "gold_foil"
  | "chalkboard"
  | "kraft"
  | "linen";

export type QrCardThemeId =
  | "classic_stand"
  | "cafe_warm"
  | "fine_dining"
  | "fast_casual"
  | "bakery_soft"
  | "street_food"
  | "minimal_ink"
  | "match_menu";

export type QrLogoPreset =
  | "none"
  | "brand"
  | "wifi"
  | "google"
  | "facebook"
  | "instagram"
  | "star"
  | "coffee"
  | "fork_knife"
  | "chef_hat";

export type QrCardDesign = {
  themeId: QrCardThemeId;
  headline: string;
  showSubtitle: boolean;
  borderStyle: QrCardBorderStyle;
  borderColor: string;
  backgroundColor: string;
  accentColor: string;
  titleColor: string;
  subtitleColor: string;
  cornerRadius: number;
  cardFrameId: QrCardFrameId;
  fgColor: string;
  bgColor: string;
  logoUrl: string | null;
  logoPreset: QrLogoPreset;
};

/** Partial override stored on QRCode.customDesign.cardOverride */
export type QrCardDesignOverride = Partial<QrCardDesign>;

export type QrCardThemeMeta = {
  id: QrCardThemeId;
  name: string;
  description: string;
  design: QrCardDesign;
};

const CLASSIC: QrCardDesign = {
  themeId: "classic_stand",
  headline: "SCAN MENU",
  showSubtitle: true,
  borderStyle: "thin",
  borderColor: "#E7DDD2",
  backgroundColor: "#FFFFFF",
  accentColor: "#C4622D",
  titleColor: "#2A211C",
  subtitleColor: "#6B5A50",
  cornerRadius: 16,
  cardFrameId: "plain",
  fgColor: "#000000",
  bgColor: "#FFFFFF",
  logoUrl: null,
  logoPreset: "none",
};

export const QR_CARD_THEMES: QrCardThemeMeta[] = [
  {
    id: "classic_stand",
    name: "Classic Stand",
    description: "Cream card with copper Scan Menu — current print look.",
    design: CLASSIC,
  },
  {
    id: "cafe_warm",
    name: "Cafe Warm",
    description: "Soft cream and coffee-brown accents for cafes.",
    design: {
      ...CLASSIC,
      themeId: "cafe_warm",
      headline: "SCAN FOR MENU",
      borderColor: "#D4C4A8",
      backgroundColor: "#FBF7F0",
      accentColor: "#8B5A2B",
      titleColor: "#3C2A1E",
      subtitleColor: "#8A735A",
      cardFrameId: "kraft",
      fgColor: "#3C2A1E",
      logoPreset: "coffee",
    },
  },
  {
    id: "fine_dining",
    name: "Fine Dining",
    description: "Dark charcoal with gold accents.",
    design: {
      ...CLASSIC,
      themeId: "fine_dining",
      headline: "VIEW MENU",
      borderStyle: "thick",
      borderColor: "#C4A574",
      backgroundColor: "#1A1512",
      accentColor: "#C4A574",
      titleColor: "#F7F0E4",
      subtitleColor: "#A08B7C",
      cardFrameId: "gold_foil",
      fgColor: "#1A1512",
      bgColor: "#F7F0E4",
      logoPreset: "fork_knife",
    },
  },
  {
    id: "fast_casual",
    name: "Fast Casual",
    description: "Bold orange and black for quick-service brands.",
    design: {
      ...CLASSIC,
      themeId: "fast_casual",
      headline: "SCAN TO ORDER",
      borderStyle: "thick",
      borderColor: "#1C1410",
      backgroundColor: "#FFFFFF",
      accentColor: "#E85D04",
      titleColor: "#1C1410",
      subtitleColor: "#5C4A3F",
      cornerRadius: 12,
      cardFrameId: "matte",
      fgColor: "#1C1410",
      logoPreset: "fork_knife",
    },
  },
  {
    id: "bakery_soft",
    name: "Bakery Soft",
    description: "Blush tones for bakeries and dessert shops.",
    design: {
      ...CLASSIC,
      themeId: "bakery_soft",
      headline: "SCAN MENU",
      borderColor: "#E8C4C4",
      backgroundColor: "#FFF8F6",
      accentColor: "#C45C6A",
      titleColor: "#4A3035",
      subtitleColor: "#9A7A80",
      cardFrameId: "linen",
      fgColor: "#4A3035",
      logoPreset: "star",
    },
  },
  {
    id: "street_food",
    name: "Street Food",
    description: "Marigold and deep green energy.",
    design: {
      ...CLASSIC,
      themeId: "street_food",
      headline: "SCAN & EAT",
      borderStyle: "thick",
      borderColor: "#1B5E3B",
      backgroundColor: "#FFF8E7",
      accentColor: "#E8A317",
      titleColor: "#1B5E3B",
      subtitleColor: "#5A6B4A",
      cornerRadius: 14,
      cardFrameId: "matte",
      fgColor: "#1B5E3B",
      logoPreset: "fork_knife",
    },
  },
  {
    id: "minimal_ink",
    name: "Minimal Ink",
    description: "Clean black and white thin rule.",
    design: {
      ...CLASSIC,
      themeId: "minimal_ink",
      headline: "MENU",
      borderStyle: "thin",
      borderColor: "#111111",
      backgroundColor: "#FFFFFF",
      accentColor: "#111111",
      titleColor: "#111111",
      subtitleColor: "#666666",
      cornerRadius: 8,
      cardFrameId: "plain",
      fgColor: "#000000",
      bgColor: "#FFFFFF",
      logoPreset: "none",
    },
  },
  {
    id: "match_menu",
    name: "Match Menu Theme",
    description: "Accent colors derived from your digital menu theme.",
    design: {
      ...CLASSIC,
      themeId: "match_menu",
      headline: "SCAN MENU",
    },
  },
];

const MENU_THEME_ACCENTS: Record<string, Partial<QrCardDesign>> = {
  modern: {
    accentColor: "#C4622D",
    borderColor: "#E7DDD2",
    backgroundColor: "#FFFFFF",
    titleColor: "#2A211C",
    subtitleColor: "#6B5A50",
  },
  minimal: {
    accentColor: "#111111",
    borderColor: "#DDDDDD",
    backgroundColor: "#FFFFFF",
    titleColor: "#111111",
    subtitleColor: "#666666",
    borderStyle: "thin",
    cornerRadius: 8,
  },
  premium: {
    accentColor: "#C4A574",
    borderColor: "#C4A574",
    backgroundColor: "#1A1512",
    titleColor: "#F7F0E4",
    subtitleColor: "#A08B7C",
    borderStyle: "thick",
    cardFrameId: "gold_foil",
    fgColor: "#1A1512",
    bgColor: "#F7F0E4",
  },
  cafe: {
    accentColor: "#8B5A2B",
    borderColor: "#D4C4A8",
    backgroundColor: "#FBF7F0",
    titleColor: "#3C2A1E",
    subtitleColor: "#8A735A",
    cardFrameId: "kraft",
    logoPreset: "coffee",
    fgColor: "#3C2A1E",
  },
  "menu-book": {
    accentColor: "#8A3F1A",
    borderColor: "#C4A574",
    backgroundColor: "#F3EAD9",
    titleColor: "#1C1410",
    subtitleColor: "#6B5A50",
    cardFrameId: "linen",
    fgColor: "#1C1410",
    bgColor: "#F7F0E4",
  },
};

export function getDefaultQrCardDesign(): QrCardDesign {
  return { ...CLASSIC };
}

export function getThemeById(themeId: string | null | undefined): QrCardThemeMeta {
  return QR_CARD_THEMES.find((t) => t.id === themeId) || QR_CARD_THEMES[0];
}

export function designFromTheme(
  themeId: QrCardThemeId,
  menuTheme?: string | null,
): QrCardDesign {
  const base = { ...getThemeById(themeId).design };
  if (themeId === "match_menu" && menuTheme) {
    const accents = MENU_THEME_ACCENTS[menuTheme] || MENU_THEME_ACCENTS.modern;
    return { ...base, ...accents, themeId: "match_menu" };
  }
  return base;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

const BORDER_STYLES = new Set<QrCardBorderStyle>(["none", "thin", "thick", "double", "dashed"]);
const FRAME_IDS = new Set<QrCardFrameId>([
  "plain",
  "matte",
  "gold_foil",
  "chalkboard",
  "kraft",
  "linen",
]);
const LOGO_PRESETS = new Set<QrLogoPreset>([
  "none",
  "brand",
  "wifi",
  "google",
  "facebook",
  "instagram",
  "star",
  "coffee",
  "fork_knife",
  "chef_hat",
]);

/** Normalize unknown JSON into a full QrCardDesign. */
export function normalizeQrCardDesign(
  raw: unknown,
  menuTheme?: string | null,
): QrCardDesign {
  const defaults = getDefaultQrCardDesign();
  if (!isRecord(raw)) {
    return menuTheme ? designFromTheme("match_menu", menuTheme) : defaults;
  }

  const themeId = (
    typeof raw.themeId === "string" && QR_CARD_THEMES.some((t) => t.id === raw.themeId)
      ? raw.themeId
      : defaults.themeId
  ) as QrCardThemeId;

  const themed =
    themeId === "match_menu" ? designFromTheme("match_menu", menuTheme) : getThemeById(themeId).design;

  const borderStyle = BORDER_STYLES.has(raw.borderStyle as QrCardBorderStyle)
    ? (raw.borderStyle as QrCardBorderStyle)
    : themed.borderStyle;
  const cardFrameId = FRAME_IDS.has(raw.cardFrameId as QrCardFrameId)
    ? (raw.cardFrameId as QrCardFrameId)
    : themed.cardFrameId;
  const logoPreset = LOGO_PRESETS.has(raw.logoPreset as QrLogoPreset)
    ? (raw.logoPreset as QrLogoPreset)
    : themed.logoPreset;

  return {
    themeId,
    headline: asString(raw.headline, themed.headline).slice(0, 40),
    showSubtitle: asBool(raw.showSubtitle, themed.showSubtitle),
    borderStyle,
    borderColor: asString(raw.borderColor, themed.borderColor),
    backgroundColor: asString(raw.backgroundColor, themed.backgroundColor),
    accentColor: asString(raw.accentColor, themed.accentColor),
    titleColor: asString(raw.titleColor, themed.titleColor),
    subtitleColor: asString(raw.subtitleColor, themed.subtitleColor),
    cornerRadius: Math.max(0, Math.min(32, asNumber(raw.cornerRadius, themed.cornerRadius))),
    cardFrameId,
    fgColor: asString(raw.fgColor, themed.fgColor),
    bgColor: asString(raw.bgColor, themed.bgColor),
    logoUrl: typeof raw.logoUrl === "string" && raw.logoUrl.trim() ? raw.logoUrl.trim() : null,
    logoPreset,
  };
}

/** Merge restaurant default with optional per-QR override. */
export function resolveQrCardDesign(
  restaurantDesign: unknown,
  override: unknown,
  menuTheme?: string | null,
): QrCardDesign {
  const base = normalizeQrCardDesign(restaurantDesign, menuTheme);
  if (!isRecord(override)) return base;
  return normalizeQrCardDesign({ ...base, ...override }, menuTheme);
}

export function extractCardOverride(customDesign: unknown): QrCardDesignOverride | null {
  if (!isRecord(customDesign)) return null;
  const override = customDesign.cardOverride;
  if (!isRecord(override)) return null;
  return override as QrCardDesignOverride;
}

export function borderCss(style: QrCardBorderStyle, color: string): string {
  switch (style) {
    case "none":
      return "none";
    case "thick":
      return `3px solid ${color}`;
    case "double":
      return `4px double ${color}`;
    case "dashed":
      return `2px dashed ${color}`;
    case "thin":
    default:
      return `1px solid ${color}`;
  }
}

export function cardFrameClass(frameId: QrCardFrameId): string {
  switch (frameId) {
    case "matte":
      return "shadow-md";
    case "gold_foil":
      return "ring-1 ring-[#C4A574]/60 shadow-lg";
    case "chalkboard":
      return "shadow-inner";
    case "kraft":
      return "shadow-sm";
    case "linen":
      return "shadow-sm";
    case "plain":
    default:
      return "shadow-sm";
  }
}
