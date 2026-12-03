"use client";

import { DishArt, MockRoot, StatusBar, VegMark, u } from "@/components/mockups/parts";
import PhoneFrame from "@/components/sections/PhoneFrame";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Bell, CheckCircle2, ChefHat, Clock3, ArrowRight, UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const STEPS = 8;
const TICK_MS = 1500;
const REST_STEP = 6; // what reduced-motion users see

type Stage = "placed" | "preparing" | "ready" | "served";

const STAGE_STYLE: Record<Stage, { label: string; bg: string; fg: string }> = {
  placed: { label: "New", bg: "#fef3c7", fg: "#b45309" },
  preparing: { label: "Cooking", bg: "#dbeafe", fg: "#1d4ed8" },
  ready: { label: "Ready", bg: "#dcfce7", fg: "#15803d" },
  served: { label: "Served", bg: "#e5e7eb", fg: "#6b7280" },
};

const SHEET: Record<number, { icon: typeof Bell; fg: string; bg: string; title: string; sub: string }> = {
  2: { icon: Bell, fg: "#c2701f", bg: "#faebd0", title: "Waiter called", sub: "Table 5 · someone will be with you shortly" },
  3: { icon: CheckCircle2, fg: "#15803d", bg: "#dcfce7", title: "Waiter is on the way", sub: "Usually under a minute" },
  4: { icon: CheckCircle2, fg: "#15803d", bg: "#dcfce7", title: "Order sent to the kitchen", sub: "3 dishes · ₹896.80" },
  5: { icon: ChefHat, fg: "#1d4ed8", bg: "#dbeafe", title: "Preparing your plate", sub: "The kitchen is on it" },
  6: { icon: UtensilsCrossed, fg: "#15803d", bg: "#dcfce7", title: "Ready at the pass", sub: "Enjoy your meal" },
};

function GuestPhone({ step }: { step: number }) {
  const sheetOpen = step >= 2 && step <= 6;
  const sheet = SHEET[Math.min(Math.max(step, 2), 6)];
  const SheetIcon = sheet.icon;
  const tapping = step === 1;

  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <div className="shrink-0" style={{ background: "linear-gradient(135deg,#001b50,#0046a1)" }}>
          <StatusBar tone="light" />
          <div className="flex items-center justify-between px-4 pb-3 pt-1 text-white">
            <div>
              <p className="fs-14 font-black">Spice Garden</p>
              <p className="fs-8 opacity-75">Main menu</p>
            </div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 fs-9 font-extrabold">Table 5</span>
          </div>
        </div>

        <div className="px-3 pt-3">
          {[
            {
              head: "Starters",
              dishes: [
                { n: "Paneer Tikka", p: "₹220", k: "tikka" as const, v: true },
                { n: "Veg Spring Rolls", p: "₹160", k: "roll" as const, v: true },
                { n: "Chicken Seekh Kebab", p: "₹280", k: "kebab" as const, v: false },
              ],
            },
            {
              head: "Mains",
              dishes: [
                { n: "Butter Chicken", p: "₹350", k: "curry" as const, v: false },
                { n: "Garlic Naan", p: "₹60", k: "naan" as const, v: true },
              ],
            },
          ].map((group, gi) => (
            <div key={group.head} className={gi ? "mt-3" : ""}>
              <p className="text-center fs-11 font-black uppercase tracking-wider m-accent">{group.head}</p>
              <div className="mt-2 space-y-2">
                {group.dishes.map((d) => (
                  <div key={d.n} className="flex items-center gap-2 rounded-xl border m-line m-card p-2.5 m-shadow">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 fs-10 font-extrabold m-ink">
                        <VegMark veg={d.v} />
                        <span className="truncate">{d.n}</span>
                      </p>
                      <p className="mt-1 fs-11 font-black m-accent">{d.p}</p>
                    </div>
                    <DishArt kind={d.k} className="sz-38" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div className="absolute left-3 right-3 flex gap-2" style={{ bottom: u(12) }}>
          <motion.div
            className="relative flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 m-accent-line m-card py-2.5 fs-10 font-black m-accent shadow-lg"
            animate={{ scale: tapping ? 0.94 : 1 }}
            transition={{ duration: 0.18 }}
          >
            <Bell className="sz-12" />
            Call waiter
            {tapping && (
              <span className="pointer-events-none absolute left-1/2 top-1/2" style={{ width: 0, height: 0 }}>
                <span className="mock-ripple absolute rounded-full" style={{ width: u(34), height: u(34), left: u(-17), top: u(-17), background: "rgba(0,70,161,0.35)" }} />
                <span className="absolute rounded-full" style={{ width: u(12), height: u(12), left: u(-6), top: u(-6), background: "rgba(0,27,80,0.55)" }} />
              </span>
            )}
          </motion.div>
          <div className="flex flex-1 items-center justify-center rounded-xl m-navy-bg py-2.5 fs-10 font-black shadow-lg">View plate</div>
        </div>

        {/* Dim + bottom sheet */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ background: "rgba(0,27,80,0.4)" }}
          animate={{ opacity: sheetOpen ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t m-line m-card px-4 pb-5 pt-4 shadow-2xl"
          animate={{ y: sheetOpen ? "0%" : "108%" }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          <div className="mx-auto mb-3 h-1 w-9 rounded-full" style={{ background: "var(--m-line)" }} />
          <div className="flex items-center gap-3">
            <div className="relative shrink-0" style={{ width: u(40), height: u(40) }}>
              {(step === 2 || step === 3) && (
                <span className="mock-ring absolute inset-0 rounded-full" style={{ background: sheet.fg, opacity: 0.35 }} />
              )}
              <span
                className="relative flex h-full w-full items-center justify-center rounded-full"
                style={{ background: sheet.bg, color: sheet.fg }}
              >
                <SheetIcon className={`sz-18 ${step === 2 ? "mock-bell" : ""}`} />
              </span>
            </div>
            <div className="min-w-0">
              <p className="fs-13 font-black m-ink">{sheet.title}</p>
              <p className="mt-0.5 fs-9 leading-snug m-muted">{sheet.sub}</p>
            </div>
          </div>
          {step >= 4 && (
            <div className="mt-3 flex gap-1">
              {["Sent", "Cooking", "Ready"].map((l, i) => (
                <div key={l} className="flex-1">
                  <div className="h-1 rounded-full" style={{ background: i <= step - 4 ? "#16a34a" : "var(--m-line)" }} />
                  <p className="mt-1 text-center fs-7 font-bold m-muted">{l}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </MockRoot>
  );
}

function stageOf(id: "A" | "B" | "C", step: number): Stage | null {
  if (id === "A") return step <= 3 ? "preparing" : step <= 5 ? "ready" : "served";
  if (id === "B") return step <= 1 ? "placed" : step <= 5 ? "preparing" : "ready";
  if (step < 4) return null;
  return step === 4 ? "placed" : step === 5 ? "preparing" : "ready";
}

function Ticket({ table, total, items, stage, highlight }: { table: string; total: string; items: string; stage: Stage; highlight?: boolean }) {
  const s = STAGE_STYLE[stage];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -14, scale: 0.97 }}
      animate={{ opacity: stage === "served" ? 0.55 : 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border m-card p-2.5 m-shadow"
      style={{ borderColor: highlight ? "#0046a1" : "var(--m-line)" }}
    >
      <div className="flex items-center justify-between">
        <p className="fs-11 font-black m-ink">{table}</p>
        <span className="rounded-full px-2 py-0.5 fs-8 font-extrabold transition-colors" style={{ background: s.bg, color: s.fg }}>
          {s.label}
        </span>
      </div>
      <p className="mt-1 truncate fs-8 m-muted">{items}</p>
      <div className="mt-1.5 flex items-center justify-between">
        <p className="fs-10 font-black m-ink">{total}</p>
        <div className="flex gap-0.5">
          {(["placed", "preparing", "ready"] as Stage[]).map((st, i) => {
            const order = ["placed", "preparing", "ready", "served"].indexOf(stage);
            return <span key={st} className="rounded-full" style={{ width: u(14), height: u(3), background: i <= order ? s.fg : "var(--m-line)" }} />;
          })}
        </div>
      </div>
    </motion.div>
  );
}

function StaffPhone({ step }: { step: number }) {
  const stageA = stageOf("A", step)!;
  const stageB = stageOf("B", step)!;
  const stageC = stageOf("C", step);
  const banner = step === 2 || step === 3;

  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <div className="m-card border-b m-line">
          <StatusBar />
          <div className="flex items-center justify-between px-3.5 pb-2.5 pt-1">
            <div>
              <p className="fs-8 font-extrabold uppercase tracking-widest m-accent">Kitchen</p>
              <p className="fs-15 font-black leading-tight m-ink">Orders</p>
            </div>
            <span className="relative flex sz-24 items-center justify-center rounded-full border m-line m-card">
              <Bell className="sz-11 m-ink" />
              {banner && <span className="mock-blink absolute right-0 top-0 rounded-full bg-red-500" style={{ width: u(7), height: u(7) }} />}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3.5 pt-2.5">
          <span className="rounded-full m-navy-bg px-2.5 py-1 fs-9 font-extrabold">Orders</span>
          <span className="rounded-full border m-line m-card px-2.5 py-1 fs-9 font-bold m-muted">Payments</span>
          <span className="ml-auto inline-flex items-center gap-1 fs-8 font-bold m-muted">
            <Clock3 className="sz-9" /> 12 min
          </span>
        </div>

        <div className="flex-1 overflow-hidden px-3 pt-2.5">
          <div className="space-y-2">
            {stageC && (
              <Ticket key="C" table="Table 5" total="₹896.80" items="Butter Chicken, Garlic Naan ×3, Hakka Noodles ×2" stage={stageC} highlight />
            )}
            <Ticket key="B" table="Table 7" total="₹420" items="Dal Makhani, Garlic Naan ×2" stage={stageB} />
            <Ticket key="A" table="Table 2" total="₹560" items="Paneer Tikka ×2, Spring Rolls" stage={stageA} />
            <Ticket key="D" table="Table 9" total="₹310" items="Veg Biryani, Masala Chai ×2" stage="served" />
            <Ticket key="E" table="Table 1" total="₹180" items="Hakka Noodles, Cold Coffee" stage="served" />
          </div>
        </div>

        {/* Incoming call-waiter alert */}
        <motion.div
          className="absolute inset-x-2.5 flex items-center gap-2 rounded-xl border bg-white px-3 py-2 shadow-xl"
          style={{ top: u(34), borderColor: step === 3 ? "#86efac" : "#fcd9a8" }}
          initial={false}
          animate={{ y: banner ? 0 : -70, opacity: banner ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
        >
          <span
            className="flex sz-24 items-center justify-center rounded-full"
            style={{ background: step === 3 ? "#dcfce7" : "#faebd0", color: step === 3 ? "#15803d" : "#c2701f" }}
          >
            {step === 3 ? <CheckCircle2 className="sz-12" /> : <Bell className="sz-12 mock-bell" />}
          </span>
          <div className="min-w-0">
            <p className="fs-10 font-black" style={{ color: "#0b1b3f" }}>
              {step === 3 ? "Accepted · on the way" : "Table 5 needs a waiter"}
            </p>
            <p className="fs-8" style={{ color: "#6b7a90" }}>
              {step === 3 ? "Floor staff" : "just now"}
            </p>
          </div>
        </motion.div>
      </div>
    </MockRoot>
  );
}

export default function ServiceScene() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setTick((t) => (t + 1) % STEPS), TICK_MS);
    return () => clearInterval(id);
  }, [reduce, inView]);

  const step = reduce ? REST_STEP : tick;
  const linkOn = step === 2 || step === 4;

  return (
    <div ref={ref} className="relative">
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div>
          <PhoneFrame
            className="max-w-none"
            label="Guest phone menu: a guest taps Call waiter, then sends an order to the kitchen"
          >
            <GuestPhone step={step} />
          </PhoneFrame>
          <p className="mt-3 text-center text-xs font-bold uppercase tracking-wider text-sky-200">Guest · table QR</p>
        </div>
        <div>
          <PhoneFrame
            className="max-w-none"
            label="Staff phone: the waiter alert arrives and the kitchen board moves orders from new to cooking to ready"
          >
            <StaffPhone step={step} />
          </PhoneFrame>
          <p className="mt-3 text-center text-xs font-bold uppercase tracking-wider text-sky-200">Floor · live orders</p>
        </div>
      </div>

      {/* Link between the two devices */}
      <div className="pointer-events-none absolute left-1/2 top-[44%] z-20 -translate-x-1/2 -translate-y-1/2">
        <motion.span
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-[#001B50]/10"
          animate={{ scale: linkOn ? 1.2 : 1, backgroundColor: linkOn ? "#0046a1" : "#ffffff" }}
          transition={{ duration: 0.3 }}
        >
          <ArrowRight className={`h-4 w-4 ${linkOn ? "text-white" : "text-[#001B50]"}`} />
        </motion.span>
      </div>
    </div>
  );
}
