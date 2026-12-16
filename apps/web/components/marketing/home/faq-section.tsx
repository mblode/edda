import { Faq } from "@/components/marketing/faq";
import { SectionHeading } from "@/components/marketing/home/shared";
import { HOME_FAQS } from "@/lib/home-faqs";

/** Questions, from the same array the FAQ JSON-LD uses. */
export const FaqSection = () => (
  <section
    aria-labelledby="faq-title"
    className="section-y scroll-mt-(--header-height)"
    data-section="faq"
    id="faq"
  >
    <div className="container-landing grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
      <div className="min-w-0 md:sticky md:top-[calc(var(--header-height)+2rem)] md:col-span-4">
        <SectionHeading eyebrow="FAQ" id="faq-title" title="Questions" />
      </div>
      <div className="min-w-0 md:col-span-8">
        <Faq items={HOME_FAQS} />
      </div>
    </div>
  </section>
);
