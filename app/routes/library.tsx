import { useEffect, useRef } from "react";
import { Form, Link, useNavigation, useSubmit } from "react-router";
import { AppHeader } from "~/components/AppHeader";
import { MovieTable } from "~/components/MovieTable";
import { PosterGrid } from "~/components/PosterGrid";
import { ViewToggle, type LibraryView } from "~/components/ViewToggle";
import { FORMATS, formatMoney } from "~/lib/format";
import { libraryStats, listGenres, listMovies, parseFilters } from "~/lib/movies.server";
import type { Route } from "./+types/library";

const FORM_ID = "library-filters";

const SORT_OPTIONS = [
  { value: "title", label: "Title" },
  { value: "year", label: "Year" },
  { value: "value", label: "Value" },
  { value: "purchased", label: "Purchase date" },
  { value: "added", label: "Recently added" },
];

export async function loader({ request }: Route.LoaderArgs) {
  const params = new URL(request.url).searchParams;
  const filters = parseFilters(params);
  const view: LibraryView = params.get("view") === "list" ? "list" : "grid";
  const [movies, genres, stats] = await Promise.all([listMovies(filters), listGenres(), libraryStats()]);
  return { movies, genres, stats, filters, view };
}

export default function Library({ loaderData }: Route.ComponentProps) {
  const { movies, genres, stats, filters, view } = loaderData;
  const submit = useSubmit();
  const navigation = useNavigation();
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searchRef = useRef<HTMLInputElement>(null);
  const isFiltered = Boolean(filters.q || filters.genre || filters.ripped || filters.format);

  // Keep the search box in sync when filters are cleared via a link.
  useEffect(() => {
    if (searchRef.current && document.activeElement !== searchRef.current) {
      searchRef.current.value = filters.q;
    }
  }, [filters.q]);

  function submitForm(form: HTMLFormElement | null, replace = false) {
    if (form) submit(form, { replace, preventScrollReset: true });
  }

  return (
    <>
      <AppHeader>
        <input
          ref={searchRef}
          form={FORM_ID}
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Search title or UPC…"
          aria-label="Search movies"
          className="input input-sm w-full max-w-md"
          onChange={(e) => {
            const form = e.currentTarget.form;
            clearTimeout(searchTimer.current);
            searchTimer.current = setTimeout(() => submitForm(form, true), 250);
          }}
        />
      </AppHeader>

      <main className="mx-auto max-w-[1800px] space-y-4 p-4">
        <section className="stats stats-horizontal w-full overflow-x-auto bg-base-100 shadow">
          <div className="stat py-3">
            <div className="stat-title">Movies</div>
            <div className="stat-value text-2xl">{stats.total}</div>
          </div>
          <div className="stat py-3">
            <div className="stat-title">Ripped</div>
            <div className="stat-value text-2xl">
              {stats.total ? Math.round((stats.ripped / stats.total) * 100) : 0}%
            </div>
            <div className="stat-desc">
              {stats.ripped} of {stats.total}
            </div>
          </div>
          <div className="stat py-3">
            <div className="stat-title">Collection value</div>
            <div className="stat-value text-2xl">{formatMoney(stats.valuationCents)}</div>
          </div>
        </section>

        <Form
          id={FORM_ID}
          method="get"
          className="flex flex-wrap items-center gap-2"
          onChange={(e) => {
            // Text search is debounced separately; selects submit right away.
            if ((e.target as HTMLElement).tagName === "SELECT") submitForm(e.currentTarget);
          }}
        >
          <input type="hidden" name="view" value={view} />
          <select name="genre" defaultValue={filters.genre} key={`g-${filters.genre}`} className="select select-sm w-auto" aria-label="Genre">
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select name="format" defaultValue={filters.format} key={`f-${filters.format}`} className="select select-sm w-auto" aria-label="Format">
            <option value="">All formats</option>
            {FORMATS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <select name="ripped" defaultValue={filters.ripped} key={`r-${filters.ripped}`} className="select select-sm w-auto" aria-label="Ripped status">
            <option value="">Ripped or not</option>
            <option value="yes">Ripped</option>
            <option value="no">Not ripped</option>
          </select>
          <select name="sort" defaultValue={filters.sort} key={`s-${filters.sort}`} className="select select-sm w-auto" aria-label="Sort by">
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>Sort: {o.label}</option>
            ))}
          </select>
          <select name="dir" defaultValue={filters.dir} key={`d-${filters.dir}`} className="select select-sm w-auto" aria-label="Sort direction">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
          {isFiltered && (
            <Link to={`?view=${view}`} className="btn btn-ghost btn-sm">
              Clear filters
            </Link>
          )}
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm opacity-70">
              {isFiltered ? `${movies.length} of ${stats.total}` : `${movies.length} movies`}
            </span>
            <ViewToggle view={view} />
          </div>
        </Form>

        <div className={navigation.state === "loading" ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {movies.length === 0 ? (
            <EmptyState filtered={isFiltered} />
          ) : view === "grid" ? (
            <PosterGrid movies={movies} />
          ) : (
            <MovieTable movies={movies} />
          )}
        </div>
      </main>
    </>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-box bg-base-100 p-10 text-center shadow">
      {filtered ? (
        <p>No movies match these filters.</p>
      ) : (
        <>
          <p className="text-lg">Your library is empty.</p>
          <Link to="/movies/new" className="btn btn-primary mt-4">Add your first movie</Link>
        </>
      )}
    </div>
  );
}
