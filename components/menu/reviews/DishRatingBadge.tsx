"use client";

import { Star } from "lucide-react";

export function DishRatingBadge({
  rating,
  count,
  className = "",
}: {
  rating?: number | null;
  count?: number;
  className?: string;
}) {
  if (!rating || !count) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 ${className}`}
    >
      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
      {Number(rating).toFixed(1)}
      <span className="font-medium text-amber-700/80">({count})</span>
    </span>
  );
}
