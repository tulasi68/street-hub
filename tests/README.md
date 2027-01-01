# StreetHub automated tests

## What’s included

| Suite | Tool | What it covers | Worker required? |
|-------|------|----------------|------------------|
| Schema / migrations | Node + sqlite3 | Applies every `migrations/*.sql`, FK integrity, core tables, role CHECK | No |
| E2E preview | Playwright | Home, categories, search, cart, checkout validation, profile, a11y smoke | No |
| Live portal (optional) | Playwright | Auth entry + phone validation against a real deployment | Yes |

The existing `validate.yml` syntax checks remain; this suite adds behavioural coverage.

## Quick start

```bash
# From repo root
npm install
npx playwright install   # first time only (browsers)

# Schema only (fast)
npm run test:schema

# Full preview E2E
npm run test:e2e

# Interactive UI mode
npm run test:e2e:ui
```

By default Playwright starts a static server on port 4173 and exercises the **sample preview** (localStorage carts/orders). No Cloudflare credentials needed.

## Live / authenticated tests

```bash
BASE_URL=https://your-worker.example.com STREETHUB_LIVE=1 npm run test:e2e
```

Only tests tagged for live mode will run the portal API paths. Keep Twilio and session secrets on a **non-production** Worker when doing this.

## CI

`.github/workflows/test.yml` runs:

1. Migration integrity
2. Playwright (Mobile Chrome project)
3. Existing JS syntax checks

On failure, the Playwright HTML report is uploaded as an artifact.

## Extending

- **New preview flow** → add a spec under `tests/e2e/`.
- **API contract tests** → create `tests/api/` and hit `/api/...` with `fetch` against `BASE_URL` (gate with `STREETHUB_LIVE`).
- **Vendor / admin journeys** → best as live tests with seeded test accounts; never commit real OTPs or admin codes.

## Design notes

- Mobile device projects (Pixel 7, iPhone 13) match the product’s mobile-first target.
- Preview tests deliberately assert the “sample only” messaging so dual-mode regressions are caught.
- Cart/checkout tests validate the 10-digit Indian mobile rule that the app enforces.
- Schema tests fail closed on FK violations or missing core tables — same spirit as the current GitHub Action.
