import { Poster } from "~/features/posters/components/Poster";
import { tmdbImageUrl } from "~/features/tmdb/types";

interface FormPosterProps {
  title: string;
  /** TMDB poster picked in the form but not saved yet. */
  tmdbPosterPath: string;
  /** Poster already saved for this movie. */
  savedPosterFile?: string | null;
}

/** Poster preview next to the movie form: a fresh TMDB pick wins over the saved poster. */
export function FormPoster({ title, tmdbPosterPath, savedPosterFile = null }: FormPosterProps) {
  return (
    <Poster
      title={title || "No poster"}
      posterFile={savedPosterFile}
      src={tmdbPosterPath ? tmdbImageUrl(tmdbPosterPath) : undefined}
      className="shadow"
    />
  );
}
