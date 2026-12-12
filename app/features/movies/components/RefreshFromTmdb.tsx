import { RefreshCw } from "lucide-react";
import { useRef } from "react";
import { useFetcher } from "react-router";
import type { TmdbRefreshResult } from "../types";

const movieCount = (n: number) => `${n} ${n === 1 ? "movie" : "movies"}`;

function resultMessages({ updated, nothingNew, failed, notLinked }: TmdbRefreshResult) {
  const messages = [updated ? `Filled in details for ${movieCount(updated)}.` : "No details were added."];
  if (nothingNew) messages.push(`TMDB has nothing to add for ${movieCount(nothingNew)} with missing details.`);
  if (notLinked) {
    messages.push(`Skipped ${movieCount(notLinked)} entered by hand. To link one, pick it from TMDB on its edit page.`);
  }
  if (failed) messages.push(`Couldn't update ${movieCount(failed)}. Try again later.`);
  return messages;
}

/** Uses buttons instead of forms because it sits inside the library's filter form. */
export function RefreshFromTmdb() {
  const dialog = useRef<HTMLDialogElement>(null);
  const refresh = useFetcher<{ result: TmdbRefreshResult | null; error: string | null }>();
  const running = refresh.state !== "idle";
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => dialog.current?.showModal()}
        aria-label="Refresh all from TMDB"
        title="Refresh all from TMDB"
      >
        <RefreshCw className={`size-4 ${running ? "animate-spin" : ""}`} />
        <span className="hidden lg:inline">Refresh all from TMDB</span>
      </button>

      <dialog ref={dialog} className="modal" aria-labelledby="refresh-title">
        <div className="modal-box">
          <h3 id="refresh-title" className="text-lg font-bold">Refresh all from TMDB</h3>
          <p className="py-4">
            Fills in missing directors, cast and age ratings for every movie linked to TMDB. Details you already have are
            not changed.
          </p>
          <div role="status" className="space-y-1 text-sm">
            {running && <p>Refreshing. A large library can take a minute.</p>}
            {!running && refresh.data?.result && resultMessages(refresh.data.result).map((m) => <p key={m}>{m}</p>)}
            {!running && refresh.data?.error && <p className="text-error">{refresh.data.error}</p>}
          </div>
          <div className="modal-action">
            <button type="button" className="btn" onClick={close}>Close</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={running}
              onClick={() => refresh.submit(null, { method: "post", action: "/api/tmdb/refresh" })}
            >
              {running && <span className="loading loading-spinner loading-sm" />}
              Refresh
            </button>
          </div>
        </div>
        <div className="modal-backdrop">
          <button type="button" onClick={close}>close</button>
        </div>
      </dialog>
    </>
  );
}
