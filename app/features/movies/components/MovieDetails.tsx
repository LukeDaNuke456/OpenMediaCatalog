import { Link } from "react-router";
import { Poster } from "~/features/posters/components/Poster";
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
      <Poster title={movie.title} posterFile={movie.posterFile} className="rounded-box shadow-xl" />
      <div className="space-y-5">
        <div>
          <h1 className="text-4xl font-bold">{movie.title}</h1>
          <p className="mt-1 text-xl opacity-70">{movie.year}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((g) => (
            <Link key={g.id} to={`/?genre=${encodeURIComponent(g.name)}`} className="badge badge-outline">
              {g.name}
            </Link>
          ))}
        </div>
        <p className="leading-relaxed">{movie.summary}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-box bg-base-100 p-4 shadow">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-semibold opacity-70">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Link to={`/movies/${movie.id}/edit`} className="btn btn-primary">Edit</Link>
      </div>
    </div>
  );
}
