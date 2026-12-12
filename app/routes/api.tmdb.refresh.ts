import { data } from "react-router";
import { fillMissingFromTmdb } from "~/features/movies/movieService.server";
import { tmdbEnabled } from "~/features/tmdb/tmdb.server";

/** POST /api/tmdb/refresh — fills in missing TMDB details for the whole library. */
export async function action() {
  if (!tmdbEnabled()) return data({ result: null, error: "TMDB_API_KEY is not set." }, { status: 503 });

  try {
    return { result: await fillMissingFromTmdb(), error: null };
  } catch (error) {
    console.error(error);
    return data({ result: null, error: "The refresh failed. Try again." }, { status: 500 });
  }
}
