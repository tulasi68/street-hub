# StreetHub — Neighbourhood Marketplace

StreetHub is a mobile-first marketplace for a closed residential community. It connects residents with approved neighbourhood vendors and gives community administrators tools to manage access, stores and orders.

The **authenticated community marketplace is the primary experience**. The older public storefront is retained only as a sample preview; its local carts, orders and bookings are not sent to vendors.

## Product experiences

| Experience | Purpose | Main code |
|---|---|---|
| Authenticated marketplace | Live community accounts, published stores, orders and role-based workflows | `js/portal.js`, `worker/index.js` |
| Sample preview | Explore example listings and local-only prototype flows | `js/home.js`, `js/shops.js`, `js/cart.js`, `js/orders.js` |

### Residents
- Register with a mobile number and community/apartment details.
- Complete SMS verification for new registrations.
- Wait for administrator approval of community membership.
- Browse published stores and catalogues, create per-store carts and place orders.
- Track order progress and contact a vendor through supported messaging after ordering.

### Vendors
- Register with their own mobile number and complete SMS verification.
- Wait for administrator approval and store assignment.
- Switch each assigned store between **Open** and **Closed** directly from the My Stores screen; availability changes are saved to the server immediately.
- Manage store details, announcements and product catalogues.
- Import catalogues from CSV, keep local drafts/backups and explicitly publish catalogues for residents.
- Configure pickup/delivery options and vendor payment hand-off details.

### Administrators
- Review and approve resident and vendor applications.
- Manage store types, stores and vendor assignments.
- Review orders and support account administration.
- Maintain the configured apartment/tower/flat whitelist.

## Architecture

- **Frontend:** static HTML, CSS and browser JavaScript.
- **Backend:** Cloudflare Worker in `worker/index.js`.
- **Database:** Cloudflare D1, with ordered SQL migrations in `migrations/`.
- **Static assets:** served through the Worker using the Wrangler assets binding.
- **Deployment:** Wrangler 4 through GitHub Actions.

The Worker is the authority for authenticated account, catalogue, order and messaging operations. Do not treat browser-only preview data or vendor-local catalogue drafts as shared server records.

## Security and operational requirements

### Required Cloudflare Worker secrets

Configure these in the Cloudflare Worker environment. Never commit secret values to Git:

| Secret | Purpose |
|---|---|
| `SESSION_SECRET` | Signs authenticated sessions and short-lived verification proofs. Use a long, randomly generated value (at least 32 random bytes). |
| `ADMIN_PHONE` | The 10-digit Indian mobile number allowed to establish the initial administrator account. |
| `TWILIO_ACCOUNT_SID` | Twilio account identifier used by Verify. |
| `TWILIO_AUTH_TOKEN` | Twilio API credential. |
| `TWILIO_VERIFY_SERVICE_SID` | Twilio Verify service used to send and validate SMS codes. |

New registrations, Google-account linking and mobile-number changes fail closed until all three Twilio Verify values are configured. SMS verification requests are rate-limited to three per phone number in a rolling ten-minute window. Existing password sign-in remains available while SMS registration is unavailable.

The first successful verified registration for `ADMIN_PHONE` creates the initial administrator account. Vendor accounts require administrator approval. New resident accounts also require administrator approval because apartment and flat details are not independently checked against an external resident directory.

**Important for existing accounts:** accounts created before phone verification was introduced are not retroactively verified. A stored phone number on an older account must not be treated as proof of identity.

### Deployment credentials

The GitHub Actions deployment workflow requires these repository Actions secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The token must have the Cloudflare permissions needed to apply D1 migrations and deploy Workers.

### Safety controls and known limitations

- **Payments:** UPI IDs and payment links hand off to third-party apps/sites. StreetHub does not confirm payment settlement or reconcile vendor bank transactions.
- **Inventory:** stock information is currently informational. Orders do not reserve or automatically deduct stock.
- **Pharmacy:** pharmacy checkout is deliberately disabled until a proper pharmacist and licence verification process is implemented. Vendor-entered listings are not proof of licensing or prescription validity.
- **Resident identity:** administrator approval is a manual community-membership check, not external directory verification.
- **Older accounts:** phone numbers on accounts created before the OTP change are not retroactively verified.
- **Preview mode:** sample listings, preview carts, orders and bookings are local-device demonstrations. They are not live vendor transactions.
- **Vendor drafts:** working catalogue drafts and backups are stored in the vendor's browser. Vendors must publish a catalogue snapshot to make it visible to residents; local drafts are not automatically backed up to the server.
- **Bookings:** the sample preview's booking/request actions are local demonstrations, not live confirmed appointments or reservations.
- **Notifications:** do not assume push/SMS notifications are delivered for order updates unless a separately configured notification integration is added and tested.
- **Privacy and compliance:** before public launch, complete a privacy/security review, data-retention policy, operational support process and real-device testing.

## Local development

Serve the repository root over HTTP (do not open `index.html` as a `file://` URL):

```bash
npx serve .
# or
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

The sample preview can be explored without a backend. Authenticated marketplace workflows require a correctly configured Cloudflare Worker, D1 database and Worker secrets.

## Cloudflare configuration and deployment

The deployment configuration is in `wrangler.jsonc`. It declares the Worker, static assets binding and D1 database binding. Review it and confirm the target Cloudflare account/database before deploying.

For a trusted local deployment environment with Wrangler 4 installed and authenticated:

1. Configure the Worker secrets listed above in Cloudflare.
2. Confirm the D1 database binding and target account in `wrangler.jsonc`.
3. Apply pending migrations using `npx wrangler d1 migrations apply street-hub --remote`.
4. Deploy with `npx wrangler deploy`.
5. Import the community apartment whitelist through the admin dashboard using a CSV with headers `apartment,tower,flat`.

Do not run migrations against an unintended database. Take an appropriate backup and review pending migrations before applying them to production.

### GitHub Actions deployment behaviour

`.github/workflows/deploy-cloudflare.yml` is configured to run on pushes to `main` and on manual dispatch. When the required GitHub Actions secrets are present, it validates JavaScript, applies pending remote D1 migrations and deploys the Worker and static assets.

Therefore, **merging a change to `main` can trigger a production Cloudflare deployment and database migration**. Confirm the target environment, credentials, migration safety and deployment run before merging production changes. The separate validation workflow checks JavaScript syntax and applies every migration to a temporary SQLite database; it does not replace end-to-end testing.

## Validation

The pull-request/push validation workflow checks:

1. Syntax of all browser JavaScript files.
2. Syntax of the Cloudflare Worker module.
3. Every SQL migration applied in filename order to a fresh SQLite database.
4. SQLite foreign-key integrity after migrations.

These checks do not prove that Twilio SMS delivery, Google sign-in, account approval, real browser flows, payment settlement, live notifications or production deployment work end to end. Test those with configured services and non-production test accounts before a broad launch.

## Repository layout

```text
index.html
css/
  style.css
  theme.css
js/
  app.js        # App shell and preview profile
  home.js       # Sample preview discovery
  shops.js      # Preview shops, services and venue requests
  cart.js       # Preview-only cart and checkout
  orders.js     # Preview-only order/booking history
  portal.js     # Authenticated resident/vendor/admin experience
  state.js      # Preview local state
  ui.js         # Shared UI helpers
  share.js      # Sharing and order hand-off helpers
worker/
  index.js      # Cloudflare Worker API
migrations/     # Ordered D1 schema migrations
.github/
  workflows/
    validate.yml
    deploy-cloudflare.yml
wrangler.jsonc  # Worker, assets and D1 configuration
```

## Before a wider launch

- Configure and test Twilio Verify SMS in a non-production environment.
- Test resident/vendor/admin registration and approval with separate test accounts.
- Test order transitions, concurrency, vendor ownership and chat permissions.
- Decide how inventory reservation and payment reconciliation will work.
- Implement a verified pharmacy onboarding process before enabling pharmacy checkout.
- Add automated browser end-to-end tests and an operational monitoring/incident process.
- Complete privacy, security, backup/restore and data-retention reviews.
