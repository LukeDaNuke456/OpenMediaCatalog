interface PosterProps {
  title: string;
  posterFile: string | null;
  className?: string;
}

/** Movie poster at a 2:3 ratio, with a text placeholder when no image exists. */
export function Poster({ title, posterFile, className = "" }: PosterProps) {
  if (posterFile) {
    return (
      <img
        src={`/posters/${posterFile}`}
        alt={`${title} poster`}
        loading="lazy"
        className={`poster-aspect w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`poster-aspect flex w-full items-center justify-center bg-gradient-to-br from-neutral to-base-300 p-3 text-center text-sm font-semibold text-neutral-content ${className}`}
    >
      {title}
    </div>
  );
}
