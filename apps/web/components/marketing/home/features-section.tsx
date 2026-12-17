import { AgentRun } from "@/components/marketing/agent-run";
import type { FeatureRow } from "@/components/marketing/feature-rows";
import { FeatureRows, MediaCard } from "@/components/marketing/feature-rows";
import { SectionHeading } from "@/components/marketing/home/shared";
import { DEMO_INDEX_QUOTE } from "@/lib/mdx-demo";

const codeBlock =
  "whitespace-pre-wrap break-words px-5 py-5 font-mono text-[13px] leading-7 md:px-6 md:py-6";

const CodeMedia = ({ caption, code }: { caption: string; code: string }) => (
  <MediaCard caption={caption}>
    <pre className={codeBlock}>
      <code>{code}</code>
    </pre>
  </MediaCard>
);

const DiffMedia = () => (
  <MediaCard caption="docs/quickstart.mdx">
    <pre className="overflow-x-auto py-5 font-mono text-[13px] leading-7 md:py-6">
      <code className="feat-diff-line">## Publish</code>
      <code className="feat-diff-line" data-diff="removed">
        <span aria-hidden="true" className="feat-diff-sign">
          -
        </span>
        <span className="sr-only">Removed: </span>
        Run `edda push`.
      </code>
      <code className="feat-diff-line" data-diff="added">
        <span aria-hidden="true" className="feat-diff-sign">
          +
        </span>
        <span className="sr-only">Added: </span>
        Run `edda push docs`.
      </code>
    </pre>
  </MediaCard>
);

const features: FeatureRow[] = [
  {
    description:
      "Each page has a .md twin that opens with a link to llms.txt, so an agent that lands on one page can find the rest instead of guessing URLs.",
    media: (
      <CodeMedia
        caption="acme.blode.md/quickstart.md"
        code={`${DEMO_INDEX_QUOTE}\n\n# Quickstart`}
      />
    ),
    highlight: "Indexed Markdown",
    title: "Indexed Markdown on every page",
  },
  {
    description:
      "Every page registers five WebMCP tools, so an agent in a browser tab can search and read your docs through typed calls.",
    media: <AgentRun />,
    highlight: "browser agents",
    title: "Tools for browser agents",
  },
  {
    description:
      "A docs change is a diff, so it can go in the same pull request as the code it describes, and your team approves them together.",
    media: <DiffMedia />,
    highlight: "pull request",
    title: "Review in the pull request",
  },
  {
    description:
      "The GitHub App deploys on every push to main, so the docs change ships the day the product does.",
    media: (
      <CodeMedia
        caption="With the GitHub App"
        code={
          "git switch main\ngit merge update-quickstart\ngit push\n# deployed to acme.blode.md"
        }
      />
    ),
    highlight: "merge",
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
      <SectionHeading
        eyebrow="How it works"
        id="how-it-works-title"
        lede="Your docs live in the repo as MDX, so they go through the same review and deploy as your code."
        title="The merge is the deploy"
      />
      <div className="mt-20 md:mt-28">
        <FeatureRows items={features} />
      </div>
    </div>
  </section>
);
