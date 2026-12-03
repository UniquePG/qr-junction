import { BatteryFull, Signal, Wifi } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

/** 1 design unit = 1/300 of the screen width (see .mock-root in globals.css). */
export const u = (n: number) => `calc(${n} * var(--u))`;

type Theme = "cream" | "midnight";

export function MockRoot({
  children,
  theme = "cream",
  base,
  fit = false,
  className = "",
}: {
  children: ReactNode;
  theme?: Theme;
  /** Design width in px. Defaults to 300 (a phone screen). */
  base?: number;
  /** Height follows content (for floating widgets) instead of filling a phone screen. */
  fit?: boolean;
  className?: string;
}) {
  const style = base ? ({ "--u": `calc(100cqw / ${base})` } as CSSProperties) : undefined;
  return (
    <div className={`mock-root ${fit ? "mock-fit" : ""} ${className}`} data-theme={theme} style={style}>
      {children}
    </div>
  );
}

export function StatusBar({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <div
      className="flex items-center justify-between px-5 pb-1 pt-2.5 fs-9 font-bold"
      style={{ color: tone === "light" ? "#fff" : "var(--m-ink)" }}
    >
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <Signal className="sz-9" strokeWidth={2.5} />
        <Wifi className="sz-9" strokeWidth={2.5} />
        <BatteryFull className="sz-12" strokeWidth={2} />
      </span>
    </div>
  );
}

/** In-app top bar: status bar + title row. */
export function AppBar({
  title,
  back = true,
  right,
}: {
  title: string;
  back?: boolean;
  right?: ReactNode;
}) {
  return (
    <div className="m-card border-b m-line">
      <StatusBar />
      <div className="flex items-center justify-between px-4 pb-2.5 pt-1">
        <span className="fs-14 font-extrabold m-ink">
          {back && <span className="mr-1.5 font-medium m-muted">←</span>}
          {title}
        </span>
        {right}
      </div>
    </div>
  );
}

export function VegMark({ veg = true }: { veg?: boolean }) {
  const c = veg ? "#16a34a" : "#dc2626";
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center bg-white"
      style={{ width: u(9), height: u(9), border: `${u(1.2)} solid ${c}`, borderRadius: u(2) }}
    >
      <span
        style={{
          width: u(4.4),
          height: u(4.4),
          background: c,
          borderRadius: veg ? "9999px" : 0,
          clipPath: veg ? undefined : "polygon(50% 0, 100% 100%, 0 100%)",
        }}
      />
    </span>
  );
}

export function Toggle({ on = true }: { on?: boolean }) {
  return (
    <span
      className="relative inline-block shrink-0 rounded-full"
      style={{
        width: u(26),
        height: u(15),
        background: on ? "#16a34a" : "#cbd5e1",
      }}
    >
      <span
        className="absolute rounded-full bg-white shadow"
        style={{
          top: u(1.5),
          left: on ? u(12.5) : u(1.5),
          width: u(12),
          height: u(12),
        }}
      />
    </span>
  );
}

export type DishKind = "tikka" | "roll" | "kebab" | "curry" | "naan" | "noodles" | "rice" | "drink";

/** Hand-drawn dish illustration so mockups never need food photos. */
export function DishArt({
  kind,
  tone = "#faebd0",
  className = "",
}: {
  kind: DishKind;
  tone?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="presentation" aria-hidden>
      <rect width="48" height="48" rx="10" fill={tone} />
      {kind !== "naan" && kind !== "drink" && (
        <>
          <circle cx="24" cy="25" r="17.5" fill="#fff" stroke="#e8dfcf" strokeWidth="1" />
          <circle cx="24" cy="25" r="13" fill="#fbf8f2" stroke="#efe7d7" strokeWidth="0.8" />
        </>
      )}

      {kind === "tikka" && (
        <g>
          <line x1="9" y1="38" x2="39" y2="13" stroke="#8a5a2b" strokeWidth="1.6" strokeLinecap="round" />
          <g transform="rotate(-38 17 31)">
            <rect x="12" y="27" width="10" height="9" rx="2.4" fill="#e2863a" />
            <rect x="14" y="29" width="3" height="2" rx="1" fill="#b85c1c" opacity="0.7" />
          </g>
          <g transform="rotate(-38 25 25)">
            <rect x="20.5" y="21" width="9" height="8.5" rx="2.4" fill="#4f9a3d" />
          </g>
          <g transform="rotate(-38 32 19)">
            <rect x="27" y="15" width="10" height="9" rx="2.4" fill="#d9742c" />
            <rect x="29" y="17" width="3" height="2" rx="1" fill="#b85c1c" opacity="0.7" />
          </g>
        </g>
      )}

      {kind === "roll" && (
        <g>
          <g transform="rotate(-24 22 22)">
            <rect x="9" y="17" width="26" height="9" rx="4.5" fill="#e6a842" />
            <rect x="9" y="17" width="26" height="4" rx="2" fill="#f3c566" opacity="0.8" />
            <circle cx="14" cy="21.5" r="2.4" fill="#cf8a1f" opacity="0.7" />
          </g>
          <g transform="rotate(-24 24 31)">
            <rect x="12" y="27" width="26" height="9" rx="4.5" fill="#dd9b36" />
            <rect x="12" y="27" width="26" height="4" rx="2" fill="#f0bd5b" opacity="0.8" />
          </g>
          <circle cx="36.5" cy="14" r="4.4" fill="#fff" stroke="#e6dccb" strokeWidth="0.8" />
          <circle cx="36.5" cy="14" r="2.8" fill="#d6402d" />
        </g>
      )}

      {kind === "kebab" && (
        <g>
          <line x1="8" y1="31" x2="40" y2="19" stroke="#8a5a2b" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="14.5" cy="29" rx="5.4" ry="3.4" transform="rotate(-21 14.5 29)" fill="#8f4a25" />
          <ellipse cx="23" cy="26" rx="5.6" ry="3.5" transform="rotate(-21 23 26)" fill="#a35a2e" />
          <ellipse cx="31.5" cy="22.8" rx="5.4" ry="3.4" transform="rotate(-21 31.5 22.8)" fill="#8f4a25" />
          <circle cx="12" cy="36" r="3.6" fill="none" stroke="#b3366b" strokeWidth="1.6" />
          <path d="M33 34 q4 -5 8 0 z" fill="#79b43a" />
        </g>
      )}

      {kind === "curry" && (
        <g>
          <path d="M9 26 h30 a15 13 0 0 1 -30 0z" fill="#fff" stroke="#e2d8c6" strokeWidth="0.9" />
          <ellipse cx="24" cy="26" rx="15" ry="4.4" fill="#d2561f" />
          <ellipse cx="24" cy="25.4" rx="11.5" ry="3" fill="#e57b32" />
          <path d="M16 25.5 q4 -2.6 8 0 t8 0" fill="none" stroke="#fbe0b5" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="20" cy="24.6" r="1" fill="#4f9a3d" />
          <circle cx="29" cy="26.2" r="1" fill="#4f9a3d" />
          <circle cx="25" cy="27" r="0.9" fill="#4f9a3d" />
        </g>
      )}

      {kind === "naan" && (
        <g>
          <path
            d="M24 6.5 C35 14 40.5 27 32 38 C28 43 20 43 16 38 C7.5 27 13 14 24 6.5 Z"
            fill="#f2d7a2"
            stroke="#d9b574"
            strokeWidth="1"
          />
          <circle cx="21" cy="19" r="1.7" fill="#bb8240" opacity="0.8" />
          <circle cx="28" cy="25" r="2" fill="#bb8240" opacity="0.8" />
          <circle cx="20.5" cy="30" r="1.5" fill="#bb8240" opacity="0.8" />
          <circle cx="27" cy="34" r="1.3" fill="#bb8240" opacity="0.8" />
          <path d="M24 14 V35" stroke="#e8c98d" strokeWidth="1" strokeLinecap="round" />
          <ellipse cx="24" cy="21" rx="3.4" ry="1.6" fill="#fff6dd" opacity="0.8" />
        </g>
      )}

      {kind === "noodles" && (
        <g>
          <path d="M10 25 h28 a14 12 0 0 1 -28 0z" fill="#1d4f9c" />
          <path d="M10 25 h28" stroke="#fff" strokeWidth="1.2" />
          <path
            d="M13 24 q3 -7 6 0 t6 0 t6 0 t6 0"
            fill="none"
            stroke="#eab949"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M14 21.5 q3 -6 6 0 t6 0 t6 0"
            fill="none"
            stroke="#f2cc63"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="21" cy="19.5" r="1.3" fill="#4f9a3d" />
          <circle cx="30" cy="20.5" r="1.1" fill="#d9402d" />
          <line x1="30" y1="9" x2="37" y2="21" stroke="#8a5a2b" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="33" y1="8" x2="39" y2="19" stroke="#8a5a2b" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {kind === "rice" && (
        <g>
          <path d="M11 27 h26 a13 11 0 0 1 -26 0z" fill="#1f5db3" />
          <path d="M12 27 q12 -17 24 0 z" fill="#fff" stroke="#e6dccb" strokeWidth="0.8" />
          <circle cx="21" cy="22.5" r="0.9" fill="#e9dfc8" />
          <circle cx="26" cy="20.5" r="0.9" fill="#e9dfc8" />
          <circle cx="29" cy="24" r="0.9" fill="#e9dfc8" />
          <circle cx="23.5" cy="25" r="0.9" fill="#e9dfc8" />
          <circle cx="24.5" cy="17" r="1.5" fill="#4f9a3d" />
        </g>
      )}

      {kind === "drink" && (
        <g>
          <path d="M15 12 h18 l-2.6 28 a3 3 0 0 1 -3 2.6 h-6.8 a3 3 0 0 1 -3 -2.6 z" fill="#e7f1fb" stroke="#bcd3ea" strokeWidth="1" />
          <path d="M16.6 22 h14.8 l-1.9 18 a2.5 2.5 0 0 1 -2.5 2.2 h-6 a2.5 2.5 0 0 1 -2.5 -2.2 z" fill="#f0a23a" opacity="0.92" />
          <line x1="28" y1="6" x2="25" y2="26" stroke="#d6402d" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="22" cy="28" r="1.6" fill="#fff" opacity="0.6" />
          <circle cx="27" cy="33" r="1.2" fill="#fff" opacity="0.6" />
          <circle cx="33.5" cy="13" r="4.2" fill="#a4d04e" stroke="#7fae2c" strokeWidth="0.8" />
        </g>
      )}
    </svg>
  );
}

export function Pill({
  children,
  active = false,
  className = "",
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-1 fs-9 font-bold ${
        active ? "border-transparent m-navy-bg" : "m-card m-line m-ink"
      } ${className}`}
    >
      {children}
    </span>
  );
}
