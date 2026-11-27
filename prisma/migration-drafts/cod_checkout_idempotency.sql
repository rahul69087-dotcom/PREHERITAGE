-- Offline additive draft only. Do not execute without separate approval.
ALTER TABLE "orders" ADD COLUMN "checkoutIdempotencyKey" TEXT;
ALTER TABLE "orders" ADD COLUMN "checkoutRequestFingerprint" TEXT;
CREATE UNIQUE INDEX "orders_checkoutIdempotencyKey_key" ON "orders"("checkoutIdempotencyKey");
