import { CircleCheck } from "lucide-react";
import { Link, data, redirect, replace } from "react-router";
import { Page } from "~/components/Page";
import { FormPoster } from "~/features/movies/components/FormPoster";
import { MovieForm } from "~/features/movies/components/MovieForm";
import { EMPTY_MOVIE } from "~/features/movies/formValues";
import { addMovie } from "~/features/movies/movieService.server";
import { allGenreNames, getMovie } from "~/features/movies/movies.server";
import { useMovieFormValues } from "~/features/movies/useMovieFormValues";
import { parseMovieForm } from "~/features/movies/validation";
import { TmdbSearch } from "~/features/tmdb/components/TmdbSearch";
import { tmdbEnabled } from "~/features/tmdb/tmdb.server";
import type { Route } from "./+types/movie-new";

export const meta: Route.MetaFunction = () => [{ title: "Add movie · Open Media Catalog" }];

export async function loader({ request }: Route.LoaderArgs) {
  // Set by "Save and add another" so the page can confirm what was just saved.
  const added = await getMovie(Number(new URL(request.url).searchParams.get("added")));
  return {
    added: added && { id: added.id, title: added.title },
    genreSuggestions: await allGenreNames(),
    tmdbEnabled: tmdbEnabled(),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const result = parseMovieForm(form);
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  const movie = await addMovie(result.input);
  if (form.get("intent") === "save-another") return replace(`/movies/new?added=${movie.id}`);
  return redirect(`/movies/${movie.id}`);
}

export default function NewMovie(props: Route.ComponentProps) {
  // Remount after each save so the form and TMDB search start empty for the next movie.
  return <NewMoviePage key={props.loaderData.added?.id ?? "new"} {...props} />;
}

function NewMoviePage({ loaderData, actionData }: Route.ComponentProps) {
  const { added } = loaderData;
  const { values, formKey, applyTmdbMovie } = useMovieFormValues(EMPTY_MOVIE);

  return (
    <Page>
      <h1 className="text-3xl font-bold">Add a movie</h1>
      {added && !actionData?.errors && (
        <div role="status" className="alert alert-success alert-soft">
          <CircleCheck className="size-5" />
          <span>
            Added <Link to={`/movies/${added.id}`} className="link font-semibold">{added.title}</Link>. Ready for the next one.
          </span>
        </div>
      )}
      <TmdbSearch enabled={loaderData.tmdbEnabled} onSelect={applyTmdbMovie} />
      <MovieForm
        key={formKey}
        defaults={values}
        errors={actionData?.errors}
        genreSuggestions={loaderData.genreSuggestions}
        poster={<FormPoster title={values.title} tmdbPosterPath={values.posterPath} />}
        submitLabel="Add to library"
        allowAddAnother
      />
    </Page>
  );
}
