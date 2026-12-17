import type { ReactNode } from "react";

export interface FeatureRow {
  description: string;
  media: ReactNode;
  title: string;
}

interface FeatureRowsProps {
  items: FeatureRow[];
}

/** The card every feature's media sits in, with a short caption. */
export const MediaCard = ({
  caption,
  children,
  meta,
}: {
  caption: string;
  children: ReactNode;
  meta?: string;
}) => (
  <figure className="feat-card">
    <figcaption className="feat-card-head">
      <span className="feat-tag">{caption}</span>
      {meta ? <span className="feat-tag">{meta}</span> : null}
    </figcaption>
    {children}
  </figure>
);

/**
 * Feature rows. At lg+ the copy sits sticky beside a panel that holds the
 * product media in a card; below lg they stack.
 */
export const FeatureRows = ({ items }: FeatureRowsProps) => (
  <ol className="flex flex-col gap-24 lg:gap-36">
    {items.map((item) => (
      <li
        className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
        key={item.title}
      >
        <div className="min-w-0 lg:sticky lg:top-[calc(50svh-9rem)] lg:self-start lg:pt-10">
          <div className="feat-reveal">
            <h3 className="text-balance font-medium text-[clamp(1.875rem,1.3rem+1.5vw,2.75rem)] leading-[1.05] tracking-[-0.03em]">
              {item.title}
            </h3>
            <p className="mt-5 max-w-[34rem] text-pretty text-[17px] text-muted-foreground leading-relaxed lg:max-w-[26rem]">
              {item.description}
            </p>
          </div>
        </div>
        <div className="feat-panel feat-reveal">{item.media}</div>
      </li>
    ))}
  </ol>
);
