"use client";

import { useMemo } from "react";
import PhoneInput, { type Country, type Value } from "react-phone-number-input";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import "react-phone-number-input/style.css";
import "@/components/ui/international-phone-input.css";

export type InternationalPhoneTone = "slate" | "compact" | "dark";
export type InternationalPhoneOutputFormat = "e164" | "digits";

function toE164Value(raw: string): Value | undefined {
  const text = String(raw || "").trim();
  if (!text) return undefined;

  if (text.startsWith("+")) {
    const parsed = parsePhoneNumberFromString(text);
    return (parsed?.number || text) as Value;
  }

  const digits = text.replace(/\D/g, "");
  if (!digits) return undefined;

  const parsed = parsePhoneNumberFromString(`+${digits}`);
  return (parsed?.number || (`+${digits}` as Value)) as Value;
}

function formatOutput(next: Value | undefined, format: InternationalPhoneOutputFormat) {
  if (!next) return "";
  return format === "digits" ? next.replace(/\D/g, "") : next;
}

export function InternationalPhoneInput({
  value,
  onChange,
  disabled,
  required,
  tone = "slate",
  outputFormat = "e164",
  defaultCountry = "IN",
  id,
  name,
  placeholder = "Phone number",
  className = "",
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  required?: boolean;
  tone?: InternationalPhoneTone;
  /** `e164` → +XXXXXXXXXXX · `digits` → XXXXXXXXXXX (for wa.me) */
  outputFormat?: InternationalPhoneOutputFormat;
  defaultCountry?: Country;
  id?: string;
  name?: string;
  placeholder?: string;
  className?: string;
}) {
  const phoneValue = useMemo(() => toE164Value(value), [value]);

  return (
    <div className={`InternationalPhoneInput InternationalPhoneInput--${tone} ${className}`.trim()}>
      <PhoneInput
        international
        countryCallingCodeEditable={false}
        defaultCountry={defaultCountry}
        value={phoneValue}
        onChange={(next) => onChange(formatOutput(next, outputFormat))}
        disabled={disabled}
        numberInputProps={{
          id,
          name,
          required,
          placeholder,
          autoComplete: "tel",
        }}
      />
    </div>
  );
}
