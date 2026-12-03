import { AppBar, DishArt, MockRoot, Toggle, VegMark, type DishKind, u } from "@/components/mockups/parts";
import QrSvg from "@/components/mockups/QrSvg";
import { ArrowDown, ArrowUp, Copy, Download, Palette, Pencil, Plus, Trash2 } from "lucide-react";

const ROWS: { name: string; price: string; kind: DishKind; veg: boolean; on: boolean }[] = [
  { name: "Paneer Tikka", price: "₹220", kind: "tikka", veg: true, on: true },
  { name: "Hara Bhara Kebab", price: "₹180", kind: "kebab", veg: true, on: true },
  { name: "Chicken Seekh Kebab", price: "₹280", kind: "kebab", veg: false, on: false },
  { name: "Veg Spring Rolls", price: "₹160", kind: "roll", veg: true, on: true },
];

export default function MenuQrMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar title="Menu QR Code" />
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <div className="rounded-2xl border m-line m-card p-3 m-shadow">
            <div className="flex gap-3">
              <div className="shrink-0 rounded-lg border m-line bg-white p-1.5" style={{ width: u(78), height: u(78) }}>
                <QrSvg />
              </div>
              <div className="min-w-0">
                <p className="fs-8 font-extrabold uppercase tracking-wider m-accent">Menu QR code</p>
                <p className="mt-0.5 fs-14 font-black m-ink">Main Menu</p>
                <p className="mt-1 fs-9 m-muted">847 scans</p>
                <p className="fs-9 m-muted">312 unique</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl m-navy-bg py-2 fs-10 font-extrabold">
              <Palette className="sz-11" /> Customize
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <span className="inline-flex items-center justify-center gap-1 rounded-xl border m-line m-card py-2 fs-10 font-extrabold m-ink">
              <Copy className="sz-10" /> Copy URL
            </span>
            <span className="inline-flex items-center justify-center gap-1 rounded-xl m-accent-bg py-2 fs-10 font-extrabold">
              <Download className="sz-10" /> Download
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden">
            {[
              ["STARTERS (8)", true],
              ["MAINS (14)", false],
              ["RICE (10)", false],
            ].map(([label, active]) => (
              <span
                key={label as string}
                className={`shrink-0 rounded-full border px-2.5 py-1 fs-8 font-extrabold ${
                  active ? "m-accent-line m-soft m-accent" : "m-line m-card m-ink"
                }`}
              >
                {label}
              </span>
            ))}
            <span className="sz-18 ml-auto inline-flex items-center justify-center rounded-full border m-accent-line m-accent">
              <Plus className="sz-10" />
            </span>
          </div>

          <div className="mt-2.5 flex items-end justify-between">
            <div>
              <p className="fs-13 font-black m-ink">STARTERS</p>
              <p className="fs-8 m-muted">8 dishes in this category</p>
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-1 rounded-xl m-navy-bg py-1.5 fs-10 font-extrabold">
            <Plus className="sz-10" /> Add dish
          </div>

          <div className="mt-2 space-y-1.5">
            {ROWS.map((r) => (
              <div key={r.name} className="flex items-center gap-2 rounded-xl border m-line m-card p-2 m-shadow">
                <DishArt kind={r.kind} className="sz-32" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 fs-10 font-extrabold m-ink">
                    <VegMark veg={r.veg} />
                    <span className="truncate">{r.name}</span>
                  </p>
                  <p className="fs-10 font-black m-accent">{r.price}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1">
                    <span className="fs-7 m-muted">{r.on ? "Available" : "Sold out"}</span>
                    <Toggle on={r.on} />
                  </div>
                  <div className="flex items-center gap-1.5 m-muted">
                    <ArrowUp className="sz-8" />
                    <ArrowDown className="sz-8" />
                    <Pencil className="sz-8" />
                    <Trash2 className="sz-8" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MockRoot>
  );
}
