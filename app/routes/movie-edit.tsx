import { useCallback, useRef, useState } from "react";
import { Form, Link, data, redirect } from "react-router";
import { AppHeader } from "~/components/AppHeader";
import { MovieForm, applyTmdb, type MovieFormValues } from "~/components/MovieForm";
import { Poster } from "~/components/Poster";
import { TmdbSearch, tmdbImageUrl } from "~/components/TmdbSearch";
import { centsToInput, formatMonth } from "~/lib/format";
import { parseMovieForm } from "~/lib/movieForm";
import { allGenreNames, deleteMovie, getMovie, updateMovie } from "~/lib/movies.server";
import { deletePosterFile, downloadTmdbPoster } from "~/lib/posters.server";
import { tmdbEnabled, type TmdbMovie } from "~/lib/tmdb.server";
import { toSortTitle } from "~/lib/sortTitle";
import type { Route } from "./+types/movie-edit";

export async function loader({ params }: Route.LoaderArgs) {
  const movie = await getMovie(Number(params.id));
  if (!movie) throw new Response("Not found", { status: 404 });
  return { movie, genreSuggestions: await allGenreNames(), tmdbEnabled: tmdbEnabled() };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: loaderData ? `Edit ${loaderData.movie.title} · Movie Library` : "Movie Library" },
];

export async function action({ request, params }: Route.ActionArgs) {
  const id = Number(params.id);
  const movie = await getMovie(id);
  if (!movie) throw new Response("Not found", { status: 404 });

  const form = await request.formData();
  if (form.get("intent") === "delete") {
    await deleteMovie(id);
    await deletePosterFile(movie.posterFile);
    return redirect("/");
  }

  const result = parseMovieForm(form);
  if ("errors" in result) return data({ errors: result.errors }, { status: 400 });

  // A new TMDB poster was picked: download it and replace the old file.
  let posterFile: string | undefined;
  if (result.input.tmdbPosterPath) {
    const downloaded = await downloadTmdbPoster(result.input.tmdbPosterPath);
    if (downloaded && downloaded !== movie.posterFile) posterFile = downloaded;
  }

  await updateMovie(id, result.input, posterFile);
  if (posterFile) await deletePosterFile(movie.posterFile);
  return redirect(`/movies/${id}`);
}

export default function EditMovie({ loaderData, actionData }: Route.ComponentProps) {
  const { movie, genreSuggestions } = loaderData;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<MovieFormValues>(() => ({
    title: movie.title,
    // Only show the sort title when it was overridden by hand.
    sortTitle: movie.sortTitle === toSortTitle(movie.title) ? "" : movie.sortTitle,
    year: String(movie.year),
    summary: movie.summary,
    genres: movie.genres.map((g) => g.name).join(", "),
    format: movie.format,
    ripped: movie.ripped,
    valuation: centsToInput(movie.valuationCents),
    purchasedMonth: formatMonth(movie.purchasedMonth),
    upc: movie.upc ?? "",
    tmdbId: movie.tmdbId ? String(movie.tmdbId) : "",
    posterPath: "",
  }));
  const [formKey, setFormKey] = useState(0);

  const handleSelect = useCallback((tmdb: TmdbMovie) => {
    setValues((current) => applyTmdb(current, tmdb));
    setFormKey((k) => k + 1);
  }, []);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <div className="flex items-center gap-2">
          <Link to={`/movies/${movie.id}`} className="btn btn-ghost btn-sm">← Back</Link>
          <h1 className="text-3xl font-bold">Edit {movie.title}</h1>
        </div>
        <details className="collapse-arrow collapse bg-base-100 shadow">
          <summary className="collapse-title font-semibold">Re-fetch details and poster from TMDB</summary>
          <div className="collapse-content">
            <TmdbSearch enabled={loaderData.tmdbEnabled} initialQuery={movie.title} onSelect={handleSelect} />
          </div>
        </details>
        <MovieForm
          key={formKey}
          defaults={values}
          errors={actionData?.errors}
          genreSuggestions={genreSuggestions}
          poster={
            values.posterPath ? (
              <img src={tmdbImageUrl(values.posterPath)} alt={`${values.title} poster`} className="poster-aspect w-full rounded-box object-cover shadow" />
            ) : (
              <Poster title={movie.title} posterFile={movie.posterFile} className="rounded-box shadow" />
            )
          }
          submitLabel="Save changes"
          actions={
            <>
              <Link to={`/movies/${movie.id}`} className="btn btn-ghost">Cancel</Link>
              <button type="button" className="btn btn-error btn-outline ml-auto" onClick={() => dialogRef.current?.showModal()}>
                Delete
              </button>
            </>
          }
        />
      </main>

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="text-lg font-bold">Delete {movie.title}?</h3>
          <p className="py-4">This removes the movie and its poster from your library. It can't be undone.</p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Cancel</button>
            </form>
            <Form method="post">
              <button name="intent" value="delete" className="btn btn-error">Delete</button>
            </Form>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  );
}
