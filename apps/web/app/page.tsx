import { JsonLd } from "@/components/json-ld";
import { faqJsonLd } from "@/components/marketing/faq";
import { CloseSection } from "@/components/marketing/home/close-section";
import { FaqSection } from "@/components/marketing/home/faq-section";
import { FeaturesSection } from "@/components/marketing/home/features-section";
import { HeroSection } from "@/components/marketing/home/hero-section";
import { PricingSection } from "@/components/marketing/home/pricing-section";
import { ReaderSection } from "@/components/marketing/home/reader-section";
import { StatementSection } from "@/components/marketing/home/statement-section";
import { MarketingShell } from "@/components/ui/marketing-shell";
import { HOME_FAQS } from "@/lib/home-faqs";
import {
  HOME_DESCRIPTION,
  HOME_SUBHEAD,
  HOME_TITLE,
  MARKETING_HOME,
  marketingUrl,
  pageMetadata,
} from "@/lib/marketing-site";
import {
  pageJsonLd,
  SOFTWARE_ID,
  softwareApplicationNode,
  webPageNode,
} from "@/lib/structured-data";

// The landing route and the legal pages it links to must navigate instantly.
// e2e/web-instant.spec.ts guards the same routes with @next/playwright.
export const instant = true;

export const metadata = pageMetadata({
  description: HOME_DESCRIPTION,
  path: "/",
  title: HOME_TITLE,
});

/** Date of the latest substantive homepage edit. */
const HOME_UPDATED_AT = "2026-12-16";

const homeJsonLd = pageJsonLd(
  webPageNode({
    description: HOME_DESCRIPTION,
    extra: {
      about: { "@id": SOFTWARE_ID },
      dateModified: HOME_UPDATED_AT,
      mainEntity: { "@id": `${marketingUrl("/")}#faq` },
    },
    name: HOME_TITLE,
    path: "/",
  }),
  softwareApplicationNode({
    description: HOME_SUBHEAD,
    offerUrl: `${MARKETING_HOME}#pricing`,
  }),
  faqJsonLd(HOME_FAQS)
);

export default function HomePage() {
  return (
    <MarketingShell staticLanding>
      <JsonLd data={homeJsonLd} />
      <script defer src="/landing.js" />

      <HeroSection />
      <ReaderSection />
      <FeaturesSection />
      <StatementSection />
      <PricingSection />
      <FaqSection />
      <CloseSection />
    </MarketingShell>
  );
}
