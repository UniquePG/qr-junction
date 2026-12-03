"use client";

import { MockRoot, StatusBar, u } from "@/components/mockups/parts";
import QrSvg from "@/components/mockups/QrSvg";
import { useInView, useReducedMotion } from "framer-motion";
import {
  Check,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Star,
  UserPlus,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Steps 0..last on a loop while on screen; reduced-motion users see the finished state. */
function useLoopStep(last: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setStep((s) => (s >= last + 2 ? 0 : s + 1)), ms);
    return () => clearInterval(id);
  }, [reduce, inView, last, ms]);

  // last+1 and last+2 are "hold" ticks so the finished state stays visible before the loop restarts
  return { ref, step: reduce ? last : Math.min(step, last) };
}

function Shell({ children, refEl }: { children: ReactNode; refEl: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={refEl} className="h-full">
      {children}
    </div>
  );
}

function Field({ label, value, active }: { label: string; value: string; active?: boolean }) {
  return (
    <div
      className="rounded-xl border px-3 py-1.5 transition-colors"
      style={{ borderColor: active ? "var(--m-accent)" : "var(--m-line)", background: "var(--m-field)" }}
    >
      <p className="fs-7 font-bold uppercase tracking-wider m-muted">{label}</p>
      <p className="fs-10 font-bold m-ink">{value}</p>
    </div>
  );
}

export function ReviewMock() {
  const { ref, step } = useLoopStep(5, 850);
  const stars = Math.min(step, 4);
  const draft = step >= 4;
  const tags = ["Tasty food", "Quick service", "Clean tables"];

  return (
    <Shell refEl={ref}>
      <MockRoot>
        <div className="flex h-full flex-col">
          <StatusBar />
          <div className="px-4 pt-2 text-center">
            <span className="mx-auto flex sz-34 items-center justify-center rounded-full fs-13 font-black text-white" style={{ background: "#001b50" }}>
              SG
            </span>
            <p className="mt-1.5 fs-8 font-extrabold uppercase tracking-widest m-accent">After the meal</p>
            <p className="fs-17 font-black m-ink">How was lunch?</p>
            <p className="fs-8 m-muted">Spice Garden · Table 5</p>
          </div>

          <div className="mt-3 flex justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className="sz-26 transition-all duration-300"
                style={{
                  color: s <= stars ? "#f59e0b" : "var(--m-line)",
                  fill: s <= stars ? "#f59e0b" : "transparent",
                  transform: s === stars ? "scale(1.18)" : "scale(1)",
                }}
              />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap justify-center gap-1.5 px-4">
            {tags.map((t, i) => {
              const on = step >= 3 && i < 2;
              return (
                <span
                  key={t}
                  className="rounded-full border px-2.5 py-1 fs-8 font-bold transition-colors"
                  style={{
                    borderColor: on ? "var(--m-accent)" : "var(--m-line)",
                    background: on ? "var(--m-accent-soft)" : "var(--m-card)",
                    color: on ? "var(--m-accent)" : "var(--m-ink)",
                  }}
                >
                  {t}
                </span>
              );
            })}
          </div>

          <div className="mx-4 mt-3 rounded-xl border p-2.5 transition-colors" style={{ borderColor: draft ? "var(--m-accent)" : "var(--m-line)", background: draft ? "var(--m-accent-soft)" : "var(--m-card)" }}>
            <p className="fs-7 font-extrabold uppercase tracking-wider m-accent">Optional draft · edit every word</p>
            <p className="mt-1 fs-10 font-semibold leading-snug m-ink">
              {draft ? "The dosa was crisp and the table was ready when we walked in." : <span className="mock-blink m-muted">Writing a draft…</span>}
            </p>
          </div>

          <div className="mt-auto space-y-1.5 px-4 pb-4">
            <div className="flex items-center justify-center gap-1.5 rounded-xl m-navy-bg py-2.5 fs-10 font-black">
              <Globe className="sz-11" /> Open Google review
            </div>
            <div className="rounded-xl border m-line m-card py-2 text-center fs-9 font-extrabold m-muted">Private note instead</div>
          </div>
        </div>
      </MockRoot>
    </Shell>
  );
}

export function CampaignMock() {
  const { ref, step } = useLoopStep(4, 900);
  const saved = step >= 3;
  const typed = step >= 1;

  return (
    <Shell refEl={ref}>
      <MockRoot>
        <div className="flex h-full flex-col">
          <div style={{ background: "linear-gradient(135deg,#001b50,#0046a1)" }}>
            <StatusBar tone="light" />
            <div className="px-4 pb-4 pt-1 text-white">
              <span className="rounded-full bg-white/15 px-2 py-0.5 fs-8 font-extrabold uppercase tracking-wider">Diwali week</span>
              <p className="mt-1.5 fs-16 font-black leading-tight">Leave your details</p>
              <p className="fs-9 opacity-80">Scanned at: Window QR</p>
            </div>
          </div>

          <div className="space-y-2 px-4 pt-3">
            <Field label="Name" value={typed ? "Asha Rao" : "—"} active={step === 1} />
            <Field label="Email" value={step >= 2 ? "asha@example.com" : "—"} active={step === 2} />
            <Field label="Phone" value={step >= 2 ? "+91 98450 22011" : "—"} />
            <div
              className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 fs-11 font-black text-white transition-colors"
              style={{ background: saved ? "#16a34a" : "#001b50" }}
            >
              {saved ? (
                <>
                  <Check className="sz-12" strokeWidth={3} /> Lead saved
                </>
              ) : (
                "Save my details"
              )}
            </div>
          </div>

          <div className="mt-auto px-4 pb-4">
            <p className="mb-1.5 fs-8 font-extrabold uppercase tracking-wider m-muted">Same campaign, three squares</p>
            <div className="space-y-1.5">
              {[
                ["Shop window", "window"],
                ["MG Road flyer", "flyer"],
                ["Counter card", "counter"],
              ].map(([place, key]) => {
                const hit = key === "window" && saved;
                return (
                  <div key={key} className="flex items-center gap-2 rounded-xl border m-card px-2.5 py-1.5 transition-colors" style={{ borderColor: hit ? "#86efac" : "var(--m-line)" }}>
                    <span className="flex sz-18 items-center justify-center rounded-md m-navy-bg">
                      <QrCode className="sz-10" />
                    </span>
                    <span className="flex-1 fs-9 font-bold m-ink">{place}</span>
                    <span className="rounded-full px-2 py-0.5 fs-7 font-extrabold" style={{ background: hit ? "#dcfce7" : "var(--m-accent-soft)", color: hit ? "#15803d" : "var(--m-accent)" }}>
                      {hit ? "New lead" : "In campaign"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </MockRoot>
    </Shell>
  );
}

export function DynamicMock() {
  const { ref, step } = useLoopStep(3, 1000);
  const swapped = step >= 2;

  return (
    <Shell refEl={ref}>
      <MockRoot>
        <div className="flex h-full flex-col">
          <StatusBar />
          <div className="px-4 pt-2">
            <p className="fs-8 font-extrabold uppercase tracking-widest m-accent">Dynamic QR</p>
            <p className="fs-17 font-black leading-tight m-ink">Same print. New page.</p>
          </div>

          <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl border m-line m-card p-3 m-shadow">
            <div className="shrink-0 rounded-lg border m-line bg-white p-1.5" style={{ width: u(74), height: u(74) }}>
              <QrSvg value="https://qrjunction.in/diwali" />
            </div>
            <div className="min-w-0">
              <p className="fs-7 font-bold uppercase tracking-wider m-muted">Printed code</p>
              <p className="fs-11 font-black m-ink">qrjunction.in/diwali</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full m-soft px-2 py-0.5 fs-7 font-extrabold m-accent">
                <span className="mock-blink inline-block rounded-full bg-current" style={{ width: u(4), height: u(4) }} /> Live
              </span>
            </div>
          </div>

          <div className="mx-4 mt-3 space-y-2">
            <div className="rounded-xl border m-line m-card px-3 py-2">
              <p className="fs-7 font-bold uppercase tracking-wider m-muted">Was opening</p>
              <p className={`fs-10 font-bold transition-all ${swapped ? "line-through m-muted" : "m-ink"}`}>Last month’s offer</p>
            </div>
            <div className="flex justify-center m-muted">
              <span className="fs-14">↓</span>
            </div>
            <div className="rounded-xl border px-3 py-2 transition-colors" style={{ borderColor: swapped ? "#86efac" : "var(--m-line)", background: swapped ? "#f0fdf4" : "var(--m-card)" }}>
              <p className="fs-7 font-bold uppercase tracking-wider" style={{ color: swapped ? "#15803d" : "var(--m-muted)" }}>
                Opens now
              </p>
              <p className="fs-10 font-black m-ink">{swapped ? "This week’s menu" : "Waiting for your change…"}</p>
            </div>
          </div>

          <div className="mt-auto px-4 pb-4">
            <div className="rounded-xl border m-line m-card px-3 py-2 text-center fs-9 font-extrabold m-ink">
              Edit destination · no reprint
            </div>
          </div>
        </div>
      </MockRoot>
    </Shell>
  );
}

export function CardMock() {
  const { ref, step } = useLoopStep(3, 1000);
  const saved = step >= 2;

  return (
    <Shell refEl={ref}>
      <MockRoot>
        <div className="flex h-full flex-col">
          <div className="relative" style={{ background: "linear-gradient(135deg,#0046a1,#001b50)" }}>
            <StatusBar tone="light" />
            <div className="hu-30" />
            <span
              className="absolute left-1/2 flex items-center justify-center rounded-full fs-16 font-black text-white shadow-lg"
              style={{ bottom: u(-26), marginLeft: u(-26), width: u(52), height: u(52), background: "#0046a1", border: `${u(3)} solid var(--m-card)` }}
            >
              MS
            </span>
          </div>

          <div className="px-4 pt-9 text-center">
            <p className="fs-15 font-black m-ink">Meera Shah</p>
            <p className="fs-9 font-semibold m-muted">Owner · Shah Stores</p>
          </div>

          <div className="px-4 pt-3">
            <div
              className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 fs-11 font-black text-white transition-colors"
              style={{ background: saved ? "#16a34a" : "#001b50" }}
            >
              {saved ? (
                <>
                  <Check className="sz-12" strokeWidth={3} /> Contact saved
                </>
              ) : (
                <>
                  <UserPlus className="sz-12" /> Save contact
                </>
              )}
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[
                { Icon: Phone, l: "Call", c: "#0046a1" },
                { Icon: MessageCircle, l: "WhatsApp", c: "#16a34a" },
                { Icon: Mail, l: "Email", c: "#c2701f" },
                { Icon: Globe, l: "Web", c: "#001b50" },
              ].map(({ Icon, l, c }) => (
                <div key={l} className="flex flex-col items-center gap-1 rounded-xl border m-line m-card py-1.5">
                  <Icon className="sz-12" style={{ color: c }} />
                  <span className="fs-7 font-bold m-ink">{l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-1.5 px-4">
            {[
              [Phone, "+91 98450 11220"],
              [Mail, "meera@shahstores.in"],
              [MapPin, "MG Road, Bengaluru"],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Phone;
              return (
                <div key={text as string} className="flex items-center gap-2 rounded-xl border m-line m-card px-2.5 py-1.5">
                  <I className="sz-10 m-accent" />
                  <span className="fs-9 font-semibold m-ink">{text as string}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-auto flex items-center justify-between px-4 pb-4">
            <p className="fs-8 leading-snug m-muted">
              Update the number once.
              <br />
              Old printed cards still work.
            </p>
            <div className="rounded-md border m-line bg-white p-1" style={{ width: u(40), height: u(40) }}>
              <QrSvg value="https://qrjunction.in/c/meera-shah" />
            </div>
          </div>
        </div>
      </MockRoot>
    </Shell>
  );
}
