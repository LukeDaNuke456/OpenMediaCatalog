import { useCallback, useState } from "react";
import type { TmdbMovie } from "~/features/tmdb/types";
import { applyTmdb } from "./formValues";
import type { MovieFormValues } from "./types";

/**
 * Holds the movie form's starting values and lets a TMDB pick overwrite them.
 * `formKey` changes on every pick so the (uncontrolled) form remounts with the new values.
 */
export function useMovieFormValues(initial: MovieFormValues | (() => MovieFormValues)) {
  const [values, setValues] = useState(initial);
  const [formKey, setFormKey] = useState(0);

  const applyTmdbMovie = useCallback((movie: TmdbMovie) => {
    setValues((current) => applyTmdb(current, movie));
    setFormKey((key) => key + 1);
  }, []);

  return { values, formKey, applyTmdbMovie };
}
