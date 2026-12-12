import { deletePosterFile, downloadTmdbPoster } from "~/features/posters/storage.server";
import { getMovie as getTmdbMovie } from "~/features/tmdb/tmdb.server";
import {
  countMoviesWithoutTmdb,
  deleteMovieRow,
  fillMovieDetails,
  insertMovie,
  listMoviesMissingDetails,
  updateMovieRow,
} from "./movies.server";
import type { MovieInput, MovieWithDetails, TmdbRefreshResult } from "./types";

const TMDB_BATCH_SIZE = 5;

/** Movie use cases: database changes plus keeping poster files in step. */

export async function addMovie(input: MovieInput) {
  const posterFile = input.tmdbPosterPath ? await downloadTmdbPoster(input.tmdbPosterPath) : null;
  return insertMovie(input, posterFile);
}

export async function editMovie(movie: MovieWithDetails, input: MovieInput) {
  // A new TMDB poster was picked: download it, then replace the old file.
  let posterFile: string | undefined;
  if (input.tmdbPosterPath) {
    const downloaded = await downloadTmdbPoster(input.tmdbPosterPath);
    if (downloaded && downloaded !== movie.posterFile) posterFile = downloaded;
  }

  const updated = await updateMovieRow(movie.id, input, posterFile);
  if (posterFile) await deletePosterFile(movie.posterFile);
  return updated;
}

/** Fill in missing directors, cast and age ratings from TMDB without changing existing details. */
export async function fillMissingFromTmdb(): Promise<TmdbRefreshResult> {
  const movies = await listMoviesMissingDetails();
  const result = { updated: 0, nothingNew: 0, failed: 0, notLinked: await countMoviesWithoutTmdb() };

  for (let start = 0; start < movies.length; start += TMDB_BATCH_SIZE) {
    const batch = movies.slice(start, start + TMDB_BATCH_SIZE);
    const lookups = await Promise.allSettled(batch.map((movie) => getTmdbMovie(movie.tmdbId)));

    for (const [index, movie] of batch.entries()) {
      try {
        const lookup = lookups[index];
        if (lookup.status === "rejected") throw lookup.reason;
        const details = {
          directors: movie.directors.length ? [] : lookup.value.directors,
          cast: movie.cast.length ? [] : lookup.value.cast,
          ageRating: movie.ageRating ? null : lookup.value.ageRating,
        };
        if (!details.directors.length && !details.cast.length && !details.ageRating) {
          result.nothingNew++;
          continue;
        }
        await fillMovieDetails(movie.id, details);
        result.updated++;
      } catch (error) {
        console.error(`TMDB refresh failed for movie ${movie.id}:`, error);
        result.failed++;
      }
    }
  }
  return result;
}

export async function removeMovie(movie: MovieWithDetails) {
  await deleteMovieRow(movie.id);
  await deletePosterFile(movie.posterFile);
}
