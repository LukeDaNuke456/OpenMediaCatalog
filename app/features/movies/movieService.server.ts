import { deletePosterFile, downloadTmdbPoster } from "~/features/posters/storage.server";
import { deleteMovieRow, insertMovie, updateMovieRow } from "./movies.server";
import type { MovieInput, MovieWithDetails } from "./types";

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

export async function removeMovie(movie: MovieWithDetails) {
  await deleteMovieRow(movie.id);
  await deletePosterFile(movie.posterFile);
}
