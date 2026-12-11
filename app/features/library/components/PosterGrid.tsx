import { Link } from "react-router";
import { Poster, posterTransitionName } from "~/features/posters/components/Poster";
import type { MovieWithGenres } from "~/features/movies/types";

/** Roughly the first screen of posters on a large display; these load right away so they never flash in. */
const EAGER_POSTER_COUNT = 24;

/** Streaming-style grid of movie posters. */
export function PosterGrid({ movies }: { movies: MovieWithGenres[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8">
      {movies.map((movie, index) => (
        <li key={movie.id}>
          <Link
            to={`/movies/${movie.id}`}
            viewTransition
            className="group relative block overflow-hidden rounded-xl shadow-md transition hover:scale-[1.03] hover:shadow-xl focus-visible:scale-[1.03]"
          >
            <Poster
              title={movie.title}
              posterFile={movie.posterFile}
              eager={index < EAGER_POSTER_COUNT}
              transitionName={posterTransitionName(movie.id)}
            />
            <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
              {movie.format !== "Blu-ray" && <span className="badge badge-sm badge-secondary">{movie.format}</span>}
              {!movie.ripped && <span className="badge badge-sm badge-warning">Not ripped</span>}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <p className="leading-tight font-semibold">{movie.title}</p>
              <p className="text-xs opacity-80">{movie.year}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
