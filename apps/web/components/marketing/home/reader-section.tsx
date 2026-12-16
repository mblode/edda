import { textLink } from "@/components/marketing/home/shared";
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
      <h2 className="type-section max-w-3xl text-balance" id="new-reader-title">
        Your majority reader is an agent
      </h2>
      <p className="lede mt-5 max-w-[36rem] text-pretty text-muted-foreground">
        Every Edda site serves the formats agents ask for: .md pages, llms.txt
        and an agent skill.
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
);
