import type { ReactNode } from "react";

export interface FeatureRow {
  description: string;
  /** The lead noun phrase of the title, drawn as a yellow mark. */
  highlight: string;
  media: ReactNode;
  title: string;
}

interface FeatureRowsProps {
  items: FeatureRow[];
}

/** The white card every feature's media sits in, with a mono caps tag. */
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

/** The title with its lead noun phrase marked. The text stays the same. */
const MarkedTitle = ({
  highlight,
  title,
}: Pick<FeatureRow, "highlight" | "title">) => {
  const start = title.indexOf(highlight);
  if (start === -1) {
    return title;
  }
  return (
    <>
      {title.slice(0, start)}
      <mark className="feat-mark">{highlight}</mark>
      {title.slice(start + highlight.length)}
    </>
  );
};

/**
 * Feature chapters. At lg+ the copy sits sticky beside a tall tinted panel
 * that holds the product media in a white card; below lg they stack.
 */
export const FeatureRows = ({ items }: FeatureRowsProps) => (
  <ol className="flex flex-col gap-24 lg:gap-36">
    {items.map((item, index) => (
      <li
        className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
        key={item.title}
      >
        <div className="min-w-0 lg:sticky lg:top-[calc(50svh-9rem)] lg:self-start lg:pt-10">
          <div className="feat-reveal">
            <p
              aria-hidden="true"
              className="flex items-center gap-3 font-mono text-[12px] text-muted-foreground tabular-nums leading-none tracking-[0.08em]"
            >
              {String(index + 1).padStart(2, "0")}
              <span className="h-px w-8 bg-border" />
            </p>
            <h3 className="mt-6 text-balance font-medium text-[clamp(1.875rem,1.3rem+1.5vw,2.75rem)] leading-[1.05] tracking-[-0.03em]">
              <MarkedTitle highlight={item.highlight} title={item.title} />
            </h3>
            <p className="mt-5 max-w-[34rem] text-pretty text-[17px] text-muted-foreground leading-relaxed lg:max-w-[26rem]">
              {item.description}
            </p>
          </div>
        </div>
        <div
          className="feat-panel feat-reveal dots"
          data-tone={index % 2 === 0 ? "tint" : "surface"}
        >
          {item.media}
        </div>
      </li>
    ))}
  </ol>
);
