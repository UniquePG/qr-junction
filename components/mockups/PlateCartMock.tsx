import { AppBar, DishArt, MockRoot, VegMark, type DishKind } from "@/components/mockups/parts";
import { Minus, Plus } from "lucide-react";

const ITEMS: { name: string; unit: number; qty: number; kind: DishKind; veg: boolean }[] = [
  { name: "Butter Chicken", unit: 350, qty: 1, kind: "curry", veg: false },
  { name: "Garlic Naan", unit: 60, qty: 3, kind: "naan", veg: true },
  { name: "Veg Hakka Noodles", unit: 180, qty: 2, kind: "noodles", veg: true },
];

export default function PlateCartMock() {
  return (
    <MockRoot>
      <div className="flex h-full flex-col">
        <AppBar title="Your Plate" right={<span className="fs-10 m-muted">3 items</span>} />
        <div className="flex-1 overflow-hidden px-3.5 pt-3">
          <div className="space-y-1.5">
            {ITEMS.map((it) => (
              <div key={it.name} className="flex items-center gap-2 rounded-xl border m-line m-card p-2 m-shadow">
                <DishArt kind={it.kind} className="sz-34" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 fs-10 font-extrabold m-ink">
                    <VegMark veg={it.veg} />
                    <span className="truncate">{it.name}</span>
                  </p>
                  <p className="mt-0.5 fs-8 m-muted">
                    ₹{it.unit} × {it.qty} = ₹{it.unit * it.qty}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border m-line m-field px-1.5 py-1">
                  <Minus className="sz-8 m-muted" strokeWidth={3} />
                  <span className="fs-10 font-black m-ink">{it.qty}</span>
                  <Plus className="sz-8 m-muted" strokeWidth={3} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2.5 rounded-xl border m-line m-card px-3 py-2.5">
            <div className="flex justify-between fs-9 m-muted">
              <span>Subtotal</span>
              <span>₹760</span>
            </div>
            <div className="mt-1 flex justify-between fs-9 m-muted">
              <span>GST 18%</span>
              <span>₹136.80</span>
            </div>
            <div className="mt-1.5 flex justify-between border-t m-line pt-1.5 fs-13 font-black m-ink">
              <span>Total</span>
              <span>₹896.80</span>
            </div>
          </div>

          <p className="mt-3 fs-8 font-extrabold uppercase tracking-wider m-muted">For the kitchen</p>
          <div className="mt-1.5 space-y-1.5">
            <div className="rounded-xl border m-line m-field px-3 py-1.5">
              <p className="fs-7 font-bold m-muted">Name</p>
              <p className="fs-10 font-semibold m-ink">Ramesh</p>
            </div>
            <div className="rounded-xl border m-line m-field px-3 py-1.5">
              <p className="fs-7 font-bold m-muted">Mobile number</p>
              <p className="fs-10 font-semibold m-ink">+91 90000 12345</p>
            </div>
            <div className="rounded-xl border m-line m-field px-3 py-1.5">
              <p className="fs-7 font-bold m-muted">Note for the kitchen</p>
              <p className="fs-9 leading-snug m-ink">Less spicy please, one portion without onion.</p>
              <p className="text-right fs-7 m-muted">48/160</p>
            </div>
          </div>
        </div>
        <div className="shrink-0 px-3.5 pb-3.5 pt-1.5">
          <div className="rounded-xl m-accent-bg py-2.5 text-center fs-12 font-black shadow-md">Send to the kitchen</div>
        </div>
      </div>
    </MockRoot>
  );
}
