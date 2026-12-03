"use client";

import { restaurantService } from "@/lib/api";
import { Loader2, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";

type ReviewRow = {
  id: number;
  rating: number;
  feedback: string;
  selectedSuggestions?: unknown;
  sentiment?: string | null;
  variantLabel?: string | null;
  tableNumber?: string | null;
  createdAt: string;
  order?: { publicId?: string | null };
  customer?: { name?: string | null } | null;
};

export function DishReviewsSidebar({
  itemId,
  onClose,
  onVisibility,
}: {
  itemId: number;
  onClose: () => void;
  onVisibility?: (show: boolean) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<{ name: string; showRatingOnMenu: boolean; ratingAvg: number | null; ratingCount: number } | null>(null);
  const [breakdown, setBreakdown] = useState<Array<{ star: number; count: number }>>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    restaurantService.itemReviews(itemId).then(async (res) => {
      const data = res.data || (await res.json().catch(() => null));
      if (cancelled) return;
      if (!res.ok) {
        toast.error(data?.error || "Could not load reviews.");
        setLoading(false);
        return;
      }
      setItem(data.item);
      setBreakdown(data.breakdown || []);
      setReviews(data.reviews || []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [itemId]);

  const toggle = async (next: boolean) => {
    setBusy(true);
    try {
      const res = await restaurantService.saveItem("PUT", { id: itemId, showRatingOnMenu: next });
      if (!res.ok) throw new Error("Could not update visibility.");
      setItem((current) => (current ? { ...current, showRatingOnMenu: next } : current));
      onVisibility?.(next);
      toast.success(next ? "Rating is visible on the menu." : "Rating is hidden from the menu.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update visibility.");
    } finally {
      setBusy(false);
    }
  };

  const max = Math.max(1, ...breakdown.map((row) => row.count));

  return (
    <div className="fixed inset-0 z-[80]">
      <button type="button" aria-label="Close reviews" className="absolute inset-0 border-none bg-[#1C1410]/40" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col bg-[#FFFCFA] shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-[#E7DDD2] px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A7366]">Dish reviews</p>
            <h2 className="mt-1 text-lg font-semibold text-[#1C1410]">{item?.name || "Dish"}</h2>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-[#F6F1EA]">
            <X className="h-4 w-4" />
          </button>
        </header>
        {loading || !item ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#C4622D]" />
          </div>
        ) : (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="flex items-center gap-1 text-3xl font-semibold text-[#1C1410]">
                  <Star className="h-6 w-6 fill-[#C4622D] text-[#C4622D]" />
                  {item.ratingAvg ? Number(item.ratingAvg).toFixed(1) : "–"}
                </p>
                <p className="text-xs text-[#6B5A50]">{item.ratingCount} ratings</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1C1410]">
                <input
                  type="checkbox"
                  checked={item.showRatingOnMenu}
                  disabled={busy}
                  onChange={(event) => void toggle(event.target.checked)}
                />
                Show on guest menu
              </label>
            </div>
            <div className="space-y-1.5">
              {[...breakdown].reverse().map((row) => (
                <div key={row.star} className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2 text-xs text-[#6B5A50]">
                  <span>{row.star}★</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-[#F0E8DF]">
                    <span className="block h-full bg-[#C4622D]" style={{ width: `${(row.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right">{row.count}</span>
                </div>
              ))}
            </div>
            <ul className="space-y-3">
              {reviews.length === 0 ? <li className="text-sm text-[#6B5A50]">No dish reviews yet.</li> : null}
              {reviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-[#E7DDD2] bg-white p-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8A7366]">
                    <span className="font-semibold text-[#C4622D]">{"★".repeat(review.rating)}</span>
                    <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#1C1410]">{review.feedback || "Rated without a note."}</p>
                  <p className="mt-1 text-[11px] text-[#8A7366]">
                    {[review.customer?.name, review.variantLabel, review.tableNumber, review.order?.publicId].filter(Boolean).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
