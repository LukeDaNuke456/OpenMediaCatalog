import { data } from "react-router";
import { searchMovies, tmdbEnabled } from "~/features/tmdb/tmdb.server";
import type { Route } from "./+types/api.tmdb.search";

/** GET /api/tmdb/search?q=title — proxies TMDB search so the API key stays on the server. */
export async function loader({ request }: Route.LoaderArgs) {
  if (!tmdbEnabled()) return data({ results: [], error: "TMDB_API_KEY is not set." }, { status: 503 });

  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 200) ?? "";
  if (!query) return { results: [], error: null };

  try {
    return { results: await searchMovies(query), error: null };
  } catch (error) {
    console.error(error);
    return data({ results: [], error: "TMDB search failed. Try again." }, { status: 502 });
  }
}
