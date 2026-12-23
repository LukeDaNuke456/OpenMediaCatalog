import { useNavigation } from "react-router";
import { Page } from "~/components/Page";
import { EmptyState } from "~/features/library/components/EmptyState";
import { FilterBar } from "~/features/library/components/FilterBar";
import { LibraryStats } from "~/features/library/components/LibraryStats";
import { MovieTable } from "~/features/library/components/MovieTable";
import { PosterGrid } from "~/features/library/components/PosterGrid";
import { SearchInput } from "~/features/library/components/SearchInput";
import { ViewToggle } from "~/features/library/components/ViewToggle";
import { hasActiveFilters, parseFilters, parseView } from "~/features/library/filters";
import { libraryStats, listMovies, listUsedGenres } from "~/features/library/library.server";
import { RefreshFromTmdb } from "~/features/movies/components/RefreshFromTmdb";
import { tmdbEnabled } from "~/features/tmdb/tmdb.server";
import { useRememberLibraryPosition } from "~/features/library/libraryPosition";
import type { Route } from "./+types/library";

const FILTER_FORM_ID = "library-filters";

export async function loader({ request }: Route.LoaderArgs) {
  const params = new URL(request.url).searchParams;
  const filters = parseFilters(params);
  const [movies, genres, stats] = await Promise.all([listMovies(filters), listUsedGenres(), libraryStats()]);
  return { movies, genres, stats, filters, view: parseView(params), tmdbEnabled: tmdbEnabled() };
}

export default function Library({ loaderData }: Route.ComponentProps) {
  const { movies, genres, stats, filters, view } = loaderData;
  const isLoading = useNavigation().state === "loading";
  const isFiltered = hasActiveFilters(filters);
  useRememberLibraryPosition();

  return (
    <Page width="wide" headerContent={<SearchInput formId={FILTER_FORM_ID} value={filters.q} />}>
      <FilterBar formId={FILTER_FORM_ID} filters={filters} view={view} genres={genres} isFiltered={isFiltered}>
        <LibraryStats stats={stats} shown={movies.length} isFiltered={isFiltered} />
        {loaderData.tmdbEnabled && stats.total > 0 && <RefreshFromTmdb />}
        <ViewToggle view={view} />
      </FilterBar>

      <div className={`transition-opacity ${isLoading ? "opacity-60" : ""}`}>
        {movies.length === 0 ? (
          <EmptyState filtered={isFiltered} />
        ) : view === "grid" ? (
          <PosterGrid movies={movies} />
        ) : (
          <MovieTable movies={movies} />
        )}
      </div>
    </Page>
  );
}
