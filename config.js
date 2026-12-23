// SellDesk Configuration
// Edit these values with your real contact details and payment/backend keys.
// Do NOT put secret keys (like Paystack sk_live_... or Supabase service_role) in this file!

window.SELLDESK_CONFIG = {
  brandName: 'SellDesk',
  // Your WhatsApp number with country code, digits only (e.g. '2348012345678').
  // Vendor signups from landing.html can be sent directly here on Day 1.
  founderWhatsApp: '2349066861713',
  supportEmail: 'ekohcornel@gmail.com',

  // Optional: Paste a Formspree or Google Apps Script URL to collect signups automatically by email/sheet.
  // Example: 'https://formspree.io/f/xxxxxxxx'
  signupEndpoint: '',

  // Optional (Phase 2): Supabase public keys for multi-vendor accounts & live database.
  supabaseUrl: 'https://jksgwbhoxmctqbuopanp.supabase.co/rest/v1/',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imprc2d3YmhveG1jdHFidW9wYW5wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMDEyMjEsImV4cCI6MjExMzU3NzIyMX0.jkYKfLjlkrZws2V5DE5sDIFFikzqSVL1QuTMJeKjbYg',

  // Optional: Direct Paystack / Lemon Squeezy subscription checkout links.
  paymentLinks: {
    ng: {
      pro: '',      // e.g. 'https://paystack.com/pay/selldesk-pro-monthly'
      business: '', // e.g. 'https://paystack.com/pay/selldesk-business-monthly'
    },
    global: {
      pro: '',      // e.g. 'https://selldesk.lemonsqueezy.com/buy/...'
      business: '', // e.g. 'https://selldesk.lemonsqueezy.com/buy/...'
    },
  },
};
