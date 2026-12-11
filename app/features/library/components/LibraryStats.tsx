import { formatMoney } from "~/lib/format";
import type { LibraryStats as Stats } from "../library.server";

/** Movie count, ripped percentage and total value for the whole collection. */
export function LibraryStats({ stats }: { stats: Stats }) {
  const rippedPercent = stats.total ? Math.round((stats.ripped / stats.total) * 100) : 0;
  return (
    <section className="stats stats-horizontal w-full overflow-x-auto bg-base-100 shadow">
      <div className="stat py-3">
        <div className="stat-title">Movies</div>
        <div className="stat-value text-2xl">{stats.total}</div>
      </div>
      <div className="stat py-3">
        <div className="stat-title">Ripped</div>
        <div className="stat-value text-2xl">{rippedPercent}%</div>
        <div className="stat-desc">{stats.ripped} of {stats.total}</div>
      </div>
      <div className="stat py-3">
        <div className="stat-title">Collection value</div>
        <div className="stat-value text-2xl">{formatMoney(stats.valuationCents)}</div>
      </div>
    </section>
  );
}
