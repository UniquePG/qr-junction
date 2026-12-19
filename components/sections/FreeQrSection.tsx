import QuickQRCard from "@/components/QuickQRCard";
import { Reveal } from "@/components/sections/HomeMotion";
import Link from "next/link";

export default function FreeQrSection() {
  return (
    <section id="free-qr" className="scroll-mt-[var(--site-header-offset)] border-t border-slate-200 bg-slate-50/60 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <Reveal className="min-w-0 lg:col-span-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">Free QR code generator</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#001B50] sm:text-4xl">
            Free QR code generator — create a QR code online
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Website, Wi-Fi, WhatsApp or visiting card — this free QR code generator needs no signup.
            Download PNG or SVG and scan-test it. Open an account only when you need a restaurant QR
            menu, a Google review inbox, or editable campaign links.
          </p>
          <Link
            href="/qr"
            className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline"
          >
            Open the custom QR code designer →
          </Link>
        </Reveal>
        <Reveal className="flex justify-center lg:col-span-7 lg:justify-end" delay={0.08}>
          <QuickQRCard />
        </Reveal>
      </div>
    </section>
  );
}
