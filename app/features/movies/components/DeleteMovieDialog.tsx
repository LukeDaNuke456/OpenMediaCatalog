import { Trash2 } from "lucide-react";
import type { Ref } from "react";
import { Form } from "react-router";

interface DeleteMovieDialogProps {
  title: string;
  ref: Ref<HTMLDialogElement>;
}

/**
 * Confirmation dialog that posts intent=delete to the current route.
 * Render it outside any other <form>: it contains forms of its own, and HTML forms can't be nested.
 * Open it with `ref.current.showModal()`.
 */
export function DeleteMovieDialog({ title, ref }: DeleteMovieDialogProps) {
  return (
    <dialog ref={ref} className="modal">
      <div className="modal-box">
        <h3 className="text-lg font-bold">Delete {title}?</h3>
        <p className="py-4">This removes the movie and its poster from your library. It can't be undone.</p>
        <div className="modal-action">
          <form method="dialog">
            <button className="btn">Cancel</button>
          </form>
          <Form method="post">
            <button name="intent" value="delete" className="btn btn-error">
              <Trash2 className="size-4" /> Delete
            </button>
          </Form>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}
