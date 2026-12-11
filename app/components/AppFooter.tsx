/** TMDB's API terms require this attribution wherever its data is shown. */
export function AppFooter() {
  return (
    <footer className="px-4 py-6 text-center text-xs opacity-60">
      Movie data and posters from{" "}
      <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="link">
        TMDB
      </a>
      . This product uses the TMDB API but is not endorsed or certified by TMDB.
    </footer>
  );
}
