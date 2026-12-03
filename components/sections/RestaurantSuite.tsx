import AddDishMock from "@/components/mockups/AddDishMock";
import AnalyticsMock from "@/components/mockups/AnalyticsMock";
import GuestMenuMock from "@/components/mockups/GuestMenuMock";
import MenuManagementMock from "@/components/mockups/MenuManagementMock";
import MenuQrMock from "@/components/mockups/MenuQrMock";
import PlateCartMock from "@/components/mockups/PlateCartMock";
import ScanMenuMock from "@/components/mockups/ScanMenuMock";
import { Reveal } from "@/components/sections/HomeMotion";
import PhoneFrame from "@/components/sections/PhoneFrame";
import ServiceScene from "@/components/sections/ServiceScene";
import { Check, QrCode, ScanLine, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const STEPS = [
  {
    icon: ScanLine,
    title: "Photograph your paper menu",
    text: "Upload a photo or PDF of your menu card. AI reads dish names, prices and veg / non-veg marks into a list you can correct before any guest sees it.",
    label: "Importing a paper menu: dish names and prices are read into a checklist",
    screen: <ScanMenuMock />,
  },
  {
    icon: UtensilsCrossed,
    title: "Polish your digital menu",
    text: "Add categories, dish photos, portion sizes like quarter, half and full, and sold-out toggles. Guests get a fast phone page, not a pinch-and-zoom PDF.",
    label: "Add dish screen with price, sizes, dietary type, and an AI photo button",
    screen: <AddDishMock />,
  },
  {
    icon: QrCode,
    title: "Print one QR code for every table",
    text: "The QR stays on the table tent. Change prices or hide a dish whenever you like. Switch on table ordering and plates go straight to the kitchen.",
    label: "Menu QR code screen with download button and a list of dishes with availability toggles",
    screen: <MenuQrMock />,
  },
] as const;

type Depth = {
  title: string;
  text: string;
  bullets: string[];
  label: string;
  screen: ReactNode;
};

const DEPTH: Depth[] = [
  {
    title: "Digital menu management: categories, dishes and prices",
    text: "Reorder a category, rename a dish, change a price, or open the live preview to see exactly what guests see. Run several menus under one account — breakfast, lunch, dinner — each with its own QR.",
    bullets: [
      "Live preview before anything goes public",
      "Reorder categories and dishes with one tap",
      "Separate menus for breakfast, lunch and dinner",
    ],
    label: "Menu management screen with categories, dish counts, and a live preview button",
    screen: <MenuManagementMock />,
  },
  {
    title: "A digital menu card that looks like your restaurant",
    text: "Pick a theme, filter veg and non-veg, search by dish or price, and show dish photos. Guests add to a plate and send the order when you switch table ordering on.",
    bullets: [
      "Veg and non-veg filters every Indian guest looks for",
      "Menu in English, Hindi, Marathi and more languages",
      "Hide a sold-out dish the same evening",
    ],
    label: "Guest menu in a dark theme showing main course dishes and a plate summary bar",
    screen: <GuestMenuMock variant="themes" />,
  },
  {
    title: "QR code table ordering with GST and kitchen notes",
    text: "Guests add their name and mobile, see the GST and total on the plate, and leave a note like “less spicy, no onion” — so the kitchen knows exactly who the plate is for.",
    bullets: [
      "GST and totals on the plate before send",
      "Kitchen notes like “no onion” travel with the order",
      "Works when table ordering is switched on",
    ],
    label: "Plate cart with three dishes, GST total, guest details, and a send to kitchen button",
    screen: <PlateCartMock />,
  },
  {
    title: "Restaurant sales and QR menu analytics",
    text: "See tickets, serve time, and which days and hours your QR menu gets scanned. Spot your rush hours without keeping a second spreadsheet.",
    bullets: [
      "Sales and menu scans side by side",
      "Day and hour views for lunch and dinner rush",
      "Restaurant profile, timings and GSTIN in one place",
    ],
    label: "Analytics screen with sales, orders, serve time, menu scans, and a sales chart",
    screen: <AnalyticsMock />,
  },
];

/** Backdrop that makes a phone read clearly: navy panel or soft light panel, alternating. */
function Stage({ children, dark }: { children: ReactNode; dark: boolean }) {
  return (
    <div
      className={`relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 ${
        dark
          ? "bg-gradient-to-br from-[#001B50] via-[#002f78] to-primary shadow-xl shadow-[#001B50]/20"
          : "border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-primary/10"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: dark
            ? "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)"
            : "radial-gradient(rgba(0,27,80,0.1) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          maskImage: "radial-gradient(ellipse 70% 70% at 50% 45%, #000 40%, transparent 100%)",
        }}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${
          dark ? "bg-sky-400/25" : "bg-primary/15"
        }`}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

export default function RestaurantSuite() {
  return (
    <section
      id="restaurant-suite"
      className="scroll-mt-[var(--site-header-offset)] relative overflow-x-clip bg-gradient-to-b from-slate-50/80 via-white to-white py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(0,70,161,0.08),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">Restaurant management system</p>
          <h2 className="text-balance text-3xl font-extrabold tracking-tight text-[#001B50] sm:text-4xl">
            From a laminated menu card to a QR menu your guests actually use
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Built for Indian restaurants, cafes, bakeries and dhabas that reprint the menu every time a
            price changes. Menu, tables, orders, staff and sales sit in one dashboard. You approve every
            dish before it goes live — and the printed QR never changes.
          </p>
        </Reveal>

        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} delay={i * 0.06}>
                <article className="flex h-full flex-col">
                  <PhoneFrame className="mb-6 max-w-[250px]" label={step.label}>
                    {step.screen}
                  </PhoneFrame>
                  <div className="flex items-center gap-2 text-primary">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-400">0{i + 1}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#001B50]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-20 space-y-20 sm:mt-28 sm:space-y-28">
          {DEPTH.map((block, i) => (
            <Reveal key={block.title}>
              <div
                className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${
                  i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""
                }`}
              >
                <Stage dark={i % 2 === 0}>
                  <PhoneFrame label={block.label}>{block.screen}</PhoneFrame>
                </Stage>
                <div className="min-w-0">
                  <h3 className="text-2xl font-extrabold tracking-tight text-[#001B50] sm:text-3xl">
                    {block.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-slate-600">{block.text}</p>
                  <ul className="mt-5 space-y-2.5">
                    {block.bullets.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="relative mt-20 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#001B50] via-[#002a6d] to-[#0046a1] p-6 sm:mt-28 sm:p-10 lg:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              maskImage: "radial-gradient(ellipse 80% 80% at 70% 50%, #000 30%, transparent 100%)",
            }}
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-sky-300">On the floor</p>
              <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Call waiter QR and live kitchen orders
              </h3>
              <p className="mt-3 text-base leading-relaxed text-sky-50/85">
                Guests tap Call waiter right from the menu. Your floor staff sees the table number. The kitchen
                board moves every order from new to cooking to ready — no shouting across the pass.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Call waiter button on every table’s QR menu",
                  "New, cooking and ready on one kitchen board",
                  "Guests watch their order status too",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm text-sky-50">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <Check className="h-3 w-3 text-white" strokeWidth={3} />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-[#001B50] no-underline shadow-lg transition-transform hover:-translate-y-0.5"
              >
                Start your restaurant QR menu
              </Link>
            </div>
            <div className="mx-auto w-full max-w-[520px]">
              <ServiceScene />
            </div>
          </div>
        </Reveal>

        <p className="mt-6 text-center text-xs text-slate-400">
          Screens on this page are illustrations with sample dishes and numbers.
        </p>
      </div>
    </section>
  );
}
