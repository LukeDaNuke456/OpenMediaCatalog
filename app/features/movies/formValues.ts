import { centsToInput, formatMonth } from "~/lib/format";
import { toSortTitle } from "~/lib/sortTitle";
import type { TmdbMovie } from "~/features/tmdb/types";
import type { MovieFormValues, MovieWithGenres } from "./types";

export const EMPTY_MOVIE: MovieFormValues = {
  title: "",
  sortTitle: "",
  year: "",
  summary: "",
  genres: "",
  format: "Blu-ray",
  ripped: false,
  valuation: "",
  purchasedMonth: "",
  upc: "",
  tmdbId: "",
  posterPath: "",
};

/** Turn a saved movie into form values for editing. */
export function toFormValues(movie: MovieWithGenres): MovieFormValues {
  return {
    title: movie.title,
    // Only show the sort title when it was overridden by hand.
    sortTitle: movie.sortTitle === toSortTitle(movie.title) ? "" : movie.sortTitle,
    year: String(movie.year),
    summary: movie.summary,
    genres: movie.genres.map((g) => g.name).join(", "),
    format: movie.format,
    ripped: movie.ripped,
    valuation: centsToInput(movie.valuationCents),
    purchasedMonth: formatMonth(movie.purchasedMonth),
    upc: movie.upc ?? "",
    tmdbId: movie.tmdbId ? String(movie.tmdbId) : "",
    posterPath: "",
  };
}

/** Overlay TMDB details on the form, keeping the collection fields (format, value, UPC...). */
export function applyTmdb(values: MovieFormValues, movie: TmdbMovie): MovieFormValues {
  return {
    ...values,
    title: movie.title,
    sortTitle: "",
    year: movie.year ? String(movie.year) : values.year,
    summary: movie.overview || values.summary,
    genres: movie.genres.length ? movie.genres.join(", ") : values.genres,
    tmdbId: String(movie.id),
    posterPath: movie.posterPath ?? "",
  };
}
