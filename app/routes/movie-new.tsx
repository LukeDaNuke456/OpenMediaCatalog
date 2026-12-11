import { data, redirect } from "react-router";
import { Page } from "~/components/Page";
import { FormPoster } from "~/features/movies/components/FormPoster";
import { MovieForm } from "~/features/movies/components/MovieForm";
import { EMPTY_MOVIE } from "~/features/movies/formValues";
import { addMovie } from "~/features/movies/movieService.server";
import { allGenreNames } from "~/features/movies/movies.server";
import { useMovieFormValues } from "~/features/movies/useMovieFormValues";
import { parseMovieForm } from "~/features/movies/validation";
import { TmdbSearch } from "~/features/tmdb/components/TmdbSearch";
import { tmdbEnabled } from "~/features/tmdb/tmdb.server";
import type { Route } from "./+types/movie-new";

export const meta: Route.MetaFunction = () => [{ title: "Add movie · Open Media Catalog" }];

export async function loader() {
  return { genreSuggestions: await allGenreNames(), tmdbEnabled: tmdbEnabled() };
}

export async function action({ request }: Route.ActionArgs) {
  const result = parseMovieForm(await request.formData());
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  const movie = await addMovie(result.input);
  return redirect(`/movies/${movie.id}`);
}

export default function NewMovie({ loaderData, actionData }: Route.ComponentProps) {
  const { values, formKey, applyTmdbMovie } = useMovieFormValues(EMPTY_MOVIE);

  return (
    <Page>
      <h1 className="text-3xl font-bold">Add a movie</h1>
      <TmdbSearch enabled={loaderData.tmdbEnabled} onSelect={applyTmdbMovie} />
      <MovieForm
        key={formKey}
        defaults={values}
        errors={actionData?.errors}
        genreSuggestions={loaderData.genreSuggestions}
        poster={<FormPoster title={values.title} tmdbPosterPath={values.posterPath} />}
        submitLabel="Add to library"
      />
    </Page>
  );
}
