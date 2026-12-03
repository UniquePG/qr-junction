import Footer from "@/components/Footer";
import Header from "@/components/Header";
import BlogSection from "@/components/sections/BlogSection";
import FreeQrSection from "@/components/sections/FreeQrSection";
import HomeHero from "@/components/sections/HomeHero";
import HomeKnowledge from "@/components/sections/HomeKnowledge";
import OwnerSuites from "@/components/sections/OwnerSuites";
import RestaurantSuite from "@/components/sections/RestaurantSuite";
import { PageViewTracker } from "@/hooks/usePageView";
import { HOME_FAQS, HOME_HOW_TO, HOME_HOW_TO_DESCRIPTION, HOME_HOW_TO_NAME } from "@/lib/homeSeo";
import Script from "next/script";

export default function Home() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: HOME_HOW_TO_NAME,
    description: HOME_HOW_TO_DESCRIPTION,
    step: HOME_HOW_TO.map((step, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: step.title,
      text: step.text,
    })),
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white text-slate-700">
      <PageViewTracker />
      <Header />

      <main className="relative z-10">
        <HomeHero />
        <RestaurantSuite />
        <OwnerSuites />
        <FreeQrSection />
        <HomeKnowledge />
        <BlogSection />
      </main>

      <Footer />

      <Script id="structured-data-faq" type="application/ld+json">
        {JSON.stringify(faqJsonLd)}
      </Script>
      <Script id="structured-data-howto" type="application/ld+json">
        {JSON.stringify(howToJsonLd)}
      </Script>
    </div>
  );
}
