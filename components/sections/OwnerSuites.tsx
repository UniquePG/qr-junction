import { CampaignMock, CardMock, DynamicMock, ReviewMock } from "@/components/mockups/OwnerMocks";
import { Reveal } from "@/components/sections/HomeMotion";
import PhoneFrame from "@/components/sections/PhoneFrame";
import { ArrowRight, Check, Contact, Megaphone, QrCode, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const SUITES: {
  id: string;
  icon: typeof Star;
  tag: string;
  title: string;
  description: string;
  bullets: string[];
  cta: string;
  href: string;
  label: string;
  screen: ReactNode;
}[] = [
  {
    id: "reviews",
    icon: Star,
    tag: "Google reviews",
    title: "Google review QR code",
    description:
      "Put one QR on the bill folder or table tent. The guest picks stars, can use a short draft, edits every word, then lands on your real Google review page — so happy diners become public reviews, and you read every private note yourself.",
    bullets: [
      "AI-written draft the guest can edit or ignore",
      "Opens your Google Business Profile review link",
      "Inbox for ratings and private feedback",
    ],
    cta: "Create a Google review QR",
    href: "/register",
    label: "Review page where a guest picks a star rating and sees an optional draft",
    screen: <ReviewMock />,
  },
  {
    id: "campaigns",
    icon: Megaphone,
    tag: "Offers and leads",
    title: "QR code campaigns and lead capture",
    description:
      "Running a Diwali offer or a weekend thali deal? Group the window, flyer and counter QR codes in one campaign. When someone leaves a name and number, the lead is tagged to the exact QR they scanned.",
    bullets: [
      "Several QR codes under one campaign name",
      "Change the offer after the flyer is printed",
      "Lead list with notes and status",
    ],
    cta: "Start a QR campaign",
    href: "/register",
    label: "Campaign landing page with a lead form and three QR codes listed under one campaign",
    screen: <CampaignMock />,
  },
  {
    id: "dynamic",
    icon: QrCode,
    tag: "Editable QR codes",
    title: "Dynamic QR codes you can edit",
    description:
      "A dynamic QR code is a short link you control. The poster stays on the wall; you point it at a new page and see every scan. Static QR codes still download with no account when the destination never changes.",
    bullets: [
      "Edit where the QR points after print",
      "Scan counts in your account",
      "Static QR codes stay free to download",
    ],
    cta: "Create a dynamic QR code",
    href: "/register",
    label: "Dynamic QR screen where the destination changes from last month’s offer to this week’s menu",
    screen: <DynamicMock />,
  },
  {
    id: "cards",
    icon: Contact,
    tag: "Digital business card",
    title: "Digital visiting card QR code",
    description:
      "Put one QR on the visiting card you already hand out. A scan saves your name, phone and email straight into the contacts. Change your number once — every old card still works.",
    bullets: ["Saves into phone contacts", "Update details without reprinting", "Add your website or WhatsApp"],
    cta: "Make a digital visiting card",
    href: "/vcard-qr-code-generator",
    label: "Digital visiting card with a save contact button and call, WhatsApp, email, and web shortcuts",
    screen: <CardMock />,
  },
];

export default function OwnerSuites() {
  return (
    <section className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">More for restaurant and business owners</p>
          <h2 className="text-balance text-3xl font-extrabold tracking-tight text-[#001B50] sm:text-4xl">
            Google review QR, campaigns and digital visiting cards
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            The restaurant QR menu is the core. The same account also gives you a Google review QR code,
            dynamic QR codes you can edit after print, lead-capture campaigns, and a digital visiting card
            that updates itself.
          </p>
        </Reveal>

        <div className="space-y-20 sm:space-y-28">
          {SUITES.map((suite, index) => {
            const Icon = suite.icon;
            return (
              <Reveal key={suite.id}>
                <article
                  id={suite.id === "reviews" ? "reviews" : suite.id === "campaigns" ? "campaigns" : undefined}
                  className="grid scroll-mt-[var(--site-header-offset)] items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <div className={`min-w-0 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                      <Icon className="h-3.5 w-3.5" />
                      {suite.tag}
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#001B50] sm:text-3xl">
                      {suite.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">{suite.description}</p>
                    <ul className="mt-5 space-y-2.5">
                      {suite.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={suite.href}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary no-underline hover:text-primary-hover"
                    >
                      {suite.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div
                    className={`relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-primary/10 px-6 py-10 sm:px-10 ${
                      index % 2 === 1 ? "lg:order-1" : ""
                    }`}
                  >
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-60"
                      style={{
                        backgroundImage: "radial-gradient(rgba(0,27,80,0.1) 1px, transparent 1px)",
                        backgroundSize: "18px 18px",
                        maskImage: "radial-gradient(ellipse 70% 70% at 50% 45%, #000 40%, transparent 100%)",
                      }}
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl"
                    />
                    <div className="relative">
                      <PhoneFrame label={suite.label} aspect="300 / 540">{suite.screen}</PhoneFrame>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
