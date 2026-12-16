import { ChevronRightIcon } from "blode-icons-react";
import Link from "next/link";

import { secondaryLink } from "@/components/marketing/home/shared";
import { cn } from "@/lib/utils";

/** The accent band: the positioning line. */
export const StatementSection = () => (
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
        You write docs in your own editor and review them in the pull request,
        like the code they describe.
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
);
