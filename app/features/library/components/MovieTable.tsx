import { Link, useNavigate, useSearchParams } from "react-router";
import { formatMoney, formatMonth } from "~/lib/format";
import type { MovieWithGenres } from "~/features/movies/types";
import { withParams, type SortField } from "../filters";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

const COLUMNS: { label: string; sort?: SortField; className?: string }[] = [
  { label: "Title", sort: "title" },
  { label: "Year", sort: "year" },
  { label: "Genres", className: "hidden lg:table-cell" },
  { label: "Format", className: "hidden md:table-cell" },
  { label: "Ripped" },
  { label: "Value", sort: "value", className: "text-right" },
  { label: "Purchased", sort: "purchased", className: "hidden md:table-cell" },
  { label: "UPC", className: "hidden xl:table-cell" },
];

/** Tabular view of the library with sortable column headers. */
export function MovieTable({ movies }: { movies: MovieWithGenres[] }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const currentSort = params.get("sort") ?? "title";
  const currentDir = params.get("dir") ?? "asc";

  function sortLink(field: SortField) {
    const dir = currentSort === field && currentDir === "asc" ? "desc" : "asc";
    return withParams(params, { sort: field, dir });
  }

  return (
    <div className="overflow-x-auto rounded-box bg-base-100 shadow">
      <table className="table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.label} className={col.className}>
                {col.sort ? (
                  <Link to={sortLink(col.sort)} className="link link-hover inline-flex items-center gap-1">
                    {col.label}
                    {currentSort === col.sort &&
                      (currentDir === "asc" ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />)}
                  </Link>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => (
            <tr
              key={movie.id}
              className="hover:bg-base-300 cursor-pointer"
              onClick={() => navigate(`/movies/${movie.id}`)}
            >
              <td className="font-medium">
                <Link to={`/movies/${movie.id}`} onClick={(e) => e.stopPropagation()}>
                  {movie.title}
                </Link>
              </td>
              <td>{movie.year}</td>
              <td className="hidden lg:table-cell">{movie.genres.map((g) => g.name).join(", ")}</td>
              <td className="hidden md:table-cell">{movie.format}</td>
              <td>
                {movie.ripped ? (
                  <span className="badge badge-sm badge-success"><Check className="size-3" /> Yes</span>
                ) : (
                  <span className="badge badge-sm badge-ghost">No</span>
                )}
              </td>
              <td className="text-right lining-nums tabular-nums">{formatMoney(movie.valuationCents)}</td>
              <td className="hidden md:table-cell">{formatMonth(movie.purchasedMonth)}</td>
              <td className="hidden font-mono text-xs xl:table-cell">{movie.upc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
