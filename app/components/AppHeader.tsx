import type { ReactNode } from "react";
import { Link } from "react-router";
import { ThemeToggle } from "./ThemeToggle";

/** Top navigation bar. `children` renders in the middle (e.g. the search box). */
export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="navbar sticky top-0 z-20 gap-2 bg-base-100/95 px-4 shadow-sm backdrop-blur">
      <div className="flex-none">
        <Link to="/" className="text-xl font-bold tracking-tight">
          🎬 <span className="hidden sm:inline">Movie Library</span>
        </Link>
      </div>
      <div className="flex flex-1 justify-center">{children}</div>
      <div className="flex flex-none items-center gap-1">
        <ThemeToggle />
        <Link to="/movies/new" className="btn btn-primary btn-sm">
          + Add<span className="hidden sm:inline"> movie</span>
        </Link>
      </div>
    </header>
  );
}
