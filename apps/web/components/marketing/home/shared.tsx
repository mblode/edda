import { cn } from "@/lib/utils";

/** The one primary action. Same label everywhere it repeats. */
export const CTA_LABEL = "Connect GitHub to publish";
export const SIGNUP_HREF = "/oauth/consent";

/**
 * blode.co/edda serves this page as HTML without React, so the CTA is a plain
 * link. `public/landing.js` reports `cta_clicked` from the data attributes.
 */
export const PrimaryCta = ({ location }: { location: string }) => (
  <a
    className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 font-medium text-[15px] text-primary-foreground tracking-tight shadow-[0_10px_18px_-6px_rgb(60_58_0/0.25),0_3px_6px_-3px_rgb(60_58_0/0.2),inset_0_0_0_1px_rgb(0_0_0/0.06)] outline-none transition-[filter,transform] duration-150 hover:brightness-95 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
    data-cta-label={CTA_LABEL}
    data-cta-location={location}
    href={SIGNUP_HREF}
  >
    {CTA_LABEL}
  </a>
);

/** Every secondary action on the page: a text link with a trailing chevron. */
export const secondaryLink =
  "group inline-flex min-h-11 items-center gap-1 rounded-sm font-medium text-[15px] tracking-tight outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring";

export const textLink =
  "rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface SectionHeadingProps {
  align?: "center" | "start";
  className?: string;
  /** Short mono label above the title, with the accent dot. */
  eyebrow?: string;
  id: string;
  lede?: string;
  /** Words after the title, in the muted tone. Read as one heading. */
  tail?: string;
  title: string;
}

/**
 * Every landing section opens with this: a mono eyebrow, a two-tone title
 * (ink, then the muted tail) and an optional lede.
 */
export const SectionHeading = ({
  align = "start",
  className,
  eyebrow,
  id,
  lede,
  tail,
  title,
}: SectionHeadingProps) => (
  <div
    className={cn(
      "flex flex-col",
      align === "center" ? "items-center text-center" : "items-start",
      className
    )}
  >
    {eyebrow ? <p className="eyebrow mb-5 md:mb-6">{eyebrow}</p> : null}
    <h2 className="type-section max-w-3xl text-balance" id={id}>
      {title}
      {tail ? <span className="text-muted-foreground"> {tail}</span> : null}
    </h2>
    {lede ? (
      <p className="lede mt-5 max-w-[36rem] text-pretty text-muted-foreground">
        {lede}
      </p>
    ) : null}
  </div>
);
