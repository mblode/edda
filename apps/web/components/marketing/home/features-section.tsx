import type { ReactNode } from "react";

import { AgentRun } from "@/components/marketing/agent-run";
import { FeatureRows } from "@/components/marketing/feature-rows";
import { DEMO_INDEX_QUOTE } from "@/lib/mdx-demo";
import { cn } from "@/lib/utils";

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

/** How it works: the merge is the deploy, and four feature rows. */
export const FeaturesSection = () => (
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
          Your docs live in the repo as MDX, so they go through the same review
          and deploy as your code.
        </p>
      </div>
      <div className="mt-20 md:mt-28">
        <FeatureRows items={features} />
      </div>
    </div>
  </section>
);
