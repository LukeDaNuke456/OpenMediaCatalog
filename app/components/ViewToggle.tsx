import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

export type LibraryView = "grid" | "list";
const STORAGE_KEY = "libraryView";

/** Grid/List switch. The view lives in the URL (?view=) and is remembered in localStorage. */
export function ViewToggle({ view }: { view: LibraryView }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // Restore the last-used view when the URL doesn't specify one.
  useEffect(() => {
    if (params.has("view")) {
      localStorage.setItem(STORAGE_KEY, view);
      return;
    }
    if (localStorage.getItem(STORAGE_KEY) === "list") {
      const next = new URLSearchParams(params);
      next.set("view", "list");
      navigate(`?${next}`, { replace: true, preventScrollReset: true });
    }
  }, [params, view, navigate]);

  function linkFor(target: LibraryView) {
    const next = new URLSearchParams(params);
    next.set("view", target);
    return `?${next}`;
  }

  return (
    <div className="join" role="group" aria-label="View">
      <Link
        to={linkFor("grid")}
        preventScrollReset
        className={`btn join-item btn-sm ${view === "grid" ? "btn-active" : ""}`}
        aria-pressed={view === "grid"}
      >
        ▦ Grid
      </Link>
      <Link
        to={linkFor("list")}
        preventScrollReset
        className={`btn join-item btn-sm ${view === "list" ? "btn-active" : ""}`}
        aria-pressed={view === "list"}
      >
        ☰ List
      </Link>
    </div>
  );
}
