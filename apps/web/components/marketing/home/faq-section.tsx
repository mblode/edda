import { Faq } from "@/components/marketing/faq";
import { HOME_FAQS } from "@/lib/home-faqs";

/** Questions, from the same array the FAQ JSON-LD uses. */
export const FaqSection = () => (
  <section
    aria-labelledby="faq-title"
    className="section-y scroll-mt-(--header-height)"
    data-section="faq"
    id="faq"
  >
    <div className="container-landing grid gap-12 md:grid-cols-12 md:items-start">
      <div className="min-w-0 md:col-span-4">
        <h2 className="type-section text-balance" id="faq-title">
          Questions
        </h2>
      </div>
      <div className="min-w-0 md:col-span-8">
        <Faq items={HOME_FAQS} />
      </div>
    </div>
  </section>
);
