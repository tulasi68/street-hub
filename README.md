# StreetHub – Neighbourhood Super App

Mobile-first web app for a dense 2 km street in Bangalore with ~6000 apartments (mostly dual-income IT families).

## What it covers

**Product shops**
- Grocery (reuses patterns from `neighbourhood-store`)
- Vegetables & Fruits
- Medical / Pharmacy
- Tea & Snacks

**Service shops**
- Clinics
- Beauty parlour
- Haircut salons
- Scooter / bike repair

**Venues**
- Holiday Village Resort (day outing + stay packages)
- Street Side Brewery (reservations + menu highlights)

## Features in this prototype

- Category icon grid on Home
- Shop list per category with Open/Busy/Closed status
- Product catalogue with category chips + multi-shop cart
- Service booking flow (time preference + notes)
- Venue package booking / reservation
- Global search across shops, products & services
- Local order & booking history (localStorage)
- Call & WhatsApp deep links
- Mobile-first, bottom navigation, sticky cart bar

## Local-only vendor catalogue workflow

- Vendor profile tools edit shop contact details, UPI ID/payment link, a four-line daily announcement, and product records on that vendor's browser/device.
- Vendors can add products individually or bulk import a CSV with columns: name, category, weight, price, mrp, stock.
- Vendors export a JSON catalogue snapshot and share it with buyers (for example, through WhatsApp). Buyers import that file from Profile → Vendor catalogue tools.
- Catalogue changes do not sync automatically. Buyers need the latest file shared by the vendor. Vendor data, buyer imports, carts, orders and bookings remain in each device's localStorage; there is no central database.
- Vendors should export a backup before clearing browser data or changing phones. A payment link or UPI ID is shown on the shop catalogue; payments go directly to the vendor.

## How to run

Just open `index.html` in a browser (or serve the folder):

```bash
# Optional simple server
npx serve .
# or
python3 -m http.server 8080
```

Then open http://localhost:8080 (or the port shown).

No backend required for this prototype – all data is mocked in `js/data.js`.

## Deploy (Cloudflare Pages or Vercel)

### Cloudflare Pages (recommended – matches your existing stack)

```bash
npm install -g wrangler
wrangler pages deploy . --project-name=street-hub
```

Or connect the GitHub repo in the Cloudflare dashboard → Pages → Create project → Connect to Git.

### Vercel

```bash
npx vercel
```

Or import the GitHub repo at vercel.com/new.

## Next steps to production

1. Replace mock data with API (extend your existing Cloudflare D1 + Pages Functions from `neighbourhood-store`).
2. Wire real OTP auth.
3. Add shopkeeper / admin dashboards for the new categories.
4. Multi-shop order routing & status updates.
5. Proper slot calendar for clinics & salons.
6. Image uploads for products & repair photos.

## File structure

```
street-hub/
├── index.html
├── css/style.css
├── js/
│   ├── data.js      # Categories, shops, products, services, venues
│   ├── state.js     # Cart, user, orders (localStorage)
│   ├── ui.js        # Shared helpers
│   ├── home.js
│   ├── shops.js     # Catalogue, services, venues
│   ├── cart.js
│   ├── orders.js
│   └── app.js       # Router + search
└── README.md
```

Built on the interaction patterns of your existing grocery app so the buyer experience feels familiar.
