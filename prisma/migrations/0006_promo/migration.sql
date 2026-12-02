-- Promo codes (coupon codes), created by the owner from
-- /admin/promos. No codes are hardcoded anywhere — checkout
-- validates the code server-side (active + not expired).
CREATE TABLE "Promo" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "discountPercent" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Promo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Promo_code_key" ON "Promo"("code");

-- Record the applied coupon + its taka discount on each order.
ALTER TABLE "TopUpOrder" ADD COLUMN "promoCode" TEXT;
ALTER TABLE "TopUpOrder" ADD COLUMN "discount" INTEGER NOT NULL DEFAULT 0;
