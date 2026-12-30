# StreetHub — community marketplace

StreetHub is a mobile-first marketplace for a closed residential community.

## Product model

- **Residents:** browse published stores, add items to a cart, place a separate order per store, pay the vendor directly using the vendor's UPI ID/payment link, and contact vendors by call, WhatsApp or in-app chat after ordering. New resident accounts remain pending until an administrator confirms community membership.
- **Vendors:** one account and one active mobile number can manage multiple assigned stores. Each store has its own catalogue, announcement, payment settings and open/closed status.
- **Admin:** approve accounts, maintain store types, create/delete stores, assign vendor access, and import the fixed apartment/tower/flat whitelist.

## Data ownership

- Vendor working catalogues, draft store settings and backups stay in that vendor's browser local storage.
- Vendors explicitly publish a snapshot. Residents see the last published catalogue; unpublished edits remain private.
- Vendor backup/restore is manual and the vendor's responsibility.
- Shared data is limited to account records, store directory, published catalogue snapshots, orders and in-app messages.
- Stock is informational only; placing an order does not deduct it.
- Pharmacy ordering is disabled until the community has a documented pharmacist and licence verification process. This avoids treating a vendor-entered pharmacy listing as a verified pharmacy.
- A closed store remains browseable but does not accept orders.
- Vendor deletion removes the vendor's shared stores, orders and messages. Copies already saved on resident devices cannot be remotely erased.

## Cloudflare resources created

A D1 database named `street-hub` has been created in the connected Cloudflare account, in the APAC region, and the initial migration has been applied.

- Database ID: `288a02eb-dae7-4a7f-9997-e0e38862cf1d`
- Worker name: `street-hub-community`
- Static assets are served by the same Worker.

## Required secrets before sign-in can work

Set these as Worker secrets/variables in Cloudflare (never commit them to Git):

- `SESSION_SECRET`: a long random secret (32+ random bytes).
- `ADMIN_PHONE`: your 10-digit Indian mobile number used for the first admin login.
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_VERIFY_SERVICE_SID`

SMS verification is required for new registrations, Google-account linking and mobile-number changes. Resident accounts also require administrator approval because apartment/flat details are not checked against an external resident directory. These actions fail closed until all three Twilio Verify secrets are configured; existing password sign-in remains available. SMS requests are limited to three per phone number in a rolling ten-minute window. The first successful OTP registration from `ADMIN_PHONE` creates the single admin account. Other vendor registrations remain pending until admin approval. Accounts created before phone verification was introduced are not retroactively verified; their stored numbers must not be treated as independently verified.

## Deploy

This repository uses Wrangler and Workers Static Assets. From a trusted development environment with Wrangler 4 installed and authenticated to the correct Cloudflare account:

1. Configure the Worker secrets above in Cloudflare.
2. Confirm the D1 binding in `wrangler.jsonc`.
3. Run `npx wrangler deploy`.
4. Import the apartment whitelist from the admin dashboard using a CSV with headers `apartment,tower,flat`.

Do not deploy until the required secrets are configured. The migration is already applied to the connected D1 database; do not blindly re-run it against the same database.

## Validation

- Browser portal and Worker JavaScript syntax checked.
- D1 migration applied successfully; tables and seeded store types created.
- JavaScript syntax and all ordered D1 migrations are checked in CI.
- End-to-end SMS delivery, OTP verification, registration, approval, vendor publishing, ordering, payment hand-off and messaging still require a live configured Worker, Twilio Verify credentials and test accounts.
