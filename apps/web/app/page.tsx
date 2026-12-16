import { ArrowUpRightIcon, ChevronRightIcon } from "blode-icons-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/json-ld";
import { AgentRun } from "@/components/marketing/agent-run";
import { CtaClose } from "@/components/marketing/cta-close";
import { Faq, faqJsonLd } from "@/components/marketing/faq";
import { FeatureRows } from "@/components/marketing/feature-rows";
import { InstallCommand } from "@/components/marketing/install-command";
import { MarketingHero } from "@/components/marketing/marketing-hero";
import { MdxDemo } from "@/components/marketing/mdx-demo";
import { ProofStats } from "@/components/marketing/proof-stats";
import { MarketingShell } from "@/components/ui/marketing-shell";
import { siteConfig } from "@/lib/config";
import { HOME_FAQS } from "@/lib/home-faqs";
import {
  HOME_DESCRIPTION,
  HOME_HEADLINE,
  HOME_SUBHEAD,
  HOME_TITLE,
  KNOWLEDGE_REPORT_URL,
  MARKETING_HOME,
  marketingUrl,
  pageMetadata,
} from "@/lib/marketing-site";
import { DEMO_INDEX_QUOTE } from "@/lib/mdx-demo";
import {
  pageJsonLd,
  SOFTWARE_ID,
  softwareApplicationNode,
  webPageNode,
} from "@/lib/structured-data";
import { cn } from "@/lib/utils";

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

/** The one primary action. Same label everywhere it repeats. */
const CTA_LABEL = "Connect GitHub to publish";
const SIGNUP_HREF = "/oauth/consent";

const INSTALL_COMMANDS = [
  {
    command: "npm i -g edda-docs\nedda login\nedda new docs\nedda push docs",
    label: "CLI",
  },
];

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

/** Mintlify's figures, quoted as the report gives them. Add no others. */
const READER_STATS = [
  {
    label:
      "agent requests vs 131M human page loads, across Mintlify-hosted docs in August 2026",
    value: "257M",
  },
  {
    label: "of agent traffic came through .md pages, llms.txt or agent skills",
    value: "83%",
  },
  {
    label:
      "failed requests per task when Markdown links to an index, vs 2.23 for HTML",
    value: "0.11",
  },
] as const;

/**
 * blode.co/edda serves this page as HTML without React, so the CTA is a plain
 * link. `public/landing.js` reports `cta_clicked` from the data attributes.
 */
const PrimaryCta = ({ location }: { location: string }) => (
  <a
    className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 font-medium text-[15px] text-primary-foreground tracking-tight outline-none transition-[filter,transform] duration-150 hover:brightness-95 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
    data-cta-label={CTA_LABEL}
    data-cta-location={location}
    href={SIGNUP_HREF}
  >
    {CTA_LABEL}
  </a>
);

/** Every secondary action on the page: a text link with a trailing chevron. */
const secondaryLink =
  "group inline-flex min-h-11 items-center gap-1 rounded-sm font-medium text-[15px] tracking-tight outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring";

/** Captions that name a file, URL or call are code; anything else is prose. */
const MediaPanel = ({
  caption,
  children,
  code = true,
}: {
  caption: string;
  children: ReactNode;
  code?: boolean;
}) => (
  <figure className="panel">
    <figcaption
      className={cn(
        "px-6 pt-6 text-muted-foreground text-xs md:px-10 md:pt-8",
        code && "font-mono"
      )}
    >
      {caption}
    </figcaption>
    {children}
  </figure>
);

const codeBlock =
  "whitespace-pre-wrap break-words px-6 pt-4 pb-6 font-mono text-[13px] leading-7 md:px-10 md:pb-8 md:text-sm";

const CodeMedia = ({
  caption,
  code,
  prose = false,
}: {
  caption: string;
  code: string;
  prose?: boolean;
}) => (
  <MediaPanel caption={caption} code={!prose}>
    <pre className={codeBlock}>
      <code>{code}</code>
    </pre>
  </MediaPanel>
);

const DiffMedia = () => (
  <MediaPanel caption="docs/quickstart.mdx">
    <pre className="overflow-x-auto pt-4 pb-6 font-mono text-[13px] leading-7 md:pb-8 md:text-sm">
      <code className="block px-6 md:px-10">## Publish</code>
      <code className="block bg-red-500/10 px-6 text-red-700 md:px-10 dark:text-red-300">
        <span aria-hidden="true">- </span>
        <span className="sr-only">Removed: </span>
        Run `edda push`.
      </code>
      <code className="block bg-emerald-500/10 px-6 text-emerald-800 md:px-10 dark:text-emerald-300">
        <span aria-hidden="true">+ </span>
        <span className="sr-only">Added: </span>
        Run `edda push docs`.
      </code>
    </pre>
  </MediaPanel>
);

const breadcrumbLink =
  "rounded-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

/**
 * blode.co/edda injects this trail when the page has none, but with class
 * names this app's CSS never generates, so it rendered unstyled over the
 * header. Rendering it here makes the proxy skip its copy. Keep the labels and
 * URLs in step with EDDA_BREADCRUMB_NAV in blode-co's lib/edda-landing.ts.
 */
const Breadcrumb = () => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center justify-center gap-1.5 text-[13px] text-muted-foreground">
      <li>
        <a className={breadcrumbLink} href="https://blode.co" rel="author">
          Matthew Blode
        </a>
      </li>
      <li aria-hidden="true">
        <ChevronRightIcon className="size-3 opacity-60" />
      </li>
      <li>
        <a className={breadcrumbLink} href="https://blode.co/projects">
          Projects
        </a>
      </li>
      <li aria-hidden="true">
        <ChevronRightIcon className="size-3 opacity-60" />
      </li>
      <li aria-current="page" className="text-foreground">
        Edda
      </li>
    </ol>
  </nav>
);

const textLink =
  "rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring";

const features: { description: string; media: ReactNode; title: string }[] = [
  {
    description:
      "Each page has a .md twin that opens with a link to llms.txt, so an agent that lands on one page can find the rest instead of guessing URLs.",
    media: (
      <CodeMedia
        caption="acme.blode.md/quickstart.md"
        code={`${DEMO_INDEX_QUOTE}\n\n# Quickstart`}
      />
    ),
    title: "Indexed Markdown on every page",
  },
  {
    description:
      "Every page registers five WebMCP tools, so an agent in a browser tab can search and read your docs through typed calls.",
    media: <AgentRun />,
    title: "Tools for browser agents",
  },
  {
    description:
      "A docs change is a diff, so it can go in the same pull request as the code it describes, and your team approves them together.",
    media: <DiffMedia />,
    title: "Review in the pull request",
  },
  {
    description:
      "The GitHub App deploys on every push to main, so the docs change ships the day the product does.",
    media: (
      <CodeMedia
        caption="With the GitHub App"
        prose
        code={
          "git switch main\ngit merge update-quickstart\ngit push\n# deployed to acme.blode.md"
        }
      />
    ),
    title: "Publish on merge",
  },
];

export default function HomePage() {
  return (
    <MarketingShell staticLanding>
      <JsonLd data={homeJsonLd} />
      <script defer src="/landing.js" />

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
      </MarketingHero>

      <section
        aria-labelledby="new-reader-title"
        className="section-y bg-surface"
        data-section="agent-reader"
      >
        <div className="container-landing" data-reveal suppressHydrationWarning>
          <h2
            className="type-section max-w-3xl text-balance"
            id="new-reader-title"
          >
            Your majority reader is an agent
          </h2>
          <p className="lede mt-5 max-w-[36rem] text-pretty text-muted-foreground">
            Every Edda site serves the formats agents ask for: .md pages,
            llms.txt and an agent skill.
          </p>
          <div className="mt-16 md:mt-24">
            <ProofStats stats={READER_STATS} />
          </div>
          <p className="mt-14 text-[13px] text-muted-foreground md:mt-20">
            Source:{" "}
            <a
              className={textLink}
              href={KNOWLEDGE_REPORT_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              Mintlify, 2026 State of Knowledge Report
            </a>
            .
          </p>
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-title"
        className="section-y scroll-mt-(--header-height)"
        data-section="how-it-works"
        id="how-it-works"
      >
        <div className="container-landing">
          <div className="max-w-3xl">
            <h2 className="type-section text-balance" id="how-it-works-title">
              The merge is the deploy
            </h2>
            <p className="lede mt-5 max-w-[36rem] text-pretty text-muted-foreground">
              Your docs live in the repo as MDX, so they go through the same
              review and deploy as your code.
            </p>
          </div>
          <div className="mt-20 md:mt-28">
            <FeatureRows items={features} />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="statement-title"
        className="bg-primary py-24 text-primary-foreground md:py-32"
        data-section="statement"
      >
        <div
          className="container-landing flex flex-col items-center text-center"
          data-reveal
          suppressHydrationWarning
        >
          <h2 className="type-hero max-w-4xl text-balance" id="statement-title">
            No second editor. On purpose.
          </h2>
          <p className="lede mt-6 max-w-[34rem] text-balance">
            You write docs in your own editor and review them in the pull
            request, like the code they describe.
          </p>
          <Link
            className={cn(secondaryLink, "mt-6 focus-visible:ring-black")}
            data-cta-location="home_statement"
            href="/about"
          >
            Why there is no web editor
            <ChevronRightIcon
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </section>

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
            No visual editor, plugin marketplace, SOC 2, SSO or SLA. Support is
            the founder.
          </p>
          <div className="mt-16 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-12">
            <div className="flex flex-col items-start border-foreground/10 border-t pt-8">
              <h3 className="font-medium text-[17px] tracking-tight">Hosted</h3>
              <p className="mt-3 font-semibold text-[clamp(3.5rem,2.5rem+3vw,5rem)] tabular-nums leading-none tracking-[-0.04em]">
                $0
              </p>
              <p className="mt-5 max-w-[26rem] text-pretty text-[17px] text-muted-foreground leading-relaxed">
                Unlimited projects, pages and seats. Custom domains, search, MDX
                and API references included.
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

      <CtaClose
        action={<PrimaryCta location="home_close" />}
        command={<InstallCommand commands={INSTALL_COMMANDS} />}
        description="Connect GitHub and every merge to main deploys. Or publish from your terminal with the CLI."
        section="cta-close"
        title="Publish your docs on the next merge"
      />
    </MarketingShell>
  );
}
