import { Clapperboard, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Top navigation bar. `children` renders in the middle (e.g. the search box).
 * On phones the title and Add button collapse to icons so everything fits.
 */
export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="navbar sticky top-0 z-20 gap-2 bg-base-100/95 px-4 shadow-sm backdrop-blur">
      <div className="flex-none">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight" aria-label="Open Media Catalog">
          <Clapperboard className="size-5" /> <span className="hidden sm:inline">Open Media Catalog</span>
        </Link>
      </div>
      <div className="flex min-w-0 flex-1 justify-center">{children}</div>
      <div className="flex flex-none items-center gap-1">
        <ThemeToggle />
        <Link to="/movies/new" className="btn btn-primary btn-sm max-sm:btn-square" aria-label="Add movie">
          <Plus className="size-4" /> <span className="hidden sm:inline">Add movie</span>
        </Link>
      </div>
    </header>
  );
}
