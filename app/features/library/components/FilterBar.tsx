import type { ReactNode } from "react";
import { Form, Link, useSubmit } from "react-router";
import { FORMATS } from "~/lib/format";
import { SORT_OPTIONS, type LibraryFilters, type LibraryView } from "../filters";

interface FilterBarProps {
  formId: string;
  filters: LibraryFilters;
  view: LibraryView;
  genres: string[];
  isFiltered: boolean;
  /** Right-aligned content (result count, view toggle). */
  children?: ReactNode;
}

interface Option {
  value: string;
  label: string;
}

function FilterSelect({ name, label, value, options }: { name: string; label: string; value: string; options: Option[] }) {
  // `key` resets the uncontrolled select when the URL changes (e.g. "Clear filters").
  return (
    <select name={name} defaultValue={value} key={`${name}-${value}`} className="select select-sm w-auto" aria-label={label}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** GET form of genre/format/ripped/sort selects; any change reloads the library. */
export function FilterBar({ formId, filters, view, genres, isFiltered, children }: FilterBarProps) {
  const submit = useSubmit();

  return (
    <Form
      id={formId}
      method="get"
      className="flex flex-wrap items-center gap-2"
      onChange={(e) => {
        // The search box submits itself (debounced); selects submit right away.
        if ((e.target as HTMLElement).tagName === "SELECT") submit(e.currentTarget, { preventScrollReset: true });
      }}
    >
      <input type="hidden" name="view" value={view} />
      <FilterSelect name="genre" label="Genre" value={filters.genre}
        options={[{ value: "", label: "All genres" }, ...genres.map((g) => ({ value: g, label: g }))]} />
      <FilterSelect name="format" label="Format" value={filters.format}
        options={[{ value: "", label: "All formats" }, ...FORMATS.map((f) => ({ value: f, label: f }))]} />
      <FilterSelect name="ripped" label="Ripped status" value={filters.ripped}
        options={[{ value: "", label: "Ripped or not" }, { value: "yes", label: "Ripped" }, { value: "no", label: "Not ripped" }]} />
      <FilterSelect name="sort" label="Sort by" value={filters.sort}
        options={SORT_OPTIONS.map((o) => ({ value: o.value, label: `Sort: ${o.label}` }))} />
      <FilterSelect name="dir" label="Sort direction" value={filters.dir}
        options={[{ value: "asc", label: "Ascending" }, { value: "desc", label: "Descending" }]} />
      {isFiltered && (
        <Link to={`?view=${view}`} className="btn btn-ghost btn-sm">Clear filters</Link>
      )}
      <div className="ml-auto flex items-center gap-3">{children}</div>
    </Form>
  );
}
