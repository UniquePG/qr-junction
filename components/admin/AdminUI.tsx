"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import React from "react";

export function AdminStatCard({
  label,
  value,
  hint,
  accent = "default",
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "default" | "navy" | "soft";
  href?: string;
}) {
  const tone =
    accent === "navy"
      ? "border-[#001B50]/15 bg-[#001B50] text-white shadow-[0_10px_28px_rgba(0,27,80,0.18)]"
      : accent === "soft"
        ? "border-[#001B50]/10 bg-[#F4F7FC] text-[#001B50]"
        : "border-slate-200 bg-white text-[#001B50]";
  const labelTone = accent === "navy" ? "text-white/65" : "text-slate-400";
  const hintTone = accent === "navy" ? "text-white/70" : "text-slate-500";
  const valueTone = accent === "navy" ? "text-white" : "text-[#001B50]";

  const body = (
    <>
      <p className={`text-[10px] font-bold uppercase tracking-wider ${labelTone}`}>{label}</p>
      <p className={`mt-2 text-2xl font-black tabular-nums ${valueTone}`}>{value}</p>
      {hint ? <p className={`mt-1 text-xs ${hintTone}`}>{hint}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`block rounded-2xl border p-5 shadow-xs transition hover:brightness-[1.02] ${tone}`}
      >
        {body}
      </Link>
    );
  }

  return <div className={`rounded-2xl border p-5 shadow-xs ${tone}`}>{body}</div>;
}

export function AdminSection({
  title,
  description,
  action,
  children,
  tone = "default",
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  tone?: "default" | "suite";
}) {
  return (
    <section
      className={
        tone === "suite"
          ? "space-y-4 rounded-[1.5rem] border border-[#001B50]/15 bg-[linear-gradient(180deg,#0B1F45_0%,#001B50_48%,#001536_100%)] p-4 text-white shadow-[0_18px_40px_rgba(0,27,80,0.18)] sm:p-5"
          : "space-y-4"
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2
            className={`text-sm font-bold uppercase tracking-[0.14em] ${
              tone === "suite" ? "text-[#9DB7E8]" : "text-[#001B50]"
            }`}
          >
            {title}
          </h2>
          {description ? (
            <p className={`mt-1 text-sm ${tone === "suite" ? "text-white/70" : "text-slate-500"}`}>
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminCard({
  title,
  action,
  children,
  tone = "default",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  tone?: "default" | "suite";
}) {
  return (
    <section
      className={
        tone === "suite"
          ? "rounded-2xl border border-white/10 bg-white/5 shadow-xs backdrop-blur-sm"
          : "rounded-2xl border border-slate-200 bg-white shadow-xs"
      }
    >
      <div
        className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${
          tone === "suite" ? "border-white/10" : "border-slate-100"
        }`}
      >
        <h2
          className={`text-sm font-bold uppercase tracking-wider ${
            tone === "suite" ? "text-white" : "text-[#001B50]"
          }`}
        >
          {title}
        </h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AdminSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full max-w-sm bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
    />
  );
}

export function AdminSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none focus:border-primary"
    >
      {children}
    </select>
  );
}

export function AdminPagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between pt-4 text-xs text-slate-500">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
        >
          Next
        </button>
      </div>
      <span>
        {typeof total === "number" ? `${total.toLocaleString("en-IN")} total · ` : ""}
        Page {page} of {totalPages}
      </span>
    </div>
  );
}

export function AdminTable({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
            {headers.map((header) => (
              <th key={header} className="py-3 pr-4 font-bold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

export function AdminEmpty({ message }: { message: string }) {
  return <p className="text-sm text-slate-500 py-8 text-center">{message}</p>;
}

export function AdminLoading() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-6 h-6 text-primary animate-spin" />
    </div>
  );
}

export function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-primary font-medium hover:underline">
      {children}
    </Link>
  );
}
