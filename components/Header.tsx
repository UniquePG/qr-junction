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
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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

export default function Header() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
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

  // Escape closes, and focus moves into the drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAt(null);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Never leave the drawer open when the screen grows to desktop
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
            className="group flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#001B50] shadow-sm transition-all hover:border-primary/30 hover:bg-slate-50 active:scale-95 lg:hidden"
          >
            <span className="flex w-[18px] flex-col items-end gap-[5px]" aria-hidden>
              <span className="h-[2px] w-full rounded-full bg-current" />
              <span className="h-[2px] w-[70%] rounded-full bg-current transition-all group-hover:w-full" />
              <span className="h-[2px] w-full rounded-full bg-current" />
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
              className="fixed inset-0 z-[60] bg-[#001B50]/45 backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              key="panel"
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(88vw,380px)] flex-col overflow-hidden rounded-l-[2rem] bg-white shadow-2xl shadow-[#001B50]/30"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              {/* Top: brand band */}
              <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#001B50] via-[#002a6d] to-[#0046a1] px-5 pb-6 pt-4 text-white">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{
                    backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                    maskImage: "radial-gradient(ellipse 80% 90% at 85% 10%, #000 30%, transparent 100%)",
                  }}
                />
                <div className="relative flex items-center justify-between">
                  <span className="rounded-full bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-100 ring-1 ring-white/15">
                    Menu
                  </span>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-white ring-1 ring-white/20 transition-all hover:bg-white/20 active:scale-95"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <p className="relative mt-5 text-xl font-extrabold leading-tight tracking-tight">
                  QR menu for your restaurant,
                  <br />
                  live in a minute.
                </p>
                <p className="relative mt-1.5 text-xs leading-relaxed text-sky-100/85 [@media(max-height:700px)]:hidden">
                  Digital menu, table ordering and a free QR code generator. Made for India.
                </p>
              </div>

              {/* Links */}
              <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Mobile">
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {NAV.map((item, i) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        initial={reduce ? false : { opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: reduce ? 0 : 0.08 + i * 0.045, duration: 0.3, ease: "easeOut" }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`group flex items-center gap-3.5 rounded-2xl px-3 py-2.5 no-underline transition-colors ${
                            active ? "bg-primary/8 ring-1 ring-primary/15" : "hover:bg-slate-50 active:bg-slate-100"
                          }`}
                        >
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                              active
                                ? "bg-primary text-white"
                                : "bg-slate-100 text-[#001B50] group-hover:bg-primary/10 group-hover:text-primary"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-[15px] font-bold text-[#001B50]">
                              {item.label}
                              {"badge" in item && item.badge ? (
                                <span className="rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                                  {item.badge}
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">{item.hint}</span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              {/* Sticky actions */}
              <div className="shrink-0 border-t border-slate-100 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                {loading ? (
                  <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
                ) : user ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#001B50] text-sm font-bold text-white no-underline shadow-lg shadow-[#001B50]/20 transition-transform active:scale-[0.98]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Link>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white no-underline shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]"
                    >
                      <UtensilsCrossed className="h-4 w-4" />
                      Start free menu
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#001B50] no-underline transition-colors hover:bg-slate-50 active:scale-[0.98]"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign in
                    </Link>
                  </div>
                )}
              </div>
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
