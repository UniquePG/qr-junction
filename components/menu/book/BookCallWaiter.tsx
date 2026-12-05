"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, CircleQuestionMark, GlassWater, Loader2, Receipt, Sparkles, X } from "lucide-react";
import { publicService } from "@/lib/api";
import { getAnonymousId } from "@/lib/guestAnalytics";
import { formatTableLabel } from "@/lib/orders/displayId";
import { toast } from "@/lib/toast";
import {
  WAITER_COOLDOWN_SECONDS,
  WAITER_REASON_LABELS,
  WAITER_REASONS,
  type WaiterReason,
} from "@/lib/waiter/types";

function cooldownStorageKey(restaurantId: number | string, tableNumber: string) {
  return `qrj-waiter-cooldown:${restaurantId}:${tableNumber}`;
}

function readCooldownUntil(restaurantId: number | string, tableNumber: string) {
  try {
    const until = Number(sessionStorage.getItem(cooldownStorageKey(restaurantId, tableNumber)));
    return Number.isFinite(until) ? until : 0;
  } catch {
    return 0;
  }
}

function writeCooldownUntil(restaurantId: number | string, tableNumber: string, until: number) {
  try {
    sessionStorage.setItem(cooldownStorageKey(restaurantId, tableNumber), String(until));
  } catch {
    /* ignore */
  }
}

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const REASON_META: Record<
  WaiterReason,
  { icon: typeof Bell; hint: string }
> = {
  BILL: { icon: Receipt, hint: "Ready for the cheque" },
  WATER: { icon: GlassWater, hint: "A refill, please" },
  ASSISTANCE: { icon: Sparkles, hint: "A little help at the table" },
  OTHER: { icon: CircleQuestionMark, hint: "Something else" },
};

export type BookCallWaiterTarget = {
  restaurantId: number;
  tableNumber: string;
  tableCode?: string | null;
};

export function BookCallWaiterButton({
  restaurantId,
  tableNumber,
  tableCode,
}: BookCallWaiterTarget) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<WaiterReason | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const tick = () => {
      const until = readCooldownUntil(restaurantId, tableNumber);
      setRemaining(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [restaurantId, tableNumber]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const coolingDown = remaining > 0;
  const reasons = useMemo(() => WAITER_REASONS, []);

  async function submit() {
    if (!reason || coolingDown || submitting) return;
    setSubmitting(true);
    try {
      let guestKey: string | null = null;
      try {
        guestKey = getAnonymousId();
      } catch {
        guestKey = null;
      }

      const res = await publicService.createWaiterRequest({
        restaurantId,
        tableCode: tableCode ?? "",
        reason,
        guestKey,
      });
      const data = res.data as {
        cooldownSeconds?: number;
        error?: string;
      };

      if (!res.ok) {
        const cooldown =
          typeof data.cooldownSeconds === "number" && data.cooldownSeconds > 0
            ? data.cooldownSeconds
            : res.status === 429 || res.status === 409
              ? WAITER_COOLDOWN_SECONDS
              : 0;
        if (cooldown > 0) {
          writeCooldownUntil(restaurantId, tableNumber, Date.now() + cooldown * 1000);
          setRemaining(cooldown);
        }
        toast.error(data.error || "Could not call the waiter.");
        return;
      }

      const cooldown = Number(data.cooldownSeconds) || WAITER_COOLDOWN_SECONDS;
      writeCooldownUntil(restaurantId, tableNumber, Date.now() + cooldown * 1000);
      setRemaining(cooldown);
      setOpen(false);
      setReason(null);
      toast.success("Waiter notified");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not call the waiter.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        data-no-flip
        disabled={coolingDown}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-[#c4a574]/55 bg-[#f7f0e4] px-2.5 text-[#8a3f1a] shadow-[0_4px_12px_rgba(28,20,16,0.12)] disabled:cursor-not-allowed disabled:opacity-55"
        aria-label={coolingDown ? `Waiter cooldown ${formatCountdown(remaining)}` : "Call waiter"}
      >
        <Bell className="h-3 w-3" strokeWidth={2.25} />
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
          {coolingDown ? formatCountdown(remaining) : "Waiter"}
        </span>
      </button>

      {mounted && open
        ? createPortal(
            <div
              className="fixed inset-0 z-[88] flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
              onClick={() => {
                if (!submitting) setOpen(false);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="menu-book-paper relative w-full max-w-md overflow-hidden rounded-t-2xl border border-[#c4a574]/45 shadow-2xl sm:rounded-md"
                onClick={(event) => event.stopPropagation()}
                style={{ transform: "perspective(1200px) rotateX(1.2deg)" }}
              >
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#1a100c]/20 to-transparent" />

                <div className="flex items-start justify-between gap-3 border-b border-[#d4c4a8] px-5 pb-3 pt-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a3f1a]">Table service</p>
                    <h2 id={titleId} className="mt-1 text-[1.25rem] font-semibold tracking-tight text-[#1c1410]">
                      Call the waiter
                    </h2>
                    <p className="mt-1 text-[12px] text-[#6b5a50]">
                      {formatTableLabel(tableNumber)} · choose what you need
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    aria-label="Close"
                    onClick={() => setOpen(false)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d4c4a8] bg-white text-[#1c1410]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 px-5 py-4">
                  {reasons.map((item) => {
                    const meta = REASON_META[item];
                    const Icon = meta.icon;
                    const active = reason === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={submitting}
                        onClick={() => setReason(item)}
                        className={`flex cursor-pointer flex-col items-start gap-2 rounded-md border px-3 py-3 text-left transition ${
                          active
                            ? "border-[#1c1410] bg-[#1c1410] text-[#f7f0e4]"
                            : "border-[#d4c4a8] bg-[#fffaf3] text-[#1c1410]"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            active ? "bg-white/10 text-[#c4a574]" : "bg-[#f3ead9] text-[#8a3f1a]"
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block text-[13px] font-semibold">{WAITER_REASON_LABELS[item]}</span>
                          <span className={`mt-0.5 block text-[11px] ${active ? "text-[#cbb9a0]" : "text-[#a08b7c]"}`}>
                            {meta.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-[#d4c4a8] px-5 py-4">
                  <button
                    type="button"
                    disabled={!reason || submitting || coolingDown}
                    onClick={() => void submit()}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[#1c1410] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#f7f0e4] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
                    {submitting ? "Sending…" : coolingDown ? `Wait ${formatCountdown(remaining)}` : "Ring the table"}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
