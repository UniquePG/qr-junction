import { HOME_FAQS, HOME_HOW_TO } from "@/lib/homeSeo";
import { HelpCircle, Sparkles } from "lucide-react";
import Link from "next/link";

export default function HomeKnowledge() {
  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 pb-10 sm:space-y-24 sm:px-6">
      <section id="what-is-qr-junction" className="mx-auto max-w-3xl scroll-mt-[var(--site-header-offset)] mt-2">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">Definition</p>
        <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-[#001B50] md:text-4xl">
          What is QR Junction?
        </h2>
        <p className="mb-4 text-[17px] leading-[1.75] text-slate-700">
          QR Junction is a QR menu and restaurant ordering platform for Indian restaurants, cafes and
          small businesses, with a free QR code generator built in. The restaurant suite turns a photo
          of your paper menu into a digital menu in under a minute, then adds table ordering, call
          waiter, staff logins and sales analytics. Google review QR codes, dynamic campaign codes and
          digital visiting cards share the same account. A website, Wi-Fi or vCard code still
          downloads with no signup.
        </p>
        <p className="text-[17px] leading-[1.75] text-slate-600">
          Phone cameras on iPhone and Android read the{" "}
          <a
            href="https://www.iso.org/standard/62021.html"
            className="font-medium text-primary underline-offset-2 hover:underline"
            rel="noopener noreferrer"
            target="_blank"
          >
            ISO/IEC 18004
          </a>{" "}
          pattern — guests should not need a scanner app.
        </p>
      </section>

      <section id="who-its-for" className="mx-auto max-w-3xl scroll-mt-[var(--site-header-offset)]">
        <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-[#001B50] md:text-4xl">
          A digital menu for every kind of Indian food business
        </h2>
        <p className="mb-4 text-[17px] leading-[1.75] text-slate-700">
          Menu prices change with the market. Printing a new card every time costs money, and a
          crumpled laminated menu does not help a first-time guest. A QR menu fixes both: scan,
          read, order. It suits family restaurants, cafes, dhabas, bakeries, sweet shops, juice bars,
          food courts and hotel dining rooms, wherever guests sit down with a menu.
        </p>
        <p className="mb-4 text-[17px] leading-[1.75] text-slate-600">
          Show veg and non-veg at a glance, add Hindi or Marathi for regulars, let guests send an
          order with a kitchen note, and call a waiter with one tap. If you are still deciding, read{" "}
          <Link
            href="/blog/qr-menu-vs-paper-menu"
            className="font-semibold text-primary hover:underline"
          >
            QR menu vs paper menu
          </Link>
          , compare{" "}
          <Link
            href="/blog/best-qr-menu-software-for-restaurants"
            className="font-semibold text-primary hover:underline"
          >
            QR menu software for restaurants
          </Link>
          , or see how{" "}
          <Link
            href="/blog/restaurant-qr-ordering-and-call-waiter"
            className="font-semibold text-primary hover:underline"
          >
            restaurant QR ordering and call waiter
          </Link>{" "}
          work on the floor.
        </p>
        <p className="text-[17px] leading-[1.75] text-slate-600">
          Only need the QR itself? Use the{" "}
          <Link href="/menu-qr-code-generator" className="font-semibold text-primary hover:underline">
            restaurant menu QR code generator
          </Link>{" "}
          for a quick static code, or compare plans on the{" "}
          <Link href="/pricing" className="font-semibold text-primary hover:underline">
            pricing page
          </Link>
          .
        </p>
      </section>

      <section id="how-to" className="scroll-mt-[var(--site-header-offset)]">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            How-to
          </div>
          <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-[#001B50] md:text-4xl">
            How to create a QR menu for your restaurant — or a free QR code online
          </h2>
          <p className="text-[17px] leading-relaxed text-slate-600">
            Start with the restaurant suite if you need a live digital menu. Use the free QR code
            generator if you only need a static code. Always scan-test before print.
          </p>
        </div>
        <ol className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 lg:grid-cols-4">
          {HOME_HOW_TO.map((step, idx) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 pt-10 shadow-sm"
            >
              <span className="absolute -top-3 left-5 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {idx + 1}
              </span>
              <h3 className="mb-2 font-bold text-[#001B50]">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="static-vs-dynamic" className="mx-auto max-w-3xl scroll-mt-[var(--site-header-offset)]">
        <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-[#001B50] md:text-4xl">
          Static QR vs dynamic QR
        </h2>
        <p className="mb-4 text-[17px] leading-[1.75] text-slate-600">
          A static QR encodes the destination in the pattern. It does not expire and needs no account.
          A dynamic QR code encodes a short link you control — change the page after print, see scans,
          and group codes in a campaign for leads. A restaurant QR menu works like a dynamic code: the
          square on the table stays, the menu behind it changes.
        </p>
        <p className="text-[17px] leading-[1.75] text-slate-600">
          Full detail:{" "}
          <Link
            href="/blog/static-vs-dynamic-qr-codes-which-one-do-you-actually-need"
            className="font-semibold text-primary hover:underline"
          >
            dynamic QR code vs static
          </Link>
          .
        </p>
      </section>

      <section id="home-faq" className="mx-auto max-w-3xl scroll-mt-[var(--site-header-offset)]">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#001B50] md:text-4xl">
            QR menu and QR code questions, answered
          </h2>
          <p className="mt-3 text-slate-500">
            More answers on the{" "}
            <Link href="/faq" className="font-semibold text-primary hover:underline">
              FAQ page
            </Link>
            .
          </p>
        </div>
        <div className="space-y-3">
          {HOME_FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold text-[#001B50]">
                <h3 className="m-0 text-[17px] font-bold leading-snug">{item.q}</h3>
                <span className="text-2xl leading-none text-slate-400 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
