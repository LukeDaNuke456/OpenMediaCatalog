import { ArrowDown, ArrowDownUp, ArrowUp, X } from "lucide-react";
import type { ReactNode } from "react";
import { Form, Link, useSearchParams, useSubmit } from "react-router";
import { SORT_OPTIONS, withParams, type LibraryFilters, type LibraryView } from "../filters";
import { FiltersDropdown } from "./FiltersDropdown";

interface FilterBarProps {
  formId: string;
  filters: LibraryFilters;
  view: LibraryView;
  genres: string[];
  isFiltered: boolean;
  /** Right-aligned content (stats, view toggle). */
  children?: ReactNode;
}

/**
 * One-line toolbar: Filters dropdown, sort field, sort direction, and the
 * right-aligned children. Labels collapse to icons on small screens so it
 * never wraps. It's a GET form; any change reloads the library.
 */
export function FilterBar({ formId, filters, view, genres, isFiltered, children }: FilterBarProps) {
  const submit = useSubmit();
  const [params] = useSearchParams();
  const flippedDir = filters.dir === "asc" ? "desc" : "asc";

  return (
    <Form
      id={formId}
      method="get"
      className="flex items-center gap-2"
      onChange={(e) => {
        // The search box submits itself (debounced); selects and checkboxes submit right away.
        const target = e.target;
        if (target instanceof HTMLSelectElement || (target instanceof HTMLInputElement && target.type === "checkbox")) {
          submit(e.currentTarget, { replace: true, preventScrollReset: true });
        }
      }}
    >
      <input type="hidden" name="view" value={view} />
      {/* Kept so checkbox and sort changes don't reset the direction. */}
      <input type="hidden" name="dir" value={filters.dir} />

      <FiltersDropdown filters={filters} genres={genres} view={view} />

      <label className="select select-sm w-auto">
        <ArrowDownUp className="size-4 opacity-60" />
        {/* `key` resets the uncontrolled select when the URL changes. */}
        <select name="sort" defaultValue={filters.sort} key={`sort-${filters.sort}`} aria-label="Sort by">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>

      <Link
        to={withParams(params, { dir: flippedDir })}
        preventScrollReset
        className="btn btn-sm btn-square"
        aria-label={filters.dir === "asc" ? "Ascending; switch to descending" : "Descending; switch to ascending"}
        title={filters.dir === "asc" ? "Ascending" : "Descending"}
      >
        {filters.dir === "asc" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
      </Link>

      {isFiltered && (
        // Hidden on phones to keep one line; the Filters panel has its own "Clear filters".
        <Link to={`?view=${view}`} className="btn btn-ghost btn-sm max-sm:hidden" aria-label="Clear all">
          <X className="size-4" /> <span className="hidden sm:inline">Clear all</span>
        </Link>
      )}

      <div className="ml-auto flex items-center gap-3">{children}</div>
    </Form>
  );
}
