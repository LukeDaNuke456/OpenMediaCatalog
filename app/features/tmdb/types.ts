/** TMDB data shapes shared by the server client and the browser components. */

export interface TmdbSearchResult {
  id: number;
  title: string;
  year: number | null;
  overview: string;
  posterPath: string | null;
}

export interface TmdbMovie extends TmdbSearchResult {
  genres: string[];
  directors: string[];
  /** Top-billed actors, most prominent first. */
  cast: string[];
  ageRating: string | null;
}

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export function tmdbImageUrl(posterPath: string, size: "w92" | "w342" | "w500" = "w342") {
  return `${IMAGE_BASE}/${size}${posterPath}`;
}
