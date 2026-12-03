import { DishArt, MockRoot, Pill, StatusBar, VegMark, type DishKind, u } from "@/components/mockups/parts";
import { Globe, Instagram, MapPin, MessageCircle, Phone, Search, Star } from "lucide-react";

type Dish = { name: string; desc: string; price: string; kind: DishKind; veg: boolean };

const STARTERS: Dish[] = [
  { name: "Paneer Tikka", desc: "Smoky marinated paneer on skewer", price: "₹220", kind: "tikka", veg: true },
  { name: "Veg Spring Rolls", desc: "Crispy golden rolls with spicy dip", price: "₹160", kind: "roll", veg: true },
  { name: "Chicken Seekh Kebab", desc: "Minced chicken grilled on charcoal", price: "₹280", kind: "kebab", veg: false },
  { name: "Hara Bhara Kebab", desc: "Spinach and peas, pan crisped", price: "₹180", kind: "kebab", veg: true },
];

const MAINS: Dish[] = [
  { name: "Butter Chicken", desc: "Creamy tomato gravy, slow cooked", price: "₹350", kind: "curry", veg: false },
  { name: "Dal Makhani", desc: "Black lentils simmered overnight", price: "₹240", kind: "curry", veg: true },
  { name: "Garlic Naan", desc: "Tandoor baked, brushed with butter", price: "₹60", kind: "naan", veg: true },
  { name: "Veg Hakka Noodles", desc: "Wok tossed with crunchy veg", price: "₹180", kind: "noodles", veg: true },
];

const CONTACTS = [
  { Icon: MessageCircle, bg: "#16a34a" },
  { Icon: Phone, bg: "#0046a1" },
  { Icon: MapPin, bg: "#dc2626" },
  { Icon: Instagram, bg: "#c026a3" },
];

export default function GuestMenuMock({
  variant = "hero",
  showPlateBar = true,
}: {
  variant?: "hero" | "themes";
  showPlateBar?: boolean;
}) {
  const dark = variant === "themes";
  const dishes = dark ? MAINS : STARTERS;
  const cats = dark ? ["Bestsellers", "STARTERS", "MAINS", "BREADS"] : ["Bestsellers", "STARTERS", "MAINS", "BREADS", "RICE"];
  const activeCat = dark ? "MAINS" : "STARTERS";
  const tone = dark ? "#1b2d57" : "#faebd0";

  return (
    <MockRoot theme={dark ? "midnight" : "cream"}>
      <div className="flex h-full flex-col">
        {/* Brand band + avatar */}
        <div
          className="relative shrink-0"
          style={{
            background: dark
              ? "linear-gradient(135deg,#0d2a66 0%,#2767c9 100%)"
              : "linear-gradient(135deg,#001b50 0%,#0046a1 100%)",
          }}
        >
          <StatusBar tone="light" />
          <div className="hu-32" />
          <div
            className="absolute left-1/2 flex items-center justify-center rounded-full border-white bg-white shadow-md"
            style={{
              bottom: u(-27),
              width: u(56),
              height: u(56),
              marginLeft: u(-28),
              borderWidth: u(3),
              borderStyle: "solid",
              background: "var(--m-card)",
            }}
          >
            <span className="fs-18 font-black m-accent">SG</span>
          </div>
        </div>

        <div className="shrink-0 px-4 pt-8 text-center">
          <p className="fs-17 font-black m-ink">Spice Garden</p>
          <span className="mt-1 inline-flex items-center rounded-full border m-accent-line px-2 py-0.5 fs-8 font-bold uppercase tracking-wider m-accent">
            Main menu · Fine dining
          </span>
        </div>

        {/* Hours + contacts */}
        <div className="mx-4 mt-3 shrink-0 border-t m-line pt-2.5">
          <div className="flex items-end justify-between">
            <div>
              <p className="fs-7 font-bold uppercase tracking-widest m-muted">Hours</p>
              <p className="mt-0.5 fs-10 font-semibold m-ink">Open today · 12 PM – 11 PM</p>
            </div>
            <span className="fs-9 m-muted">Full week</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {CONTACTS.map(({ Icon, bg }, i) => (
              <span key={i} className="sz-18 inline-flex items-center justify-center rounded-full text-white" style={{ background: bg }}>
                <Icon className="sz-9" strokeWidth={2.4} />
              </span>
            ))}
          </div>
        </div>

        {/* Search + language */}
        <div className="mx-4 mt-3 flex shrink-0 gap-1.5">
          <div className="flex flex-1 items-center gap-1.5 rounded-full border m-line m-card px-2.5 py-1.5">
            <Search className="sz-10 m-muted" />
            <span className="fs-9 m-muted">Search dishes or price…</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border m-line m-card px-2.5 py-1.5 fs-9 font-black m-ink">
            EN <Globe className="sz-9 m-muted" />
          </span>
        </div>

        {/* Diet + category chips */}
        <div className="mx-4 mt-2.5 flex shrink-0 gap-1.5">
          <Pill active>All</Pill>
          <Pill className="gap-1">
            <VegMark /> Veg
          </Pill>
          <Pill className="gap-1">
            <VegMark veg={false} /> Non-Veg
          </Pill>
        </div>
        <div className="mx-4 mt-2 flex shrink-0 gap-1.5 overflow-hidden">
          {cats.map((c) => (
            <span
              key={c}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 fs-8 font-extrabold uppercase tracking-wide ${
                c === activeCat ? "border-transparent m-accent-bg" : "m-line m-card m-ink"
              }`}
            >
              {c === "Bestsellers" && <Star className="sz-8 fill-current" />}
              {c}
            </span>
          ))}
        </div>

        <div className="mt-3 shrink-0 text-center">
          <p className="fs-12 font-black uppercase tracking-wider m-accent">{activeCat}</p>
          <span className="mx-auto mt-1 block rounded-full" style={{ width: u(4), height: u(4), background: "var(--m-accent)" }} />
        </div>

        {/* Dishes */}
        <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2 px-3 pb-3">
          {dishes.map((d) => (
            <div key={d.name} className="flex shrink-0 items-stretch gap-2 rounded-xl border m-line m-card p-2.5 m-shadow">
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <p className="flex items-center gap-1.5 fs-11 font-extrabold m-ink">
                    <VegMark veg={d.veg} />
                    <span className="truncate">{d.name}</span>
                  </p>
                  <p className="mt-0.5 truncate fs-8 m-muted">{d.desc}</p>
                </div>
                <p className="mt-1 fs-12 font-black m-accent">{d.price}</p>
              </div>
              <div className="relative shrink-0" style={{ width: u(46), height: u(46) }}>
                <DishArt kind={d.kind} tone={tone} className="h-full w-full" />
                <span
                  className="absolute left-1/2 -translate-x-1/2 rounded-full m-accent-bg px-2 py-0.5 fs-7 font-black shadow"
                  style={{ bottom: u(-5) }}
                >
                  + ADD
                </span>
              </div>
            </div>
          ))}
        </div>

        {showPlateBar && (
          <div
            className="absolute left-3 right-3 flex items-center justify-between rounded-xl px-3 py-2 shadow-lg"
            style={{ bottom: u(10), background: dark ? "#2d6fd0" : "#001b50", color: "#fff" }}
          >
            <span className="fs-10 font-bold">2 items · ₹380</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 fs-9 font-extrabold">View plate →</span>
          </div>
        )}
      </div>
    </MockRoot>
  );
}
