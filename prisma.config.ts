/**
 * Prisma 7 config. Loads .env / .env.local the same way Next does, so the CLI
 * and the app read the same DATABASE_URL.
 */
import nextEnv from "@next/env";
import { defineConfig } from "prisma/config";

nextEnv.loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Empty when unset so `prisma generate` works without a database (e.g. CI, postinstall).
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
