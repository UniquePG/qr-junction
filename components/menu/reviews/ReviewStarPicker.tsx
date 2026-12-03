"use client";

import { useId } from "react";

const MOOD = ["", "Poor", "Fair", "Okay", "Good", "Loved it"];

const STAR_PATH =
  "M12 2.4c.3 0 .6.2.7.5l2.2 5.1 5.5.5c.6.1 1 .6.8 1.2-.1.3-.3.5-.6.7l-4.2 3.6 1.3 5.4c.1.6-.3 1.2-.9 1.3-.3.1-.6 0-.9-.2L12 17.6 7.1 20.5c-.5.3-1.2.2-1.5-.4-.1-.3-.1-.6 0-.9l1.3-5.4-4.2-3.6c-.5-.4-.6-1.1-.2-1.6.2-.2.5-.4.8-.4l5.5-.5 2.2-5.1c.1-.3.4-.5.7-.5Z";

export function GoldStar({ className = "h-6 w-6", filled = true }: { className?: string; filled?: boolean }) {
  const gradientId = `gs${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFE7A8" />
          <stop offset="42%" stopColor="#F0B429" />
          <stop offset="100%" stopColor="#C4622D" />
        </linearGradient>
      </defs>
      <path
        d={STAR_PATH}
        fill={filled ? `url(#${gradientId})` : "#FFF9F4"}
        stroke={filled ? "#A86A22" : "#E4CDB8"}
        strokeWidth={filled ? 0.6 : 1.15}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReviewStarPicker({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
}) {
  const gradientId = useId().replace(/:/g, "");

  return (
    <div className="space-y-3">
      <div
        className="flex items-center justify-center gap-1 rounded-[1.6rem] bg-gradient-to-b from-[#FFF8EF] to-[#FFF3E4] px-2 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
        role="radiogroup"
        aria-label="Star rating"
      >
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFE7A8" />
              <stop offset="42%" stopColor="#F0B429" />
              <stop offset="100%" stopColor="#C4622D" />
            </linearGradient>
          </defs>
        </svg>
        {[1, 2, 3, 4, 5].map((star) => {
          const on = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              disabled={disabled}
              onClick={() => onChange(star)}
              className={`flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-none bg-transparent transition duration-200 active:scale-95 disabled:cursor-default ${
                on ? "scale-105" : "hover:scale-105"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-10 w-10 transition duration-200 ${
                  on ? "drop-shadow-[0_6px_10px_rgba(196,98,45,0.35)]" : ""
                }`}
                aria-hidden="true"
              >
                <path
                  d={STAR_PATH}
                  fill={on ? `url(#${gradientId})` : "#FFF9F4"}
                  stroke={on ? "#A86A22" : "#E4CDB8"}
                  strokeWidth={on ? 0.6 : 1.15}
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          );
        })}
      </div>
      <p className="text-center text-[13px] font-semibold tracking-[0.16em] text-[#8A5A32] uppercase">
        {value ? MOOD[value] : "Tap a star"}
      </p>
    </div>
  );
}
