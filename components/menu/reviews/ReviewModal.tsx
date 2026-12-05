"use client";

import { AiSuggestionChips } from "@/components/menu/reviews/AiSuggestionChips";
import {
    DishesFinishedCelebration,
    DishSavedMoment,
    VisitCelebration,
} from "@/components/menu/reviews/ReviewCelebration";
import { ReviewStarPicker } from "@/components/menu/reviews/ReviewStarPicker";
import { ArrowRight, X } from "lucide-react";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type ReviewLine = {
  orderItemId: number;
  menuItemId?: number | null;
  name: string;
  variantLabel?: string | null;
  publicToken: string;
  rating?: number | null;
  feedback?: string | null;
  reviewed?: boolean;
};

type DishRequest = { scope: "dish"; lines: ReviewLine[]; index: number; finished?: boolean };

const ADVANCE_MS = 1500;

function lineDone(line: ReviewLine) {
  return Boolean(line.reviewed || line.rating);
}

/** Next dish still to rate. Skips go forward only; after a submit we also wrap back to earlier skipped dishes. */
function findNextDish(lines: ReviewLine[], from: number, wrap: boolean) {
  const after = lines.findIndex((line, index) => index > from && !lineDone(line));
  if (after >= 0 || !wrap) return after;
  return lines.findIndex((line, index) => index < from && !lineDone(line));
}
type OverallRequest = {
  scope: "overall";
  publicToken?: string | null;
  guestName?: string;
  guestPhone?: string;
  rating?: number | null;
  feedback?: string | null;
};

type ReviewRequest = DishRequest | OverallRequest;

type MenuReviewApi = {
  openDish?: (lines: ReviewLine[], index: number) => void;
  openOverall?: (request?: Omit<OverallRequest, "scope">) => void;
  dishReviewed: (orderItemId: number) => boolean;
  visitReviewed: boolean;
};

const MenuReviewContext = createContext<MenuReviewApi | null>(null);

export function useMenuReview() {
  return useContext(MenuReviewContext);
}

const DISH_STORE = "qj-reviewed-dishes";
const VISIT_STORE = "qj-reviewed-visits";

function readIds(key: string) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed.map(Number).filter((id) => Number.isFinite(id)) : [];
  } catch {
    return [];
  }
}

function rememberId(key: string, id: number) {
  const next = Array.from(new Set([...readIds(key), id]));
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* ignore private browsing */
  }
  return next;
}

let memorySessionKey = "";

/** Works on http://LAN and older browsers where crypto.randomUUID is missing. */
function makeSessionId() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* insecure context */
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function sessionKey() {
  const key = "qj-review-session";
  try {
    const existing = localStorage.getItem(key);
    // Legacy shared fallback blocked every later overall review for the restaurant.
    if (existing && existing !== "guest") return existing;
    const next = makeSessionId();
    localStorage.setItem(key, next);
    return next;
  } catch {
    if (!memorySessionKey) memorySessionKey = makeSessionId();
    return memorySessionKey;
  }
}

export function MenuReviewProvider({
  restaurantId,
  restaurantName,
  menuId,
  tableCode,
  itemReviews,
  overallReviews,
  aiSuggestions,
  language,
  children,
}: {
  restaurantId: number;
  restaurantName: string;
  menuId: number;
  tableCode?: string | null;
  itemReviews: boolean;
  overallReviews: boolean;
  aiSuggestions: boolean;
  language: string;
  children: React.ReactNode;
}) {
  const [request, setRequest] = useState<ReviewRequest | null>(null);
  const [reviewedDishIds, setReviewedDishIds] = useState<number[]>([]);
  const [visitReviewed, setVisitReviewed] = useState(false);

  useEffect(() => {
    setReviewedDishIds(readIds(DISH_STORE));
    setVisitReviewed(readIds(VISIT_STORE).includes(restaurantId));
  }, [restaurantId]);

  const markDish = useCallback((orderItemId: number) => {
    setReviewedDishIds(rememberId(DISH_STORE, orderItemId));
  }, []);

  const markVisit = useCallback(() => {
    rememberId(VISIT_STORE, restaurantId);
    setVisitReviewed(true);
  }, [restaurantId]);

  const api = useMemo<MenuReviewApi>(
    () => ({
      dishReviewed: (orderItemId) => reviewedDishIds.includes(orderItemId),
      visitReviewed,
      openDish: itemReviews
        ? (lines, index) => {
            if (!lines.length) return;
            const marked = lines.map((line) =>
              line.rating || reviewedDishIds.includes(line.orderItemId) ? { ...line, reviewed: true } : line,
            );
            setRequest({
              scope: "dish",
              lines: marked,
              index: Math.min(Math.max(index, 0), marked.length - 1),
            });
          }
        : undefined,
      openOverall: overallReviews
        ? (extra) => {
            setRequest({ scope: "overall", ...extra });
          }
        : undefined,
    }),
    [itemReviews, overallReviews, reviewedDishIds, visitReviewed],
  );

  return (
    <MenuReviewContext.Provider value={api}>
      {children}
      {request ? (
        <ReviewModal
          key={
            request.scope === "dish"
              ? request.finished
                ? "dish-finished"
                : `dish-${request.lines[request.index]?.orderItemId}`
              : `overall-${request.publicToken || "walk"}`
          }
          onFinish={() =>
            setRequest((current) => (current && current.scope === "dish" ? { ...current, finished: true } : current))
          }
          onRateVisit={
            overallReviews && !visitReviewed && request.scope === "dish"
              ? () => setRequest({ scope: "overall", publicToken: request.lines[0]?.publicToken })
              : undefined
          }
          request={request}
          restaurantId={restaurantId}
          restaurantName={restaurantName}
          menuId={menuId}
          tableCode={tableCode}
          aiSuggestions={aiSuggestions}
          language={language}
          alreadyVisited={visitReviewed || (request.scope === "overall" && Boolean(request.rating))}
          onClose={() => setRequest(null)}
          onSubmitted={(info) => {
            if (info.orderItemId) {
              markDish(info.orderItemId);
              setRequest((current) =>
                current && current.scope === "dish"
                  ? {
                      ...current,
                      lines: current.lines.map((row) =>
                        row.orderItemId === info.orderItemId
                          ? { ...row, rating: info.rating, feedback: info.feedback, reviewed: true }
                          : row,
                      ),
                    }
                  : current,
              );
              return;
            }
            markVisit();
            setRequest((current) =>
              current && current.scope === "overall" ? { ...current, rating: info.rating, feedback: info.feedback } : current,
            );
          }}
          onDishIndex={(index) =>
            setRequest((current) => (current && current.scope === "dish" ? { ...current, index } : current))
          }
        />
      ) : null}
    </MenuReviewContext.Provider>
  );
}

function ReviewModal({
  request,
  restaurantId,
  restaurantName,
  menuId,
  tableCode,
  aiSuggestions,
  language,
  alreadyVisited,
  onClose,
  onSubmitted,
  onDishIndex,
  onFinish,
  onRateVisit,
}: {
  onFinish: () => void;
  onRateVisit?: () => void;
  request: ReviewRequest;
  restaurantId: number;
  restaurantName: string;
  menuId: number;
  tableCode?: string | null;
  aiSuggestions: boolean;
  language: string;
  alreadyVisited: boolean;
  onClose: () => void;
  onSubmitted: (info: { orderItemId?: number; rating: number; feedback: string }) => void;
  onDishIndex: (index: number) => void;
}) {
  const line = request.scope === "dish" ? request.lines[request.index] : null;
  const locked =
    request.scope === "dish" ? Boolean(line?.reviewed || line?.rating) : alreadyVisited;
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [pack, setPack] = useState<{ suggestions: string[]; chips: string[] }>({ suggestions: [], chips: [] });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);

  const visitCelebrate = request.scope === "overall" && (done || alreadyVisited);
  const celebrating = (request.scope === "dish" && Boolean(request.finished)) || visitCelebrate;
  const title = celebrating
    ? request.scope === "dish"
      ? "All dishes rated"
      : "Thank you"
    : request.scope === "dish"
      ? line?.name || "Dish"
      : "Your visit";
  const subtitle = celebrating
    ? restaurantName
    : request.scope === "dish"
      ? line?.variantLabel || `Dish ${request.index + 1} of ${request.lines.length}`
      : restaurantName;
  const savedMessage =
    request.scope === "dish" ? "You have already reviewed this dish." : "You have already reviewed the restaurant.";

  const loadSuggestions = useCallback(
    async (nextRating: number) => {
      setLoading(true);
      try {
        const response = await fetch("/api/public/restaurant-reviews/suggestions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurantId,
            scope: request.scope,
            rating: nextRating,
            language,
            aiSuggestions,
            itemName: line?.name,
            variantLabel: line?.variantLabel,
          }),
        });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.suggestions)) {
          setPack({ suggestions: [], chips: [] });
        } else {
          setPack({ suggestions: data.suggestions, chips: data.chips || [] });
        }
      } catch {
        setPack({ suggestions: [], chips: [] });
      } finally {
        setLoading(false);
      }
    },
    [aiSuggestions, language, line?.name, line?.variantLabel, request.scope, restaurantId],
  );

  const chooseRating = (next: number) => {
    if (locked || done) return;
    setRating(next);
    setSelected([]);
    void loadSuggestions(next);
  };

  const togglePhrase = (phrase: string) => {
    setSelected((current) => (current.includes(phrase) ? current.filter((item) => item !== phrase) : [...current, phrase]));
    setNote((current) => {
      if (current.includes(phrase)) return current;
      return current.trim() ? `${current.trim()} ${phrase}` : phrase;
    });
  };

  const submit = async () => {
    if (!rating || locked) return;
    setConfirmLeave(false);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/public/restaurant-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: request.scope,
          restaurantId,
          menuId,
          tableCode,
          publicToken: request.scope === "dish" ? line?.publicToken : request.publicToken,
          orderItemId: line?.orderItemId,
          rating,
          feedback: note,
          selectedSuggestions: selected,
          suggestionLanguage: language,
          guestName: request.scope === "overall" ? request.guestName : undefined,
          guestPhone: request.scope === "overall" ? request.guestPhone : undefined,
          guestSessionKey: sessionKey(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.code === "ALREADY_REVIEWED") {
          // Mark as already done so the UI locks, but do not pretend a new review was created.
          onSubmitted({ orderItemId: line?.orderItemId, rating, feedback: note });
          if (request.scope === "dish") {
            const afterSave = request.lines.map((item, index) =>
              index === request.index ? { ...item, reviewed: true, rating } : item,
            );
            if (findNextDish(afterSave, request.index, true) < 0) {
              onFinish();
              return;
            }
          }
          setDone(true);
          return;
        }
        throw new Error(data.error || "Could not save this review.");
      }
      if (!data?.success && !data?.review) {
        throw new Error(data.error || "Could not save this review.");
      }
      onSubmitted({ orderItemId: line?.orderItemId, rating, feedback: note });
      if (request.scope === "dish") {
        const afterSave = request.lines.map((item, index) => (index === request.index ? { ...item, reviewed: true } : item));
        if (findNextDish(afterSave, request.index, true) < 0) {
          onFinish();
          return;
        }
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this review.");
    } finally {
      setSaving(false);
    }
  };

  const goNext = (wrap = false) => {
    if (request.scope !== "dish") return;
    const next = findNextDish(request.lines, request.index, wrap);
    if (next < 0) {
      onClose();
      return;
    }
    onDishIndex(next);
  };

  const advancedRef = useRef(false);
  const advanceRef = useRef<() => void>(() => undefined);
  advanceRef.current = () => {
    if (request.scope !== "dish" || advancedRef.current) return;
    advancedRef.current = true;
    const next = findNextDish(request.lines, request.index, true);
    if (next < 0) onFinish();
    else onDishIndex(next);
  };

  useEffect(() => {
    if (!done || request.scope !== "dish") return;
    const timer = window.setTimeout(() => advanceRef.current(), ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [done, request.scope]);

  const nextIndex = request.scope === "dish" ? findNextDish(request.lines, request.index, true) : -1;
  const finishedDish = request.scope === "dish" && Boolean(request.finished);
  const visitDone = request.scope === "overall" && done;

  const nextDish = () => {
    if (request.scope !== "dish") return;
    const unsubmitted = !locked && !done && rating > 0 && (note.trim().length > 0 || selected.length > 0);
    if (unsubmitted) {
      setConfirmLeave(true);
      return;
    }
    goNext(false);
  };

  const showLocked = locked && !done;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-[#FFFCFA] shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#F0E6DC] bg-[#FFFCFA] px-5 pb-3 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">{subtitle}</p>
            <h2 className="mt-1 text-xl font-semibold leading-tight tracking-tight text-[#1C1410]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E7DDD2] bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4${request.scope === "dish" && request.index > 0 && !finishedDish ? " qj-slide-in" : ""}`}>
        {finishedDish && request.scope === "dish" ? (
          <DishesFinishedCelebration
            restaurantName={restaurantName}
            dishes={request.lines
              .filter((item) => item.rating)
              .map((item) => ({ orderItemId: item.orderItemId, name: item.name, rating: item.rating as number }))}
            onRateVisit={onRateVisit}
            onClose={onClose}
          />
        ) : visitDone || (showLocked && request.scope === "overall") ? (
          <VisitCelebration restaurantName={restaurantName} rating={rating || Number(request.scope === "overall" ? request.rating : 0) || 0} onClose={onClose} />
        ) : done && request.scope === "dish" ? (
          <DishSavedMoment
            dishName={line?.name || "Dish"}
            rating={rating}
            nextName={nextIndex >= 0 ? request.lines[nextIndex]?.name : null}
            durationMs={ADVANCE_MS}
            onNext={() => advanceRef.current()}
          />
        ) : showLocked ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FFF4EC] px-4 py-3 text-sm font-semibold leading-relaxed text-[#1C1410]">
              {savedMessage}
            </div>
            {line?.rating ? <ReviewStarPicker value={line.rating} onChange={() => undefined} disabled /> : null}
            {request.scope === "dish" ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => (nextIndex >= 0 ? goNext(true) : onClose())}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-none bg-[#1C1410] px-5 text-sm font-semibold text-white"
                >
                  {nextIndex >= 0 ? "Next dish" : "Close"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <ReviewStarPicker value={rating} onChange={chooseRating} disabled={saving || done} />
            {rating ? (
              <div className="mt-4 space-y-3">
                <AiSuggestionChips
                  loading={loading}
                  suggestions={pack.suggestions}
                  chips={pack.chips}
                  selected={selected}
                  onToggle={done ? () => undefined : togglePhrase}
                />
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  maxLength={500}
                  readOnly={done}
                  placeholder="Add a note if you want"
                  className="w-full resize-none rounded-2xl border border-[#E7DDD2] bg-white px-3 py-2 text-sm text-[#1C1410] outline-none"
                />
                {error ? <p className="text-sm text-red-600">{error}</p> : null}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving || !rating}
                    onClick={() => void submit()}
                    className="h-12 flex-1 cursor-pointer rounded-full border-none bg-[#1C1410] text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving…" : "Submit"}
                  </button>
                  {request.scope === "dish" && request.lines.length > 1 ? (
                    <button
                      type="button"
                      onClick={nextDish}
                      className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E7DDD2] bg-white px-4 text-sm font-semibold text-[#1C1410]"
                    >
                      Next dish
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </>
        )}
        </div>

        {confirmLeave ? (
          <div className="absolute inset-0 z-10 flex items-end justify-center bg-[#1C1410]/45 p-4 sm:items-center">
            <div role="alertdialog" aria-modal="true" aria-labelledby="review-unsubmitted-title" className="w-full max-w-sm rounded-3xl bg-[#FFFCFA] p-5 shadow-2xl">
              <h3 id="review-unsubmitted-title" className="text-lg font-semibold text-[#1C1410]">
                Review not submitted
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5A50]">
                You have not submitted the review of this item. Please click Submit, then go to the next dish.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmLeave(false)}
                  className="h-11 flex-1 cursor-pointer rounded-full border border-[#E7DDD2] bg-white text-sm font-semibold text-[#1C1410]"
                >
                  Stay
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void submit()}
                  className="h-11 flex-1 cursor-pointer rounded-full border-none bg-[#C4622D] text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Submit"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
