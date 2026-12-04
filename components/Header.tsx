"use client";

import { useAuth } from "@/components/AuthContext";
import { needsEmailVerification } from "@/lib/emailVerification";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  CircleHelp,
  IndianRupee,
  LayoutDashboard,
  LogIn,
  QrCode,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

const NAV = [
  {
    href: "/#restaurant-suite",
    label: "Restaurant",
    hint: "QR menu, table ordering, call waiter",
    icon: UtensilsCrossed,
  },
  { href: "/#reviews", label: "Reviews", hint: "Google review QR code", icon: Star },
  { href: "/pricing", label: "Pricing", hint: "Plans in rupees", icon: IndianRupee },
  { href: "/qr", label: "Free QR", hint: "Create a QR code, no signup", icon: QrCode, badge: "Free" },
  { href: "/blog", label: "Blog", hint: "QR menu guides for owners", icon: BookOpen },
  { href: "/faq", label: "FAQ", hint: "Quick answers", icon: CircleHelp },
] as const;

const easeOut = [0.22, 1, 0.36, 1] as const;

export default function Header() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [scrolled, setScrolled] = useState(false);
  // The drawer is "open for a path", so it closes by itself after navigating elsewhere
  const [openAt, setOpenAt] = useState<string | null>(null);
  const mobileOpen = openAt === pathname;
  const setMobileOpen = (next: boolean | ((v: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(mobileOpen) : next;
    setOpenAt(value ? pathname : null);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAt(null);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpenAt(null);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isActive = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));

  const dashboardHref = user
    ? needsEmailVerification(user)
      ? "/verify-email"
      : "/dashboard"
    : "/register";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-slate-200/80 bg-white/95 py-2.5 shadow-sm backdrop-blur-md"
            : "bg-white/80 py-4 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center no-underline" onClick={() => setMobileOpen(false)}>
            <Image
              src="/NewLogo/Logo.png"
              alt="QR Junction"
              width={80}
              height={30}
              className="h-10 w-auto object-contain sm:h-12"
              priority
            />
          </Link>

          <nav className="hidden items-center gap-x-1 text-sm font-medium text-slate-600 lg:flex xl:gap-x-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 no-underline transition-colors hover:bg-slate-50 hover:text-[#001B50]"
              >
                <span>{item.label}</span>
                {"badge" in item && item.badge ? (
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {loading ? (
              <div className="h-10 w-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
            ) : user ? (
              <Link
                href={dashboardHref}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#001B50] px-4 text-xs font-semibold text-white no-underline shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#00143c]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 no-underline transition-colors hover:text-[#001B50]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-white no-underline shadow-sm transition-all hover:bg-primary-hover"
                >
                  <UtensilsCrossed className="h-3.5 w-3.5" />
                  <span>Start free menu</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((v) => !v)}
            className={`relative z-[80] flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-300 active:scale-95 lg:hidden ${
              mobileOpen
                ? "border-[#001B50] bg-[#001B50] text-white shadow-lg shadow-[#001B50]/25"
                : "border-slate-200 bg-white text-[#001B50] shadow-sm hover:border-primary/30 hover:bg-slate-50"
            }`}
          >
            <span className="relative block h-3.5 w-[18px]" aria-hidden>
              <span
                className={`absolute left-0 top-0 h-[2px] w-full origin-center rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[6px] h-[2px] w-full rounded-full bg-current transition-all duration-200 ease-out ${
                  mobileOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 top-[12px] h-[2px] w-full origin-center rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen ? (
          <div key="mobile-drawer" className="lg:hidden">
            <motion.div
              key="backdrop"
              aria-hidden
              className="fixed inset-0 z-[60] bg-[#001B50]/40 backdrop-blur-[6px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.28, ease: easeOut }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              key="panel"
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(92vw,400px)] flex-col overflow-hidden border-l border-white/10 bg-[#F8FAFC] shadow-[-24px_0_60px_rgba(0,27,80,0.18)]"
              initial={{ x: "100%", opacity: reduce ? 1 : 0.85 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: reduce ? 1 : 0.9 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 380, damping: 36, mass: 0.85 }
              }
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#0046a1]/35 to-transparent" aria-hidden />

              <div className="relative shrink-0 border-b border-slate-200/80 bg-white px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-w-0 items-center gap-3 no-underline"
                  >
                    <Image
                      src="/NewLogo/Logo.png"
                      alt="QR Junction"
                      width={72}
                      height={28}
                      className="h-8 w-auto object-contain"
                    />
                  </Link>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#001B50] transition-all hover:border-[#001B50]/20 hover:bg-white active:scale-95"
                  >
                    <span className="relative block h-3.5 w-3.5" aria-hidden>
                      <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 rotate-45 rounded-full bg-current" />
                      <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 -rotate-45 rounded-full bg-current" />
                    </span>
                  </button>
                </div>
                <div className="mt-4">
                  <p id={titleId} className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0046a1]">
                    Navigate
                  </p>
                  <p className="mt-1 text-sm leading-snug text-slate-500">
                    Restaurant menus, reviews, pricing and free QR tools.
                  </p>
                </div>
              </div>

              <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Mobile">
                <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                  {NAV.map((item, i) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        initial={reduce ? false : { opacity: 0, x: 28 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: reduce ? 0 : 0.05 + i * 0.04,
                          duration: 0.38,
                          ease: easeOut,
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`group relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-3 py-3 no-underline transition-all duration-200 ${
                            active
                              ? "bg-white shadow-[0_8px_24px_rgba(0,27,80,0.08)] ring-1 ring-[#001B50]/10"
                              : "hover:bg-white/80 hover:shadow-sm active:scale-[0.99]"
                          }`}
                        >
                          {active ? (
                            <span className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-[#0046a1]" aria-hidden />
                          ) : null}
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                              active
                                ? "bg-[#001B50] text-white shadow-md shadow-[#001B50]/20"
                                : "bg-white text-[#001B50] ring-1 ring-slate-200/80 group-hover:ring-[#0046a1]/25 group-hover:text-[#0046a1]"
                            }`}
                          >
                            <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[#001B50]">
                              {item.label}
                              {"badge" in item && item.badge ? (
                                <span className="rounded-full bg-[#0046a1]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#0046a1]">
                                  {item.badge}
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block truncate text-[12px] leading-snug text-slate-500">
                              {item.hint}
                            </span>
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                              active
                                ? "translate-x-0.5 text-[#0046a1]"
                                : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-[#0046a1]"
                            }`}
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                className="shrink-0 border-t border-slate-200/80 bg-white px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-4"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : 0.22, duration: 0.35, ease: easeOut }}
              >
                {loading ? (
                  <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-100" />
                ) : user ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#001B50] text-sm font-semibold text-white no-underline shadow-[0_12px_28px_rgba(0,27,80,0.28)] transition-transform active:scale-[0.98]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Link>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0046a1] text-sm font-semibold text-white no-underline shadow-[0_12px_28px_rgba(0,70,161,0.28)] transition-transform active:scale-[0.98]"
                    >
                      Start free menu
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-[#001B50] no-underline transition-colors hover:bg-slate-50 active:scale-[0.98]"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign in
                    </Link>
                  </div>
                )}
              </motion.div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
      <div
        className="w-full shrink-0 pointer-events-none"
        style={{ height: "var(--site-header-offset)" }}
        aria-hidden="true"
      />
    </>
  );
}
