import fs from "node:fs";
import path from "node:path";
import { POSTER_DIR } from "~/lib/env.server";
import type { Route } from "./+types/poster";

const SAFE_NAME = /^[\w-]+\.(jpg|jpeg|png|webp)$/i;
const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Serves poster images from DATA_DIR/posters. */
export async function loader({ params }: Route.LoaderArgs) {
  const name = params.file;
  if (!name || !SAFE_NAME.test(name)) throw new Response("Not found", { status: 404 });

  const filePath = path.join(POSTER_DIR, name);
  if (!fs.existsSync(filePath)) throw new Response("Not found", { status: 404 });

  const ext = name.split(".").pop()!.toLowerCase();
  return new Response(await fs.promises.readFile(filePath), {
    headers: {
      "Content-Type": TYPES[ext],
      "Cache-Control": "public, max-age=86400",
    },
  });
}
