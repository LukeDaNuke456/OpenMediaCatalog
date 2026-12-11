import { Link } from "react-router";
import { Page } from "~/components/Page";
import { MovieDetails } from "~/features/movies/components/MovieDetails";
import { getMovie } from "~/features/movies/movies.server";
import type { Route } from "./+types/movie";
import { ArrowLeft } from "lucide-react";

export async function loader({ params }: Route.LoaderArgs) {
  const movie = await getMovie(Number(params.id));
  if (!movie) throw new Response("Not found", { status: 404 });
  return { movie };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `${loaderData.movie.title} (${loaderData.movie.year}) · Open Media Catalog` : "Open Media Catalog" },
];

export default function MovieRoute({ loaderData }: Route.ComponentProps) {
  return (
    <Page>
      <Link to="/" viewTransition className="btn btn-ghost self-start text-base">
        <ArrowLeft className="size-5" /> Library
      </Link>
      <MovieDetails movie={loaderData.movie} />
    </Page>
  );
}
