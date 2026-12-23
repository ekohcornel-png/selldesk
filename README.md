# SellDesk — Mini-Storefront & WhatsApp Order Manager

Turn Instagram, TikTok, and WhatsApp DMs into paid orders with a mobile-first storefront, live inventory, order board, multi-currency pricing (`₦ NGN`, `$ USD`, `£ GBP`, `€ EUR`), instant receipts, vendor signup page, and SaaS subscription backend starter.

## Project Structure

- **`landing.html`** — Marketing & vendor signup page (pricing toggle, FAQ, early-access signup form that sends applications straight to your WhatsApp, optional Formspree/Google Sheet endpoint, and optional Supabase insert).
- **`index.html`**, **`styles.css`**, **`app.js`** — Interactive SellDesk storefront + merchant dashboard demo (`assets/` holds 6 demo product photos).
- **`config.js`** — Public config for your WhatsApp number, support email, signup webhook URL, Supabase public URL/anon key, and Paystack/Lemon Squeezy payment links.
- **`supabase/schema.sql`** — Postgres tables (`vendor_signups`, `stores`, `products`, `orders`), Free-plan 10-product DB quota trigger, RLS security policies, and `product-images` storage bucket.
- **`api/paystack-webhook.js`** — Vercel/Netlify serverless webhook handler verifying `x-paystack-signature` (HMAC SHA-512) and upgrading/downgrading vendor plans in Supabase.
- **`privacy.html` & `terms.html`** — Legal policy templates required for Paystack/Flutterwave/Lemon Squeezy approval.

## Start Onboarding Vendors Today (5 Minutes)

1. Edit **`config.js`** and replace `founderWhatsApp` (`2348000000000`) with your real WhatsApp number (country code + digits) and update `supportEmail`.
2. Commit and push to GitHub — GitHub Pages / Netlify updates automatically.
3. Share **`landing.html`** (`https://ekohcornel-png.github.io/selldesk/landing.html`) with Instagram/TikTok/WhatsApp vendors. Every signup lands directly in your WhatsApp with their shop name, handle, category, and selected plan.
4. *(Optional)* Paste `supabase/schema.sql` into Supabase → SQL Editor, add your `supabaseUrl` & `supabaseAnonKey` into `config.js`, and deploy `api/paystack-webhook.js` on Vercel/Netlify with `PAYSTACK_SECRET_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` environment variables.
