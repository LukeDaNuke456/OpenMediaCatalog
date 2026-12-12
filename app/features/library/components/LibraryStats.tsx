import { formatMoney } from "~/lib/format";
import type { LibraryStats as Stats } from "../library.server";

interface LibraryStatsProps {
  stats: Stats;
  /** Movies currently shown (after filters). */
  shown: number;
  isFiltered: boolean;
}

/** One quiet line of collection numbers: count, digitized share and total value. */
export function LibraryStats({ stats, shown, isFiltered }: LibraryStatsProps) {
  const rippedPercent = stats.total ? Math.round((stats.ripped / stats.total) * 100) : 0;
  const count = isFiltered ? `${shown} of ${stats.total} movies` : `${stats.total} movies`;

  return (
    <p className="hidden text-sm opacity-60 sm:block">
      {count} · {rippedPercent}% digitized · {formatMoney(stats.valuationCents)}
    </p>
  );
}
