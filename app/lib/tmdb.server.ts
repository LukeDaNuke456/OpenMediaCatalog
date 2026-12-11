import { TMDB_API_KEY } from "./env.server";

const API_BASE = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export interface TmdbSearchResult {
  id: number;
  title: string;
  year: number | null;
  overview: string;
  posterPath: string | null;
}

export interface TmdbMovie extends TmdbSearchResult {
  genres: string[];
}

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
}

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
  const raw = await tmdbFetch<RawMovie>(`/movie/${id}`, { language: "en-US" });
  return { ...toResult(raw), genres: (raw.genres ?? []).map((g) => g.name) };
}
