import type { MovieInput } from "./types";

export interface DuplicateCandidate {
  id: number;
  title: string;
  year: number;
  format: string;
  tmdbId: number | null;
}

function normalizeTitle(title: string) {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Same TMDB movie when both are linked; otherwise the same title and year. */
export function isDuplicate(existing: DuplicateCandidate, input: Pick<MovieInput, "title" | "year" | "tmdbId">) {
  if (existing.tmdbId !== null && input.tmdbId !== null) return existing.tmdbId === input.tmdbId;
  return existing.year === input.year && normalizeTitle(existing.title) === normalizeTitle(input.title);
}
