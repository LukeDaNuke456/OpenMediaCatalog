import { data } from "react-router";
import { getMovie, tmdbEnabled } from "~/features/tmdb/tmdb.server";
import type { Route } from "./+types/api.tmdb.movie";

/** GET /api/tmdb/movie/:id — full TMDB details (with genres) used to prefill the form. */
export async function loader({ params }: Route.LoaderArgs) {
  if (!tmdbEnabled()) return data({ movie: null, error: "TMDB_API_KEY is not set." }, { status: 503 });

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return data({ movie: null, error: "Invalid id." }, { status: 400 });

  try {
    return { movie: await getMovie(id), error: null };
  } catch (error) {
    console.error(error);
    return data({ movie: null, error: "Couldn't load that movie from TMDB." }, { status: 502 });
  }
}
