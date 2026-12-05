-- Fix Round 1 (backend): rate limiting, wallet-balance guard,
-- promo usage limits, TrxID reuse, guest-phone claim, FTO race.
--
-- IMPORTANT — apply only after checking for pre-existing duplicate
-- TrxIDs, otherwise the two UNIQUE indexes below will fail:
--   SELECT "transactionId", "paymentMethod", COUNT(*) FROM "Transaction"
--     GROUP BY 1, 2 HAVING COUNT(*) > 1;
--   SELECT "transactionId", "paymentMethod", COUNT(*) FROM "TopUpOrder"
--     WHERE "transactionId" IS NOT NULL
--     GROUP BY 1, 2 HAVING COUNT(*) > 1;
-- (Live had 0 orders as of 2026-12-05, so both are expected empty.)

-- 1. Rate-limit attempt log (see lib/rate-limit.ts).
CREATE TABLE "RateLimitAttempt" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RateLimitAttempt_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "RateLimitAttempt_key_createdAt_idx" ON "RateLimitAttempt"("key", "createdAt");

-- 2. Wallet balance ledger (see lib/wallet.ts).
-- Backfilled from the existing COMPLETED-transaction sums so no
-- customer loses (or gains) balance when this ships.
CREATE TABLE "WalletBalance" (
    "customerId" TEXT NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WalletBalance_pkey" PRIMARY KEY ("customerId")
);
INSERT INTO "WalletBalance" ("customerId", "balance", "updatedAt")
SELECT "customerId", COALESCE(SUM("amount"), 0), CURRENT_TIMESTAMP
FROM "Transaction"
WHERE "status" = 'COMPLETED'
GROUP BY "customerId";

-- 3. Promo usage limits.
ALTER TABLE "Promo" ADD COLUMN "maxUses" INTEGER;
ALTER TABLE "Promo" ADD COLUMN "usedCount" INTEGER NOT NULL DEFAULT 0;

-- 4. Guest-phone claim on orders placed without login.
ALTER TABLE "TopUpOrder" ADD COLUMN "guestPhone" TEXT;

-- 5. First-Time-Offer flag, backfilled from the package category.
-- The partial unique index below is the race backstop for the
-- once-per-UID rule: two concurrent FTO orders for the same UID
-- cannot both insert. Prisma's schema language cannot express a
-- partial index, so it lives here (not in schema.prisma) — see the
-- isOffer comment in the schema. Cancelled orders are excluded, so
-- a cancelled FTO frees the UID again (the pre-existing rule).
ALTER TABLE "TopUpOrder" ADD COLUMN "isOffer" BOOLEAN NOT NULL DEFAULT false;
UPDATE "TopUpOrder" SET "isOffer" = true
WHERE "packageId" IN (SELECT "id" FROM "Package" WHERE "category" = 'OFFER');
CREATE UNIQUE INDEX "TopUpOrder_fto_uid_unique" ON "TopUpOrder"("playerUid")
WHERE "isOffer" AND "status" <> 'CANCELLED';

-- 6. One TrxID = one order / one wallet credit, per payment method.
CREATE UNIQUE INDEX "TopUpOrder_transactionId_paymentMethod_key" ON "TopUpOrder"("transactionId", "paymentMethod");
CREATE UNIQUE INDEX "Transaction_transactionId_paymentMethod_key" ON "Transaction"("transactionId", "paymentMethod");
