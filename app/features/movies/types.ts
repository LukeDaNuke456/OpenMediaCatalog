import type { Prisma } from "~/generated/prisma/client.ts";

/** A movie row with its genres, as loaded for pages. */
export type MovieWithGenres = Prisma.MovieGetPayload<{ include: { genres: true } }>;

/** A movie row with everything the movie and edit pages show. */
export type MovieWithDetails = Prisma.MovieGetPayload<{
  include: { genres: true; directors: true; cast: { include: { actor: true } } };
}>;

/** Form values as strings, the way inputs hold them. */
export interface MovieFormValues {
  title: string;
  sortTitle: string;
  year: string;
  summary: string;
  genres: string;
  directors: string;
  cast: string;
  ageRating: string;
  format: string;
  ripped: boolean;
  valuation: string;
  purchasedMonth: string;
  upc: string;
  tmdbId: string;
  /** TMDB poster path picked in the form, downloaded on save. */
  posterPath: string;
}

/** Validated movie data, ready to save. */
export interface MovieInput {
  title: string;
  sortTitle: string;
  year: number;
  summary: string;
  genres: string[];
  directors: string[];
  /** Actor names in billing order. */
  cast: string[];
  ageRating: string | null;
  format: string;
  ripped: boolean;
  valuationCents: number;
  purchasedMonth: string | null;
  upc: string | null;
  tmdbId: number | null;
  /** TMDB poster path (e.g. "/abc.jpg") to download when saving. */
  tmdbPosterPath: string | null;
}

/** What happened to each movie when missing TMDB details were filled in. */
export interface TmdbRefreshResult {
  updated: number;
  nothingNew: number;
  failed: number;
  /** Movies entered by hand, which have no TMDB id to look up. */
  notLinked: number;
}

/** Validation messages keyed by form field name. */
export type FieldErrors = Partial<Record<string, string>>;
