-- Add stock tracking to Package + best-deal flag.
-- Stock counts are the owner's own numbers from his first store
-- (see scripts/apply-stock.mjs); 0 = out of stock (unselectable).
-- Best-deal rows are shown ONLY on /topup/best-deals.
ALTER TABLE "Package" ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Package" ADD COLUMN "bestDeal" BOOLEAN NOT NULL DEFAULT false;
