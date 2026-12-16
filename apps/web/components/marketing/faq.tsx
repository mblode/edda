import { PlusIcon } from "blode-icons-react";

import type { FaqItem } from "@/lib/structured-data";
import { faqPageNode } from "@/lib/structured-data";

interface FaqProps {
  items: readonly FaqItem[];
}

/**
 * Local mirror of `@blode/faq`. Native `<details>` so it works without
 * hydration; `public/landing.js` reports `faq_opened` from the `data-faq`
 * attribute in place of an `onOpen` callback.
 */
export const Faq = ({ items }: FaqProps) => (
  <div className="flex flex-col divide-y divide-foreground/10 border-foreground/10 border-y">
    {items.map((item) => (
      <details className="group" data-faq={item.question} key={item.question}>
        <summary className="flex min-h-16 list-none items-center justify-between gap-6 rounded-md py-5 font-medium text-[17px] tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-lg [&::-webkit-details-marker]:hidden">
          {item.question}
          <PlusIcon
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45"
          />
        </summary>
        <p className="measure -mt-1 pb-6 text-[17px] text-muted-foreground leading-relaxed">
          {item.answer}
        </p>
        {item.links ? (
          <ul className="-mt-2 flex flex-wrap gap-x-6 gap-y-2 pb-6 text-[15px]">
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
      </details>
    ))}
  </div>
);

/** FAQPage JSON-LD from the same array the visible FAQ renders. */
export const faqJsonLd = (items: readonly FaqItem[], path = "/") =>
  faqPageNode(path, items);
