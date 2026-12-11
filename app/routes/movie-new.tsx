import { useCallback, useState } from "react";
import { data, redirect } from "react-router";
import { AppHeader } from "~/components/AppHeader";
import { EMPTY_MOVIE, MovieForm, applyTmdb, type MovieFormValues } from "~/components/MovieForm";
import { Poster } from "~/components/Poster";
import { TmdbSearch, tmdbImageUrl } from "~/components/TmdbSearch";
import { parseMovieForm } from "~/lib/movieForm";
import { allGenreNames, createMovie } from "~/lib/movies.server";
import { downloadTmdbPoster } from "~/lib/posters.server";
import type { TmdbMovie } from "~/lib/tmdb.server";
import { tmdbEnabled } from "~/lib/tmdb.server";
import type { Route } from "./+types/movie-new";

export const meta: Route.MetaFunction = () => [{ title: "Add movie · Movie Library" }];

export async function loader() {
  return { genreSuggestions: await allGenreNames(), tmdbEnabled: tmdbEnabled() };
}

export async function action({ request }: Route.ActionArgs) {
  const result = parseMovieForm(await request.formData());
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  const posterFile = result.input.tmdbPosterPath ? await downloadTmdbPoster(result.input.tmdbPosterPath) : null;
  const movie = await createMovie(result.input, posterFile);
  return redirect(`/movies/${movie.id}`);
}

export default function NewMovie({ loaderData, actionData }: Route.ComponentProps) {
  const [values, setValues] = useState<MovieFormValues>(EMPTY_MOVIE);
  const [formKey, setFormKey] = useState(0);

  const handleSelect = useCallback((movie: TmdbMovie) => {
    setValues((current) => applyTmdb(current, movie));
    setFormKey((k) => k + 1); // remount the form so the new defaults show
  }, []);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <h1 className="text-3xl font-bold">Add a movie</h1>
        <TmdbSearch enabled={loaderData.tmdbEnabled} onSelect={handleSelect} />
        <MovieForm
          key={formKey}
          defaults={values}
          errors={actionData?.errors}
          genreSuggestions={loaderData.genreSuggestions}
          poster={
            values.posterPath ? (
              <img src={tmdbImageUrl(values.posterPath)} alt={`${values.title} poster`} className="poster-aspect w-full rounded-box object-cover shadow" />
            ) : (
              <Poster title={values.title || "No poster"} posterFile={null} className="rounded-box shadow" />
            )
          }
          submitLabel="Add to library"
        />
      </main>
    </>
  );
}
