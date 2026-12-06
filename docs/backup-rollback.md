# Backup & Rollback — On Fire

Short, plain-language recovery plan for the store owner. The store is:
**GitHub (private repo, `main` branch) → Vercel auto-deploy → Neon
Postgres** (project "On Fire BD Top up", branch `production`,
Postgres 18, free plan). There is no separate staging server.

## What is backed up, and where

| Thing | Where it lives | Backup |
| --- | --- | --- |
| Code + migrations | GitHub private repo (`main`) | GitHub itself is the copy. Keep a second full clone on a safe computer (`git clone` the repo) — the local snapshot folder has **no git history**, so GitHub is currently the only copy of history. |
| Database (orders, customers, packs, settings) | Neon, branch `production` | See "Database backup" below — **this is the part with no automatic copy today.** |
| `DATABASE_URL`, `ADMIN_PASSWORD` | Vercel → Project → Settings → Environment Variables | **No copy anywhere else, by design** (they are secrets). If they are lost, see "If env vars are lost" below. |

## Database backup

**Verified:** the Neon free plan has **no point-in-time recovery**
(no "restore to 2 hours ago" button). Do not assume it exists.

**What the owner should do (regular routine):**

1. From a computer with Postgres tools installed, run:
   ```bash
   pg_dump "$DATABASE_URL" > onfire-backup-YYYY-MM-DD.sql
   ```
   (`DATABASE_URL` is the Neon connection string from Vercel env vars.
   Never paste it into chat, email or a shared doc — type it into the
   terminal only.)
2. Store the `.sql` file somewhere off-site (e.g. an encrypted USB
   drive or a private cloud folder only the owner can open).
3. Once a month, test the restore on a **separate, empty** Neon
   branch — never on `production`:
   ```bash
   psql "<test-branch-connection-string>" < onfire-backup-YYYY-MM-DD.sql
   ```
   A backup that has never been restore-tested is not a backup.

**What the owner must check in the Neon dashboard (not verified
from code):** whether the current plan offers branch restore /
snapshot options (Neon → your project → Branches), and what they
cost. If a paid plan is ever needed for point-in-time recovery, that
decision is the owner's — the code needs no change for it.

## Rolling back a bad deploy

A failed build never replaces the live site — Vercel keeps serving
the last good deployment. If a deploy succeeds but the site is
broken:

1. **Fastest:** Vercel dashboard → Deployments → find the previous
   good deployment → `⋯` → **Promote to Production**. The old code
   is live again within a minute or two.
2. **Or, fix forward:** `git revert <bad-commit-sha>` on `main` and
   push — Vercel auto-deploys the revert. Use this when the bad
   change should never come back.

Either way, tell customers nothing until the site is confirmed
working again (open the home page and one category page and check
they load).

## Rolling back a bad migration

**Never edit an applied migration file, and never delete a row from
`_prisma_migrations`.** A bad migration is fixed only by a **new
corrective migration** that undoes it (e.g. re-add a dropped column,
restore a changed default), applied with the normal deploy pipeline
(`prisma migrate deploy` runs automatically in the build — see
`scripts/migrate-deploy.mjs`).

If a migration already ran on the live database and data was lost,
restore from the `pg_dump` backup above onto a new Neon branch,
verify the data, then point the project at it — do not try to
hand-edit the live database.

## If env vars are lost

- **`ADMIN_PASSWORD` lost:** only the admin panel is locked. Set a
  new value in Vercel → Settings → Environment Variables →
  `ADMIN_PASSWORD` and redeploy. Customer logins and orders are
  unaffected.
- **`DATABASE_URL` lost:** the store loses its link to all data
  (orders, customers, packs). Recover it from the Neon dashboard →
  your project → Connection string, paste it back into Vercel env
  vars, and redeploy. **This is the one secret whose loss stops the
  whole store** — keep the Neon dashboard login safe.

## Pre-deploy checklist (before every push to `main`)

1. `npm run build` passes locally (or the Vercel build is green).
2. No new migration is included unless it was reviewed — the build
   now runs `prisma migrate deploy` automatically when
   `DATABASE_URL` is set.
3. After deploy, open the live site and check: home page loads,
   one category page loads, `/track` loads, `/admin/login` loads.
4. If anything looks wrong, roll back with the steps above — do not
   push a second hurried fix on top of a broken deploy.
