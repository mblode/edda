import type { CSSProperties, ReactNode } from "react";

interface CtaCloseProps {
  action: ReactNode;
  command?: ReactNode;
  description?: string;
  /** `data-section` id for `section_viewed`. */
  section?: string;
  /** Muted continuation of the title, at the same size. */
  tail?: string;
  title: string;
}

/**
 * The stage is dark in both themes, so it takes the dark tokens. `.dark`
 * resets the accent, and the landing accent is set again here.
 */
const stageTheme = {
  "--primary": "#EFEE77",
  "--primary-foreground": "#000000",
  "--ring": "#EFEE77",
} as CSSProperties;

/**
 * Local mirror of `@blode/cta-close`: the final ask on a dark stage, inset
 * in the page as a rounded card with the horizon rising behind it, then the
 * command.
 */
export const CtaClose = ({
  action,
  command,
  description,
  section,
  tail,
  title,
}: CtaCloseProps) => (
  <section
    className="px-4 pt-10 pb-4 md:px-5 md:pt-16 md:pb-5"
    data-section={section}
  >
    <div
      className="dark stage rounded-[24px] px-5 py-24 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)] md:rounded-[32px] md:px-8 md:py-36"
      style={stageTheme}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <h2 className="type-hero max-w-4xl text-balance tracking-[-0.045em]">
          {title}
          {tail ? (
            <>
              {" "}
              <span className="text-white/45">{tail}</span>
            </>
          ) : null}
        </h2>
        {description ? (
          <p className="lede mt-6 max-w-[34rem] text-balance text-white/65">
            {description}
          </p>
        ) : null}
        <div className="mt-10">{action}</div>
        {command ? (
          <div className="mt-16 w-full max-w-lg text-left">{command}</div>
        ) : null}
      </div>
    </div>
  </section>
);
