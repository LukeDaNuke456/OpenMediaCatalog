import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

if (fs.existsSync(".env")) process.loadEnvFile(".env");

const dataDir = path.resolve(process.env.DATA_DIR || "./data");
fs.mkdirSync(dataDir, { recursive: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.ts",
  },
  datasource: {
    url: `file:${path.join(dataDir, "library.db")}`,
  },
});
