interface PosterProps {
  title: string;
  /** Saved poster file in DATA_DIR/posters. */
  posterFile?: string | null;
  /** Image URL to show instead of a saved file (e.g. a TMDB preview). */
  src?: string;
  className?: string;
}

/**
 * Movie poster at a 2:3 ratio, with a text placeholder when there is no image.
 * The `poster-frame` class (app.css) draws a faint outline in dark mode.
 */
export function Poster({ title, posterFile, src, className = "" }: PosterProps) {
  const imageUrl = src ?? (posterFile ? `/posters/${posterFile}` : null);

  return (
    <div className={`poster-frame poster-aspect relative w-full overflow-hidden rounded-xl ${className}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={`${title} poster`} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center bg-gradient-to-br from-base-300 to-base-200 p-3 text-center text-sm font-semibold text-base-content/70">
          {title}
        </div>
      )}
    </div>
  );
}
