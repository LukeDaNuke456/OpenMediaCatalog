import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { withParams, type LibraryView } from "../filters";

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
      navigate(withParams(params, { view: "list" }), { replace: true, preventScrollReset: true });
    }
  }, [params, view, navigate]);

  const linkFor = (target: LibraryView) => withParams(params, { view: target });

  return (
    <div className="join" role="group" aria-label="View">
      <Link
        to={linkFor("grid")}
        preventScrollReset
        className={`btn join-item btn-sm ${view === "grid" ? "btn-active" : ""}`}
        aria-pressed={view === "grid"}
      >
        Grid
      </Link>
      <Link
        to={linkFor("list")}
        preventScrollReset
        className={`btn join-item btn-sm ${view === "list" ? "btn-active" : ""}`}
        aria-pressed={view === "list"}
      >
        List
      </Link>
    </div>
  );
}
