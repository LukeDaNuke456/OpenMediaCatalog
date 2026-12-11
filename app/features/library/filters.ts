/** Library filter/sort state and its URL encoding. Shared by server and browser. */

export const SORT_FIELDS = ["title", "year", "value", "purchased", "added"] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = "asc" | "desc";
export type LibraryView = "grid" | "list";

export const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: "title", label: "Title" },
  { value: "year", label: "Year" },
  { value: "value", label: "Value" },
  { value: "purchased", label: "Purchase date" },
  { value: "added", label: "Recently added" },
];

export interface LibraryFilters {
  q: string;
  genre: string;
  ripped: "" | "yes" | "no";
  format: string;
  sort: SortField;
  dir: SortDir;
}

/** Read filters from the URL, falling back to safe defaults for anything unknown. */
export function parseFilters(params: URLSearchParams): LibraryFilters {
  const sort = params.get("sort") as SortField;
  const ripped = params.get("ripped");
  return {
    q: params.get("q")?.trim() ?? "",
    genre: params.get("genre") ?? "",
    ripped: ripped === "yes" || ripped === "no" ? ripped : "",
    format: params.get("format") ?? "",
    sort: SORT_FIELDS.includes(sort) ? sort : "title",
    dir: params.get("dir") === "desc" ? "desc" : "asc",
  };
}

export function parseView(params: URLSearchParams): LibraryView {
  return params.get("view") === "list" ? "list" : "grid";
}

/** True when any filter (not sorting) narrows the results. */
export function hasActiveFilters(filters: LibraryFilters) {
  return Boolean(filters.q || filters.genre || filters.ripped || filters.format);
}

/** Copy of the current query string with some params replaced. */
export function withParams(params: URLSearchParams, changes: Record<string, string>) {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(changes)) next.set(key, value);
  return `?${next}`;
}
