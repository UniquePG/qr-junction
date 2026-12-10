"use client";

import { authDisplay, authSans } from "@/components/auth/fonts";
import QrSvg from "@/components/mockups/QrSvg";
import { motion, useReducedMotion } from "framer-motion";
import {
  QrCode,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export const authFieldClass =
  "auth-field w-full rounded-2xl border border-slate-200/90 bg-[#F8FAFC] py-3 pl-12 pr-4 text-[15px] text-[#001B50] placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-white focus:ring-[3px] focus:ring-primary/12 lg:py-2.5";

export const authPasswordClass =
  "auth-field w-full rounded-2xl border border-slate-200/90 bg-[#F8FAFC] py-3 pl-12 pr-12 text-[15px] text-[#001B50] placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-primary/50 focus:bg-white focus:ring-[3px] focus:ring-primary/12 lg:py-2.5";

const EASE = [0.22, 1, 0.36, 1] as const;

const PROMISE = [
  { icon: UtensilsCrossed, text: "Digital menus guests love" },
  { icon: QrCode, text: "One QR per table, forever" },
  { icon: ShieldCheck, text: "Secure sign-in, your data stays yours" },
] as const;

type AuthShellProps = {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthLoading() {
  return (
    <div
      className={`${authSans.className} ${authSans.variable} ${authDisplay.variable} flex min-h-[100dvh] items-center justify-center bg-white`}
    >
      <div className="flex flex-col items-center gap-4">
        <Image
          src="/NewLogo/Logo.png"
          alt="QR Junction"
          width={120}
          height={44}
          className="h-10 w-auto object-contain opacity-90"
          priority
        />
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </div>
    </div>
  );
}

export default function AuthShell({ mode, title, subtitle, children, footer }: AuthShellProps) {
  const reduce = useReducedMotion();

  return (
    <div
      className={`auth-shell ${authSans.className} ${authSans.variable} ${authDisplay.variable} relative min-h-[100dvh] overflow-x-clip bg-white text-[#001B50] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden`}
    >
      <div className="relative mx-auto grid min-h-[100dvh] lg:h-full lg:min-h-0 lg:grid-cols-2">
        {/* Brand panel */}
        <aside className="relative hidden min-h-0 overflow-hidden lg:flex lg:h-full lg:flex-col lg:justify-between lg:px-10 lg:py-8 xl:px-14 xl:py-10">
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-br from-[#001B50] via-[#002a6e] to-[#0046a1]"
          />
          <div
            aria-hidden
            className="auth-grid pointer-events-none absolute inset-0 opacity-[0.16] [mask-image:radial-gradient(ellipse_70%_70%_at_40%_40%,#000_30%,transparent_100%)]"
          />
          <div
            aria-hidden
            className="auth-orb pointer-events-none absolute -left-16 top-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(196,98,45,0.38),transparent_70%)] blur-2xl"
          />
          <div
            aria-hidden
            className="auth-orb-warm pointer-events-none absolute -right-10 bottom-8 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.18),transparent_65%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#001225]/40 to-transparent"
          />

          <div className="relative z-10 shrink-0">
            <Link href="/" className="inline-flex no-underline transition hover:opacity-95">
              <span className="rounded-2xl bg-white px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
                <Image
                  src="/NewLogo/Logo.png"
                  alt="QR Junction"
                  width={120}
                  height={44}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </span>
            </Link>
          </div>

          <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center py-4">
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#F0C9A8]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {mode === "login" ? "Welcome back" : "Start free today"}
            </motion.p>

            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
              className={`${authDisplay.className} mt-3 text-balance text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.02em] text-white xl:text-[2.55rem]`}
              style={{ overflowWrap: "anywhere" }}
            >
              {mode === "login" ? (
                <>
                  Your restaurant,{" "}
                  <em className="font-medium not-italic text-[#F6D7BC]">ready again</em>
                  <span className="text-white/90">.</span>
                </>
              ) : (
                <>
                  A living{" "}
                  <em className="font-medium italic text-[#F6D7BC]">QR menu</em>
                  {" "}for every table.
                </>
              )}
            </motion.h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="mt-3 max-w-md text-[14px] leading-relaxed text-white/72"
            >
              {mode === "login"
                ? "Jump back into menus, table QR codes, kitchen tickets, and the QR tools that run your place."
                : "Photograph a paper menu, polish dishes, print one QR — change prices anytime without reprinting."}
            </motion.p>

            <ul className="mt-5 space-y-2">
              {PROMISE.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.li
                    key={item.text}
                    initial={reduce ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.16 + index * 0.07, ease: EASE }}
                    className="flex items-center gap-2.5 text-[13px] text-white/85"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                      <Icon className="h-3.5 w-3.5 text-[#F0C9A8]" />
                    </span>
                    {item.text}
                  </motion.li>
                );
              })}
            </ul>

            <AuthStageArt reduce={!!reduce} />
          </div>

          <p className="relative z-10 shrink-0 text-[11px] font-medium tracking-wide text-white/40">
            Made for Indian restaurants · Cafes · Dhabas
          </p>
        </aside>

        {/* Form canvas */}
        <main className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-5 py-8 sm:px-8 lg:h-full lg:min-h-0 lg:px-10 lg:py-6 xl:px-14">
          <AuthFormAtmosphere reduce={!!reduce} />

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="relative z-10 w-full max-w-[400px]"
          >
            <Link href="/" className="mb-6 inline-flex no-underline lg:hidden">
              <Image
                src="/NewLogo/Logo.png"
                alt="QR Junction"
                width={140}
                height={52}
                className="h-10 w-auto object-contain sm:h-11"
                priority
              />
            </Link>

            <div className="mb-5 lg:mb-6">
              <h2
                className={`${authDisplay.className} text-[1.7rem] font-semibold tracking-[-0.02em] text-[#001B50] sm:text-[1.9rem] lg:text-[1.85rem]`}
                style={{ overflowWrap: "anywhere" }}
              >
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
            </div>

            {children}

            <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-slate-500 lg:mt-5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary/70" />
              <span>Encrypted connection · Free to start</span>
            </div>

            <p className="mt-4 text-center text-sm text-slate-600 lg:mt-5">{footer}</p>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function AuthFormAtmosphere({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_90%_-5%,rgba(0,70,161,0.08),transparent_55%),radial-gradient(ellipse_40%_35%_at_0%_100%,rgba(196,98,45,0.06),transparent_50%),linear-gradient(180deg,#FAFCFF_0%,#FFFFFF_45%,#FFFBF8_100%)]" />
      <div className="auth-form-dots absolute inset-0 opacity-[0.35]" />

      <div className="auth-form-orb-a absolute -right-16 top-[8%] h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(0,70,161,0.14),transparent_68%)] blur-2xl" />
      <div className="auth-form-orb-b absolute -left-20 bottom-[12%] h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(196,98,45,0.12),transparent_70%)] blur-2xl" />

      {/* Soft orbit ring */}
      <div
        className={`absolute right-[6%] top-[18%] hidden h-40 w-40 lg:block xl:right-[10%] xl:h-48 xl:w-48 ${reduce ? "" : "auth-form-ring"}`}
      >
        <div className="absolute inset-0 rounded-full border border-dashed border-primary/20" />
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C4622D]/80 shadow-[0_0_12px_rgba(196,98,45,0.45)]" />
      </div>

      {/* QR finder-pattern accents */}
      <div className="absolute bottom-[14%] right-[8%] hidden opacity-40 lg:block">
        <QrCornerMark className="auth-form-float-a h-10 w-10 text-primary/50" />
      </div>
      <div className="absolute left-[7%] top-[22%] hidden opacity-35 lg:block">
        <QrCornerMark className="auth-form-float-b h-8 w-8 text-[#C4622D]/55" />
      </div>

      {/* Floating micro labels */}
      <motion.div
        className="absolute bottom-[22%] left-[5%] hidden rounded-full border border-[#D7E3F4] bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-[#001B50] shadow-sm xl:block"
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        Table QR
      </motion.div>
      <motion.div
        className="absolute right-[6%] top-[42%] hidden rounded-full border border-[#F0DCC8] bg-[#FFF8F3]/95 px-3 py-1.5 text-[10px] font-semibold text-[#9A4E28] shadow-sm xl:block"
        animate={reduce ? undefined : { y: [0, 7, 0] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        Live menu
      </motion.div>

      {/* Mobile floating accents */}
      <div className="absolute -right-6 top-24 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(0,70,161,0.12),transparent_70%)] blur-xl lg:hidden" />
      <div className="absolute -left-8 bottom-28 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(196,98,45,0.1),transparent_70%)] blur-xl lg:hidden" />
      <QrCornerMark className="auth-form-float-a absolute right-4 top-36 h-7 w-7 text-primary/30 lg:hidden" />
      <QrCornerMark className="auth-form-float-b absolute bottom-24 left-5 h-6 w-6 text-[#C4622D]/35 lg:hidden" />
    </div>
  );
}

function QrCornerMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="2" y="2" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <rect x="6.5" y="6.5" width="3" height="3" rx="0.6" fill="currentColor" />
      <rect x="18" y="2" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <rect x="22.5" y="6.5" width="3" height="3" rx="0.6" fill="currentColor" />
      <rect x="2" y="18" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <rect x="6.5" y="22.5" width="3" height="3" rx="0.6" fill="currentColor" />
      <rect x="18" y="18" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.55" />
      <rect x="24" y="18" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.35" />
      <rect x="18" y="24" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.35" />
      <rect x="26" y="26" width="2.5" height="2.5" rx="0.5" fill="currentColor" />
    </svg>
  );
}

function AuthStageArt({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative mt-5 hidden h-[150px] w-full max-w-md shrink-0 [@media(min-height:820px)]:block xl:mt-6 xl:h-[168px]">
      <motion.div
        className="absolute left-[10%] top-0 z-[2] w-[42%] rounded-2xl bg-white p-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.28)]"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -5, 0] }}
        transition={
          reduce
            ? { duration: 0.45 }
            : {
                opacity: { duration: 0.55, delay: 0.2 },
                y: { duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
              }
        }
      >
        <div className="relative overflow-hidden rounded-lg bg-[#F4F8FF] p-1.5">
          <QrSvg />
          <span aria-hidden className="auth-scan absolute inset-x-1.5 h-0.5 rounded-full bg-[#C4622D]/85" />
        </div>
        <p className={`${authDisplay.className} mt-1.5 text-center text-[12px] font-semibold text-[#001B50]`}>
          Table 7
        </p>
      </motion.div>

      <motion.div
        className="absolute bottom-0 left-0 z-[3] w-[46%] rounded-2xl border border-white/25 bg-[#FFFBF7] p-2.5 shadow-xl shadow-black/20"
        initial={reduce ? false : { opacity: 0, x: -14 }}
        animate={reduce ? { opacity: 1, x: 0 } : { opacity: 1, x: 0, y: [0, 4, 0] }}
        transition={
          reduce
            ? { duration: 0.45, delay: 0.08 }
            : {
                opacity: { duration: 0.5, delay: 0.28 },
                x: { duration: 0.5, delay: 0.28 },
                y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.7 },
              }
        }
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#C4622D] text-white">
            <UtensilsCrossed className="h-3 w-3" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold text-[#1C1410]">Guest menu</p>
            <p className="truncate text-[9px] text-[#8A776C]">Live prices</p>
          </div>
        </div>
        <div className="mt-1.5 space-y-0.5">
          <div className="flex justify-between gap-2 text-[9px] font-semibold text-[#1C1410]">
            <span>Butter paneer</span>
            <span className="text-[#C4622D]">₹220</span>
          </div>
          <div className="flex justify-between gap-2 text-[9px] font-semibold text-[#1C1410]">
            <span>Masala dosa</span>
            <span className="text-[#C4622D]">₹90</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute right-0 top-[18%] z-[4] w-[40%] rounded-2xl border border-white/30 bg-white/12 p-2.5 text-white shadow-lg backdrop-blur-md"
        initial={reduce ? false : { opacity: 0, x: 14 }}
        animate={reduce ? { opacity: 1, x: 0 } : { opacity: 1, x: 0, y: [0, -3, 0] }}
        transition={
          reduce
            ? { duration: 0.45, delay: 0.12 }
            : {
                opacity: { duration: 0.5, delay: 0.36 },
                x: { duration: 0.5, delay: 0.36 },
                y: { duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.9 },
              }
        }
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
            <QrCode className="h-3 w-3" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold">QR workspace</p>
            <p className="truncate text-[9px] text-white/70">Scan ready</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="my-4 flex items-center gap-3 lg:my-4">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">or</span>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
    </div>
  );
}

export function AuthGoogleButton({
  loading,
  disabled,
  onClick,
  label,
}: {
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#001B50] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-[#F8FAFC] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 lg:py-2.5"
    >
      {loading ? (
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
      ) : (
        <GoogleMark />
      )}
      <span>{label}</span>
    </button>
  );
}

function GoogleMark() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
