import { centsToInput, formatMonth } from "~/lib/format";
import { toSortTitle } from "~/lib/sortTitle";
import type { TmdbMovie } from "~/features/tmdb/types";
import type { MovieFormValues, MovieWithDetails } from "./types";

export const EMPTY_MOVIE: MovieFormValues = {
  title: "",
  sortTitle: "",
  year: "",
  summary: "",
  genres: "",
  directors: "",
  cast: "",
  ageRating: "",
  format: "Blu-ray",
  ripped: false,
  valuation: "",
  purchasedMonth: "",
  upc: "",
  tmdbId: "",
  posterPath: "",
};

export function toFormValues(movie: MovieWithDetails): MovieFormValues {
  return {
    title: movie.title,
    // Only show the sort title when it was overridden by hand.
    sortTitle: movie.sortTitle === toSortTitle(movie.title) ? "" : movie.sortTitle,
    year: String(movie.year),
    summary: movie.summary,
    genres: movie.genres.map((g) => g.name).join(", "),
    directors: movie.directors.map((d) => d.name).join(", "),
    cast: movie.cast.map((c) => c.actor.name).join(", "),
    ageRating: movie.ageRating ?? "",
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
  const pickedDifferentMovie = values.tmdbId !== "" && values.tmdbId !== String(movie.id);
  return {
    ...values,
    title: movie.title,
    sortTitle: "",
    year: movie.year ? String(movie.year) : values.year,
    summary: movie.overview || values.summary,
    genres: movie.genres.length ? movie.genres.join(", ") : values.genres,
    directors: movie.directors.join(", ") || (pickedDifferentMovie ? "" : values.directors),
    cast: movie.cast.join(", ") || (pickedDifferentMovie ? "" : values.cast),
    ageRating: movie.ageRating ?? (pickedDifferentMovie ? "" : values.ageRating),
    tmdbId: String(movie.id),
    posterPath: movie.posterPath ?? "",
  };
}
