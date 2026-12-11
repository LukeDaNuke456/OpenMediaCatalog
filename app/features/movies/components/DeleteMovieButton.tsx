import { useRef } from "react";
import { Form } from "react-router";

/** Delete button that asks for confirmation, then posts intent=delete to the current route. */
export function DeleteMovieButton({ title }: { title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="btn btn-error btn-outline ml-auto" onClick={() => dialogRef.current?.showModal()}>
        Delete
      </button>

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="text-lg font-bold">Delete {title}?</h3>
          <p className="py-4">This removes the movie and its poster from your library. It can't be undone.</p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Cancel</button>
            </form>
            <Form method="post">
              <button name="intent" value="delete" className="btn btn-error">Delete</button>
            </Form>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  );
}
