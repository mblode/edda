import { SectionHeading } from "@/components/marketing/home/shared";
import { ProofStats } from "@/components/marketing/proof-stats";
import { KNOWLEDGE_REPORT_URL } from "@/lib/marketing-site";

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

/** Agent readers: the three cited Mintlify figures and their source. */
export const ReaderSection = () => (
  <section
    aria-labelledby="new-reader-title"
    className="section-y bg-surface"
    data-section="agent-reader"
  >
    <div className="container-landing" data-reveal suppressHydrationWarning>
      <SectionHeading
        eyebrow="Agent readers"
        id="new-reader-title"
        lede="Every Edda site serves the formats agents ask for: .md pages, llms.txt and an agent skill."
        tail="is an agent"
        title="Your majority reader"
      />
      <div className="stats-card mt-14 md:mt-20">
        <ProofStats stats={READER_STATS} />
        <p className="stats-source">
          Source:{" "}
          <a
            className="rounded-sm underline decoration-foreground/25 underline-offset-4 outline-none transition-colors hover:text-foreground hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
            href={KNOWLEDGE_REPORT_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Mintlify, 2026 State of Knowledge Report
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          .
        </p>
      </div>
    </div>
  </section>
);
