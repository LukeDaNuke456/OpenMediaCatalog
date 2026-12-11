import fs from "node:fs";
import path from "node:path";

// Load .env in development; in Docker the variables come from the environment.
if (fs.existsSync(".env")) process.loadEnvFile(".env");

export const DATA_DIR = path.resolve(process.env.DATA_DIR || "./data");
export const DB_PATH = path.join(DATA_DIR, "library.db");
export const POSTER_DIR = path.join(DATA_DIR, "posters");
export const TMDB_API_KEY = process.env.TMDB_API_KEY || "";

fs.mkdirSync(POSTER_DIR, { recursive: true });
