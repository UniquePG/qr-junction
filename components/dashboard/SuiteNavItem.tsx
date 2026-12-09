"use client";

import Link from "next/link";
import { ChevronRight, Star, UtensilsCrossed } from "lucide-react";

type SuiteTheme = "restaurant" | "reviews";

export function SuiteNavItem({
  href,
  name,
  detail,
  theme,
  featured = false,
  onNavigate,
}: {
  href: string;
  name: string;
  detail: string;
  theme: SuiteTheme;
  featured?: boolean;
  onNavigate?: () => void;
}) {
  const reviews = theme === "reviews";
  const Icon = reviews ? Star : UtensilsCrossed;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 no-underline transition-colors ${
        featured
          ? "border-[#E8D5C4] bg-[#FFFBF7] hover:border-[#D4B49A] hover:bg-[#FFF8F1]"
          : reviews
            ? "border-slate-200/90 bg-white hover:border-[#E8D48A] hover:bg-[#FFFEF8]"
            : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          featured
            ? "bg-[#F3E5DA] text-[#9A4E28]"
            : reviews
              ? "bg-[#F7F0D4] text-[#8A6E18]"
              : "bg-[#EAF1FA] text-[#0046a1]"
        }`}
      >
        <Icon className={`h-4 w-4 ${reviews ? "fill-current" : ""}`} strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-semibold text-[#001B50]">{name}</span>
          {featured ? (
            <span className="shrink-0 rounded bg-[#001B50] px-1.5 py-px text-[8px] font-bold uppercase tracking-wider text-white">
              Flagship
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-slate-500">{detail}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" />
    </Link>
  );
}
