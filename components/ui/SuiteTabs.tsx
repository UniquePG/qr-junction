"use client";

import type { ReactNode } from "react";

export type SuiteTabItem<T extends string = string> = {
  id: T;
  label: ReactNode;
  count?: number | string | null;
  disabled?: boolean;
};

type SuiteTabsProps<T extends string = string> = {
  items: SuiteTabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  size?: "sm" | "md";
  /** Stretch tabs evenly across the available width. */
  fullWidth?: boolean;
  /** Visual treatment. `solid` = dark active pill; `soft` = white active on warm track. */
  tone?: "solid" | "soft";
  className?: string;
  "aria-label"?: string;
};

export default function SuiteTabs<T extends string = string>({
  items,
  value,
  onChange,
  size = "md",
  fullWidth = false,
  tone = "solid",
  className = "",
  "aria-label": ariaLabel = "Sections",
}: SuiteTabsProps<T>) {
  const track =
    tone === "soft"
      ? "border-transparent bg-[#F3EBE3] shadow-none"
      : "border-[#E8D5C4] bg-white shadow-[0_4px_14px_rgba(28,20,16,0.04)]";

  const pad = size === "sm" ? "p-1" : "p-1.5";
  const btnPad = size === "sm" ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-sm sm:px-3.5";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`max-w-full overflow-x-auto rounded-2xl border ${track} ${pad} [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      <div className={`flex min-w-0 gap-1 ${fullWidth ? "w-full" : "w-max max-w-full"}`}>
        {items.map((item) => {
          const active = item.id === value;
          const activeClass =
            tone === "soft"
              ? "bg-white text-[#1C1410] shadow-sm"
              : "bg-[#1C1410] text-[#FFF8F1] shadow-sm";
          const idleClass =
            tone === "soft"
              ? "bg-transparent text-[#6B5A50] hover:text-[#1C1410]"
              : "bg-transparent text-[#6B5A50] hover:bg-[#F6F1EA] hover:text-[#1C1410]";

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={item.disabled}
              onClick={() => onChange(item.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-none font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4622D] disabled:cursor-not-allowed disabled:opacity-45 ${btnPad} ${
                fullWidth ? "min-w-0 flex-1" : ""
              } ${active ? activeClass : idleClass}`}
            >
              <span className={fullWidth ? "truncate" : "whitespace-nowrap"}>{item.label}</span>
              {item.count != null && item.count !== "" ? (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                    active
                      ? tone === "soft"
                        ? "bg-[#F3EBE3] text-[#1C1410]"
                        : "bg-white/18 text-white"
                      : "bg-[#F3E5DA] text-[#9A4E28]"
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
