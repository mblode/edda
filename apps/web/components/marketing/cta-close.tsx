import type { CSSProperties, ReactNode } from "react";

interface CtaCloseProps {
  action: ReactNode;
  command?: ReactNode;
  description?: string;
  /** `data-section` id for `section_viewed`. */
  section?: string;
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
 * Local mirror of `@blode/cta-close`: the final ask, centred on a dark stage
 * with the accent horizon rising behind it, then the command.
 */
export const CtaClose = ({
  action,
  command,
  description,
  section,
  title,
}: CtaCloseProps) => (
  <section
    className="dark stage py-28 md:py-44"
    data-section={section}
    style={stageTheme}
  >
    <div className="container-landing flex flex-col items-center text-center">
      <h2 className="type-hero max-w-4xl text-balance">{title}</h2>
      {description ? (
        <p className="lede mt-6 max-w-[34rem] text-balance text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="mt-10">{action}</div>
      {command ? (
        <div className="mt-14 w-full max-w-lg text-left">{command}</div>
      ) : null}
    </div>
  </section>
);
