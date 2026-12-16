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
 * Splits the headline into an ink head and a muted tail at the middle word,
 * so "Docs agents can navigate" reads "Docs agents" then "can navigate".
 */
const splitTitle = (title: string): [string, string] => {
  const words = title.trim().split(/\s+/u);
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
};

/**
 * Local mirror of `@blode/marketing-hero`. The words are painted on the first
 * frame and come into focus once; under reduced motion nothing moves. A soft
 * accent wash (`hero-wash`) sits behind the top edge of the demo.
 */
export const MarketingHero = ({
  action,
  children,
  description,
  eyebrow,
  secondary,
  title,
}: MarketingHeroProps) => {
  const [head, tail] = splitTitle(title);
  return (
    <section className="haze overflow-x-clip pt-[calc(var(--header-height)+3rem)] pb-20 md:pt-[calc(var(--header-height)+5.5rem)] md:pb-28">
      <div className="container-landing flex flex-col items-center text-center">
        {eyebrow ? <div className="mb-7 md:mb-9">{eyebrow}</div> : null}
        <h1 className="hero-title focus-in max-w-4xl text-balance">
          {head}
          {tail ? (
            <>
              {" "}
              <span className="text-muted-foreground">{tail}</span>
            </>
          ) : null}
        </h1>
        <div className="focus-in flex flex-col items-center [animation-delay:150ms]">
          <p className="lede mt-6 max-w-[34rem] text-balance text-muted-foreground md:mt-7">
            {description}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:mt-10">
            {action}
            {secondary}
          </div>
        </div>
      </div>
      {children ? (
        <div className="relative mt-16 md:mt-24">
          <div aria-hidden="true" className="hero-wash" />
          {children}
        </div>
      ) : null}
    </section>
  );
};
