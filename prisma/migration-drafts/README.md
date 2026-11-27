# Razorpay recovery schema draft

`cod_checkout_idempotency.sql` is an offline additive draft for the nullable COD checkout idempotency key and request fingerprint columns on `orders`. Its unique index allows existing rows and non-COD orders to retain NULL keys while preventing duplicate COD orders for one key. Do not apply it until a separate migration-baselining plan has been approved.

`razorpay_webhook_recovery.sql` was generated offline by diffing the current checked-out Prisma schema against the same schema with only the new recovery models removed. It was not run against a database.

This repository has no existing `prisma/migrations` baseline. Do not move this delta into a deployable Prisma migration or run it with `prisma migrate deploy` until a separate migration-baselining plan has been reviewed. Applying this SQL is also a schema-changing database operation and requires separate approval plus verification that the direct connection targets the Neon development branch.

Rollback should normally mean reverting the application while leaving the two new tables intact so captured-payment recovery evidence is retained. Dropping these tables would erase checkout snapshots, event identities, and unresolved recovery records; take an approved backup and resolve those records before considering a destructive rollback.
