import type { ReactNode } from "react";

interface CtaCloseProps {
  action: ReactNode;
  command?: ReactNode;
  description?: string;
  /** `data-section` id for `section_viewed`. */
  section?: string;
  title: string;
}

/** Local mirror of `@blode/cta-close`: the final action, plus the command. */
export const CtaClose = ({
  action,
  command,
  description,
  section,
  title,
}: CtaCloseProps) => (
  <section className="section-y bg-surface" data-section={section}>
    <div className="container-landing flex flex-col items-center text-center">
      <h2 className="type-section max-w-3xl text-balance">{title}</h2>
      {description ? (
        <p className="lede mt-5 max-w-[34rem] text-balance text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="mt-9">{action}</div>
      {command ? (
        <div className="mt-14 w-full max-w-lg text-left">{command}</div>
      ) : null}
    </div>
  </section>
);
