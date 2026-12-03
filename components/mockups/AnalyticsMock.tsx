import { AppBar, MockRoot, Pill } from "@/components/mockups/parts";
import { Download } from "lucide-react";

const SALES = [210, 340, 520, 460, 980, 820, 640, 900, 560, 740, 500, 420, 610, 780];

function Chart() {
  const W = 260;
  const H = 92;
  const padX = 8;
  const max = 1100;
  const step = (W - padX * 2) / (SALES.length - 1);
  const pts = SALES.map((v, i) => [padX + i * step, H - 14 - (v / max) * (H - 26)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const peak = SALES.indexOf(Math.max(...SALES));
  const [px, py] = pts[peak];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="presentation" aria-hidden>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={padX} x2={W - padX} y1={12 + i * 28} y2={12 + i * 28} stroke="var(--m-line)" strokeWidth="0.6" />
      ))}
      {pts.map(([x, y], i) => (
        <rect
          key={i}
          x={x - 6}
          y={y}
          width="12"
          height={H - 14 - y}
          rx="2.5"
          fill="var(--m-accent-soft)"
        />
      ))}
      <path d={line} fill="none" stroke="#001b50" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === peak ? 3 : 1.8} fill={i === peak ? "var(--m-accent)" : "#001b50"} />
      ))}
      <g transform={`translate(${Math.min(Math.max(px - 28, 4), W - 60)} ${Math.max(py - 30, 1)})`}>
        <rect width="56" height="22" rx="5" fill="var(--m-card)" stroke="var(--m-line)" strokeWidth="0.8" />
        <text x="28" y="9.5" textAnchor="middle" fontSize="6.6" fontWeight="800" fill="var(--m-ink)">
          31 Oct
        </text>
        <text x="28" y="17.5" textAnchor="middle" fontSize="6" fill="var(--m-muted)">
          ₹1,050 · 8 orders
        </text>
      </g>
      {["17 Oct", "24", "31", "7 Nov", "14", "21", "28"].map((l, i) => (
        <text key={l} x={padX + i * (W - padX * 2) / 6} y={H - 3} textAnchor="middle" fontSize="5.8" fill="var(--m-muted)">
          {l}
        </text>
      ))}
    </svg>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border m-line m-card px-3 py-2.5 m-shadow">
      <p className="fs-8 font-bold uppercase tracking-wider m-muted">{label}</p>
      <p className="mt-1 fs-20 font-black leading-none m-ink">{value}</p>
      <p className="mt-1 fs-8 m-muted">{sub}</p>
    </div>
  );
}

export default function AnalyticsMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar
          title="Analytics"
          back={false}
          right={
            <span className="inline-flex items-center gap-1 fs-10 font-extrabold" style={{ color: "#0046a1" }}>
              Export <Download className="sz-10" />
            </span>
          }
        />
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <p className="fs-17 font-black leading-tight m-ink">How the business is moving</p>
          <p className="mt-0.5 fs-9 m-muted">3.6 dishes per order on average</p>

          <div className="mt-2.5 flex gap-1.5">
            <Pill>Today</Pill>
            <Pill>7 days</Pill>
            <Pill active>30 days</Pill>
            <Pill>All</Pill>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Kpi label="Sales" value="₹28,450" sub="₹948 avg ticket" />
            <Kpi label="Orders" value="172" sub="54 came back · 118 first" />
            <Kpi label="Serve time" value="22 min" sub="avg per table" />
            <Kpi label="Menu scans" value="847" sub="312 unique visitors" />
          </div>

          <div className="mt-2.5 rounded-xl border m-line m-card p-2.5 m-shadow">
            <div className="mb-1 flex items-center justify-between">
              <p className="fs-10 font-extrabold m-ink">Sales through the month</p>
              <p className="fs-8 m-muted">By day</p>
            </div>
            <Chart />
          </div>

          <p className="mt-3 fs-11 font-extrabold m-ink">Top dishes this period</p>
          <div className="mt-1.5 space-y-1.5">
            {[
              ["#1", "Butter Chicken", "₹8,400", "24 orders"],
              ["#2", "Veg Fried Rice", "₹5,760", "32 orders"],
              ["#3", "Garlic Naan", "₹3,120", "52 orders"],
            ].map(([rank, name, amt, ord]) => (
              <div key={name} className="flex items-center justify-between rounded-lg border m-line m-card px-2.5 py-1.5">
                <p className="fs-10 font-extrabold m-ink">
                  <span className="mr-1.5 m-accent">{rank}</span>
                  {name}
                </p>
                <p className="text-right fs-10 font-black leading-tight m-ink">
                  {amt}
                  <span className="block fs-7 font-medium m-muted">{ord}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MockRoot>
  );
}
