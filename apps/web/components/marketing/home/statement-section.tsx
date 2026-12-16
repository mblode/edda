import { ChevronRightIcon } from "blode-icons-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { secondaryLink } from "@/components/marketing/home/shared";
import { cn } from "@/lib/utils";

/** "No second editor. On purpose." Each sentence starts its own line and keeps
 * to one line on wide screens; `start` is the index of its first word, for the stagger. */
const SENTENCES = [
  { start: 0, text: "No second editor." },
  { start: 3, text: "On purpose." },
];

/** Registration marks inset from each corner of the band. */
const MARKS = [
  "top-5 left-4 lg:left-8",
  "top-5 right-4 lg:right-8",
  "bottom-5 left-4 lg:left-8",
  "right-4 bottom-5 lg:right-8",
];

/**
 * The accent band: the positioning line, set as display type. Each word is
 * its own span so landing.js can light them in turn (`data-words`); the
 * spaces stay text nodes, so the heading's name is the sentence itself.
 */
export const StatementSection = () => (
  <section
    aria-labelledby="statement-title"
    className="relative isolate overflow-hidden bg-primary text-primary-foreground"
    data-section="statement"
  >
    <div
      aria-hidden="true"
      className="statement-dots -z-10 pointer-events-none absolute inset-0"
    />
    <div className="container-landing relative py-24 md:py-36">
      {MARKS.map((position) => (
        <span
          aria-hidden="true"
          className={cn("reg-mark text-black/40", position)}
          key={position}
        />
      ))}
      <p className="flex items-center gap-2.5 font-mono text-[12px] text-black/70 uppercase leading-none tracking-[0.08em]">
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-black"
        />
        Positioning
      </p>
      <h2
        className="statement-type mt-8 md:mt-10"
        data-words
        id="statement-title"
        suppressHydrationWarning
      >
        {SENTENCES.map((sentence, index) => (
          <span className="block text-balance" key={sentence.text}>
            {index > 0 ? " " : null}
            <span className="md:whitespace-nowrap">
              {sentence.text.split(" ").map((word, offset, words) => (
                <span key={word}>
                  <span
                    data-word
                    style={
                      { "--word": sentence.start + offset } as CSSProperties
                    }
                  >
                    {word}
                  </span>
                  {offset < words.length - 1 ? " " : null}
                </span>
              ))}
            </span>
          </span>
        ))}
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
