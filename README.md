# On Fire — Free Fire Diamond Top-Up (onfirebdtopup.com)

Bangladesh-focused Free Fire diamond top-up storefront. Customers pick a
pack, enter their Free Fire UID (password is never asked for), pay manually
via bKash / Nagad / Rocket with a transaction ID, and track the order.
Admins manage packages, orders, customers, payments and site settings from
`/admin`.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Prisma 6 + Neon serverless Postgres (`@prisma/adapter-neon`)
- Customer accounts: phone + password (PBKDF2, HMAC session cookie)
- Admin: password auth via `ADMIN_PASSWORD` env (HMAC session cookie)

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build
```

The build passes with no database configured: pages prerender from the
built-in pack list and `getDb()` returns null (NEXT_PHASE guard).

The build runs `prisma migrate deploy` first, but only when
`DATABASE_URL` is set (`scripts/migrate-deploy.mjs` skips cleanly
otherwise), so a push that adds a migration applies it on deploy
instead of going live against a stale schema. `npm run db:migrate`
runs the same step on its own.

## Database

```bash
# 1. Set DATABASE_URL in .env (Neon Postgres)
# 2. Generate a migration + apply it:
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/0001_init/migration.sql
npx prisma migrate deploy
npx prisma db seed   # packs + default settings
```

Never commit a real `DATABASE_URL` or `ADMIN_PASSWORD`.

## Environment variables

| Variable        | Purpose                                    |
| --------------- | ------------------------------------------ |
| `DATABASE_URL`  | Neon Postgres connection string (required for live data; optional for build/dev preview) |
| `ADMIN_PASSWORD`| Admin panel password (required to log in at `/admin/login`) |

## Backup & rollback

See [docs/backup-rollback.md](docs/backup-rollback.md): how to back up
the Neon database (`pg_dump`), how to roll back a bad deploy (Vercel →
Deployments → Promote to Production, or `git revert` + push), how to
fix a bad migration (new corrective migration only — never edit applied
migrations), what to do if `DATABASE_URL` or `ADMIN_PASSWORD` is lost,
and the pre-deploy checklist. Note the Neon free plan has no
point-in-time recovery, so the `pg_dump` routine in that doc is the
real database backup.

## Pages

- `/` — hero, pack grid (Diamonds / Weekly / Monthly / Pass / Offers), how-it-works, recent completed orders (real orders only — empty state until the first one)
- `/topup/[slug]` — order form: UID, nickname, phone, payment method + TrxID
- `/track` — track an order by order number
- `/login`, `/register`, `/account`, `/orders`, `/transactions`, `/add-funds`
- `/page/contact-us`, `/page/terms-and-conditions`, `/page/return-and-refund-policy`, `/page/tutorials`
- `/admin` — Dashboard, Orders, Packages, Customers, Payments, Settings

## Notes

- Payment numbers start **empty** — fill them in at `/admin/payments`
  before taking orders (until then the order page shows a "coming soon"
  notice).
- Level Up Pass and First-Time Offer ship **inactive** with price ৳0 —
  set their real prices in `/admin/packages` and activate them.
- No fake orders, reviews or customer names anywhere: the home page
  shows real completed orders only.
- Domain `onfirebdtopup.com` is used as the canonical domain in metadata
  and settings, but it is **not** registered by this repo — domain purchase
  and Vercel deployment come later, after review.
