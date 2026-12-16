import { ArrowUpRightIcon } from "blode-icons-react";

import {
  PrimaryCta,
  SectionHeading,
  secondaryLink,
} from "@/components/marketing/home/shared";
import { siteConfig } from "@/lib/config";

const figure =
  "font-medium text-[clamp(3.75rem,2.5rem+3.4vw,5.25rem)] tabular-nums leading-[0.9] tracking-[-0.05em]";
const unit =
  "mt-4 font-mono text-[11px] text-muted-foreground uppercase leading-none tracking-[0.08em]";
const body =
  "mt-7 max-w-[26rem] text-pretty text-[16px] text-muted-foreground leading-relaxed md:text-[17px]";

/** Pricing: hosted for $0 or self-hosted under MIT. */
export const PricingSection = () => (
  <section
    aria-labelledby="pricing"
    className="pricing-band section-y bg-surface"
    data-section="pricing"
  >
    <div className="container-landing relative">
      <SectionHeading
        align="center"
        eyebrow="Pricing"
        id="pricing"
        lede="No visual editor, plugin marketplace, SOC 2, SSO or SLA. Support is the founder."
        title="Hosted or self-hosted"
      />
      <div className="pricing-card mx-auto mt-14 grid max-w-[52rem] divide-y divide-border md:mt-20 md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="flex flex-col items-start p-7 sm:p-9 md:p-11">
          <h3 className="font-medium text-[17px] tracking-tight">Hosted</h3>
          <p className="mt-8 flex flex-col">
            <span className={figure}>$0</span>
            <span className={unit}>Unlimited projects and seats</span>
          </p>
          <p className={body}>
            Unlimited projects, pages and seats. Custom domains, search, MDX and
            API references included.
          </p>
          <div className="mt-auto pt-9">
            <PrimaryCta location="home_pricing_hosted" />
          </div>
        </div>
        <div className="flex flex-col items-start p-7 sm:p-9 md:p-11">
          <h3 className="font-medium text-[17px] tracking-tight">
            Self-hosted
          </h3>
          <p className="mt-8 flex flex-col">
            <span className={figure}>MIT</span>
            <span className={unit}>Open-source licence</span>
          </p>
          <p className={body}>
            The same CLI and renderer on your Postgres. No licence keys or
            telemetry.
          </p>
          <div className="mt-auto flex pt-9">
            <a
              className={`${secondaryLink} h-12`}
              data-cta-location="home_pricing_self_hosted"
              href={siteConfig.links.github}
              rel="noopener noreferrer"
              target="_blank"
            >
              View the source on GitHub
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);
