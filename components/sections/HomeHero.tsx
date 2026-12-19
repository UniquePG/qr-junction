import HeroStage from "@/components/sections/HeroStage";
import { Reveal } from "@/components/sections/HomeMotion";
import { ArrowRight, Camera, QrCode, Smartphone, UtensilsCrossed } from "lucide-react";
import Link from "next/link";

const FLOW = [
  { icon: Camera, label: "Photo menu" },
  { icon: Smartphone, label: "Digital menu" },
  { icon: QrCode, label: "Table QR" },
] as const;

export default function HomeHero() {
  return (
    <section className="hero-shell relative pb-16 pt-3 sm:pb-24 sm:pt-6">
      {/* Atmosphere — clipped so orbs never cause page scroll */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_15%_-10%,rgba(0,70,161,0.16),transparent_55%),radial-gradient(ellipse_70%_50%_at_90%_10%,rgba(0,27,80,0.12),transparent_50%),linear-gradient(180deg,#f8fbff_0%,#ffffff_55%,#ffffff_100%)]" />
        <div className="hero-grid absolute inset-0 opacity-[0.45] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_45%,transparent_100%)]" />
        <div className="hero-orb hero-orb-a" />
        <div className="hero-orb hero-orb-b" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 space-y-6 text-center lg:col-span-5 lg:space-y-7 lg:text-left xl:col-span-6">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary shadow-sm backdrop-blur-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="hero-pulse-dot absolute inset-0 rounded-full bg-primary opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              Free QR code generator
              <span className="hidden text-slate-300 sm:inline">·</span>
              <span className="hidden font-semibold normal-case tracking-normal text-slate-500 sm:inline">
                QR menu for India
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="text-balance text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-[#001B50] sm:text-5xl sm:leading-[1.05] lg:text-[3.15rem]">
              Free{" "}
              <span className="hero-accent-text relative inline-block">
                QR code generator
                <span aria-hidden className="hero-accent-underline" />
              </span>{" "}
              and QR menu for restaurants in India
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Create a QR code online with no signup — Wi-Fi, WhatsApp, website, or visiting card.
              Restaurants can also turn a paper menu into a digital QR menu: guests scan a table QR
              for today’s dishes, prices and veg marks in English or Hindi. Change a price and the
              printed QR stays.
            </p>
          </Reveal>

          <Reveal delay={0.14}>
            <ul className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-2 lg:mx-0 lg:justify-start">
              {FLOW.map((step, i) => {
                const Icon = step.icon;
                return (
                  <li key={step.label} className="flex items-center gap-2">
                    <span
                      className="hero-flow-chip inline-flex items-center gap-1.5 rounded-full border border-[#001B50]/10 bg-white px-3 py-1.5 text-xs font-semibold text-[#001B50] shadow-sm"
                      style={{ animationDelay: `${0.4 + i * 0.12}s` }}
                    >
                      <Icon className="h-3.5 w-3.5 text-primary" />
                      {step.label}
                    </span>
                    {i < FLOW.length - 1 && (
                      <span aria-hidden className="hidden text-slate-300 sm:inline">
                        →
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <Link
                href="/register"
                className="hero-cta-primary group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-white no-underline shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl hover:shadow-primary/30"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Start free menu
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/qr"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#001B50]/15 bg-white/90 px-6 text-sm font-semibold text-[#001B50] no-underline shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white"
              >
                Free QR code generator
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.22}>
            <p className="text-sm text-slate-500">
              <a href="#restaurant-suite" className="font-semibold text-[#001B50] underline-offset-4 hover:underline">
                How the QR menu works
              </a>
              <span className="mx-2 text-slate-300">·</span>
              <a href="#reviews" className="font-semibold text-[#001B50] underline-offset-4 hover:underline">
                Google review QR
              </a>
              <span className="mx-2 text-slate-300">·</span>
              <a href="#free-qr" className="font-semibold text-[#001B50] underline-offset-4 hover:underline">
                Free QR codes
              </a>
            </p>
          </Reveal>
        </div>

        <div className="relative lg:col-span-7 xl:col-span-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-6 -right-4 left-8 hidden rounded-[2rem] bg-gradient-to-br from-[#001B50] via-[#003070] to-primary/90 opacity-90 lg:block"
          />
          <div className="relative py-4 lg:px-4 lg:py-8">
            <HeroStage />
          </div>
        </div>
      </div>
    </section>
  );
}
