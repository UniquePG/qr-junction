"use client";

/**
 * India-only mobile input (+91, 10 digits).
 * Use only inside the restaurant suite and guest customer menus.
 * For platform QR tools / global forms, use InternationalPhoneInput instead.
 */

import { useEffect, useState } from "react";
import "@/components/ui/phone-number-input.css";

export type PhoneTone = "light" | "book" | "nye" | "restaurant";
export type PhoneOutputFormat = "e164" | "digits";

/** Pull the India national number (max 10 digits) out of any stored phone value. */
export function toNationalPhone(raw: string): string {
  const text = String(raw || "").trim();
  if (!text) return "";

  if (text.startsWith("+91")) {
    return text.slice(3).replace(/\D/g, "").slice(0, 10);
  }

  const digits = text.replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("91") && digits.length >= 12) {
    return digits.slice(2, 12);
  }

  if (digits.startsWith("0") && digits.length === 11) {
    return digits.slice(1, 11);
  }

  return digits.slice(0, 10);
}

function formatOutput(national: string, format: PhoneOutputFormat) {
  const digits = national.replace(/\D/g, "").slice(0, 10);
  if (!digits) return "";
  return format === "digits" ? `91${digits}` : `+91${digits}`;
}

export function PhoneNumberInput({
  value,
  onChange,
  disabled,
  required,
  tone = "restaurant",
  outputFormat = "e164",
  id,
  name,
  placeholder = "10-digit mobile number",
  className = "",
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  required?: boolean;
  tone?: PhoneTone;
  /** `e164` → +91XXXXXXXXXX · `digits` → 91XXXXXXXXXX (for wa.me) */
  outputFormat?: PhoneOutputFormat;
  id?: string;
  name?: string;
  placeholder?: string;
  className?: string;
}) {
  const [national, setNational] = useState(() => toNationalPhone(value));

  useEffect(() => {
    setNational(toNationalPhone(value));
  }, [value]);

  const commit = (nextNational: string) => {
    const clean = nextNational.replace(/\D/g, "").slice(0, 10);
    setNational(clean);
    onChange(formatOutput(clean, outputFormat));
  };

  return (
    <div className={`PhoneNumberInput PhoneNumberInput--${tone} ${className}`.trim()}>
      <div className="PhoneInput">
        <div className="PhoneInputCountry PhoneInputCountry--fixed" aria-hidden="true">
          <span className="PhoneInputCountryIcon">
            <img
              alt=""
              className="PhoneInputCountryIconImg"
              src="https://purecatamphetamine.github.io/country-flag-icons/3x2/IN.svg"
            />
          </span>
          <span className="PhoneInputCountryCallingCode">+91</span>
        </div>
        <input
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="tel-national"
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          value={national}
          maxLength={10}
          onChange={(event) => {
            commit(event.target.value.replace(/\D/g, "").slice(0, 10));
          }}
          onPaste={(event) => {
            event.preventDefault();
            commit(toNationalPhone(event.clipboardData.getData("text")));
          }}
          className="PhoneInputInput"
          aria-label="Indian mobile number, 10 digits"
        />
      </div>
    </div>
  );
}
