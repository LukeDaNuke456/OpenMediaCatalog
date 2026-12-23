import { TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useSubmit } from "react-router";
import type { DuplicateCandidate } from "../duplicates";

interface DuplicateDialogProps {
  duplicates: DuplicateCandidate[];
  /** Id of the movie form to submit again. */
  formId: string;
  /** The save button that was clicked, so saving anyway does the same thing. */
  intent: string;
}

/** Opens whenever new duplicates arrive. Render it outside the movie form (forms can't be nested). */
export function DuplicateDialog({ duplicates, formId, intent }: DuplicateDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const submit = useSubmit();

  useEffect(() => {
    ref.current?.showModal();
  }, [duplicates]);

  function saveAnyway() {
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement)) return;
    const formData = new FormData(form);
    formData.set("intent", intent);
    for (const movie of duplicates) formData.append("confirmedDuplicate", String(movie.id));
    ref.current?.close();
    submit(formData, { method: "post" });
  }

  return (
    <dialog ref={ref} className="modal">
      <div className="modal-box">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <TriangleAlert className="size-5 text-warning" /> Already in your library
        </h3>
        <ul className="list-disc space-y-1 py-4 pl-5">
          {duplicates.map((movie) => (
            <li key={movie.id}>
              <Link to={`/movies/${movie.id}`} target="_blank" rel="noopener" className="link">
                {movie.title} ({movie.year})
              </Link>{" "}
              · {movie.format}
            </li>
          ))}
        </ul>
        <p>Save anyway to add another copy.</p>
        <div className="modal-action">
          <form method="dialog">
            <button className="btn">Cancel</button>
          </form>
          <button type="button" className="btn btn-warning" onClick={saveAnyway}>
            Save anyway
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
