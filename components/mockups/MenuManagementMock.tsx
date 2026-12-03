import { AppBar, MockRoot } from "@/components/mockups/parts";
import { ArrowDown, ArrowUp, ChevronDown, Eye, Info, LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border m-line m-card px-3 py-2 m-shadow">
      <p className="fs-7 font-bold uppercase tracking-wider m-muted">{label}</p>
      <p className="mt-0.5 fs-17 font-black leading-none m-ink">{value}</p>
      <p className="mt-0.5 fs-7 m-muted">{sub ?? "\u00a0"}</p>
    </div>
  );
}

const CATS: [string, string][] = [
  ["STARTERS", "8 dishes"],
  ["MAIN COURSE", "14 dishes"],
  ["BREADS & RICE", "10 dishes"],
  ["BEVERAGES", "12 dishes"],
  ["DESSERTS", "6 dishes"],
];

export default function MenuManagementMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar
          title="Menus"
          right={<span className="fs-10 font-extrabold m-ink">Spice Garden</span>}
        />
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <p className="fs-8 font-extrabold uppercase tracking-widest m-accent">Kitchen catalog</p>
          <p className="mt-0.5 fs-18 font-black leading-tight m-ink">Menu Management</p>
          <p className="mt-0.5 fs-9 leading-snug m-muted">
            Build menus, organise categories, and polish dishes guests see when they scan.
          </p>

          <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl m-navy-bg py-2 fs-11 font-extrabold">
            <Eye className="sz-12" /> Live preview
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <Stat label="Categories" value="12" />
            <Stat label="Dishes" value="58" sub="58 available" />
            <Stat label="Menus" value="2" />
            <Stat label="QR scans" value="847" sub="312 unique" />
          </div>

          <div className="mt-2.5 flex items-center justify-between rounded-xl border m-line m-card px-3 py-2">
            <span className="fs-10 font-extrabold m-ink">Main Menu (Default)</span>
            <ChevronDown className="sz-12 m-muted" />
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <span className="inline-flex items-center justify-center gap-1 rounded-xl border m-line m-card py-1.5 fs-9 font-extrabold m-ink">
              <LayoutGrid className="sz-10" /> Layout
            </span>
            <span className="inline-flex items-center justify-center gap-1 rounded-xl border m-line m-card py-1.5 fs-9 font-extrabold m-ink">
              <Info className="sz-10" /> Menu info
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-1 rounded-xl border border-dashed m-accent-line m-soft py-1.5 fs-9 font-extrabold m-accent">
            <Plus className="sz-10" /> New menu
          </div>

          <div className="mt-2.5 space-y-1.5">
            {CATS.map(([name, count]) => (
              <div key={name} className="flex items-center justify-between rounded-xl border m-line m-card px-3 py-2 m-shadow">
                <div>
                  <p className="fs-10 font-black m-ink">{name}</p>
                  <p className="fs-8 m-muted">{count}</p>
                </div>
                <div className="flex items-center gap-2 m-muted">
                  <ArrowUp className="sz-10" />
                  <ArrowDown className="sz-10" />
                  <Pencil className="sz-10" />
                  <Trash2 className="sz-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MockRoot>
  );
}
