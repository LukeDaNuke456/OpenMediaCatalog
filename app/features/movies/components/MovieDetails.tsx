import { Pencil } from "lucide-react";
import { Link } from "react-router";
import { Poster, posterTransitionName } from "~/features/posters/components/Poster";
import { formatMoney, formatMonth } from "~/lib/format";
import type { MovieWithDetails } from "../types";

/** One row of columns on wide screens, stacked label and value rows on phones. */
function CollectionTable({ movie }: { movie: MovieWithDetails }) {
  const fields: [string, string][] = [
    ["Format", movie.format],
    ["Digitized", movie.ripped ? "Yes" : "No"],
    ["Valuation", formatMoney(movie.valuationCents)],
    ["Purchased", formatMonth(movie.purchasedMonth) || "—"],
    ["UPC", movie.upc || "—"],
  ];

  return (
    <dl className="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 shadow md:grid md:grid-flow-col md:divide-x md:divide-y-0">
      {fields.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 px-4 py-3 md:block">
          <dt className="text-sm font-semibold whitespace-nowrap opacity-70">{label}</dt>
          <dd className="text-right md:mt-1 md:text-left">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MovieDetails({ movie }: { movie: MovieWithDetails }) {
  const people: [string, string[]][] = [
    [movie.directors.length > 1 ? "Directors" : "Director", movie.directors.map((d) => d.name)],
    ["Cast", movie.cast.map((c) => c.actor.name)],
  ];

  return (
    <div className="space-y-8">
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
            {people
              .filter(([, names]) => names.length > 0)
              .map(([label, names]) => (
                <div key={label} className="contents">
                  <dt className="font-semibold opacity-70">{label}</dt>
                  <dd>{names.join(", ")}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
      <CollectionTable movie={movie} />
    </div>
  );
}
