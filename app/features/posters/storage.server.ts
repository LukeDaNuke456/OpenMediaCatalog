import fs from "node:fs";
import path from "node:path";
import { POSTER_DIR } from "~/lib/env.server";
import { tmdbImageUrl } from "~/features/tmdb/types";

/** Remove a poster file from disk; missing files are ignored. */
export async function deletePosterFile(posterFile: string | null) {
  if (!posterFile) return;
  await fs.promises.rm(path.join(POSTER_DIR, path.basename(posterFile)), { force: true });
}

const TMDB_POSTER_PATH = /^\/[\w-]+\.(jpg|jpeg|png|webp)$/i;

/**
 * Download a TMDB poster (w500) into DATA_DIR/posters.
 * Returns the stored file name, or null if the download failed.
 */
export async function downloadTmdbPoster(posterPath: string): Promise<string | null> {
  if (!TMDB_POSTER_PATH.test(posterPath)) return null;
  const fileName = `tmdb-${posterPath.slice(1)}`;
  const target = path.join(POSTER_DIR, fileName);
  if (fs.existsSync(target)) return fileName;

  try {
    const response = await fetch(tmdbImageUrl(posterPath, "w500"), {
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    await fs.promises.writeFile(target, Buffer.from(await response.arrayBuffer()));
    return fileName;
  } catch (error) {
    console.error(`Poster download failed for ${posterPath}:`, error);
    return null;
  }
}
