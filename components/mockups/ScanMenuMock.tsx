import { AppBar, MockRoot, VegMark } from "@/components/mockups/parts";
import { Check, Sparkles } from "lucide-react";

const PAPER: { heading?: string; name?: string; price?: string; hot?: boolean }[] = [
  { heading: "STARTERS" },
  { name: "Paneer Tikka", price: "220", hot: true },
  { name: "Veg Spring Rolls", price: "160" },
  { name: "Chicken Seekh Kebab", price: "280" },
  { heading: "MAINS" },
  { name: "Butter Chicken", price: "350" },
  { name: "Dal Makhani", price: "240" },
  { name: "Garlic Naan", price: "60" },
];

const FOUND: [string, string, boolean][] = [
  ["Paneer Tikka", "₹220", true],
  ["Veg Spring Rolls", "₹160", true],
  ["Chicken Seekh Kebab", "₹280", false],
  ["Butter Chicken", "₹350", false],
];

export default function ScanMenuMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar title="Import menu" right={<span className="fs-9 font-bold m-accent">Photo · PDF</span>} />

        {/* Camera viewfinder */}
        <div className="px-3.5 pt-3">
          <div
            className="relative overflow-hidden rounded-2xl"
            style={{ height: "calc(196 * var(--u))", background: "radial-gradient(circle at 50% 30%, #12306b 0%, #061438 100%)" }}
          >
            {/* the paper menu */}
            <div
              className="absolute left-1/2 top-1/2 w-[72%] rounded-md px-3.5 py-3 shadow-2xl"
              style={{ background: "#fffdf6", transform: "translate(-50%,-50%) rotate(-2.2deg)" }}
            >
              <p className="text-center fs-9 font-black tracking-[0.18em]" style={{ color: "#7a4a14" }}>
                SPICE GARDEN
              </p>
              <div className="mx-auto mt-1 h-px w-10" style={{ background: "#d9b36f" }} />
              <div className="mt-2 space-y-1">
                {PAPER.map((row, i) =>
                  row.heading ? (
                    <p key={i} className="pt-1 fs-7 font-black tracking-[0.2em]" style={{ color: "#a0651c" }}>
                      {row.heading}
                    </p>
                  ) : (
                    <div
                      key={i}
                      className={`flex items-baseline fs-8 font-semibold ${row.hot ? "rounded px-1" : ""}`}
                      style={{ color: "#3b2a14", background: row.hot ? "rgba(255,214,102,0.55)" : undefined }}
                    >
                      <span>{row.name}</span>
                      <span className="mx-1 flex-1 border-b border-dotted" style={{ borderColor: "#c9b48a" }} />
                      <span>{row.price}</span>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* viewfinder corners */}
            <span className="absolute left-3 top-3 rounded-tl-lg border-l-2 border-t-2 border-white/90" style={{ width: "calc(16 * var(--u))", height: "calc(16 * var(--u))" }} />
            <span className="absolute right-3 top-3 rounded-tr-lg border-r-2 border-t-2 border-white/90" style={{ width: "calc(16 * var(--u))", height: "calc(16 * var(--u))" }} />
            <span className="absolute bottom-3 left-3 rounded-bl-lg border-b-2 border-l-2 border-white/90" style={{ width: "calc(16 * var(--u))", height: "calc(16 * var(--u))" }} />
            <span className="absolute bottom-3 right-3 rounded-br-lg border-b-2 border-r-2 border-white/90" style={{ width: "calc(16 * var(--u))", height: "calc(16 * var(--u))" }} />
            <span className="mock-scan-beam" />
          </div>
        </div>

        {/* Reading result */}
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1 fs-10 font-black m-ink">
              <Sparkles className="sz-11 m-accent" /> Reading your menu
            </p>
            <span className="rounded-full m-soft px-2 py-0.5 fs-8 font-extrabold m-accent">14 dishes found</span>
          </div>
          <div className="mt-2 space-y-1.5">
            {FOUND.map(([name, price, veg]) => (
              <div key={name} className="flex items-center gap-2 rounded-xl border m-line m-card px-2.5 py-1.5 m-shadow">
                <span className="sz-14 inline-flex items-center justify-center rounded-full" style={{ background: "#dcfce7", color: "#15803d" }}>
                  <Check className="sz-9" strokeWidth={3.4} />
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-1.5 fs-10 font-extrabold m-ink">
                  <VegMark veg={veg} />
                  <span className="truncate">{name}</span>
                </span>
                <span className="fs-10 font-black m-accent">{price}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="shrink-0 px-3.5 pb-3.5 pt-1.5">
          <div className="rounded-xl m-navy-bg py-2.5 text-center fs-11 font-black">Check dishes & publish</div>
        </div>
      </div>
    </MockRoot>
  );
}
