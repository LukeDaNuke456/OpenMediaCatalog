import { useRef } from "react";
import { Link, data, redirect } from "react-router";
import { Page } from "~/components/Page";
import { DeleteMovieDialog } from "~/features/movies/components/DeleteMovieDialog";
import { FormPoster } from "~/features/movies/components/FormPoster";
import { MovieForm } from "~/features/movies/components/MovieForm";
import { toFormValues } from "~/features/movies/formValues";
import { editMovie, removeMovie } from "~/features/movies/movieService.server";
import { allGenreNames, getMovie } from "~/features/movies/movies.server";
import { useMovieFormValues } from "~/features/movies/useMovieFormValues";
import { parseMovieForm } from "~/features/movies/validation";
import { TmdbSearch } from "~/features/tmdb/components/TmdbSearch";
import { tmdbEnabled } from "~/features/tmdb/tmdb.server";
import type { Route } from "./+types/movie-edit";
import { ArrowLeft, Trash2 } from "lucide-react";

async function requireMovie(id: string) {
  const movie = await getMovie(Number(id));
  if (!movie) throw new Response("Not found", { status: 404 });
  return movie;
}

export async function loader({ params }: Route.LoaderArgs) {
  const movie = await requireMovie(params.id);
  return { movie, genreSuggestions: await allGenreNames(), tmdbEnabled: tmdbEnabled() };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `Edit ${loaderData.movie.title} · Open Media Catalog` : "Open Media Catalog" },
];

export async function action({ request, params }: Route.ActionArgs) {
  const movie = await requireMovie(params.id);
  const form = await request.formData();

  if (form.get("intent") === "delete") {
    await removeMovie(movie);
    return redirect("/");
  }

  const result = parseMovieForm(form);
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  await editMovie(movie, result.input);
  return redirect(`/movies/${movie.id}`);
}

export default function EditMovie({ loaderData, actionData }: Route.ComponentProps) {
  const { movie, genreSuggestions } = loaderData;
  const { values, formKey, applyTmdbMovie } = useMovieFormValues(() => toFormValues(movie));
  const deleteDialog = useRef<HTMLDialogElement>(null);

  return (
    <Page>
      <div className="flex items-center gap-2">
        <Link to={`/movies/${movie.id}`} className="btn btn-ghost text-base"><ArrowLeft className="size-5" /> Back</Link>
        <h1 className="text-3xl font-bold">Edit {movie.title}</h1>
      </div>
      <details className="collapse-arrow collapse bg-base-100 shadow">
        <summary className="collapse-title font-semibold">Re-fetch details and poster from TMDB</summary>
        <div className="collapse-content">
          <TmdbSearch enabled={loaderData.tmdbEnabled} initialQuery={movie.title} onSelect={applyTmdbMovie} />
        </div>
      </details>
      <MovieForm
        key={formKey}
        defaults={values}
        errors={actionData?.errors}
        genreSuggestions={genreSuggestions}
        poster={<FormPoster title={movie.title} tmdbPosterPath={values.posterPath} savedPosterFile={movie.posterFile} />}
        submitLabel="Save changes"
        actions={
          <>
            <Link to={`/movies/${movie.id}`} className="btn btn-ghost">Cancel</Link>
            <button
              type="button"
              className="btn btn-error btn-outline ml-auto"
              onClick={() => deleteDialog.current?.showModal()}
            >
              <Trash2 className="size-4" /> Delete
            </button>
          </>
        }
      />
      {/* Outside MovieForm: the dialog has its own forms, and forms can't be nested. */}
      <DeleteMovieDialog ref={deleteDialog} title={movie.title} />
    </Page>
  );
}
