/**
 * SellDesk — Paystack Subscription Webhook Handler (Vercel / Netlify compatible)
 *
 * Required environment variables on your hosting provider:
 *   PAYSTACK_SECRET_KEY       = sk_live_... (or sk_test_... while testing)
 *   SUPABASE_URL              = https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY = eyJ... (SERVER ONLY — never expose in browser!)
 *   PAYSTACK_PLAN_PRO         = PLN_xxxxxxxx (optional plan code mapping)
 *   PAYSTACK_PLAN_BUSINESS    = PLN_yyyyyyyy (optional plan code mapping)
 *
 * How it works:
 *   1. Verifies HMAC SHA-512 signature from `x-paystack-signature` header.
 *   2. Upgrades the vendor's store plan on `charge.success` / `subscription.create`.
 *   3. Downgrades the store to `free` on `subscription.disable`.
 *
 * Pass `store_id` inside Paystack checkout `metadata: { store_id: "<uuid>", plan: "pro" }`.
 */

const crypto = require('crypto');

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  return await new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function updateStorePlan({ storeId, subscriptionCode, patch }) {
  const baseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }

  const filter = storeId
    ? `id=eq.${encodeURIComponent(storeId)}`
    : `paystack_subscription_code=eq.${encodeURIComponent(subscriptionCode)}`;

  const res = await fetch(`${baseUrl}/rest/v1/stores?${filter}`, {
    method: 'PATCH',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      ...patch,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase update failed (${res.status}): ${text}`);
  }
}

function resolvePlanFromEvent(data) {
  const metaPlan = data?.metadata?.plan;
  if (metaPlan === 'pro' || metaPlan === 'business') return metaPlan;

  const planCode = data?.plan?.plan_code || data?.plan_code;
  if (planCode && planCode === process.env.PAYSTACK_PLAN_BUSINESS) return 'business';
  if (planCode && planCode === process.env.PAYSTACK_PLAN_PRO) return 'pro';

  // Fallback by amount in kobo (NGN) if plan code env vars aren't set
  const amount = Number(data?.amount || 0);
  if (amount >= 1500000) return 'business';
  if (amount >= 600000) return 'pro';
  return 'free';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return res.status(500).json({ error: 'PAYSTACK_SECRET_KEY not configured' });
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['x-paystack-signature'];
    const expected = crypto
      .createHmac('sha512', secret)
      .update(rawBody)
      .digest('hex');

    if (!signature || signature.length !== expected.length) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
    const valid = crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expected, 'utf8')
    );
    if (!valid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const event = JSON.parse(rawBody);
    const type = event?.event;
    const data = event?.data || {};
    const storeId = data?.metadata?.store_id || null;
    const subscriptionCode = data?.subscription_code || null;

    if (type === 'charge.success' || type === 'subscription.create') {
      const plan = resolvePlanFromEvent(data);
      const expiresAt = new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString();

      if (storeId || subscriptionCode) {
        await updateStorePlan({
          storeId,
          subscriptionCode,
          patch: {
            plan,
            plan_expires_at: expiresAt,
            paystack_customer_code: data?.customer?.customer_code || undefined,
            paystack_subscription_code: subscriptionCode || undefined,
          },
        });
      }
    } else if (type === 'subscription.disable' || type === 'subscription.not_renew') {
      if (storeId || subscriptionCode) {
        await updateStorePlan({
          storeId,
          subscriptionCode,
          patch: {
            plan: 'free',
          },
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Paystack webhook error:', err);
    return res.status(500).json({ error: 'Webhook handler error' });
  }
};
