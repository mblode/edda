import { ChevronRightIcon } from "blode-icons-react";
import Link from "next/link";

import { secondaryLink } from "@/components/marketing/home/shared";
import { cn } from "@/lib/utils";

/**
 * The accent band: the positioning line, set as display type. Each sentence
 * starts its own line; the space stays a text node, so the heading's name is
 * the sentence itself.
 */
export const StatementSection = () => (
  <section
    aria-labelledby="statement-title"
    className="bg-primary text-primary-foreground"
    data-section="statement"
  >
    <div className="container-landing py-24 md:py-36">
      <h2 className="statement-type" id="statement-title">
        <span className="block text-balance">No second editor.</span>{" "}
        <span className="block text-balance">On purpose.</span>
      </h2>
      <div
        className="mt-12 grid gap-6 md:mt-16 md:grid-cols-12 md:items-end"
        data-reveal
        suppressHydrationWarning
      >
        <p className="lede max-w-[34rem] text-black/80 md:col-span-6 md:col-start-7">
          You write docs in your own editor and review them in the pull request,
          like the code they describe.
        </p>
        <Link
          className={cn(
            secondaryLink,
            "-mt-3 justify-self-start focus-visible:ring-black md:col-span-6 md:col-start-7"
          )}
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
    </div>
  </section>
);
