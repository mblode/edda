import { ChevronRightIcon } from "blode-icons-react";
import Link from "next/link";

import { FormatMarquee } from "@/components/marketing/home/format-marquee";
import { PrimaryCta, secondaryLink } from "@/components/marketing/home/shared";
import { MarketingHero } from "@/components/marketing/marketing-hero";
import { MdxDemo } from "@/components/marketing/mdx-demo";
import { HOME_HEADLINE, HOME_SUBHEAD } from "@/lib/marketing-site";

const breadcrumbLink =
  "inline-flex min-h-6 items-center rounded-full px-1 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

/**
 * blode.co/edda injects this trail when the page has none, but with class
 * names this app's CSS never generates, so it rendered unstyled over the
 * header. Rendering it here makes the proxy skip its copy. Keep the labels and
 * URLs in step with EDDA_BREADCRUMB_NAV in blode-co's lib/edda-landing.ts.
 */
const Breadcrumb = () => (
  <nav aria-label="Breadcrumb">
    <ol className="hero-crumbs inline-flex flex-wrap items-center justify-center gap-1 rounded-full py-1 pr-3.5 pl-2.5 text-[13px] text-muted-foreground leading-none">
      <li>
        <a className={breadcrumbLink} href="https://blode.co" rel="author">
          Matthew Blode
        </a>
      </li>
      <li aria-hidden="true">
        <ChevronRightIcon className="size-3 opacity-50" />
      </li>
      <li>
        <a className={breadcrumbLink} href="https://blode.co/projects">
          Projects
        </a>
      </li>
      <li aria-hidden="true">
        <ChevronRightIcon className="size-3 opacity-50" />
      </li>
      <li
        aria-current="page"
        className="inline-flex items-center gap-1.5 px-1 font-medium text-foreground"
      >
        <span aria-hidden="true" className="hero-crumb-dot" />
        Edda
      </li>
    </ol>
  </nav>
);

/**
 * The hero: breadcrumb, H1, subhead, actions, the live MDX demo and the
 * marquee of what every site serves.
 */
export const HeroSection = () => (
  <MarketingHero
    action={<PrimaryCta location="home_hero" />}
    description={HOME_SUBHEAD}
    eyebrow={<Breadcrumb />}
    secondary={
      <Link
        className={secondaryLink}
        data-cta-location="home_hero_secondary"
        href="/docs"
      >
        Read the docs
        <ChevronRightIcon
          aria-hidden="true"
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    }
    title={HOME_HEADLINE}
  >
    <MdxDemo />
    <FormatMarquee />
  </MarketingHero>
);
