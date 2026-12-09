"use client";

import { useAuth } from "@/components/AuthContext";
import { authService } from "@/lib/api";
import { resolveSuiteDestination } from "@/lib/auth/resolveSuiteDestination";
import {
  type SuiteId,
  writeBrowserSuiteSession,
} from "@/lib/auth/suites";
import { toast } from "@/lib/toast";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  LayoutDashboard,
  Loader2,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const SUITES: Array<{
  id: SuiteId;
  name: string;
  detail: string;
  badge?: string;
  featured?: boolean;
  icon: typeof UtensilsCrossed;
}> = [
  {
    id: "RESTAURANT",
    name: "Smart Restaurant Suite",
    detail: "Menus, tables, live orders, and guest loyalty — your dining OS.",
    badge: "Flagship",
    featured: true,
    icon: UtensilsCrossed,
  },
  {
    id: "PLATFORM",
    name: "Main Dashboard",
    detail: "QR toolkit, campaigns, landing pages, and scan analytics.",
    icon: LayoutDashboard,
  },
  {
    id: "REVIEWS",
    name: "Review Suite",
    detail: "Collect ratings and grow Google reviews from every table.",
    icon: Star,
  },
];

export default function ChooseSuitePage() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  const [selected, setSelected] = useState<SuiteId>("RESTAURANT");
  const [makeDefault, setMakeDefault] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [clearingDefault, setClearingDefault] = useState(false);

  const currentDefault = user?.defaultSuite ?? null;

  const clearDefault = async () => {
    if (clearingDefault) return;
    setClearingDefault(true);
    try {
      const res = await authService.updatePreferences({ defaultSuite: null });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Could not clear default.");
      }
      writeBrowserSuiteSession(null);
      await refreshUser();
      toast.success("We'll ask which suite to open next time.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not clear default.");
    } finally {
      setClearingDefault(false);
    }
  };

  const continueTo = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (makeDefault) {
        const res = await authService.updatePreferences({ defaultSuite: selected });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || "Could not save default suite.");
        }
        await refreshUser();
      } else {
        writeBrowserSuiteSession(selected);
      }

      const href = await resolveSuiteDestination(selected);
      setExiting(true);
      await new Promise((r) => setTimeout(r, 240));
      router.replace(href);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message);
      setSubmitting(false);
      setExiting(false);
    }
  };

  return (
    <div className="relative h-dvh overflow-y-auto overscroll-y-contain bg-[#F7F5F2] text-slate-800">
      {/* Soft brand atmosphere — navy + warm dining, not harsh ink */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(0,70,161,0.07),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(196,98,45,0.08),transparent_50%),linear-gradient(180deg,#FBF9F6_0%,#F3F0EC_55%,#EEEAE4_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -left-20 top-24 h-56 w-56 rounded-full bg-[#0046a1]/[0.06] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -right-16 bottom-40 h-64 w-64 rounded-full bg-[#C4622D]/[0.08] blur-3xl"
      />

      <AnimatePresence>
        {exiting && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#F7F5F2]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.24 }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-10 sm:pt-8">
        <header className="mb-5 flex items-center justify-between gap-3 sm:mb-8">
          <Link href="/" className="inline-flex max-w-[70%] items-center no-underline">
            <Image
              src="/NewLogo/Logo.png"
              alt="QR Junction"
              width={148}
              height={44}
              className="h-9 w-auto max-w-full object-contain object-left sm:h-10"
              priority
            />
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace("/login");
            }}
            className="rounded-xl border border-slate-200/90 bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-white"
          >
            Sign out
          </button>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 max-w-xl sm:mb-8"
        >
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0046a1]">
            Welcome{user?.displayName ? `, ${user.displayName.split(" ")[0]}` : ""}
          </p>
          <h1 className="text-[1.65rem] font-bold leading-[1.15] tracking-tight text-[#001B50] sm:text-4xl md:text-[2.75rem]">
            Where do you want to work today?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
            Choose a suite to open. Smart Restaurant is our flagship for menus, orders, and the floor.
          </p>
        </motion.div>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12 lg:gap-5">
          {SUITES.map((suite, index) => {
            const Icon = suite.icon;
            const active = selected === suite.id;
            const featured = Boolean(suite.featured);
            const reviews = suite.id === "REVIEWS";

            return (
              <motion.button
                key={suite.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + index * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                whileTap={{ scale: 0.988 }}
                onClick={() => setSelected(suite.id)}
                className={`group relative overflow-hidden rounded-2xl border text-left transition-all sm:rounded-3xl ${
                  featured ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"
                } ${
                  active
                    ? featured
                      ? "border-[#D4A08A] bg-[#FFFBF7] shadow-[0_8px_24px_rgba(139,90,60,0.08)]"
                      : reviews
                        ? "border-[#E8D48A] bg-[#FFFEF8] shadow-[0_6px_18px_rgba(180,150,40,0.08)]"
                        : "border-[#A8C4E8] bg-white shadow-[0_6px_18px_rgba(0,70,161,0.08)]"
                    : "border-slate-200/80 bg-white/85 hover:border-slate-300"
                }`}
              >
                {featured && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#C4622D]/70 via-[#D4895A] to-[#E8C07A]/70"
                  />
                )}
                {suite.badge && (
                  <span className="absolute right-3 top-3 z-10 rounded-md bg-[#001B50]/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white sm:right-4 sm:top-4">
                    {suite.badge}
                  </span>
                )}

                <span
                  className={`relative z-10 flex h-full flex-col justify-between ${
                    featured ? "p-3.5 sm:p-6" : "p-3 sm:p-5"
                  }`}
                >
                  <span className="flex items-start gap-3 sm:gap-4">
                    <span
                      className={`flex shrink-0 items-center justify-center rounded-xl ${
                        featured ? "h-10 w-10 sm:h-14 sm:w-14" : "h-9 w-9 sm:h-11 sm:w-11"
                      } ${
                        featured
                          ? "bg-[#F3E5DA] text-[#9A4E28]"
                          : reviews
                            ? "bg-[#F7F0D4] text-[#8A6E18]"
                            : "bg-[#EAF1FA] text-[#0046a1]"
                      }`}
                    >
                      <Icon
                        className={featured ? "h-5 w-5 sm:h-6 sm:w-6" : "h-4 w-4 sm:h-5 sm:w-5"}
                        strokeWidth={2}
                      />
                    </span>
                    <span className="min-w-0 flex-1 pr-14 sm:pr-16">
                      <span
                        className={`block font-semibold tracking-tight text-[#001B50] ${
                          featured ? "text-[15px] sm:text-xl" : "text-sm sm:text-base"
                        }`}
                      >
                        {suite.name}
                      </span>
                      <span
                        className={`mt-1 block leading-snug text-slate-600 ${
                          featured ? "text-xs sm:text-sm" : "text-[11px] sm:text-[13px]"
                        }`}
                      >
                        {suite.detail}
                      </span>
                    </span>
                  </span>

                  <span className="mt-2.5 flex items-center justify-between sm:mt-4">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full border transition sm:h-6 sm:w-6 ${
                        active
                          ? featured
                            ? "border-[#9A4E28] bg-[#9A4E28] text-white"
                            : reviews
                              ? "border-[#B8962A] bg-[#E8C84A] text-[#001B50]"
                              : "border-[#0046a1] bg-[#0046a1] text-white"
                          : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={3} />
                    </span>
                    {featured && (
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#9A4E28]/75 sm:text-[11px]">
                        Recommended
                      </span>
                    )}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Desktop footer */}
        <motion.footer
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.35 }}
          className="mt-6 hidden space-y-4 sm:mt-8 sm:block"
        >
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <input
              type="checkbox"
              checked={makeDefault}
              onChange={(e) => setMakeDefault(e.target.checked)}
              className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0046a1]"
            />
            <span className="text-sm text-slate-700">
              Make this my default landing
              <span className="mt-0.5 block text-xs text-slate-500">
                Skip this screen next time you sign in. Change anytime in Settings.
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">{defaultMeta(currentDefault, clearingDefault, clearDefault)}</p>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void continueTo()}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0046a1] to-[#001B50] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(0,70,161,0.22)] transition hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </motion.footer>
      </div>

      {/* Mobile sticky action bar — always visible */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-md sm:hidden">
        <label className="mb-2.5 flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={makeDefault}
            onChange={(e) => setMakeDefault(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0046a1]"
          />
          <span className="text-[13px] leading-snug text-slate-700">
            Make this my default landing
          </span>
        </label>
        {currentDefault ? (
          <p className="mb-2 text-[11px] text-slate-500">{defaultMeta(currentDefault, clearingDefault, clearDefault)}</p>
        ) : null}
        <button
          type="button"
          disabled={submitting}
          onClick={() => void continueTo()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0046a1] to-[#001B50] px-5 py-3.5 text-sm font-semibold text-white shadow-md disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Continue
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function defaultMeta(
  currentDefault: SuiteId | null,
  clearingDefault: boolean,
  clearDefault: () => void,
) {
  if (!currentDefault) {
    return <>No default set — we’ll ask each visit unless you save one.</>;
  }
  return (
    <>
      Current default:{" "}
      <span className="font-medium text-slate-700">
        {SUITES.find((s) => s.id === currentDefault)?.name || currentDefault}
      </span>
      {" · "}
      <button
        type="button"
        disabled={clearingDefault}
        onClick={() => void clearDefault()}
        className="underline underline-offset-2 hover:text-[#0046a1] disabled:opacity-50"
      >
        Ask every time
      </button>
      {" · "}
      <Link href="/dashboard/settings" className="underline underline-offset-2 hover:text-[#0046a1]">
        Settings
      </Link>
    </>
  );
}
