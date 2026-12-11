/** Library filter/sort state and its URL encoding. Shared by server and browser. */

export const SORT_FIELDS = ["title", "year", "value", "purchased", "added"] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = "asc" | "desc";
export type LibraryView = "grid" | "list";

export const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: "title", label: "Title" },
  { value: "year", label: "Year" },
  { value: "value", label: "Value" },
  { value: "purchased", label: "Purchased" },
  { value: "added", label: "Date added" },
];

export type RippedStatus = "yes" | "no";

/**
 * Filters from the URL. Each list holds the checked boxes of one group
 * (e.g. ?genre=Action&genre=Drama). A movie matches a group if it matches any
 * checked box in it, and must match every group that has boxes checked.
 */
export interface LibraryFilters {
  q: string;
  genres: string[];
  formats: string[];
  ripped: RippedStatus[];
  sort: SortField;
  dir: SortDir;
}

const RIPPED_VALUES: RippedStatus[] = ["yes", "no"];

/** Read filters from the URL, falling back to safe defaults for anything unknown. */
export function parseFilters(params: URLSearchParams): LibraryFilters {
  const sort = params.get("sort") as SortField;
  const unique = (values: string[]) => [...new Set(values.filter(Boolean))];
  return {
    q: params.get("q")?.trim() ?? "",
    genres: unique(params.getAll("genre")),
    formats: unique(params.getAll("format")),
    ripped: unique(params.getAll("ripped")).filter((v): v is RippedStatus =>
      RIPPED_VALUES.includes(v as RippedStatus),
    ),
    sort: SORT_FIELDS.includes(sort) ? sort : "title",
    dir: params.get("dir") === "desc" ? "desc" : "asc",
  };
}

/** Number of checked boxes across all filter groups (shown on the Filters button). */
export function activeFilterCount(filters: LibraryFilters) {
  return filters.genres.length + filters.formats.length + filters.ripped.length;
}

export function parseView(params: URLSearchParams): LibraryView {
  return params.get("view") === "list" ? "list" : "grid";
}

/** True when any filter (not sorting) narrows the results. */
export function hasActiveFilters(filters: LibraryFilters) {
  return Boolean(filters.q) || activeFilterCount(filters) > 0;
}

/** Copy of the current query string with some params replaced. */
export function withParams(params: URLSearchParams, changes: Record<string, string>) {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(changes)) next.set(key, value);
  return `?${next}`;
}
