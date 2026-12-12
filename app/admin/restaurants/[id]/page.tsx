"use client";

import { AdminCard, AdminLink, AdminLoading, AdminTable } from "@/components/admin/AdminUI";
import { adminService } from "@/lib/api";
import { ApiError } from "@/lib/api/types";
import { useParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

function unlockErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    const body = (error.data || {}) as {
      error?: string;
      message?: string;
      feature?: string;
    };
    if (body.error === "plan_limit" || error.status === 402) {
      return (
        body.message ||
        "This plan does not include that feature. Grant an override on the owner's plan first."
      );
    }
    return body.message || error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default function AdminRestaurantDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const savingRef = useRef(false);

  useEffect(() => {
    adminService
      .restaurant(params.id)
      .then(setData)
      .catch(() => setLoadError("Restaurant not found."));
  }, [params.id]);

  const runUnlock = async (
    key: string,
    action: () => Promise<any>,
    apply: (next: any) => void,
    fallback: string,
  ) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSavingKey(key);
    setActionError("");
    try {
      const next = await action();
      apply(next);
    } catch (error) {
      setActionError(unlockErrorMessage(error, fallback));
    } finally {
      savingRef.current = false;
      setSavingKey(null);
    }
  };

  const isSaving = (key: string) => savingKey === key;
  const anySaving = savingKey !== null;

  if (loadError) return <p className="text-sm text-slate-500">{loadError}</p>;
  if (!data?.restaurant) return <AdminLoading />;
  const restaurant = data.restaurant;

  return (
    <div className="space-y-6">
      <div>
        <AdminLink href="/admin/restaurants">Back to restaurants</AdminLink>
        <h1 className="text-2xl font-black text-[#001B50] mt-2">{restaurant.name}</h1>
        <p className="text-sm text-slate-500">
          Owner <AdminLink href={`/admin/users/${restaurant.user.id}`}>{restaurant.user.email}</AdminLink> · {restaurant.scans} scans · {restaurant.currency}
        </p>
        {restaurant.description ? <p className="text-sm text-slate-600 mt-2">{restaurant.description}</p> : null}
      </div>

      {actionError ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">Could not update unlock</p>
          <p className="mt-1 leading-relaxed">{actionError}</p>
          <p className="mt-2 text-xs text-amber-800/80">
            Grant the feature on{" "}
            <AdminLink href={`/admin/users/${restaurant.user.id}/plan`}>
              this owner&apos;s plan / overrides
            </AdminLink>
            , then try unlocking again.
          </p>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="mt-3 cursor-pointer border-none bg-transparent p-0 text-xs font-semibold text-amber-900 underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <AdminCard title="Table ordering unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.orderingEnabled
                ? "Live ordering is unlocked. The restaurant owner can still pause acceptance from Settings (off days / kitchen closed)."
                : "Ordering is locked. Guests browse only. The owner cannot manage acceptance until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the restaurant.ordering plan feature (or an override). Owner pause does not change this admin unlock.
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "ordering",
                () => adminService.setOrdering(params.id, !restaurant.orderingEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: { ...current.restaurant, orderingEnabled: next.restaurant.orderingEnabled },
                  })),
                "Could not update ordering.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.orderingEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("ordering")
              ? "Saving…"
              : restaurant.orderingEnabled
                ? "Lock ordering"
                : "Unlock ordering"}
          </button>
        </div>
      </AdminCard>

      <AdminCard title="Home delivery unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.deliveryEnabled
                ? "Home delivery is unlocked. The owner can enable the channel, fees, and share QR from Delivery settings."
                : "Home delivery is locked. Guests cannot place delivery orders until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the plan feature “Home delivery QR & orders” (`restaurant.delivery`) or an override. Separate from dine-in ordering. Toggle that feature under Admin → Plans.
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "delivery",
                () => adminService.setDelivery(params.id, !restaurant.deliveryEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: { ...current.restaurant, deliveryEnabled: next.restaurant.deliveryEnabled },
                  })),
                "Could not update delivery.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.deliveryEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("delivery")
              ? "Saving…"
              : restaurant.deliveryEnabled
                ? "Lock delivery"
                : "Unlock delivery"}
          </button>
        </div>
      </AdminCard>

      <AdminCard title="Call waiter unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.callWaiterEnabled
                ? "Call waiter is unlocked. The owner can still turn it off from Settings."
                : "Call waiter is locked. Guests will not see the button until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the restaurant.call_waiter plan feature (or an override).
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "callWaiter",
                () => adminService.setCallWaiter(params.id, !restaurant.callWaiterEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: {
                      ...current.restaurant,
                      callWaiterEnabled: next.restaurant.callWaiterEnabled,
                    },
                  })),
                "Could not update call waiter.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.callWaiterEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("callWaiter")
              ? "Saving…"
              : restaurant.callWaiterEnabled
                ? "Lock call waiter"
                : "Unlock call waiter"}
          </button>
        </div>
      </AdminCard>

      <AdminCard title="Dish reviews unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.itemReviewsEnabled
                ? "Dish reviews are unlocked. The owner can still turn them off from Settings."
                : "Dish reviews are locked. Guests cannot rate dishes until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the restaurant.orders.item_reviews plan feature (or an override).
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "itemReviews",
                () => adminService.setItemReviews(params.id, !restaurant.itemReviewsEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: { ...current.restaurant, itemReviewsEnabled: next.restaurant.itemReviewsEnabled },
                  })),
                "Could not update dish reviews.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.itemReviewsEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("itemReviews")
              ? "Saving…"
              : restaurant.itemReviewsEnabled
                ? "Lock dish reviews"
                : "Unlock dish reviews"}
          </button>
        </div>
      </AdminCard>

      <AdminCard title="Experience reviews unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.overallReviewsEnabled
                ? "Overall experience reviews are unlocked. The owner can still turn them off from Settings."
                : "Experience reviews are locked. Guests cannot rate the visit until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the restaurant.reviews.overall plan feature (or an override).
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "overallReviews",
                () => adminService.setOverallReviews(params.id, !restaurant.overallReviewsEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: { ...current.restaurant, overallReviewsEnabled: next.restaurant.overallReviewsEnabled },
                  })),
                "Could not update experience reviews.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.overallReviewsEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("overallReviews")
              ? "Saving…"
              : restaurant.overallReviewsEnabled
                ? "Lock experience reviews"
                : "Unlock experience reviews"}
          </button>
        </div>
      </AdminCard>

      <AdminCard title="Menu item suggestions unlock">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-600">
              {restaurant.menuItemSuggestionsEnabled
                ? "Item suggestions are unlocked. The owner can still turn them off from Settings."
                : "Item suggestions are locked. Guests will not see pairing suggestions until you unlock this."}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Unlock requires the restaurant.menu.item_suggestions plan feature (or an override). Included on Growth by default.
            </p>
          </div>
          <button
            type="button"
            disabled={anySaving}
            onClick={() =>
              void runUnlock(
                "menuItemSuggestions",
                () =>
                  adminService.setMenuItemSuggestions(params.id, !restaurant.menuItemSuggestionsEnabled),
                (next) =>
                  setData((current: any) => ({
                    ...current,
                    restaurant: {
                      ...current.restaurant,
                      menuItemSuggestionsEnabled: next.restaurant.menuItemSuggestionsEnabled,
                    },
                  })),
                "Could not update menu item suggestions.",
              )
            }
            className={`h-10 shrink-0 cursor-pointer rounded-xl border-none px-4 text-sm font-semibold text-white ${restaurant.menuItemSuggestionsEnabled ? "bg-slate-700" : "bg-[#001B50]"}`}
          >
            {isSaving("menuItemSuggestions")
              ? "Saving…"
              : restaurant.menuItemSuggestionsEnabled
                ? "Lock item suggestions"
                : "Unlock item suggestions"}
          </button>
        </div>
      </AdminCard>

      {restaurant.menus.map((menu: any) => (
        <AdminCard key={menu.id} title={`Menu: ${menu.name}`}>
          {menu.categories.map((category: any) => (
            <div key={category.id} className="mb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">{category.name}</p>
              <AdminTable headers={["Item", "Price", "Flags"]}>
                {category.items.map((item: any) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-4">{item.name}</td>
                    <td className="py-2 pr-4">{restaurant.currency} {Number(item.price)}</td>
                    <td className="py-2 pr-4 text-xs">{[item.isVeg && "Veg", item.isPopular && "Popular", !item.isAvailable && "Unavailable"].filter(Boolean).join(", ") || "—"}</td>
                  </tr>
                ))}
              </AdminTable>
            </div>
          ))}
        </AdminCard>
      ))}

      <AdminCard title="Tables">
        <AdminTable headers={["Table", "Menu", "QR", "Scans"]}>
          {restaurant.tables.map((table: any) => (
            <tr key={table.id}>
              <td className="py-2 pr-4">{table.tableNumber}</td>
              <td className="py-2 pr-4">{table.menu?.name || "—"}</td>
              <td className="py-2 pr-4">{table.qrCode ? <AdminLink href={`/admin/qrs/${table.qrCode.id}`}>{table.qrCode.shortCode}</AdminLink> : "—"}</td>
              <td className="py-2 pr-4">{table.qrCode?.totalScans || 0}</td>
            </tr>
          ))}
        </AdminTable>
      </AdminCard>
    </div>
  );
}
