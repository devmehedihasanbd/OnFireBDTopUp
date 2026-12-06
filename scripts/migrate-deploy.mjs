/**
 * Run `prisma migrate deploy` as part of the production build — but
 * ONLY when a database is actually configured.
 *
 * Why this wrapper exists: Vercel auto-deploys from GitHub on every
 * push to main, and the build runs even for preview builds / local
 * builds that have no DATABASE_URL. A bare `prisma migrate deploy`
 * in the build script would fail those builds. This script skips
 * cleanly (exit 0) when DATABASE_URL is unset, and otherwise runs
 * the migration and propagates its exit code, so a failed migration
 * still fails the build instead of deploying against a stale schema.
 *
 * It applies migrations only — it never creates them and never
 * touches the live database when DATABASE_URL is absent. No new
 * migration is introduced by this script itself.
 *
 * Used by the `build` script in package.json:
 *   node scripts/migrate-deploy.mjs && prisma generate && next build
 */

import { spawnSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log(
    "[migrate-deploy] Skipping — no DATABASE_URL set (preview/local build without a database)."
  );
  process.exit(0);
}

console.log("[migrate-deploy] DATABASE_URL is set — running `prisma migrate deploy`…");
const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error("[migrate-deploy] Failed to start prisma:", result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
