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
  // The CLI (migrate deploy on Vercel) prefers DIRECT_URL, then DATABASE_URL_UNPOOLED (set by the Neon
  // integration on Vercel), then DATABASE_URL: poolers such as
  // Neon's or Supabase's don't support migrations. The app itself always uses
  // DATABASE_URL (pooled). Empty when unset so `prisma generate` works without
  // a database (e.g. CI, postinstall).
  datasource: {
    url:
      process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
});
