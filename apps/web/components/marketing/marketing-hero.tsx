import type { ReactNode } from "react";

interface MarketingHeroProps {
  action: ReactNode;
  children?: ReactNode;
  description: string;
  eyebrow?: ReactNode;
  secondary?: ReactNode;
  title: string;
}

/**
 * Local mirror of `@blode/marketing-hero`. The words are painted on the first
 * frame and come into focus once; under reduced motion nothing moves. The
 * demo stands on the accent horizon (`haze`).
 */
export const MarketingHero = ({
  action,
  children,
  description,
  eyebrow,
  secondary,
  title,
}: MarketingHeroProps) => (
  <section className="haze overflow-x-clip pt-[calc(var(--header-height)+3.5rem)] pb-24 md:pt-[calc(var(--header-height)+6.5rem)] md:pb-36">
    <div className="container-landing flex flex-col items-center text-center">
      {eyebrow ? <div className="mb-5 md:mb-7">{eyebrow}</div> : null}
      <h1 className="type-hero focus-in max-w-4xl text-balance">{title}</h1>
      <div className="focus-in flex flex-col items-center [animation-delay:150ms]">
        <p className="lede mt-5 max-w-[36rem] text-balance text-muted-foreground md:mt-6">
          {description}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          {action}
          {secondary}
        </div>
      </div>
    </div>
    {children ? <div className="mt-16 md:mt-24">{children}</div> : null}
  </section>
);
