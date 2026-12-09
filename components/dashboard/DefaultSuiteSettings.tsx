"use client";

import { useAuth } from "@/components/AuthContext";
import { authService } from "@/lib/api";
import { type SuiteId, writeBrowserSuiteSession } from "@/lib/auth/suites";
import { toast } from "@/lib/toast";
import { Loader2 } from "lucide-react";
import { useState } from "react";

const OPTIONS: Array<{ id: SuiteId | null; label: string; hint: string }> = [
  {
    id: "RESTAURANT",
    label: "Smart Restaurant Suite",
    hint: "Menus, orders, tables & loyalty",
  },
  {
    id: "PLATFORM",
    label: "Main Dashboard",
    hint: "QR toolkit & campaign analytics",
  },
  {
    id: "REVIEWS",
    label: "Review Suite",
    hint: "Ratings & Google review growth",
  },
  {
    id: null,
    label: "Ask every time",
    hint: "Show the suite chooser after each login",
  },
];

export default function DefaultSuiteSettings({ tone = "platform" }: { tone?: "platform" | "dark" }) {
  const { user, refreshUser } = useAuth();
  const [saving, setSaving] = useState<string | null>(null);
  const current = user?.defaultSuite ?? null;
  const dark = tone === "dark";

  const save = async (defaultSuite: SuiteId | null) => {
    const key = defaultSuite ?? "null";
    if (saving) return;
    setSaving(key);
    try {
      const res = await authService.updatePreferences({ defaultSuite });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Could not update preference.");
      }
      if (!defaultSuite) writeBrowserSuiteSession(null);
      await refreshUser();
      toast.success(defaultSuite ? "Default suite updated." : "We'll ask which suite to open next login.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 ${
        dark ? "border-white/10 bg-white/[0.04]" : "border-slate-200 bg-white shadow-xs"
      }`}
    >
      <h2 className={`text-lg font-bold ${dark ? "text-[#FFF8F1]" : "text-[#001B50]"}`}>Default suite</h2>
      <p className={`mt-1 text-sm ${dark ? "text-[#C4B0A0]" : "text-slate-600"}`}>
        Choose where you land after sign-in, or ask every time.
      </p>
      <div className="mt-4 space-y-2">
        {OPTIONS.map((option) => {
          const active = current === option.id;
          const key = option.id ?? "null";
          return (
            <button
              key={key}
              type="button"
              disabled={Boolean(saving)}
              onClick={() => void save(option.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? dark
                    ? "border-[#E08A4F] bg-[#E08A4F]/15"
                    : "border-[#C4622D]/50 bg-[#FFF4EB]"
                  : dark
                    ? "border-white/10 hover:border-white/25"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span>
                <span className={`block text-sm font-semibold ${dark ? "text-[#FFF8F1]" : "text-[#001B50]"}`}>
                  {option.label}
                </span>
                <span className={`block text-xs ${dark ? "text-[#A8927E]" : "text-slate-500"}`}>{option.hint}</span>
              </span>
              {saving === key ? (
                <Loader2 className={`h-4 w-4 shrink-0 animate-spin ${dark ? "text-[#E08A4F]" : "text-[#C4622D]"}`} />
              ) : active ? (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    dark ? "bg-[#F0B429] text-[#1C1410]" : "bg-[#C4622D] text-white"
                  }`}
                >
                  Active
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
