import type { FaqItem } from "@/lib/structured-data";
import { faqPageNode } from "@/lib/structured-data";

interface FaqProps {
  items: readonly FaqItem[];
}

/**
 * Local mirror of `@blode/faq`. Native `<details>` so it works without
 * hydration; `public/landing.js` reports `faq_opened` from the `data-faq`
 * attribute in place of an `onOpen` callback. The row styles, the plus and
 * the smooth open live in the SECTIONS region of `app/globals.css`.
 */
export const Faq = ({ items }: FaqProps) => (
  <div className="flex flex-col divide-y divide-border border-border border-y">
    {items.map((item) => (
      <details
        className="faq-row group"
        data-faq={item.question}
        key={item.question}
      >
        <summary className="faq-summary flex min-h-16 list-none items-center justify-between gap-6 rounded-md py-5 font-medium text-[17px] leading-snug tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[18px] [&::-webkit-details-marker]:hidden">
          {item.question}
          <span aria-hidden="true" className="faq-plus" />
        </summary>
        <div className="faq-answer">
          <p className="measure pr-10 pb-6 text-[16px] text-muted-foreground leading-relaxed md:text-[17px]">
            {item.answer}
          </p>
          {item.links ? (
            <ul className="-mt-1 flex flex-wrap gap-x-6 gap-y-2 pb-7 text-[15px]">
              {item.links.map((link) => (
                <li key={link.href}>
                  <a
                    className="rounded-sm underline decoration-foreground/30 underline-offset-4 outline-none transition-colors hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    href={link.href}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </details>
    ))}
  </div>
);

/** FAQPage JSON-LD from the same array the visible FAQ renders. */
export const faqJsonLd = (items: readonly FaqItem[], path = "/") =>
  faqPageNode(path, items);
