import { TMDB_API_KEY } from "~/lib/env.server";
import { AGE_RATINGS } from "~/lib/format";
import type { TmdbMovie, TmdbSearchResult } from "./types";

const API_BASE = "https://api.themoviedb.org/3";

export function tmdbEnabled() {
  return TMDB_API_KEY !== "";
}

/** Supports both a v3 API key and a v4 "API Read Access Token" (a JWT). */
async function tmdbFetch<T>(pathname: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(API_BASE + pathname);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (TMDB_API_KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${TMDB_API_KEY}`;
  else url.searchParams.set("api_key", TMDB_API_KEY);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  const response = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

interface RawMovie {
  id: number;
  title: string;
  release_date?: string;
  overview?: string;
  poster_path?: string | null;
  genres?: { id: number; name: string }[];
  credits?: { crew?: { name: string; job: string }[]; cast?: { name: string; order: number }[] };
  release_dates?: { results: RawCountryReleases[] };
}

interface RawCountryReleases {
  iso_3166_1: string;
  release_dates: { certification: string; type: number }[];
}

const THEATRICAL_RELEASE = 3;
const TOP_CAST_COUNT = 8;

function toResult(raw: RawMovie): TmdbSearchResult {
  const year = raw.release_date ? Number(raw.release_date.slice(0, 4)) : NaN;
  return {
    id: raw.id,
    title: raw.title,
    year: Number.isFinite(year) ? year : null,
    overview: raw.overview ?? "",
    posterPath: raw.poster_path ?? null,
  };
}

/** US rating, preferring the theatrical release because disc releases can be unrated cuts. */
function usAgeRating(countries: RawCountryReleases[]): string | null {
  const releases = countries.find((c) => c.iso_3166_1 === "US")?.release_dates ?? [];
  const rated = releases.filter((r) => (AGE_RATINGS as readonly string[]).includes(r.certification));
  return (rated.find((r) => r.type === THEATRICAL_RELEASE) ?? rated[0])?.certification ?? null;
}

function topCast(cast: { name: string; order: number }[]): string[] {
  const names = cast.toSorted((a, b) => a.order - b.order).map((c) => c.name);
  return [...new Set(names)].slice(0, TOP_CAST_COUNT);
}

export async function searchMovies(query: string): Promise<TmdbSearchResult[]> {
  const data = await tmdbFetch<{ results: RawMovie[] }>("/search/movie", {
    query,
    include_adult: "false",
    language: "en-US",
    page: "1",
  });
  return data.results.slice(0, 12).map(toResult);
}

export async function getMovie(id: number): Promise<TmdbMovie> {
  const raw = await tmdbFetch<RawMovie>(`/movie/${id}`, {
    language: "en-US",
    append_to_response: "credits,release_dates",
  });
  return {
    ...toResult(raw),
    genres: (raw.genres ?? []).map((g) => g.name),
    directors: (raw.credits?.crew ?? []).filter((c) => c.job === "Director").map((c) => c.name),
    cast: topCast(raw.credits?.cast ?? []),
    ageRating: usAgeRating(raw.release_dates?.results ?? []),
  };
}
