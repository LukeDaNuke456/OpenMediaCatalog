import { Link } from "react-router";
import { Page } from "~/components/Page";
import { MovieDetails } from "~/features/movies/components/MovieDetails";
import { getMovie } from "~/features/movies/movies.server";
import type { Route } from "./+types/movie";
import { ArrowLeft, Pencil } from "lucide-react";

export async function loader({ params }: Route.LoaderArgs) {
  const movie = await getMovie(Number(params.id));
  if (!movie) throw new Response("Not found", { status: 404 });
  return { movie };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `${loaderData.movie.title} (${loaderData.movie.year}) · Movie Library` : "Movie Library" },
];

export default function MovieRoute({ loaderData }: Route.ComponentProps) {
  return (
    <Page>
      {/* Page actions: back on the left, Edit on the right, above the poster and details. */}
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4" /> Library
        </Link>
        <Link to={`/movies/${loaderData.movie.id}/edit`} className="btn btn-primary btn-sm">
          <Pencil className="size-4" /> Edit
        </Link>
      </div>
      <MovieDetails movie={loaderData.movie} />
    </Page>
  );
}
