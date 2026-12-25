# StreetHub community marketplace

This branch introduces the secure shared-service foundation for the agreed resident/vendor/admin model.

## Data boundaries

- Vendor working catalogue, payment settings and backup/restore remain in that vendor's browser local storage.
- Publishing sends an explicit snapshot to the shared marketplace. Residents only see stores with an approved vendor and a published catalogue.
- Accounts, store directory, published snapshots, orders and in-app messages are shared records so the roles can interact across devices.
- Each order belongs to exactly one store/vendor. Stock is informational and is never deducted.
- Vendor deletion cascades through that vendor's stores, orders, messages and push subscriptions. Copies already saved on residents' devices cannot be remotely erased.

## Cloudflare deployment prerequisites

The Worker is designed for Cloudflare Workers + Static Assets + D1. Before deploying:

1. Create a D1 database and apply `migrations/0001_initial.sql`.
2. Set the D1 database ID in `wrangler.jsonc`.
3. Configure Worker secrets: `SESSION_SECRET`, `ADMIN_PHONE`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID`.
4. Deploy the Worker with its static assets.
5. Import the apartment/tower/flat whitelist through the admin unit-import endpoint before resident registration.

OTP delivery is intentionally fail-closed: registration does not pretend to verify a phone if Twilio Verify is not configured. The SMS provider account and credentials must be supplied by the operator; none are committed to Git.

## API foundation

- `POST /api/auth/start`, `POST /api/auth/verify`, `POST /api/auth/logout`
- `GET /api/units`, `GET /api/categories`, `GET /api/stores`, `GET /api/me`
- Admin: `POST /api/admin/units`, `POST /api/admin/categories`, `POST /api/admin/stores`, `GET /api/admin/requests`, `POST /api/admin/approve`, `POST /api/admin/delete-user`
- Vendor: `GET /api/vendor/stores`, `PUT /api/vendor/stores/:id`, `POST /api/vendor/stores/:id/publish`, `POST /api/vendor/stores/:id/status`
- Orders: `POST /api/orders`, `GET /api/orders`, `PATCH /api/orders/:id`
- Chat: `GET|POST /api/stores/:id/messages`
- Push subscription registration: `POST /api/push/subscribe`

This is a backend foundation, not a claim that SMS, push delivery, production deployment, or the full UI is configured. Push subscriptions are stored; a VAPID sender and notification event delivery still need to be wired before push alerts are live.
