import { data, redirect } from "react-router";
import { AppHeader } from "~/components/AppHeader";
import { EMPTY_MOVIE, MovieForm } from "~/components/MovieForm";
import { Poster } from "~/components/Poster";
import { parseMovieForm } from "~/lib/movieForm";
import { allGenreNames, createMovie } from "~/lib/movies.server";
import type { Route } from "./+types/movie-new";

export const meta: Route.MetaFunction = () => [{ title: "Add movie · Movie Library" }];

export async function loader() {
  return { genreSuggestions: await allGenreNames() };
}

export async function action({ request }: Route.ActionArgs) {
  const result = parseMovieForm(await request.formData());
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  const movie = await createMovie(result.input, null);
  return redirect(`/movies/${movie.id}`);
}

export default function NewMovie({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <h1 className="text-3xl font-bold">Add a movie</h1>
        <MovieForm
          defaults={EMPTY_MOVIE}
          errors={actionData?.errors}
          genreSuggestions={loaderData.genreSuggestions}
          poster={<Poster title="No poster" posterFile={null} className="rounded-box shadow" />}
          submitLabel="Add to library"
        />
      </main>
    </>
  );
}
