import { isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js";

/** Digits-only E.164 without `+` (e.g. India → `9198XXXXXXXX`). */
export function normalizePhone(raw: string) {
  const parsed = parsePhoneNumberFromString(String(raw || "").trim());
  if (parsed?.isValid()) {
    return parsed.number.replace(/\D/g, "");
  }

  let digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return digits;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return digits;
}

/** Variants to match legacy 10-digit India rows and new country-coded rows. */
export function phoneLookupVariants(raw: string) {
  const normalized = normalizePhone(raw);
  const variants = new Set<string>();
  if (normalized) variants.add(normalized);
  if (normalized.startsWith("91") && normalized.length === 12) {
    variants.add(normalized.slice(2));
  }
  const national = String(raw || "").replace(/\D/g, "");
  if (national.length === 10) {
    variants.add(national);
    variants.add(`91${national}`);
  }
  if (national.startsWith("91") && national.length === 12) {
    variants.add(national);
    variants.add(national.slice(2));
  }
  return [...variants];
}

export function isValidGuestPhone(raw: string) {
  const value = String(raw || "").trim();
  if (!value) return false;
  if (isValidPhoneNumber(value)) return true;
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return isValidPhoneNumber(`+91${digits}`);
  if (digits.startsWith("91") && digits.length === 12) return isValidPhoneNumber(`+${digits}`);
  return false;
}

/** E.164 with `+` for phone inputs (`+9198…`). */
export function toE164Input(raw: string) {
  const parsed = parsePhoneNumberFromString(String(raw || "").trim());
  if (parsed?.number) return parsed.number;
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  if (digits.length >= 11) return `+${digits}`;
  return digits ? `+${digits}` : "";
}

export function formatDisplayPhone(raw: string) {
  const parsed = parsePhoneNumberFromString(toE164Input(raw) || String(raw || ""));
  if (parsed) {
    try {
      return parsed.formatInternational();
    } catch {
      // fall through
    }
  }
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.startsWith("91") && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return String(raw || "").trim() || "—";
}
