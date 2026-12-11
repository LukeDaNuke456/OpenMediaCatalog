import { Link } from "react-router";
import { Film, Plus } from "lucide-react";

/** Shown when the library is empty or no movie matches the filters. */
export function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-box bg-base-100 p-10 text-center shadow">
      {filtered ? (
        <p>No movies match these filters.</p>
      ) : (
        <>
          <Film className="mx-auto mb-3 size-10 opacity-60" />
          <p className="text-lg">Your library is empty.</p>
          <Link to="/movies/new" className="btn btn-primary mt-4"><Plus className="size-4" /> Add your first movie</Link>
        </>
      )}
    </div>
  );
}
