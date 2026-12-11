import { SlidersHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { FORMATS } from "~/lib/format";
import { activeFilterCount, type LibraryFilters, type LibraryView } from "../filters";

interface FiltersDropdownProps {
  filters: LibraryFilters;
  genres: string[];
  view: LibraryView;
}

interface CheckboxGroupProps {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  checked: string[];
}

function CheckboxGroup({ legend, name, options, checked }: CheckboxGroupProps) {
  if (options.length === 0) return null;
  return (
    <fieldset className="fieldset">
      <legend className="fieldset-legend pt-0">{legend}</legend>
      <div className="space-y-1">
        {options.map((o) => {
          const isChecked = checked.includes(o.value);
          return (
            <label key={o.value} className="label w-full cursor-pointer gap-2 py-0.5 text-sm text-base-content">
              {/* `key` with the checked state resets the box when the URL changes (e.g. "Clear"). */}
              <input
                key={`${name}-${o.value}-${isChecked}`}
                type="checkbox"
                name={name}
                value={o.value}
                defaultChecked={isChecked}
                className="checkbox checkbox-sm"
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * "Filters" button that opens a panel of checkboxes. The boxes belong to the
 * surrounding filter form, which reloads the library whenever one changes.
 */
export function FiltersDropdown({ filters, genres, view }: FiltersDropdownProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const count = activeFilterCount(filters);

  // Close when clicking outside the panel or pressing Escape.
  useEffect(() => {
    function close(event: Event) {
      const details = detailsRef.current;
      if (!details?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !details.contains(event.target as Node)) {
        details.open = false;
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  // Keep the search term and sort when clearing checkboxes.
  const clearParams = new URLSearchParams({ view, sort: filters.sort, dir: filters.dir });
  if (filters.q) clearParams.set("q", filters.q);

  return (
    <details ref={detailsRef} className="dropdown">
      <summary className={`btn btn-sm ${count ? "btn-primary" : ""}`} aria-label="Filters">
        <SlidersHorizontal className="size-4" /> <span className="hidden sm:inline">Filters</span>
        {count > 0 && <span className="badge badge-sm">{count}</span>}
      </summary>
      <div className="dropdown-content z-30 mt-2 max-h-[70vh] w-72 space-y-3 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-4 shadow-lg">
        <CheckboxGroup
          legend="Genre"
          name="genre"
          options={genres.map((g) => ({ value: g, label: g }))}
          checked={filters.genres}
        />
        <CheckboxGroup
          legend="Format"
          name="format"
          options={FORMATS.map((f) => ({ value: f, label: f }))}
          checked={filters.formats}
        />
        <CheckboxGroup
          legend="Ripped status"
          name="ripped"
          options={[
            { value: "yes", label: "Ripped" },
            { value: "no", label: "Not ripped" },
          ]}
          checked={filters.ripped}
        />
        {count > 0 && (
          <Link to={`?${clearParams}`} preventScrollReset className="btn btn-ghost btn-sm w-full">
            Clear filters
          </Link>
        )}
      </div>
    </details>
  );
}
