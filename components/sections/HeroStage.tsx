"use client";

import GuestMenuMock from "@/components/mockups/GuestMenuMock";
import { MockRoot } from "@/components/mockups/parts";
import QrSvg from "@/components/mockups/QrSvg";
import PhoneFrame from "@/components/sections/PhoneFrame";
import { motion, useReducedMotion } from "framer-motion";
import { BellRing, Download, QrCode, TrendingUp } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

function SalesWidget() {
  const bars = [38, 52, 44, 66, 58, 80, 100];
  return (
    <div className="mock-screen">
      <MockRoot base={170} fit className="rounded-2xl">
        <div className="p-3.5">
          <div className="flex items-center justify-between">
            <p className="fs-8 font-extrabold uppercase tracking-wider m-muted">Sales today</p>
            <span className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 fs-7 font-extrabold" style={{ background: "#dcfce7", color: "#15803d" }}>
              <TrendingUp className="sz-8" strokeWidth={3} /> 8%
            </span>
          </div>
          <p className="mt-1 fs-22 font-black leading-none m-ink">₹12,480</p>
          <div className="mt-3 flex items-end gap-1" style={{ height: "calc(34 * var(--u))" }}>
            {bars.map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm"
                style={{ height: `${h}%`, background: i === bars.length - 1 ? "#001b50" : "var(--m-accent-soft)" }}
              />
            ))}
          </div>
          <p className="mt-2 fs-7 m-muted">42 orders · 18 min avg serve</p>
        </div>
      </MockRoot>
    </div>
  );
}

function TableQrWidget() {
  return (
    <div className="mock-screen">
      <MockRoot base={150} fit className="rounded-2xl">
        <div className="p-3.5 text-center">
          <div className="mx-auto rounded-lg border m-line bg-white p-1.5" style={{ width: "calc(84 * var(--u))", height: "calc(84 * var(--u))" }}>
            <QrSvg />
          </div>
          <p className="mt-2 fs-13 font-black m-ink">Table 5</p>
          <p className="fs-8 m-muted">Scan to see today’s menu</p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full m-navy-bg px-2.5 py-1 fs-8 font-extrabold">
            <Download className="sz-8" /> Download
          </span>
        </div>
      </MockRoot>
    </div>
  );
}

export default function HeroStage() {
  const reduce = useReducedMotion();

  return (
    <div className="hero-stage relative mx-auto min-h-[520px] w-full max-w-[440px] sm:min-h-[560px] lg:ml-auto lg:mr-0">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[42%] h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,70,161,0.3)_0%,transparent_68%)]"
      />

      {/* Sales widget — left */}
      <motion.div
        aria-hidden
        className="absolute left-0 top-[9%] z-[1] w-[37%] overflow-hidden rounded-2xl shadow-xl shadow-[#001B50]/20 ring-1 ring-white/70"
        initial={reduce ? false : { opacity: 0, x: -24, rotate: -10, y: 18 }}
        animate={reduce ? undefined : { opacity: 1, x: 0, rotate: -6, y: [0, -7, 0] }}
        transition={
          reduce
            ? undefined
            : {
                opacity: { duration: 0.7, delay: 0.2 },
                x: { duration: 0.75, delay: 0.2, ease: EASE },
                rotate: { duration: 0.75, delay: 0.2, ease: EASE },
                y: { duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 1 },
              }
        }
      >
        <SalesWidget />
      </motion.div>

      {/* Table QR widget — right */}
      <motion.div
        aria-hidden
        className="absolute bottom-[8%] right-0 z-[1] w-[34%] overflow-hidden rounded-2xl shadow-xl shadow-[#001B50]/20 ring-1 ring-white/70"
        initial={reduce ? false : { opacity: 0, x: 24, rotate: 12, y: 20 }}
        animate={reduce ? undefined : { opacity: 1, x: 0, rotate: 6, y: [0, 8, 0] }}
        transition={
          reduce
            ? undefined
            : {
                opacity: { duration: 0.7, delay: 0.32 },
                x: { duration: 0.75, delay: 0.32, ease: EASE },
                rotate: { duration: 0.75, delay: 0.32, ease: EASE },
                y: { duration: 6.8, repeat: Infinity, ease: "easeInOut", delay: 1.2 },
              }
        }
      >
        <TableQrWidget />
      </motion.div>

      {/* Live badge */}
      <motion.div
        aria-hidden
        className="absolute left-[2%] top-[50%] z-20 flex items-center gap-2 rounded-full border border-primary/15 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#001B50] shadow-md shadow-primary/15 backdrop-blur sm:left-[4%]"
        initial={reduce ? false : { opacity: 0, scale: 0.9 }}
        animate={reduce ? undefined : { opacity: 1, scale: 1, y: [0, -7, 0] }}
        transition={
          reduce
            ? undefined
            : {
                opacity: { duration: 0.4, delay: 0.55 },
                scale: { duration: 0.4, delay: 0.55 },
                y: { duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 1 },
              }
        }
      >
        <span className="relative flex h-2 w-2">
          <span className="hero-pulse-dot absolute inset-0 rounded-full bg-emerald-400 opacity-75" />
          <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Live guest menu
      </motion.div>

      {/* Table QR chip */}
      <motion.div
        aria-hidden
        className="absolute right-[2%] top-[14%] z-20 flex items-center gap-1.5 rounded-full bg-[#001B50] px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg shadow-[#001B50]/30 sm:right-[6%]"
        initial={reduce ? false : { opacity: 0, y: -12 }}
        animate={reduce ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.6 }}
      >
        <QrCode className="h-3.5 w-3.5 text-sky-300" />
        Table QR ready
      </motion.div>

      {/* New-order toast: pops in on a loop */}
      <motion.div
        aria-hidden
        className="absolute bottom-[3%] left-[3%] z-20 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-xl shadow-[#001B50]/20 ring-1 ring-[#001B50]/10 sm:left-[6%]"
        initial={false}
        animate={
          reduce
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: [0, 0, 1, 1, 1, 0], y: [14, 14, 0, 0, 0, -6], scale: [0.95, 0.95, 1, 1, 1, 0.98] }
        }
        transition={reduce ? undefined : { duration: 6, repeat: Infinity, times: [0, 0.12, 0.22, 0.7, 0.86, 1], ease: "easeOut" }}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <BellRing className="h-3.5 w-3.5" />
        </span>
        <span className="leading-tight">
          <span className="block text-[11px] font-extrabold text-[#001B50]">New order · Table 5</span>
          <span className="block text-[10px] text-slate-500">3 dishes · ₹896.80</span>
        </span>
      </motion.div>

      {/* Primary phone */}
      <div className="absolute left-1/2 top-[2%] z-10 w-[70%] max-w-[300px] -translate-x-1/2">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 40, scale: 0.94 }}
          animate={reduce ? undefined : { opacity: 1, scale: 1, y: [0, -12, 0] }}
          transition={
            reduce
              ? undefined
              : {
                  opacity: { duration: 0.6, ease: EASE },
                  scale: { duration: 0.6, ease: EASE },
                  y: { duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0.85 },
                }
          }
          whileHover={reduce ? undefined : { scale: 1.02, transition: { duration: 0.25 } }}
        >
          <div className="hero-phone-glow absolute -inset-4 rounded-[2.4rem] bg-primary/25 blur-2xl" />
          <PhoneFrame
            className="relative mx-auto max-w-none shadow-2xl shadow-[#001B50]/30"
            label="Guest phone menu for Spice Garden with veg filters, categories, and dish prices"
          >
            <GuestMenuMock />
            {!reduce && <span aria-hidden className="hero-scan-line" />}
          </PhoneFrame>
        </motion.div>
      </div>
    </div>
  );
}
