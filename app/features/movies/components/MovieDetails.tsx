import { Pencil } from "lucide-react";
import { Link } from "react-router";
import { Poster, posterTransitionName } from "~/features/posters/components/Poster";
import { formatMoney, formatMonth } from "~/lib/format";
import type { MovieWithDetails } from "../types";

export function MovieDetails({ movie }: { movie: MovieWithDetails }) {
  const details: [string, string][] = [
    [movie.directors.length > 1 ? "Directors" : "Director", movie.directors.map((d) => d.name).join(", ") || "—"],
    ["Format", movie.format],
    ["Digitized", movie.ripped ? "Yes" : "No"],
    ["Valuation", formatMoney(movie.valuationCents)],
    ["Purchased", formatMonth(movie.purchasedMonth) || "—"],
    ["UPC", movie.upc || "—"],
    ["Sorts as", movie.sortTitle],
  ];

  return (
    <div className="grid gap-8 md:grid-cols-[300px_1fr]">
      <Poster title={movie.title} posterFile={movie.posterFile} className="shadow-xl" eager transitionName={posterTransitionName(movie.id)} />
      <div className="space-y-3">
        <div>
          {/* The rating and pencil stay inline after the last word. The offset centers them on the capital letters. */}
          <h1 className="text-4xl font-bold">
            {movie.title}{" "}
            <span className="relative -top-[0.1em] whitespace-nowrap">
              {movie.ageRating && (
                <span className="badge badge-outline mr-2 align-middle font-semibold" title="Age rating">
                  {movie.ageRating}
                </span>
              )}
              <Link
                to={`/movies/${movie.id}/edit`}
                className="btn btn-ghost btn-sm btn-square align-middle"
                aria-label="Edit movie"
                title="Edit movie"
              >
                <Pencil className="size-4" />
              </Link>
            </span>
          </h1>
          <p className="text-xl opacity-70">{movie.year}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <Link key={g.id} to={`/?genre=${encodeURIComponent(g.name)}`} className="badge badge-outline">
                {g.name}
              </Link>
            ))}
          </div>
          <p className="mt-3 leading-relaxed">{movie.summary}</p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-semibold opacity-70">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
