interface ProofStat {
  label: string;
  value: string;
}

interface ProofStatsProps {
  stats: readonly ProofStat[];
}

/**
 * Local mirror of `@blode/proof-stats`, with fixed cited figures instead of
 * live fetches. The section that renders it carries the source link.
 */
export const ProofStats = ({ stats }: ProofStatsProps) => (
  <dl className="grid gap-12 md:grid-cols-3 md:gap-12">
    {stats.map((stat) => (
      <div className="flex flex-col gap-3" key={stat.value}>
        <dt className="max-w-[17rem] text-pretty text-[15px] text-muted-foreground leading-snug">
          {stat.label}
        </dt>
        <dd className="order-first font-semibold text-[clamp(3.5rem,2.5rem+3vw,5rem)] tabular-nums leading-none tracking-[-0.04em]">
          {stat.value}
        </dd>
      </div>
    ))}
  </dl>
);
