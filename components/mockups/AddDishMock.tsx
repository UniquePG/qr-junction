import { AppBar, DishArt, MockRoot, VegMark } from "@/components/mockups/parts";
import { Check, ChevronDown, Leaf, Plus, Sparkles } from "lucide-react";

function Label({ children }: { children: string }) {
  return <p className="mb-1 fs-8 font-extrabold uppercase tracking-wider m-accent">{children}</p>;
}

export default function AddDishMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar title="Add Dish" right={<span className="fs-11 font-black m-accent">Save</span>} />
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <Label>Dish name</Label>
          <div className="rounded-xl border-2 m-accent-line m-field px-3 py-2 fs-12 font-semibold m-ink">
            Butter Chicken
            <span className="mock-blink ml-0.5 inline-block align-middle" style={{ width: 1.5, height: "1.1em", background: "var(--m-accent)" }} />
          </div>

          <div className="mt-3">
            <Label>Availability</Label>
            <div className="grid grid-cols-2 gap-2">
              <span className="inline-flex items-center justify-center gap-1 rounded-xl border-2 py-2 fs-10 font-extrabold" style={{ borderColor: "#16a34a", background: "#dcfce7", color: "#15803d" }}>
                <Check className="sz-11" strokeWidth={3} /> Available
              </span>
              <span className="inline-flex items-center justify-center rounded-xl border m-line m-card py-2 fs-10 font-extrabold m-muted">
                Unavailable
              </span>
            </div>
          </div>

          <div className="mt-3">
            <Label>Base price (₹)</Label>
            <div className="rounded-xl border m-line m-field px-3 py-2 fs-12 font-semibold m-ink">₹ 350.00</div>
          </div>

          <div className="mt-3 rounded-xl border m-line m-card p-2.5">
            <p className="fs-8 font-extrabold uppercase tracking-wider m-muted">Size / portion</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["Quarter ₹120", "Half ₹200", "Full ₹350"].map((s) => (
                <span key={s} className="rounded-full border m-line m-field px-2 py-0.5 fs-9 font-bold m-ink">
                  {s}
                </span>
              ))}
              <span className="inline-flex items-center gap-0.5 rounded-full border m-accent-line px-2 py-0.5 fs-9 font-extrabold m-accent">
                <Plus className="sz-9" /> Add size
              </span>
            </div>
          </div>

          <div className="mt-3">
            <Label>Dietary type</Label>
            <div className="grid grid-cols-3 gap-1.5">
              <span className="inline-flex items-center justify-center gap-1 rounded-xl border-2 py-1.5 fs-9 font-extrabold" style={{ borderColor: "#16a34a", background: "#dcfce7", color: "#15803d" }}>
                <VegMark /> Veg
              </span>
              <span className="inline-flex items-center justify-center gap-1 rounded-xl border py-1.5 fs-9 font-extrabold" style={{ borderColor: "#fecaca", background: "#fee2e2", color: "#b91c1c" }}>
                <VegMark veg={false} /> Non-veg
              </span>
              <span className="inline-flex items-center justify-center gap-1 rounded-xl border m-line m-card py-1.5 fs-9 font-extrabold m-ink">
                <Leaf className="sz-9" /> Vegan
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2.5 rounded-xl border m-line m-card p-2.5">
            <DishArt kind="curry" className="sz-40" />
            <div className="min-w-0 flex-1">
              <p className="fs-10 font-extrabold m-ink">Dish photo</p>
              <p className="fs-8 m-muted">Upload one or let AI draw it</p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-center gap-1.5 rounded-xl m-navy-bg py-2 fs-10 font-extrabold">
            <Sparkles className="sz-11" /> Generate photo with AI
          </div>

          <div className="mt-3">
            <Label>Category</Label>
            <div className="flex items-center justify-between rounded-xl border m-line m-field px-3 py-2 fs-11 m-ink">
              Main Course <ChevronDown className="sz-11 m-muted" />
            </div>
          </div>
        </div>
      </div>
    </MockRoot>
  );
}
