import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { DocIcon } from "@/components/icons/doc-icon";
import { isExternalHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface CardProps {
  title?: string;
  icon?: ReactNode;
  color?: string;
  href?: string;
  horizontal?: boolean;
  img?: string;
  cta?: string;
  children?: ReactNode;
}

const CardInner = ({
  title,
  icon,
  color,
  horizontal,
  img,
  cta,
  href,
  children,
}: CardProps) => {
  const resolvedIcon =
    typeof icon === "string" ? <DocIcon icon={icon} size={18} /> : icon;

  return (
    <div
      data-typeset-block={href ? undefined : ""}
      className={cn(
        "group/card rounded-xl border border-border bg-card p-4 transition-colors",
        href && "hover:border-primary/30 hover:bg-accent/50",
        horizontal && "flex items-start gap-4"
      )}
    >
      {img && !horizontal ? (
        <div className="relative mb-3 aspect-video overflow-hidden rounded-lg">
          <Image
            alt={title ?? ""}
            className="object-cover"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            src={img}
            unoptimized
          />
        </div>
      ) : null}
      {resolvedIcon ? (
        <div
          className="mb-3 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
          style={color ? { color } : undefined}
        >
          {resolvedIcon}
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        {title ? (
          <div className="mb-1 font-medium text-foreground">{title}</div>
        ) : null}
        {children ? (
          <div className="text-sm text-muted-foreground [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
            {children}
          </div>
        ) : null}
        {cta ? (
          <div className="mt-2 text-sm font-medium text-primary">{cta}</div>
        ) : null}
      </div>
      {href ? (
        <svg
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover/card:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            d="M5 12h14M12 5l7 7-7 7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </div>
  );
};

// typeset underlines every `a` in the content body, and text-decoration
// propagates to descendants, so a bare anchor wrapper strikes a line through
// the card's title and description.
const linkClassName =
  "block rounded-xl no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const Card = (props: CardProps) => {
  if (props.href) {
    const isExternal = isExternalHref(props.href);
    if (isExternal) {
      return (
        <a
          className={linkClassName}
          data-typeset-block=""
          href={props.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          <CardInner {...props} />
        </a>
      );
    }
    return (
      <Link
        className={linkClassName}
        data-typeset-block=""
        href={props.href}
        prefetch={true}
      >
        <CardInner {...props} />
      </Link>
    );
  }
  return <CardInner {...props} />;
};
