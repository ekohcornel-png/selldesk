# SellDesk — Mini-Storefront & WhatsApp Order Manager

Turn Instagram, TikTok, and WhatsApp DMs into paid orders with a mobile-first storefront, live inventory, order board, multi-currency pricing (`₦ NGN`, `$ USD`, `£ GBP`, `€ EUR`), instant receipts, and SaaS subscription tiers.

## What's included

- **`index.html`**, **`styles.css`**, **`app.js`** — Zero-build static web app (runs instantly anywhere).
- **`assets/`** — Demo product photography (`tote.jpg`, `mugs.jpg`, `body-oil.jpg`, `sneakers.jpg`, `candle.jpg`, `shirt.jpg`).
- **4 complete views**:
  1. **Storefront**: Branded shop header, live currency switcher, category pills, search, product details, and slide-over bag with WhatsApp order checkout (`wa.me` link + automatic stock deduction).
  2. **Orders**: Revenue/pending/completed KPIs, status filters, quick status updates, one-click WhatsApp buyer follow-up, manual DM order logging, and printable/copyable receipts.
  3. **Products**: Add/edit/delete items, photo URL or local image upload, inline stock stepper, and Free-plan quota enforcement (10 products).
  4. **Settings & Pricing**: Shop profile, WhatsApp number, delivery fee, bank transfer instructions, payment link (Paystack/Flutterwave/Stripe), CSV/JSON export, and Nigeria (`₦`) / Global (`$`) SaaS pricing cards.

## Run locally

```bash
cd /home/antigravity/selldesk
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy for free

Drop the `/home/antigravity/selldesk` folder onto **Netlify Drop**, **Vercel**, or **Cloudflare Pages** — no build step required.

## Turn this MVP into a paid SaaS

1. **Auth & Database**: Connect **Supabase** (Postgres + Auth + Storage) so each vendor gets their own `selldesk.app/<slug>` storefront and orders persist across devices.
2. **Collect Recurring Revenue**:
   - **Nigeria / Africa**: Integrate **Paystack Subscriptions** or **Flutterwave Payment Plans** (`₦6,000/mo` Pro, `₦15,000/mo` Business).
   - **Global (USD/GBP/EUR)**: Integrate **Lemon Squeezy**, **Paddle**, or **Stripe Billing** (`$12/mo` Pro, `$29/mo` Business).
3. **Custom Domains & Notifications**: Add wildcard subdomains (`yourshop.selldesk.app`) and email/WhatsApp Cloud API alerts when a new order arrives.
