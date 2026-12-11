import fs from "node:fs";
import path from "node:path";
import { POSTER_DIR } from "./env.server";

/** Remove a poster file from disk; missing files are ignored. */
export async function deletePosterFile(posterFile: string | null) {
  if (!posterFile) return;
  await fs.promises.rm(path.join(POSTER_DIR, path.basename(posterFile)), { force: true });
}
