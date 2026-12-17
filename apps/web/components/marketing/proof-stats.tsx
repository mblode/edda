interface ProofStat {
  label: string;
  value: string;
}

interface ProofStatsProps {
  stats: readonly ProofStat[];
}

/**
 * Local mirror of `@blode/proof-stats`, with fixed cited figures instead of
 * live fetches. Three figures between hairlines; the section that renders
 * it carries the source link.
 */
export const ProofStats = ({ stats }: ProofStatsProps) => (
  <dl className="grid divide-y divide-border border-border border-y md:grid-cols-3 md:divide-x md:divide-y-0">
    {stats.map((stat) => (
      <div
        className="flex flex-col gap-5 py-9 md:gap-6 md:px-10 md:py-12 md:first:pl-0 md:last:pr-0"
        key={stat.value}
      >
        <dt className="max-w-[17rem] text-pretty text-[15px] text-muted-foreground leading-snug">
          {stat.label}
        </dt>
        <dd className="order-first font-medium text-[clamp(3.5rem,1.75rem+4.6vw,5.5rem)] tabular-nums leading-[0.9] tracking-[-0.05em]">
          {stat.value}
        </dd>
      </div>
    ))}
  </dl>
);
