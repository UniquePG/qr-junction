"use client";

import { Clock } from "lucide-react";
import { useState } from "react";

export type DeliveryHoursView = {
  mode: "MANUAL" | "HOURS";
  openNow: boolean;
  todayLabel: string;
  todayRange: string | null;
  weekLines: Array<{ day: string; range: string; today: boolean; closed: boolean }>;
};

export function DeliveryHoursStrip({
  schedule,
  className = "",
}: {
  schedule: DeliveryHoursView | null | undefined;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!schedule) return null;

  const closed = schedule.mode === "HOURS" && !schedule.openNow;

  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        closed
          ? "border-rose-500/35 bg-gradient-to-br from-rose-500/[0.12] via-transparent to-transparent"
          : "border-current/12 bg-black/[0.03]"
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center gap-3 border-none bg-transparent px-3.5 py-3 text-left"
        aria-expanded={open}
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            closed ? "bg-rose-600 text-white" : "bg-current/90 text-white"
          }`}
        >
          <Clock className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold">{schedule.todayLabel}</span>
          {schedule.todayRange ? (
            <span className="mt-0.5 block text-[11px] leading-relaxed opacity-65">
              {schedule.todayRange}
              {schedule.mode === "HOURS" ? (open ? " · Hide week" : " · Full week") : null}
            </span>
          ) : null}
        </span>
        {closed ? (
          <span className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-[0_1px_2px_rgba(0,0,0,0.18)]">
            Closed
          </span>
        ) : schedule.mode === "HOURS" ? (
          <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
            Open
          </span>
        ) : null}
      </button>

      {open && schedule.weekLines.length > 0 ? (
        <div className="border-t border-current/10 px-3.5 py-3">
          <ul className="space-y-1.5">
            {schedule.weekLines.map((row) => (
              <li
                key={row.day}
                className={`flex items-center justify-between gap-3 text-[12px] ${
                  row.today ? "font-semibold" : "opacity-70"
                }`}
              >
                <span>
                  {row.day}
                  {row.today ? " · today" : ""}
                </span>
                <span className={row.closed ? "opacity-55" : ""}>{row.range}</span>
              </li>
            ))}
          </ul>
          {closed ? (
            <p className="mt-2.5 text-[11px] leading-relaxed text-rose-700 dark:text-rose-300">
              You can browse the menu, but new delivery orders open again in the next window.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
