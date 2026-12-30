# StreetHub – Neighbourhood Marketplace

StreetHub is a mobile-first neighbourhood marketplace for residents, local vendors and community administrators.

## Current application

The repository contains two experiences while the migration from the original prototype is completed:

- **Public preview** (`js/home.js`, `js/shops.js`, `js/cart.js`, `js/orders.js`): sample neighbourhood listings and local-device prototype flows.
- **Authenticated community marketplace** (`js/portal.js`, `worker/index.js`): live store catalogues, role-based resident/vendor/admin experiences and Cloudflare Worker + D1 APIs.

The authenticated community marketplace is the primary entry point. The sample preview is available as a secondary fallback for exploration only; its carts, orders and bookings are stored on the device and are never sent to vendors. A local preview profile is not the same as a registered community account.

## Roles and workflows

### Residents
- Discover published neighbourhood stores and categories.
- Browse vendor catalogues and store announcements.
- Add products to a per-store cart and submit orders.
- View order history and contact vendors where supported.
- Register against an apartment and flat in the configured community list.

### Vendors
- Register for admin approval.
- Manage store details, opening status and announcements.
- Maintain product catalogues, import CSV files and keep local drafts/backups.
- Explicitly publish catalogues for residents.
- Configure UPI/payment links and fulfilment options.

### Administrators
- Review resident and vendor registrations.
- Approve vendor store requests.
- Manage stores, users and vendor assignments.
- Support account recovery workflows.

## Important current limitations

These are product limitations, not guarantees of production readiness:

- **Phone verification:** New registrations, Google-account linking and mobile-number changes require Twilio Verify SMS OTP. These actions fail closed until all three Twilio Verify secrets are configured. Existing accounts created before this change are not retroactively verified; do not treat their stored phone numbers as proof of identity.
- **Resident registration:** new resident accounts require administrator approval. Apartment and flat details are not independently verified against an external resident directory.
- **Vendor approval:** vendor accounts and store requests require administrator approval.
- **Preview data:** the original public preview uses sample data and localStorage. Preview orders/bookings are not the same as authenticated marketplace orders.
- **Vendor drafts:** unpublished catalogue drafts are stored on the vendor's device. Publishing is required to make catalogue changes visible to residents.
- **Payments:** UPI IDs and payment links hand off to third-party payment apps/sites. The application does not itself verify payment settlement.
- **Medical listings:** product names and prices are vendor-provided catalogue information, not medical advice or prescription validation. Pharmacy checkout is disabled until an operational pharmacist/licence review process is implemented. The app does not independently verify licences or prescriptions.

Before a broad public launch, complete identity verification, privacy/security review, payment reconciliation, order-state testing and real-device usability testing.

## Local development

Serve the repository root over HTTP:

```bash
npx serve .
# or
python3 -m http.server 8080
```

Open http://localhost:8080.

The public preview can be explored without a backend. Authenticated marketplace workflows require the configured Cloudflare Worker and D1 database.

## Cloudflare deployment

The repository includes `.github/workflows/deploy-cloudflare.yml` and `wrangler.jsonc`. Configure the required Cloudflare account credentials and Worker/D1 bindings in the deployment environment before enabling production deployment.

## Validation

The GitHub Actions validation workflow checks JavaScript syntax, Worker module syntax and the initial D1 migration. It is a useful baseline, but it does not replace browser-based end-to-end testing.

## Main files

```
index.html
css/
  style.css
  theme.css
js/
  app.js       # Public preview shell and profile
  home.js      # Preview discovery and community entry
  shops.js     # Preview catalogues, services and venues
  cart.js      # Preview cart/checkout
  orders.js    # Preview order/booking history
  portal.js    # Authenticated resident/vendor/admin application
  state.js     # Preview local state
  ui.js        # Shared UI helpers
  share.js     # Store sharing and order hand-off
worker/
  index.js     # Cloudflare Worker API
migrations/    # D1 schema migrations
```
