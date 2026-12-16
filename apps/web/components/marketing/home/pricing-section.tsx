import { ArrowUpRightIcon } from "blode-icons-react";

import { PrimaryCta, secondaryLink } from "@/components/marketing/home/shared";
import { siteConfig } from "@/lib/config";

/** Pricing: hosted for $0 or self-hosted under MIT. */
export const PricingSection = () => (
  <section
    aria-labelledby="pricing"
    className="section-y bg-surface"
    data-section="pricing"
  >
    <div className="container-landing">
      <h2
        className="type-section max-w-3xl scroll-mt-[calc(var(--header-height)+2rem)] text-balance"
        id="pricing"
      >
        Hosted or self-hosted
      </h2>
      <p className="lede mt-5 max-w-[36rem] text-pretty text-muted-foreground">
        No visual editor, plugin marketplace, SOC 2, SSO or SLA. Support is the
        founder.
      </p>
      <div className="mt-16 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col items-start border-foreground/10 border-t pt-8">
          <h3 className="font-medium text-[17px] tracking-tight">Hosted</h3>
          <p className="mt-3 font-semibold text-[clamp(3.5rem,2.5rem+3vw,5rem)] tabular-nums leading-none tracking-[-0.04em]">
            $0
          </p>
          <p className="mt-5 max-w-[26rem] text-pretty text-[17px] text-muted-foreground leading-relaxed">
            Unlimited projects, pages and seats. Custom domains, search, MDX and
            API references included.
          </p>
          <div className="mt-8">
            <PrimaryCta location="home_pricing_hosted" />
          </div>
        </div>
        <div className="flex flex-col items-start border-foreground/10 border-t pt-8">
          <h3 className="font-medium text-[17px] tracking-tight">
            Self-hosted
          </h3>
          <p className="mt-3 font-semibold text-[clamp(3.5rem,2.5rem+3vw,5rem)] leading-none tracking-[-0.04em]">
            MIT
          </p>
          <p className="mt-5 max-w-[26rem] text-pretty text-[17px] text-muted-foreground leading-relaxed">
            The same CLI and renderer on your Postgres. No licence keys or
            telemetry.
          </p>
          <div className="mt-8 flex h-12 items-center">
            <a
              className={secondaryLink}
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
