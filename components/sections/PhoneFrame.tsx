import type { ReactNode } from "react";

/**
 * CSS phone chrome around a coded mockup. The screen is a size container, so the UI inside
 * (see components/mockups) scales with the phone's width. Decorative: exposed as one image.
 */
export default function PhoneFrame({
  children,
  label,
  className = "",
  aspect = "300 / 620",
}: {
  children: ReactNode;
  /** Short description for assistive tech; the mockup text itself is hidden from it. */
  label: string;
  className?: string;
  aspect?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative mx-auto w-full max-w-[280px] rounded-[2.2rem] border-[5px] border-[#001B50] bg-[#001B50] shadow-xl shadow-slate-900/15 sm:max-w-[300px] ${className}`}
    >
      <div className="absolute left-1/2 top-[6px] z-20 h-[13px] w-[72px] -translate-x-1/2 rounded-full bg-black" />
      <div
        className="mock-screen relative overflow-hidden rounded-[1.75rem] bg-white"
        style={{ aspectRatio: aspect }}
        aria-hidden
      >
        {children}
      </div>
    </div>
  );
}
