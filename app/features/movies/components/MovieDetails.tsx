import { Pencil } from "lucide-react";
import { Link } from "react-router";
import { Poster, posterTransitionName } from "~/features/posters/components/Poster";
import { formatMoney, formatMonth } from "~/lib/format";
import type { MovieWithGenres } from "../types";

/** Full movie page body: poster, title, genres, summary and collection details. */
export function MovieDetails({ movie }: { movie: MovieWithGenres }) {
  const details: [string, string][] = [
    ["Format", movie.format],
    ["Ripped", movie.ripped ? "Yes" : "No"],
    ["Valuation", formatMoney(movie.valuationCents)],
    ["Purchased", formatMonth(movie.purchasedMonth) || "—"],
    ["UPC", movie.upc || "—"],
    ["Sorts as", movie.sortTitle],
  ];

  return (
    <div className="grid gap-8 md:grid-cols-[300px_1fr]">
      <Poster title={movie.title} posterFile={movie.posterFile} className="shadow-xl" eager transitionName={posterTransitionName(movie.id)} />
      {/* Title, year, genres, summary and details flow together with small, even gaps. */}
      <div className="space-y-3">
        <div>
          {/* The pencil sits inline after the title's last word, even when the title wraps. */}
          <h1 className="text-4xl font-bold">
            {movie.title}
            <Link
              to={`/movies/${movie.id}/edit`}
              className="btn btn-ghost btn-sm btn-square ml-2 align-middle"
              aria-label="Edit movie"
              title="Edit movie"
            >
              <Pencil className="size-4" />
            </Link>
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
