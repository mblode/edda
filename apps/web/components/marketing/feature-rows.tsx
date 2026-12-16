import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FeatureRowsProps {
  items: { description: string; media: ReactNode; title: string }[];
}

/** Local mirror of `@blode/feature-rows`: alternating text and product media, no cards. */
export const FeatureRows = ({ items }: FeatureRowsProps) => (
  <ul className="flex flex-col gap-20 md:gap-32">
    {items.map((item, index) => (
      <li
        className="grid items-center gap-8 md:grid-cols-12 md:gap-12"
        key={item.title}
      >
        <div
          className={cn(
            "min-w-0 md:col-span-5",
            index % 2 === 1 && "md:order-2 md:col-start-8"
          )}
        >
          <h3 className="type-sub text-balance">{item.title}</h3>
          <p className="mt-4 max-w-[28rem] text-pretty text-[17px] text-muted-foreground leading-relaxed">
            {item.description}
          </p>
        </div>
        <div
          className={cn(
            "min-w-0 md:col-span-7",
            index % 2 === 1 && "md:col-start-1"
          )}
        >
          {item.media}
        </div>
      </li>
    ))}
  </ul>
);
