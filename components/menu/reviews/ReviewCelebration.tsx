"use client";

import React, { useId } from "react";
import { ArrowRight, Check } from "lucide-react";
import { GoldStar } from "@/components/menu/reviews/ReviewStarPicker";

const CONFETTI_COLORS = ["#F0B429", "#C4622D", "#FFE7A8", "#1C1410", "#E4CDB8", "#D98A4B"];

const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  x: `${((i * 53) % 90) - 45}px`,
  y: `${230 + ((i * 29) % 140)}px`,
  r: `${360 + ((i * 71) % 540)}deg`,
  delay: `${(i % 10) * 0.07}s`,
  duration: `${1.9 + (i % 5) * 0.25}s`,
  w: `${6 + (i % 3) * 2}px`,
  h: `${10 + (i % 4) * 3}px`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

const SPARKLES = [
  { top: "6%", left: "8%", size: 14, delay: "0.4s" },
  { top: "14%", left: "86%", size: 18, delay: "0.9s" },
  { top: "62%", left: "2%", size: 12, delay: "1.2s" },
  { top: "70%", left: "92%", size: 14, delay: "0.2s" },
  { top: "-4%", left: "58%", size: 10, delay: "1.5s" },
];

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden" aria-hidden="true">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className="qj-confetti"
          style={
            {
              "--qj-left": piece.left,
              "--qj-x": piece.x,
              "--qj-y": piece.y,
              "--qj-r": piece.r,
              "--qj-delay": piece.delay,
              "--qj-d": piece.duration,
              "--qj-w": piece.w,
              "--qj-h": piece.h,
              "--qj-c": piece.color,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Sparkle({ top, left, size, delay }: { top: string; left: string; size: number; delay: string }) {
  return (
    <span className="qj-sparkle" style={{ top, left, width: size, height: size, "--qj-delay": delay } as React.CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size} height={size}>
        <path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0Z" fill="#F0B429" />
      </svg>
    </span>
  );
}

/** Gold seal: ring draws itself, then a star pops in with a soft halo. */
function Seal({ size = 112, check = false }: { size?: number; check?: boolean }) {
  const gradientId = `seal${useId().replace(/:/g, "")}`;
  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: size, height: size }}>
      <span className="qj-halo absolute inset-2 rounded-full bg-[#F0B429]/35" aria-hidden="true" />
      <svg viewBox="0 0 108 108" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE7A8" />
            <stop offset="50%" stopColor="#F0B429" />
            <stop offset="100%" stopColor="#C4622D" />
          </linearGradient>
        </defs>
        <circle cx="54" cy="54" r="48" fill="#FFF8EF" stroke="#F3E3CF" strokeWidth="2" />
        <circle
          cx="54"
          cy="54"
          r="48"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="5"
          strokeLinecap="round"
          className="qj-ring-draw"
        />
      </svg>
      <div className="qj-badge-pop relative" style={{ animationDelay: "0.45s" }}>
        {check ? (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#F0B429] to-[#C4622D] text-white shadow-[0_8px_18px_rgba(196,98,45,0.35)]">
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
        ) : (
          <GoldStar className="h-14 w-14 drop-shadow-[0_8px_14px_rgba(196,98,45,0.4)]" />
        )}
      </div>
    </div>
  );
}

function PoppingStars({ rating, size = "h-8 w-8", start = 1.0 }: { rating: number; size?: string; start?: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="qj-star-pop" style={{ "--qj-delay": `${start + star * 0.12}s` } as React.CSSProperties}>
          <GoldStar className={size} filled={star <= rating} />
        </span>
      ))}
    </div>
  );
}

/** Short moment after one dish is saved, before sliding to the next dish. */
export function DishSavedMoment({
  dishName,
  rating,
  nextName,
  durationMs,
  onNext,
}: {
  dishName: string;
  rating: number;
  nextName?: string | null;
  durationMs: number;
  onNext: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFF8EF] to-[#FFF3E4] px-5 pb-5 pt-6 text-center" role="status">
      <Sparkle top="10%" left="6%" size={12} delay="0.2s" />
      <Sparkle top="16%" left="90%" size={16} delay="0.7s" />
      <Seal size={88} check />
      <p className="qj-rise mt-3 text-lg font-semibold tracking-tight text-[#1C1410]" style={{ "--qj-delay": "0.5s" } as React.CSSProperties}>
        {dishName} rated
      </p>
      <div className="mt-2">
        <PoppingStars rating={rating} size="h-7 w-7" start={0.55} />
      </div>
      <p className="qj-rise mt-3 text-[13px] text-[#6B5A50]" style={{ "--qj-delay": "1s" } as React.CSSProperties}>
        {nextName ? (
          <>
            Next up: <span className="font-semibold text-[#1C1410]">{nextName}</span>
          </>
        ) : (
          "Wrapping up your review…"
        )}
      </p>
      <div className="mx-auto mt-4 h-1 w-32 overflow-hidden rounded-full bg-[#F0E2CF]">
        <div
          className="menu-welcome-progress h-full rounded-full bg-gradient-to-r from-[#F0B429] to-[#C4622D]"
          style={{ animationDuration: `${durationMs}ms` }}
        />
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-none bg-[#1C1410] px-5 text-sm font-semibold text-white"
        >
          {nextName ? "Next dish" : "Finish"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

type FinishedDish = { orderItemId: number; name: string; rating: number };

/** Big finish after every dish of an order has been rated. */
export function DishesFinishedCelebration({
  restaurantName,
  dishes,
  onRateVisit,
  onClose,
}: {
  restaurantName: string;
  dishes: FinishedDish[];
  onRateVisit?: () => void;
  onClose: () => void;
}) {
  const average = dishes.length ? dishes.reduce((sum, dish) => sum + dish.rating, 0) / dishes.length : 0;
  const rounded = Math.round(average);
  return (
    <div className="relative overflow-hidden rounded-3xl pb-1 text-center" role="status">
      <Confetti />
      {SPARKLES.map((sparkle, index) => (
        <Sparkle key={index} {...sparkle} />
      ))}
      <div className="pt-4">
        <Seal />
      </div>
      <h3 className="qj-rise mt-4 text-2xl font-semibold tracking-tight text-[#1C1410]" style={{ "--qj-delay": "0.7s" } as React.CSSProperties}>
        You rated every dish
      </h3>
      <p className="qj-rise mx-auto mt-1.5 max-w-[17rem] text-sm leading-relaxed text-[#6B5A50]" style={{ "--qj-delay": "0.85s" } as React.CSSProperties}>
        Thank you. Your honest taste helps {restaurantName} keep the menu sharp.
      </p>
      <div className="mt-4">
        <PoppingStars rating={rounded} size="h-8 w-8" start={0.9} />
        <p className="qj-rise mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A5A32]" style={{ "--qj-delay": "1.6s" } as React.CSSProperties}>
          Your average {average.toFixed(1)} · {dishes.length} dish{dishes.length === 1 ? "" : "es"}
        </p>
      </div>
      <ul className="mt-5 space-y-2 text-left">
        {dishes.map((dish, index) => (
          <li
            key={dish.orderItemId}
            className="qj-rise flex items-center justify-between gap-3 rounded-2xl border border-[#F0E2CF] bg-white px-3.5 py-2.5"
            style={{ "--qj-delay": `${1.2 + index * 0.1}s` } as React.CSSProperties}
          >
            <span className="min-w-0 truncate text-sm font-semibold text-[#1C1410]">{dish.name}</span>
            <span className="flex shrink-0 items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <GoldStar key={star} className="h-4 w-4" filled={star <= dish.rating} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="qj-rise mt-5 space-y-2" style={{ "--qj-delay": `${1.4 + dishes.length * 0.1}s` } as React.CSSProperties}>
        {onRateVisit ? (
          <button
            type="button"
            onClick={onRateVisit}
            className="qj-shine relative h-12 w-full cursor-pointer overflow-hidden rounded-full border-none bg-[#1C1410] text-sm font-semibold text-white"
          >
            Now rate your dining experience
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className={`h-12 w-full cursor-pointer rounded-full text-sm font-semibold ${
            onRateVisit ? "border border-[#E7DDD2] bg-white text-[#1C1410]" : "qj-shine relative overflow-hidden border-none bg-[#1C1410] text-white"
          }`}
        >
          Back to menu
        </button>
      </div>
    </div>
  );
}

function visitHeadline(rating: number) {
  if (rating >= 5) return "You made our day";
  if (rating >= 4) return "Thank you, we are delighted";
  if (rating >= 3) return "Thank you for being honest";
  if (rating > 0) return "Thank you for telling us";
  return "Thank you";
}

function visitSubline(rating: number, restaurantName: string) {
  if (rating >= 4) return `We loved having you at ${restaurantName}. Your table will be ready whenever you are back.`;
  if (rating >= 3) return `${restaurantName} reads every word and will work on making the next visit better.`;
  if (rating > 0) return `We are sorry it fell short. The ${restaurantName} team will read your note and make it right.`;
  return `You have already shared your dining experience with ${restaurantName}.`;
}

/** Finish moment for the overall dining experience review. */
export function VisitCelebration({
  restaurantName,
  rating,
  onClose,
}: {
  restaurantName: string;
  rating: number;
  onClose: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl pb-1 text-center" role="status">
      {rating >= 4 ? <Confetti /> : null}
      {SPARKLES.map((sparkle, index) => (
        <Sparkle key={index} {...sparkle} />
      ))}
      <div className="pt-4">
        <Seal />
      </div>
      <h3 className="qj-rise mt-4 text-2xl font-semibold tracking-tight text-[#1C1410]" style={{ "--qj-delay": "0.7s" } as React.CSSProperties}>
        {visitHeadline(rating)}
      </h3>
      <p className="qj-rise mx-auto mt-1.5 max-w-[18rem] text-sm leading-relaxed text-[#6B5A50]" style={{ "--qj-delay": "0.85s" } as React.CSSProperties}>
        {visitSubline(rating, restaurantName)}
      </p>
      {rating > 0 ? (
        <div className="mt-5">
          <PoppingStars rating={rating} size="h-9 w-9" start={0.9} />
        </div>
      ) : null}
      <p className="qj-rise mt-5 inline-flex items-center gap-2 rounded-full bg-[#FFF4EC] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A5A32]" style={{ "--qj-delay": "1.7s" } as React.CSSProperties}>
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
        Dining experience reviewed
      </p>
      <button
        type="button"
        onClick={onClose}
        className="qj-shine qj-rise relative mt-5 h-12 w-full cursor-pointer overflow-hidden rounded-full border-none bg-[#1C1410] text-sm font-semibold text-white"
        style={{ "--qj-delay": "1.9s" } as React.CSSProperties}
      >
        Back to menu
      </button>
    </div>
  );
}
