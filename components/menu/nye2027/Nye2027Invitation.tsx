"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";

function storageKey(restaurantId: number | string) {
  return `qrj-nye2027-invitation:${restaurantId}`;
}

function markOpened(restaurantId: number | string) {
  try {
    sessionStorage.setItem(storageKey(restaurantId), "1");
  } catch {
    /* ignore */
  }
}

function hasOpened(restaurantId: number | string) {
  try {
    return Boolean(sessionStorage.getItem(storageKey(restaurantId)));
  } catch {
    return false;
  }
}

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const target = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
  const diff = target - now;
  if (diff <= 0 || diff > 1000 * 60 * 60 * 24 * 60) return null;
  const total = Math.floor(diff / 1000);
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * Sealed invitation cover — unique entry like Menu Book's closed cover.
 * Swipe up or tap to open into the evening acts.
 */
export function Nye2027Invitation({
  restaurantId,
  restaurantName,
  logoUrl,
  coverImage,
  disabled = false,
  onOpened,
}: {
  restaurantId: number | string;
  restaurantName: string;
  logoUrl?: string | null;
  coverImage?: string | null;
  disabled?: boolean;
  onOpened: () => void;
}) {
  const [phase, setPhase] = useState<"boot" | "sealed" | "opening" | "gone">("boot");
  const touchY = useRef<number | null>(null);
  const busy = useRef(false);
  const countdown = useCountdown();
  const host = restaurantName.trim() || "Our table";

  useLayoutEffect(() => {
    if (disabled) {
      setPhase("gone");
      onOpened();
      return;
    }
    if (hasOpened(restaurantId)) {
      setPhase("gone");
      onOpened();
      return;
    }
    setPhase("sealed");
  }, [disabled, restaurantId, onOpened]);

  function open() {
    if (busy.current || phase !== "sealed") return;
    busy.current = true;
    setPhase("opening");
    markOpened(restaurantId);
    window.setTimeout(() => {
      setPhase("gone");
      onOpened();
      busy.current = false;
    }, 780);
  }

  if (phase === "boot" || phase === "gone") return null;

  return (
    <div
      className={`nye-invite fixed inset-0 z-[70] overflow-hidden ${
        phase === "opening" ? "nye-invite-opening" : ""
      }`}
      onTouchStart={(event) => {
        touchY.current = event.changedTouches[0]?.clientY ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchY.current;
        const end = event.changedTouches[0]?.clientY;
        touchY.current = null;
        if (start == null || end == null) return;
        if (start - end > 48) open();
      }}
    >
      <div className="absolute inset-0 bg-[#1c2438]" />
      {coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      ) : null}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(219,191,136,0.28),transparent_42%),radial-gradient(ellipse_at_80%_70%,rgba(120,150,220,0.12),transparent_40%),linear-gradient(180deg,rgba(36,48,73,0.25)_0%,#1c2438_88%)]" />

      {/* Soft firework sparks */}
      <span className="nye-2027-spark left-[14%] top-[14%]" aria-hidden />
      <span className="nye-2027-spark right-[18%] top-[22%]" style={{ animationDelay: "0.8s" }} aria-hidden />
      <span className="nye-2027-spark left-[22%] bottom-[18%]" style={{ animationDelay: "1.6s" }} aria-hidden />
      <span className="nye-2027-spark right-[12%] bottom-[28%]" style={{ animationDelay: "2.2s" }} aria-hidden />
      <span className="nye-2027-particle left-[8%] top-[42%]" aria-hidden />
      <span className="nye-2027-particle right-[10%] top-[36%]" style={{ animationDelay: "1.2s" }} aria-hidden />
      <span className="nye-2027-particle left-[48%] top-[12%]" style={{ animationDelay: "2s" }} aria-hidden />

      <div className="nye-invite-card relative z-[1] flex h-full flex-col items-center justify-center px-5 py-7">
        <div className="nye-invite-seal w-full max-w-[22rem]">
          <div className="nye-2027-frame relative overflow-hidden rounded-[1.5rem] border border-[#dbbf88]/4 bg-[#2a344c]/94 px-5 pb-7 pt-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-sm">
            {/* Top ribbon */}
            <div className="nye-invite-ribbon mx-auto inline-flex items-center gap-2 rounded-full border border-[#dbbf88]/4 bg-[#1c2438]/8 px-3.5 py-1">
              <span className="h-1 w-1 rounded-full bg-[#dbbf88]" aria-hidden />
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#dbbf88]">
                New Year&apos;s Eve
              </p>
              <span className="h-1 w-1 rounded-full bg-[#dbbf88]" aria-hidden />
            </div>

            {logoUrl?.trim() ? (
              <div className="mx-auto mt-5 h-[4.25rem] w-[4.25rem] overflow-hidden rounded-full border border-[#dbbf88]/5 bg-[#1c2438] shadow-[0_0_0_4px_rgba(219,191,136,0.12)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="" className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="nye-invite-clock mx-auto mt-5" aria-hidden>
                <span className="nye-invite-clock-hand" />
              </div>
            )}

            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e8d9b5]">
              {host}
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#c4b396]">
              presents tonight&apos;s menu
            </p>

            <div className="nye-2027-ornament mt-4 text-[9px]" aria-hidden>
              ✦
            </div>

            {/* Clear MENU signal */}
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#dbbf88]">
              Midnight Menu
            </p>
            <h1 className="nye-2027-display mt-1 text-[3.1rem] font-semibold leading-none tracking-tight text-[#faf6ec] sm:text-[3.4rem]">
              2027
            </h1>
            <p className="mx-auto mt-3 max-w-[15.5rem] text-[13px] leading-relaxed text-[#d4c4a0]">
              A New Year tasting journey — open the menu and begin the evening.
            </p>

            {countdown ? (
              <div className="mx-auto mt-5 w-full max-w-[16.5rem]">
                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#c4b396]">
                  Until midnight
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ["Days", countdown.d],
                      ["Hrs", countdown.h],
                      ["Min", countdown.m],
                      ["Sec", countdown.s],
                    ] as const
                  ).map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-[#dbbf88]/25 bg-[#1c2438]/85 px-1 py-2"
                    >
                      <p className="nye-2027-display text-lg font-semibold tabular-nums leading-none text-[#faf6ec]">
                        {pad(value)}
                      </p>
                      <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#dbbf88]">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#dbbf88]">
                Happy New Year
              </p>
            )}

            <button
              type="button"
              onClick={open}
              className="mt-6 inline-flex h-12 w-full max-w-[15.5rem] cursor-pointer items-center justify-center rounded-full border border-[#dbbf88] bg-[#dbbf88] px-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c2438] transition hover:bg-[#edd9b0]"
            >
              Open the menu
            </button>

            <p className="mt-4 inline-flex items-center gap-1 text-[11px] text-[#d4c4a0]">
              <ChevronUp className="h-3.5 w-3.5 animate-bounce" />
              Or swipe up to enter
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
