import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { tmdbImageUrl, type TmdbMovie, type TmdbSearchResult } from "../types";
import { Search } from "lucide-react";

interface TmdbSearchProps {
  initialQuery?: string;
  enabled: boolean;
  onSelect: (movie: TmdbMovie) => void;
}

/** Search TMDB and pick a result to prefill the movie form. */
export function TmdbSearch({ initialQuery = "", enabled, onSelect }: TmdbSearchProps) {
  const search = useFetcher<{ results: TmdbSearchResult[]; error: string | null }>();
  const details = useFetcher<{ movie: TmdbMovie | null; error: string | null }>();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handledDetails = useRef<unknown>(null);

  // Hand the selected movie's details to the parent once they load.
  useEffect(() => {
    if (details.state === "idle" && details.data?.movie && handledDetails.current !== details.data) {
      handledDetails.current = details.data;
      onSelect(details.data.movie);
      setOpen(false);
    }
  }, [details.state, details.data, onSelect]);

  if (!enabled) {
    return (
      <div className="alert alert-info alert-soft text-sm">
        TMDB lookup is off. Set <code>TMDB_API_KEY</code> to search for posters and details. You can still enter movies by hand.
      </div>
    );
  }

  function runSearch(value: string) {
    clearTimeout(timer.current);
    if (value.trim().length < 2) return;
    search.load(`/api/tmdb/search?q=${encodeURIComponent(value.trim())}`);
    setOpen(true);
  }

  const results = search.data?.results ?? [];
  const error = (open && search.data?.error) || details.data?.error;

  return (
    <div className="rounded-box bg-base-100 p-4 shadow">
      <form
        className="flex gap-2"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const value = e.target.value;
            setQuery(value);
            clearTimeout(timer.current);
            // Clearing the box (typing, the x button or Escape) hides the old results.
            if (value.trim() === "") {
              setOpen(false);
              return;
            }
            timer.current = setTimeout(() => runSearch(value), 400);
          }}
          placeholder="Search TMDB by title…"
          aria-label="Search TMDB"
          className="input w-full"
        />
        <button type="submit" className="btn btn-primary btn-soft">
          {search.state === "loading" ? <span className="loading loading-spinner loading-sm" /> : <><Search className="size-4" /> Search</>}
        </button>
      </form>

      {error && <p className="mt-2 text-sm text-error">{error}</p>}

      {open && search.data && !search.data.error && (
        <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto">
          {results.length === 0 && <li className="p-2 text-sm opacity-70">No matches on TMDB.</li>}
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-field p-2 text-left hover:bg-base-200 disabled:opacity-50"
                disabled={details.state === "loading"}
                onClick={() => {
                  setPickedId(r.id);
                  details.load(`/api/tmdb/movie/${r.id}`);
                }}
              >
                {r.posterPath ? (
                  <img src={tmdbImageUrl(r.posterPath, "w92")} alt="" className="poster-aspect w-12 flex-none rounded object-cover" loading="lazy" />
                ) : (
                  <div className="poster-aspect w-12 flex-none rounded bg-base-300" />
                )}
                <div className="min-w-0">
                  <p className="font-semibold">
                    {r.title} {r.year && <span className="font-normal opacity-60">({r.year})</span>}
                  </p>
                  <p className="line-clamp-2 text-xs opacity-70">{r.overview}</p>
                </div>
                {details.state === "loading" && pickedId === r.id && (
                  <span className="loading loading-spinner loading-sm ml-auto" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
