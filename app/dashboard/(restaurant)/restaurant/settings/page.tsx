"use client";

import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import MenuLanguagesPanel from "@/components/restaurant/MenuLanguagesPanel";
import { useOrderAlerts } from "@/components/orders/OrderAlerts";
import { restaurantService } from "@/lib/api";
import { ConciergeBell, FileText, KeyRound, Languages, Loader2, ShoppingBag, Sparkles, Star, Truck, Volume2 } from "lucide-react";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { toast } from "@/lib/toast";

type SettingsState = {
  digitalBill: boolean;
  orderSound: boolean;
  waiterSound: boolean;
  acceptingOrders: boolean;
  callWaiter: boolean;
  itemReviewsActive: boolean;
  overallReviewsActive: boolean;
  menuItemSuggestionsActive: boolean;
  showOverallRatingOnMenu: boolean;
  reviewSuggestionLanguage: string;
};

type SuggestionLanguage = { code: string; label: string; nativeLabel: string };

function Switch({
  checked,
  disabled,
  busy,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled || busy}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border-none transition disabled:cursor-not-allowed ${
        checked ? "bg-[#C4622D]" : "bg-[#D4C4B5]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
          checked ? "left-5" : "left-0.5"
        }`}
      />
    </button>
  );
}

function FeatureCard({
  title,
  description,
  checked,
  disabled,
  busy,
  onChange,
  hint,
  sound,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  onChange: (next: boolean) => void;
  hint?: React.ReactNode;
  sound?: {
    title: string;
    description: string;
    checked: boolean;
    busy?: boolean;
    onChange: (next: boolean) => void;
    unlockHint?: React.ReactNode;
  };
}) {
  const soundEnabled = Boolean(checked && !disabled);
  const soundChecked = soundEnabled && Boolean(sound?.checked);

  return (
    <div className={`overflow-hidden rounded-2xl border border-[#E7DDD2] bg-white ${disabled ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-4 px-4 py-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1C1410]">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">{description}</p>
          {hint ? <div className="mt-2 text-xs text-[#C4622D]">{hint}</div> : null}
        </div>
        <Switch checked={checked} disabled={disabled} busy={busy} onChange={onChange} />
      </div>

      {sound ? (
        <div
          className={`border-t border-[#EFE7DF] px-4 py-3 ${
            soundEnabled ? "bg-[#FCFAF7]" : "bg-[#F7F3EE]"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1C1410]">
                <Volume2 className={`h-3.5 w-3.5 ${soundEnabled ? "text-[#C4622D]" : "text-[#B0A094]"}`} />
                {sound.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6B5A50]">
                {soundEnabled
                  ? sound.description
                  : "Available when this feature is turned on."}
              </p>
              {soundEnabled && sound.unlockHint ? (
                <div className="mt-2 text-xs text-[#C4622D]">{sound.unlockHint}</div>
              ) : null}
            </div>
            <Switch
              checked={soundChecked}
              disabled={!soundEnabled}
              busy={sound.busy}
              onChange={sound.onChange}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SimpleToggleCard({
  title,
  description,
  checked,
  disabled,
  busy,
  onChange,
  hint,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  onChange: (next: boolean) => void;
  hint?: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl border border-[#E7DDD2] bg-white px-4 py-4 ${disabled ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1C1410]">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">{description}</p>
          {hint ? <div className="mt-2 text-xs text-[#C4622D]">{hint}</div> : null}
        </div>
        <Switch checked={checked} disabled={disabled} busy={busy} onChange={onChange} />
      </div>
    </div>
  );
}

export default function RestaurantSettingsPage() {
  const {
    soundReady,
    enableSound,
    setOrderSoundPreferred,
    waiterSoundReady,
    enableWaiterSound,
    setWaiterSoundPreferred,
  } = useOrderAlerts();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SettingsState>({
    digitalBill: false,
    orderSound: false,
    waiterSound: false,
    acceptingOrders: true,
    callWaiter: true,
    itemReviewsActive: true,
    overallReviewsActive: true,
    menuItemSuggestionsActive: true,
    showOverallRatingOnMenu: false,
    reviewSuggestionLanguage: "en",
  });
  const [languages, setLanguages] = useState<SuggestionLanguage[]>([
    { code: "en", label: "English", nativeLabel: "English" },
    { code: "hinglish", label: "Hinglish", nativeLabel: "Hinglish" },
  ]);
  const [digitalBillAllowed, setDigitalBillAllowed] = useState(false);
  const [canManageAcceptingOrders, setCanManageAcceptingOrders] = useState(false);
  const [orderingUnlocked, setOrderingUnlocked] = useState(false);
  const [orderingAllowed, setOrderingAllowed] = useState(false);
  const [canManageCallWaiter, setCanManageCallWaiter] = useState(false);
  const [callWaiterUnlocked, setCallWaiterUnlocked] = useState(false);
  const [callWaiterAllowed, setCallWaiterAllowed] = useState(false);
  const [canManageItemReviews, setCanManageItemReviews] = useState(false);
  const [itemReviewsUnlocked, setItemReviewsUnlocked] = useState(false);
  const [itemReviewsAllowed, setItemReviewsAllowed] = useState(false);
  const [canManageOverallReviews, setCanManageOverallReviews] = useState(false);
  const [overallReviewsUnlocked, setOverallReviewsUnlocked] = useState(false);
  const [overallReviewsAllowed, setOverallReviewsAllowed] = useState(false);
  const [canManageMenuItemSuggestions, setCanManageMenuItemSuggestions] = useState(false);
  const [menuItemSuggestionsUnlocked, setMenuItemSuggestionsUnlocked] = useState(false);
  const [menuItemSuggestionsAllowed, setMenuItemSuggestionsAllowed] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const applySettingsResponse = (data: {
    settings?: Partial<SettingsState>;
    suggestionLanguages?: SuggestionLanguage[];
    entitlements?: {
      digitalBill?: boolean;
      ordering?: boolean;
      callWaiter?: boolean;
      itemReviews?: boolean;
      overallReviews?: boolean;
      menuItemSuggestions?: boolean;
    };
    capabilities?: {
      orderingUnlocked?: boolean;
      canManageAcceptingOrders?: boolean;
      callWaiterUnlocked?: boolean;
      canManageCallWaiter?: boolean;
      itemReviewsUnlocked?: boolean;
      canManageItemReviews?: boolean;
      overallReviewsUnlocked?: boolean;
      canManageOverallReviews?: boolean;
      menuItemSuggestionsUnlocked?: boolean;
      canManageMenuItemSuggestions?: boolean;
    };
  }) => {
    setSettings({
      digitalBill: Boolean(data.settings?.digitalBill),
      orderSound: Boolean(data.settings?.orderSound),
      waiterSound: Boolean(data.settings?.waiterSound),
      acceptingOrders: data.settings?.acceptingOrders !== false,
      callWaiter: data.settings?.callWaiter !== false,
      itemReviewsActive: data.settings?.itemReviewsActive !== false,
      overallReviewsActive: data.settings?.overallReviewsActive !== false,
      menuItemSuggestionsActive: data.settings?.menuItemSuggestionsActive !== false,
      showOverallRatingOnMenu: Boolean(data.settings?.showOverallRatingOnMenu),
      reviewSuggestionLanguage: data.settings?.reviewSuggestionLanguage || "en",
    });
    if (data.suggestionLanguages?.length) setLanguages(data.suggestionLanguages);
    setDigitalBillAllowed(Boolean(data.entitlements?.digitalBill));
    setOrderingAllowed(Boolean(data.entitlements?.ordering));
    setOrderingUnlocked(Boolean(data.capabilities?.orderingUnlocked));
    setCanManageAcceptingOrders(Boolean(data.capabilities?.canManageAcceptingOrders));
    setCallWaiterAllowed(Boolean(data.entitlements?.callWaiter));
    setCallWaiterUnlocked(Boolean(data.capabilities?.callWaiterUnlocked));
    setCanManageCallWaiter(Boolean(data.capabilities?.canManageCallWaiter));
    setItemReviewsAllowed(Boolean(data.entitlements?.itemReviews));
    setItemReviewsUnlocked(Boolean(data.capabilities?.itemReviewsUnlocked));
    setCanManageItemReviews(Boolean(data.capabilities?.canManageItemReviews));
    setOverallReviewsAllowed(Boolean(data.entitlements?.overallReviews));
    setOverallReviewsUnlocked(Boolean(data.capabilities?.overallReviewsUnlocked));
    setCanManageOverallReviews(Boolean(data.capabilities?.canManageOverallReviews));
    setMenuItemSuggestionsAllowed(Boolean(data.entitlements?.menuItemSuggestions));
    setMenuItemSuggestionsUnlocked(Boolean(data.capabilities?.menuItemSuggestionsUnlocked));
    setCanManageMenuItemSuggestions(Boolean(data.capabilities?.canManageMenuItemSuggestions));
  };

  const load = useCallback(async () => {
    try {
      const res = await restaurantService.getSettings();
      if (!res.ok) {
        const body = res.data as { error?: string };
        throw new Error(body?.error || "Failed to load settings");
      }
      applySettingsResponse(res.data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = async (partial: Partial<SettingsState>, busy = Object.keys(partial)[0] || "settings") => {
    // Unlock audio on the same tap as turning sound on — avoids "Tap to unlock" flicker
    // while the settings request is in flight.
    if (partial.orderSound === true) enableSound();
    else if (partial.orderSound === false || partial.acceptingOrders === false) {
      setOrderSoundPreferred(false);
    }
    if (partial.waiterSound === true) enableWaiterSound();
    else if (partial.waiterSound === false || partial.callWaiter === false) {
      setWaiterSoundPreferred(false);
    }

    setBusyKey(busy);
    const previous = settings;
    setSettings((current) => ({ ...current, ...partial }));
    try {
      const res = await restaurantService.patchSettings(partial);
      if (!res.ok) {
        setSettings(previous);
        const body = res.data as { error?: string };
        throw new Error(body?.error || "Could not save setting");
      }
      applySettingsResponse(res.data);
      toast.success("Setting saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save setting");
    } finally {
      setBusyKey(null);
    }
  };

  const acceptingOn = canManageAcceptingOrders && settings.acceptingOrders;
  const callWaiterOn = canManageCallWaiter && settings.callWaiter;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C4622D]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl animate-fade-in overflow-x-clip pb-24 md:pb-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4622D]">Restaurant</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1C1410] sm:text-3xl">Settings</h1>
        <p className="mt-1 max-w-xl text-sm text-[#6B5A50]">
          Manage guest languages, ordering, reviews, call waiter, and digital bills.
        </p>
      </div>

      <section className="space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <ShoppingBag className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Live ordering</h2>
        </div>
        <Link
          href="/dashboard/restaurant/delivery"
          className="flex items-start justify-between gap-4 rounded-2xl border border-[#E7DDD2] bg-white px-4 py-4 text-left no-underline transition hover:border-[#C4622D]/40"
        >
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1410]">
              <Truck className="h-4 w-4 text-[#C4622D]" />
              Home delivery
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">
              Separate QR, fees, service area, and open/close — does not change dine-in table orders.
            </p>
          </div>
          <span className="shrink-0 text-sm font-semibold text-[#C4622D]">Open</span>
        </Link>
        <FeatureCard
          title="Accept orders from menu"
          description="When off, guests can browse the menu but cannot add dishes or send plates. Use this on off days or when the kitchen is closed."
          checked={acceptingOn}
          disabled={!canManageAcceptingOrders}
          busy={busyKey === "acceptingOrders"}
          onChange={(next) =>
            void patch(
              next ? { acceptingOrders: true } : { acceptingOrders: false, orderSound: false },
              "acceptingOrders",
            )
          }
          hint={
            !canManageAcceptingOrders ? (
              !orderingAllowed ? (
                <span>
                  Live ordering is not on your plan.{" "}
                  <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                    View plan
                  </Link>
                </span>
              ) : !orderingUnlocked ? (
                <span>Ordering is not unlocked for this restaurant yet. Ask support or an admin to turn it on.</span>
              ) : null
            ) : null
          }
          sound={{
            title: "Order sound on new plates",
            description: "Play a chime when a guest sends a new plate to the kitchen.",
            checked: settings.orderSound,
            busy: busyKey === "orderSound",
            onChange: (next) => void patch({ orderSound: next }, "orderSound"),
            unlockHint:
              acceptingOn && settings.orderSound && !soundReady ? (
                <button
                  type="button"
                  onClick={() => enableSound()}
                  className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 font-semibold text-[#C4622D] underline underline-offset-2"
                >
                  Tap to unlock sound in this browser
                </button>
              ) : null,
          }}
        />
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <ConciergeBell className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Call waiter</h2>
        </div>
        <FeatureCard
          title="Allow guests to call a waiter"
          description="When on, guests at a table can request bill, water, or help from the menu. Turn off during quiet hours if needed."
          checked={callWaiterOn}
          disabled={!canManageCallWaiter}
          busy={busyKey === "callWaiter"}
          onChange={(next) =>
            void patch(
              next ? { callWaiter: true } : { callWaiter: false, waiterSound: false },
              "callWaiter",
            )
          }
          hint={
            !canManageCallWaiter ? (
              !callWaiterAllowed ? (
                <span>
                  Call waiter is not on your plan.{" "}
                  <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                    View plan
                  </Link>
                </span>
              ) : !callWaiterUnlocked ? (
                <span>Call waiter is not unlocked for this restaurant yet. Ask support or an admin to turn it on.</span>
              ) : null
            ) : null
          }
          sound={{
            title: "Waiter call sound",
            description: "Play a separate chime when a guest calls a waiter from the menu.",
            checked: settings.waiterSound,
            busy: busyKey === "waiterSound",
            onChange: (next) => void patch({ waiterSound: next }, "waiterSound"),
            unlockHint:
              callWaiterOn && settings.waiterSound && !waiterSoundReady ? (
                <button
                  type="button"
                  onClick={() => enableWaiterSound()}
                  className="inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 font-semibold text-[#C4622D] underline underline-offset-2"
                >
                  Tap to unlock waiter sound in this browser
                </button>
              ) : null,
          }}
        />
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <Star className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Guest reviews</h2>
        </div>
        <SimpleToggleCard
          title="Dish reviews after the plate is served"
          description="Guests can rate each dish from a served order, with quick AI phrases in the language you choose."
          checked={canManageItemReviews && settings.itemReviewsActive}
          disabled={!canManageItemReviews}
          busy={busyKey === "itemReviewsActive"}
          onChange={(next) => void patch({ itemReviewsActive: next }, "itemReviewsActive")}
          hint={
            !canManageItemReviews ? (
              !itemReviewsAllowed ? (
                <span>
                  Dish reviews are not on your plan.{" "}
                  <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                    View plan
                  </Link>
                </span>
              ) : !itemReviewsUnlocked ? (
                <span>Dish reviews are not unlocked yet. Ask support or an admin to turn them on.</span>
              ) : null
            ) : null
          }
        />
        <SimpleToggleCard
          title="Overall dining experience"
          description="Guests can rate the visit from the menu or after the order is served. This covers food, service, and the table experience."
          checked={canManageOverallReviews && settings.overallReviewsActive}
          disabled={!canManageOverallReviews}
          busy={busyKey === "overallReviewsActive"}
          onChange={(next) =>
            void patch(
              next
                ? { overallReviewsActive: true }
                : { overallReviewsActive: false, showOverallRatingOnMenu: false },
              "overallReviewsActive",
            )
          }
          hint={
            !canManageOverallReviews ? (
              !overallReviewsAllowed ? (
                <span>
                  Experience reviews are not on your plan.{" "}
                  <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                    View plan
                  </Link>
                </span>
              ) : !overallReviewsUnlocked ? (
                <span>Experience reviews are not unlocked yet. Ask support or an admin to turn them on.</span>
              ) : null
            ) : null
          }
        />
        <SimpleToggleCard
          title="Show overall rating on the guest menu"
          description="When on, diners see your average experience rating on the menu header. Individual dish ratings stay controlled on each dish."
          checked={canManageOverallReviews && settings.overallReviewsActive && settings.showOverallRatingOnMenu}
          disabled={!canManageOverallReviews || !settings.overallReviewsActive}
          busy={busyKey === "showOverallRatingOnMenu"}
          onChange={(next) => void patch({ showOverallRatingOnMenu: next }, "showOverallRatingOnMenu")}
        />
        <div className="rounded-2xl border border-[#E7DDD2] bg-white px-4 py-4">
          <p className="text-sm font-semibold text-[#1C1410]">AI suggestion language</p>
          <p className="mt-1 text-xs leading-relaxed text-[#6B5A50]">
            Phrases guests can tap are written in this language. They can still edit the words before sending.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {languages.map((language) => {
              const selected = settings.reviewSuggestionLanguage === language.code;
              return (
                <button
                  key={language.code}
                  type="button"
                  disabled={busyKey === "reviewSuggestionLanguage"}
                  onClick={() => void patch({ reviewSuggestionLanguage: language.code }, "reviewSuggestionLanguage")}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    selected
                      ? "border-[#C4622D] bg-[#FFF4EC] text-[#C4622D]"
                      : "border-[#E7DDD2] bg-white text-[#1C1410]"
                  }`}
                >
                  {language.nativeLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <Sparkles className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Item suggestions</h2>
        </div>
        <SimpleToggleCard
          title="Suggest dishes that pair well"
          description="When guests open a dish, show AI or manual pairing suggestions from this menu — like bread with curry."
          checked={canManageMenuItemSuggestions && settings.menuItemSuggestionsActive}
          disabled={!canManageMenuItemSuggestions}
          busy={busyKey === "menuItemSuggestionsActive"}
          onChange={(next) => void patch({ menuItemSuggestionsActive: next }, "menuItemSuggestionsActive")}
          hint={
            !canManageMenuItemSuggestions ? (
              !menuItemSuggestionsAllowed ? (
                <span>
                  Item suggestions are not on your plan.{" "}
                  <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                    View plan
                  </Link>
                </span>
              ) : !menuItemSuggestionsUnlocked ? (
                <span>Item suggestions are not unlocked yet. Ask support or an admin to turn them on.</span>
              ) : null
            ) : (
              <span>
                Configure AI or manual picks per dish on the menu editor, and review performance on{" "}
                <Link href="/dashboard/restaurant/suggestions" className="font-semibold text-[#C4622D]">
                  Suggestions
                </Link>
                .
              </span>
            )
          }
        />
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <FileText className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Billing</h2>
        </div>
        <SimpleToggleCard
          title="Bill / invoice receipts"
          description="Let staff print bills from Payments and let paid guests download a PDF receipt."
          checked={digitalBillAllowed ? settings.digitalBill : false}
          disabled={!digitalBillAllowed}
          busy={busyKey === "digitalBill"}
          onChange={(next) => void patch({ digitalBill: next }, "digitalBill")}
          hint={
            !digitalBillAllowed ? (
              <span>
                Included on Growth.{" "}
                <Link href="/dashboard/restaurant/billing" className="font-semibold text-[#C4622D]">
                  Upgrade plan
                </Link>
              </span>
            ) : null
          }
        />
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <Languages className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Guest menu languages</h2>
        </div>
        <MenuLanguagesPanel />
      </section>

      <section className="mt-8 space-y-3">
        <div className="mb-1 flex items-center gap-2 px-1">
          <KeyRound className="h-4 w-4 text-[#C4622D]" />
          <h2 className="text-sm font-semibold text-[#1C1410]">Account security</h2>
        </div>
        <ChangePasswordForm tone="suite" />
      </section>
    </div>
  );
}
