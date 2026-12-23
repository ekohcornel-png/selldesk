(() => {
  'use strict';

  const STORAGE_KEY = 'selldesk_state_v1';
  const FREE_PRODUCT_LIMIT = 10;

  // Approximate FX rates relative to NGN for live display switching.
  // Replace with a live FX endpoint in production.
  const CURRENCIES = {
    NGN: { symbol: '₦', label: 'NGN', rateFromNGN: 1, decimals: 0 },
    USD: { symbol: '$', label: 'USD', rateFromNGN: 1 / 1550, decimals: 2 },
    GBP: { symbol: '£', label: 'GBP', rateFromNGN: 1 / 1960, decimals: 2 },
    EUR: { symbol: '€', label: 'EUR', rateFromNGN: 1 / 1680, decimals: 2 },
  };

  const PLANS = [
    {
      id: 'free',
      name: 'Starter',
      tag: 'Free forever',
      ngPrice: '₦0',
      glPrice: '$0',
      period: '/mo',
      features: [
        'Up to 10 products in your catalog',
        'Shareable mobile storefront link',
        'Cart-to-WhatsApp order checkout',
        'Order tracking board & basic receipts',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      tag: 'Most popular',
      featured: true,
      ngPrice: '₦6,000',
      glPrice: '$12',
      period: '/mo',
      features: [
        'Unlimited products & categories',
        'Paystack, Flutterwave & Stripe links',
        'Remove "Powered by SellDesk" badge',
        'CSV exports & branded receipts',
        'Automated low-stock indicators',
      ],
    },
    {
      id: 'business',
      name: 'Business',
      tag: 'For growing teams',
      ngPrice: '₦15,000',
      glPrice: '$29',
      period: '/mo',
      features: [
        'Everything in Pro',
        'Up to 5 staff accounts & roles',
        'Multi-store management',
        'Custom domain (shop.yourbrand.com)',
        'Priority WhatsApp support',
      ],
    },
  ];

  function createDefaultState() {
    return {
      plan: 'free',
      billingRegion: 'NG',
      displayCurrency: 'NGN',
      nextOrderNum: 1044,
      settings: {
        name: 'Lagos Atelier',
        slug: 'lagos-atelier',
        tagline: 'Everyday leather goods, linen essentials & hand-poured home objects. Order in seconds via WhatsApp.',
        whatsapp: '2348012345678',
        handle: '@lagosatelier',
        location: 'Lagos, NG · Worldwide shipping',
        hours: 'Mon–Sat, 9am–7pm',
        baseCurrency: 'NGN',
        deliveryFee: 3500,
        paymentLink: 'https://paystack.com/pay/lagos-atelier',
        bankDetails: 'GTBank · 0123456789 · Lagos Atelier Ltd',
      },
      products: [
        {
          id: 'p1',
          name: 'Cognac Leather Tote',
          category: 'Bags',
          price: 68000,
          compareAt: 82000,
          stock: 7,
          image: 'assets/tote.jpg',
          description: 'Full-grain vegetable-tanned leather tote with reinforced brass rivets and a structured interior laptop sleeve. Fits up to a 15-inch notebook.',
        },
        {
          id: 'p2',
          name: 'Speckled Ceramic Mug Pair',
          category: 'Home',
          price: 22500,
          compareAt: null,
          stock: 14,
          image: 'assets/mugs.jpg',
          description: 'Set of two wheel-thrown matte cream mugs with raw terracotta bases. Dishwasher safe, 320ml capacity each.',
        },
        {
          id: 'p3',
          name: 'Botanical Glow Body Oil',
          category: 'Skincare',
          price: 18000,
          compareAt: 22000,
          stock: 3,
          image: 'assets/body-oil.jpg',
          description: 'Lightweight cold-pressed baobab, sweet almond, and eucalyptus oil blend that leaves skin nourished with a soft natural sheen.',
        },
        {
          id: 'p4',
          name: 'Sand Canvas Low Sneakers',
          category: 'Footwear',
          price: 49500,
          compareAt: null,
          stock: 9,
          image: 'assets/sneakers.jpg',
          description: 'Breathable organic cotton canvas uppers paired with a cushioned gum-free cream sole. Sizes EU 38–45 available on request.',
        },
        {
          id: 'p5',
          name: 'Stoneware Soy Candle',
          category: 'Home',
          price: 16500,
          compareAt: null,
          stock: 12,
          image: 'assets/candle.jpg',
          description: 'Hand-poured 100% soy wax candle scented with cedarwood, bergamot, and warm fig. Up to 45 hours burn time with reusable ash-wood lid.',
        },
        {
          id: 'p6',
          name: 'Relaxed Oat Linen Shirt',
          category: 'Apparel',
          price: 38000,
          compareAt: 45000,
          stock: 5,
          image: 'assets/shirt.jpg',
          description: 'Airy European flax linen button-up tailored for warm climates. Pre-washed for a softly draped finish that improves with every wear.',
        },
      ],
      orders: [
        {
          id: 'SD-1043',
          createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
          customerName: 'Amaka Nwosu',
          customerPhone: '+2348091122334',
          method: 'delivery',
          address: '14 Admiralty Way, Lekki Phase 1, Lagos',
          paymentMethod: 'transfer',
          note: 'Please include gift card.',
          status: 'new',
          currency: 'NGN',
          deliveryFee: 3500,
          items: [
            { productId: 'p1', name: 'Cognac Leather Tote', price: 68000, qty: 1 },
          ],
          subtotal: 68000,
          total: 71500,
        },
        {
          id: 'SD-1042',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          customerName: 'Tunde Bakare',
          customerPhone: '+2348023344556',
          method: 'delivery',
          address: '8 Wuse II Crescent, Abuja',
          paymentMethod: 'transfer',
          note: 'EU 43',
          status: 'paid',
          currency: 'NGN',
          deliveryFee: 3500,
          items: [
            { productId: 'p4', name: 'Sand Canvas Low Sneakers', price: 49500, qty: 1 },
            { productId: 'p5', name: 'Stoneware Soy Candle', price: 16500, qty: 1 },
          ],
          subtotal: 66000,
          total: 69500,
        },
        {
          id: 'SD-1041',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
          customerName: 'Hannah Brooks',
          customerPhone: '+447700900123',
          method: 'delivery',
          address: '22 Stoke Newington Rd, London, UK',
          paymentMethod: 'transfer',
          note: 'DHL express requested',
          status: 'completed',
          currency: 'NGN',
          deliveryFee: 3500,
          items: [
            { productId: 'p2', name: 'Speckled Ceramic Mug Pair', price: 22500, qty: 2 },
            { productId: 'p6', name: 'Relaxed Oat Linen Shirt', price: 38000, qty: 1 },
          ],
          subtotal: 83000,
          total: 86500,
        },
      ],
      cart: [],
    };
  }

  let state = loadState();
  let activeView = 'storefront';
  let storeCategory = 'All';
  let manageCategory = 'All';
  let orderStatusFilter = 'all';
  let uploadedImageData = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        settings: { ...createDefaultState().settings, ...(parsed.settings || {}) },
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage is full — try using smaller images or deleting old items.');
    }
  }

  // ==================== HELPERS ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toNGN(amount, fromCurrency) {
    const meta = CURRENCIES[fromCurrency] || CURRENCIES.NGN;
    return amount / meta.rateFromNGN;
  }

  function formatMoney(amountInBase, forceCurrency = null, sourceCurrency = null) {
    const src = sourceCurrency || state.settings.baseCurrency || 'NGN';
    const target = forceCurrency || state.displayCurrency || src;
    const meta = CURRENCIES[target] || CURRENCIES.NGN;
    let value = Number(amountInBase) || 0;
    if (src !== target) {
      value = toNGN(value, src) * meta.rateFromNGN;
    }
    return `${meta.symbol}${value.toLocaleString(undefined, {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    })}`;
  }

  function sanitizePhone(phone) {
    return String(phone || '').replace(/[^\d]/g, '');
  }

  function getInitials(name) {
    const words = String(name || 'SD').trim().split(/\s+/);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return words[0].slice(0, 2).toUpperCase();
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function showToast(msg) {
    const toast = $('#toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  async function copyText(text, successMsg = 'Copied to clipboard') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  function getCategories() {
    const set = new Set(state.products.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }

  function getShopUrl() {
    return `https://selldesk.app/${state.settings.slug || 'my-shop'}`;
  }

  // ==================== NAVIGATION ====================
  function switchView(view) {
    activeView = view;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    $$('.nav-btn, .m-nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === 'orders') renderOrders();
    if (view === 'products') renderProductsTable();
    if (view === 'settings') renderSettings();
    if (view === 'storefront') renderStorefront();
  }

  function updateGlobalChrome() {
    const pendingCount = state.orders.filter((o) => o.status === 'new').length;
    const badge = $('#pending-orders-badge');
    const mBadge = $('#m-pending-badge');
    badge.textContent = pendingCount;
    mBadge.textContent = pendingCount;
    badge.classList.toggle('empty', pendingCount === 0);
    mBadge.classList.toggle('empty', pendingCount === 0);

    const bagCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    $('#cart-count').textContent = bagCount;

    $('#currency-select').value = state.displayCurrency;
    const planBtn = $('#header-plan-btn');
    if (state.plan === 'free') {
      planBtn.textContent = 'Free Plan · Upgrade';
      planBtn.classList.remove('pro');
    } else if (state.plan === 'pro') {
      planBtn.textContent = 'Pro Plan';
      planBtn.classList.add('pro');
    } else {
      planBtn.textContent = 'Business Plan';
      planBtn.classList.add('pro');
    }

    const powered = $('#store-footer-badge');
    powered.classList.toggle('hidden', state.plan !== 'free');
  }

  // ==================== VIEW 1: STOREFRONT ====================
  function renderStorefront() {
    const s = state.settings;
    $('#store-monogram').textContent = getInitials(s.name);
    $('#store-display-name').textContent = s.name;
    $('#store-display-tagline').textContent = s.tagline;
    $('#store-display-location').textContent = s.location;
    $('#store-display-handle').textContent = s.handle;
    $('#store-display-hours').textContent = s.hours;

    const cats = getCategories();
    if (!cats.includes(storeCategory)) storeCategory = 'All';
    $('#store-category-pills').innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="pill-btn ${cat === storeCategory ? 'active' : ''}" data-store-cat="${esc(cat)}">${esc(cat)}</button>`
      )
      .join('');

    const q = ($('#store-search').value || '').trim().toLowerCase();
    const filtered = state.products.filter((p) => {
      const catOk = storeCategory === 'All' || p.category === storeCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return catOk && qOk;
    });

    const grid = $('#store-product-grid');
    $('#store-empty-state').classList.toggle('hidden', filtered.length > 0);
    grid.classList.toggle('hidden', filtered.length === 0);

    grid.innerHTML = filtered
      .map((p) => {
        const isOut = p.stock <= 0;
        const isLow = p.stock > 0 && p.stock <= 4;
        const hasSale = p.compareAt && p.compareAt > p.price;
        const discountPct = hasSale ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0;

        return `
          <article class="product-card">
            <div class="product-media" data-detail-id="${esc(p.id)}">
              <img src="${esc(p.image || 'assets/tote.jpg')}" alt="${esc(p.name)}" loading="lazy" />
              ${
                isOut
                  ? '<span class="stock-tag out">Sold out</span>'
                  : isLow
                    ? `<span class="stock-tag low">Only ${p.stock} left</span>`
                    : `<span class="stock-tag">In stock</span>`
              }
              ${hasSale ? `<span class="sale-tag">-${discountPct}%</span>` : ''}
            </div>
            <div class="product-body">
              <span class="product-cat">${esc(p.category)}</span>
              <h3 class="product-title" data-detail-id="${esc(p.id)}">${esc(p.name)}</h3>
              <p class="product-desc-short">${esc(p.description)}</p>
              <div class="product-foot">
                <div class="price-block">
                  <span class="price-current">${esc(formatMoney(p.price))}</span>
                  ${hasSale ? `<span class="price-compare">${esc(formatMoney(p.compareAt))}</span>` : ''}
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-add-id="${esc(p.id)}" ${isOut ? 'disabled' : ''}>
                  ${isOut ? 'Sold out' : '+ Add'}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openProductDetail(id) {
    const p = state.products.find((x) => x.id === id);
    if (!p) return;
    const isOut = p.stock <= 0;
    const hasSale = p.compareAt && p.compareAt > p.price;
    $('#product-detail-content').innerHTML = `
      <div class="detail-grid">
        <img src="${esc(p.image || 'assets/tote.jpg')}" alt="${esc(p.name)}" />
        <div class="detail-info">
          <span class="product-cat">${esc(p.category)}</span>
          <h3>${esc(p.name)}</h3>
          <div class="detail-price">
            <span>${esc(formatMoney(p.price))}</span>
            ${hasSale ? `<span class="price-compare">${esc(formatMoney(p.compareAt))}</span>` : ''}
          </div>
          <span class="order-sub">${isOut ? 'Currently out of stock' : `${p.stock} available in stock`}</span>
          <p class="detail-desc">${esc(p.description || 'Quality handcrafted item ready for dispatch.')}</p>
          <button type="button" class="btn btn-primary btn-lg btn-block" id="detail-add-btn" ${isOut ? 'disabled' : ''}>
            ${isOut ? 'Sold out' : 'Add to bag'}
          </button>
          <a class="btn btn-secondary btn-block" target="_blank" rel="noopener"
            href="https://wa.me/${sanitizePhone(state.settings.whatsapp)}?text=${encodeURIComponent(`Hi ${state.settings.name}! I'm interested in *${p.name}* (${formatMoney(p.price)}). Is it available?`)}">
            Ask about this on WhatsApp
          </a>
        </div>
      </div>
    `;
    const addBtn = $('#detail-add-btn');
    if (addBtn && !isOut) {
      addBtn.addEventListener('click', () => {
        addToCart(p.id);
        closeModal('product-detail-modal');
        openCart();
      });
    }
    openModal('product-detail-modal');
  }

  // ==================== CART & CHECKOUT ====================
  function addToCart(productId) {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;
    const existing = state.cart.find((c) => c.productId === productId);
    if (existing) {
      if (existing.qty >= product.stock) {
        showToast(`Only ${product.stock} in stock.`);
        return;
      }
      existing.qty += 1;
    } else {
      state.cart.push({ productId, qty: 1 });
    }
    saveState();
    updateGlobalChrome();
    showToast(`Added "${product.name}" to bag`);
  }

  function updateCartQty(productId, delta) {
    const idx = state.cart.findIndex((c) => c.productId === productId);
    if (idx === -1) return;
    const product = state.products.find((p) => p.id === productId);
    const nextQty = state.cart[idx].qty + delta;
    if (nextQty <= 0) {
      state.cart.splice(idx, 1);
    } else if (product && nextQty > product.stock) {
      showToast(`Only ${product.stock} left in stock.`);
      return;
    } else {
      state.cart[idx].qty = nextQty;
    }
    saveState();
    updateGlobalChrome();
    renderCart();
  }

  function getCartTotals() {
    let subtotal = 0;
    const detailed = state.cart
      .map((item) => {
        const p = state.products.find((x) => x.id === item.productId);
        if (!p) return null;
        const line = p.price * item.qty;
        subtotal += line;
        return { ...item, product: p, line };
      })
      .filter(Boolean);
    const method = $('#co-method').value || 'delivery';
    const deliveryFee = detailed.length > 0 && method === 'delivery' ? Number(state.settings.deliveryFee || 0) : 0;
    return { detailed, subtotal, deliveryFee, total: subtotal + deliveryFee };
  }

  function renderCart() {
    const container = $('#cart-items-container');
    const form = $('#checkout-form');
    const { detailed, subtotal, deliveryFee, total } = getCartTotals();

    if (detailed.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <p><strong>Your bag is empty</strong></p>
          <p class="muted-sm">Browse products and tap "+ Add" to start an order.</p>
        </div>
      `;
      form.classList.add('hidden');
      return;
    }

    form.classList.remove('hidden');
    container.innerHTML = detailed
      .map(
        (item) => `
          <div class="cart-item">
            <img src="${esc(item.product.image || 'assets/tote.jpg')}" alt="${esc(item.product.name)}" />
            <div>
              <div class="cart-item-title">${esc(item.product.name)}</div>
              <div class="cart-item-price">${esc(formatMoney(item.product.price))}</div>
              <div class="qty-control">
                <button type="button" data-cart-dec="${esc(item.productId)}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${esc(item.productId)}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700;font-size:13.5px">${esc(formatMoney(item.line))}</div>
              <button type="button" class="btn-danger-ghost btn btn-sm" data-cart-rm="${esc(item.productId)}" style="padding:3px 6px;margin-top:6px;font-size:12px">Remove</button>
            </div>
          </div>
        `
      )
      .join('');

    $('#co-address-wrap').classList.toggle('hidden', $('#co-method').value === 'pickup');
    $('#checkout-summary').innerHTML = `
      <div class="summary-row"><span>Subtotal</span><span>${esc(formatMoney(subtotal))}</span></div>
      <div class="summary-row"><span>${$('#co-method').value === 'pickup' ? 'Pickup' : 'Delivery fee'}</span><span>${deliveryFee === 0 ? 'Free' : esc(formatMoney(deliveryFee))}</span></div>
      <div class="summary-row total"><span>Total</span><span>${esc(formatMoney(total))}</span></div>
    `;
  }

  function openCart() {
    renderCart();
    $('#cart-overlay').classList.remove('hidden');
    $('#cart-drawer').classList.remove('hidden');
  }

  function closeCart() {
    $('#cart-overlay').classList.add('hidden');
    $('#cart-drawer').classList.add('hidden');
  }

  function buildWhatsAppOrderMessage(order) {
    const lines = [
      `Hello ${state.settings.name}! I'd like to place order *${order.id}*:`,
      '',
      ...order.items.map((it) => `• ${it.qty}× ${it.name} — ${formatMoney(it.price * it.qty, order.currency, order.currency)}`),
      '',
      `Subtotal: ${formatMoney(order.subtotal, order.currency, order.currency)}`,
      `Delivery: ${order.deliveryFee === 0 ? 'Free (Pickup)' : formatMoney(order.deliveryFee, order.currency, order.currency)}`,
      `*Total: ${formatMoney(order.total, order.currency, order.currency)}*`,
      '',
      `Name: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Method: ${order.method === 'pickup' ? 'Store Pickup' : `Delivery (${order.address || 'TBD'})`}`,
      order.note ? `Note: ${order.note}` : null,
      '',
      `Payment: ${order.paymentMethod === 'transfer' ? 'Bank transfer / Payment link' : 'Confirm on WhatsApp'}`,
    ].filter((l) => l !== null);
    return lines.join('\n');
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    const { detailed, subtotal, deliveryFee, total } = getCartTotals();
    if (detailed.length === 0) return;

    const name = $('#co-name').value.trim();
    const phone = $('#co-phone').value.trim();
    const method = $('#co-method').value;
    const address = $('#co-address').value.trim();
    const paymentMethod = $('#co-payment').value;
    const note = $('#co-note').value.trim();

    if (method === 'delivery' && !address) {
      showToast('Please enter a delivery address.');
      $('#co-address').focus();
      return;
    }

    const orderId = `SD-${state.nextOrderNum++}`;
    const order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: name,
      customerPhone: phone,
      method,
      address: method === 'pickup' ? 'Store Pickup' : address,
      paymentMethod,
      note,
      status: 'new',
      currency: state.settings.baseCurrency || 'NGN',
      deliveryFee,
      items: detailed.map((d) => ({
        productId: d.product.id,
        name: d.product.name,
        price: d.product.price,
        qty: d.qty,
      })),
      subtotal,
      total,
    };

    // Deduct stock immediately
    detailed.forEach((d) => {
      const p = state.products.find((x) => x.id === d.product.id);
      if (p) p.stock = Math.max(0, p.stock - d.qty);
    });

    state.orders.unshift(order);
    state.cart = [];
    saveState();
    updateGlobalChrome();
    renderStorefront();
    closeCart();
    e.target.reset();
    showToast(`Order ${order.id} created!`);
    openReceiptModal(order, true);
  }

  // ==================== RECEIPT MODAL ====================
  function openReceiptModal(order, isNewCheckout = false) {
    const s = state.settings;
    $('#receipt-modal-title').textContent = isNewCheckout ? `Order Confirmed · ${order.id}` : `Receipt · ${order.id}`;
    const waMessage = buildWhatsAppOrderMessage(order);
    const waHref = `https://wa.me/${sanitizePhone(s.whatsapp)}?text=${encodeURIComponent(waMessage)}`;

    $('#receipt-content').innerHTML = `
      <div class="receipt-paper">
        <div class="receipt-brand">
          <h4>${esc(s.name)}</h4>
          <div class="order-sub">${esc(s.handle)} · ${esc(s.location)}</div>
        </div>
        <div class="receipt-meta">
          <div class="receipt-line"><span>Order ID</span><strong>${esc(order.id)}</strong></div>
          <div class="receipt-line"><span>Date</span><span>${esc(formatDate(order.createdAt))}</span></div>
          <div class="receipt-line"><span>Customer</span><span>${esc(order.customerName)}</span></div>
          <div class="receipt-line"><span>Phone</span><span>${esc(order.customerPhone)}</span></div>
          <div class="receipt-line"><span>Fulfillment</span><span>${esc(order.method === 'pickup' ? 'Store Pickup' : order.address)}</span></div>
          <div class="receipt-line"><span>Status</span><span class="status-badge status-${esc(order.status)}">${esc(order.status)}</span></div>
        </div>
        <div class="receipt-items">
          ${order.items
            .map(
              (it) => `
                <div class="receipt-line">
                  <span>${it.qty}× ${esc(it.name)}</span>
                  <span>${esc(formatMoney(it.price * it.qty, null, order.currency))}</span>
                </div>
              `
            )
            .join('')}
        </div>
        <div class="receipt-line muted-sm" style="margin-bottom:4px">
          <span>Subtotal</span><span>${esc(formatMoney(order.subtotal, null, order.currency))}</span>
        </div>
        <div class="receipt-line muted-sm" style="margin-bottom:8px">
          <span>Delivery</span><span>${order.deliveryFee === 0 ? 'Free' : esc(formatMoney(order.deliveryFee, null, order.currency))}</span>
        </div>
        <div class="receipt-line" style="font-size:16px;font-weight:700">
          <span>Total</span><span>${esc(formatMoney(order.total, null, order.currency))}</span>
        </div>
        ${
          s.bankDetails || s.paymentLink
            ? `
          <div class="receipt-pay-box">
            <strong>Payment details</strong>
            ${s.bankDetails ? `<div style="margin-top:4px">${esc(s.bankDetails)}</div>` : ''}
            ${s.paymentLink ? `<div style="margin-top:6px"><a href="${esc(s.paymentLink)}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Pay online →</a></div>` : ''}
          </div>
        `
            : ''
        }
        ${order.note ? `<div class="order-sub">Note: ${esc(order.note)}</div>` : ''}
      </div>

      <div class="receipt-actions no-print">
        <a class="btn btn-primary btn-block" href="${waHref}" target="_blank" rel="noopener">
          ${isNewCheckout ? 'Send Order on WhatsApp' : 'Send Receipt on WhatsApp'}
        </a>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button type="button" class="btn btn-secondary" id="copy-receipt-btn">Copy message</button>
          <button type="button" class="btn btn-secondary" id="print-receipt-btn">Print / PDF</button>
        </div>
      </div>
    `;

    $('#copy-receipt-btn').addEventListener('click', () => copyText(waMessage, 'Order message copied'));
    $('#print-receipt-btn').addEventListener('click', () => window.print());
    openModal('receipt-modal');
  }

  // ==================== VIEW 2: ORDERS ====================
  function renderOrders() {
    const paidStatuses = new Set(['paid', 'dispatched', 'completed']);
    const revenue = state.orders
      .filter((o) => paidStatuses.has(o.status))
      .reduce((sum, o) => sum + toNGN(o.total, o.currency || state.settings.baseCurrency), 0);
    const pending = state.orders.filter((o) => o.status === 'new').length;
    const active = state.orders.filter((o) => o.status === 'paid' || o.status === 'dispatched').length;
    const completed = state.orders.filter((o) => o.status === 'completed').length;

    $('#kpi-revenue').textContent = formatMoney(revenue, null, 'NGN');
    $('#kpi-pending').textContent = pending;
    $('#kpi-active').textContent = active;
    $('#kpi-completed').textContent = completed;

    const statuses = [
      { id: 'all', label: 'All' },
      { id: 'new', label: 'New' },
      { id: 'paid', label: 'Paid' },
      { id: 'dispatched', label: 'Dispatched' },
      { id: 'completed', label: 'Completed' },
      { id: 'cancelled', label: 'Cancelled' },
    ];
    $('#order-status-tabs').innerHTML = statuses
      .map(
        (st) =>
          `<button type="button" class="pill-btn ${orderStatusFilter === st.id ? 'active' : ''}" data-order-filter="${st.id}">${st.label}</button>`
      )
      .join('');

    const q = ($('#order-search').value || '').trim().toLowerCase();
    const list = state.orders.filter((o) => {
      const stOk = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const qOk =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q);
      return stOk && qOk;
    });

    const el = $('#orders-list');
    $('#orders-empty-state').classList.toggle('hidden', list.length > 0);
    el.classList.toggle('hidden', list.length === 0);

    el.innerHTML = list
      .map((o) => {
        const summary = o.items.map((it) => `${it.qty}× ${it.name}`).join(', ');
        const followUpMsg = `Hi ${o.customerName}, quick update on your ${state.settings.name} order *${o.id}* (${formatMoney(o.total, o.currency, o.currency)}) — current status: *${o.status.toUpperCase()}*.`;
        const waBuyer = `https://wa.me/${sanitizePhone(o.customerPhone)}?text=${encodeURIComponent(followUpMsg)}`;
        return `
          <div class="order-card">
            <div>
              <div class="order-top">
                <span class="order-id">${esc(o.id)}</span>
                <span class="status-badge status-${esc(o.status)}">${esc(o.status)}</span>
                <span class="order-sub">${esc(formatDate(o.createdAt))}</span>
              </div>
              <div class="order-customer">${esc(o.customerName)}</div>
              <div class="order-sub">${esc(o.customerPhone)} · ${esc(o.method === 'pickup' ? 'Pickup' : o.address)}</div>
            </div>
            <div class="order-items-col">
              <div>${esc(summary)}</div>
              <div class="order-total">${esc(formatMoney(o.total, null, o.currency))}</div>
            </div>
            <div class="order-controls">
              <select class="status-select" data-order-status="${esc(o.id)}" aria-label="Change status for ${esc(o.id)}">
                ${['new', 'paid', 'dispatched', 'completed', 'cancelled']
                  .map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st[0].toUpperCase() + st.slice(1)}</option>`)
                  .join('')}
              </select>
              <a class="btn btn-secondary btn-sm" href="${waBuyer}" target="_blank" rel="noopener">WhatsApp</a>
              <button type="button" class="btn btn-secondary btn-sm" data-view-receipt="${esc(o.id)}">Receipt</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openManualOrderModal() {
    if (state.products.length === 0) {
      showToast('Add a product first before logging an order.');
      return;
    }
    $('#mo-product').innerHTML = state.products
      .map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(formatMoney(p.price))})</option>`)
      .join('');
    $('#manual-order-form').reset();
    openModal('manual-order-modal');
  }

  function handleManualOrderSubmit(e) {
    e.preventDefault();
    const product = state.products.find((p) => p.id === $('#mo-product').value);
    if (!product) return;
    const qty = Math.max(1, parseInt($('#mo-qty').value, 10) || 1);
    const method = $('#mo-method').value;
    const deliveryFee = method === 'delivery' ? Number(state.settings.deliveryFee || 0) : 0;
    const subtotal = product.price * qty;

    const order = {
      id: `SD-${state.nextOrderNum++}`,
      createdAt: new Date().toISOString(),
      customerName: $('#mo-customer').value.trim(),
      customerPhone: $('#mo-phone').value.trim(),
      method,
      address: $('#mo-address').value.trim() || (method === 'pickup' ? 'Store Pickup' : 'To be confirmed'),
      paymentMethod: 'transfer',
      note: 'Logged manually',
      status: $('#mo-status').value,
      currency: state.settings.baseCurrency || 'NGN',
      deliveryFee,
      items: [{ productId: product.id, name: product.name, price: product.price, qty }],
      subtotal,
      total: subtotal + deliveryFee,
    };

    product.stock = Math.max(0, product.stock - qty);
    state.orders.unshift(order);
    saveState();
    updateGlobalChrome();
    renderOrders();
    renderStorefront();
    closeModal('manual-order-modal');
    showToast(`Logged order ${order.id}`);
  }

  // ==================== VIEW 3: PRODUCTS ====================
  function renderProductsTable() {
    const count = state.products.length;
    const isFree = state.plan === 'free';
    const quotaText = isFree ? `${count} / ${FREE_PRODUCT_LIMIT} free products` : `${count} products · Unlimited`;
    const pct = isFree ? Math.min(100, (count / FREE_PRODUCT_LIMIT) * 100) : 100;
    $('#product-quota-text').textContent = quotaText;
    $('#product-quota-fill').style.width = `${pct}%`;

    const cats = getCategories();
    if (!cats.includes(manageCategory)) manageCategory = 'All';
    $('#manage-category-pills').innerHTML = cats
      .map(
        (cat) =>
          `<button type="button" class="pill-btn ${cat === manageCategory ? 'active' : ''}" data-manage-cat="${esc(cat)}">${esc(cat)}</button>`
      )
      .join('');

    const q = ($('#manage-search').value || '').trim().toLowerCase();
    const list = state.products.filter((p) => {
      const catOk = manageCategory === 'All' || p.category === manageCategory;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    $('#products-table').classList.toggle('hidden', list.length === 0);
    $('#manage-empty-state').classList.toggle('hidden', list.length > 0);

    $('#products-tbody').innerHTML = list
      .map((p) => {
        const badge =
          p.stock <= 0
            ? '<span class="status-badge status-cancelled">Out of stock</span>'
            : p.stock <= 4
              ? '<span class="status-badge status-new">Low stock</span>'
              : '<span class="status-badge status-completed">Active</span>';
        return `
          <tr>
            <td>
              <div class="prod-cell">
                <img class="prod-thumb" src="${esc(p.image || 'assets/tote.jpg')}" alt="${esc(p.name)}" />
                <div>
                  <div style="font-weight:600">${esc(p.name)}</div>
                  <div class="order-sub">${esc((p.description || '').slice(0, 48))}${(p.description || '').length > 48 ? '…' : ''}</div>
                </div>
              </div>
            </td>
            <td>${esc(p.category)}</td>
            <td style="font-weight:700;font-variant-numeric:tabular-nums">${esc(formatMoney(p.price))}</td>
            <td>
              <div class="stock-stepper">
                <button type="button" data-stock-dec="${esc(p.id)}" aria-label="Decrease stock">−</button>
                <span>${p.stock}</span>
                <button type="button" data-stock-inc="${esc(p.id)}" aria-label="Increase stock">+</button>
              </div>
            </td>
            <td>${badge}</td>
            <td class="text-right">
              <div class="row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-edit-prod="${esc(p.id)}">Edit</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-del-prod="${esc(p.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openProductForm(product = null) {
    if (!product && state.plan === 'free' && state.products.length >= FREE_PRODUCT_LIMIT) {
      showToast('Free plan allows up to 10 products. Upgrade to Pro for unlimited!');
      switchView('settings');
      $('#pricing-section').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    uploadedImageData = null;
    $('#product-form').reset();
    $('#pf-currency-label').textContent = (CURRENCIES[state.settings.baseCurrency] || CURRENCIES.NGN).symbol;
    if (product) {
      $('#product-form-title').textContent = 'Edit Product';
      $('#pf-id').value = product.id;
      $('#pf-name').value = product.name;
      $('#pf-category').value = product.category;
      $('#pf-stock').value = product.stock;
      $('#pf-price').value = product.price;
      $('#pf-compare').value = product.compareAt || '';
      $('#pf-desc').value = product.description || '';
      $('#pf-image-url').value = product.image && !product.image.startsWith('data:') ? product.image : '';
    } else {
      $('#product-form-title').textContent = 'Add Product';
      $('#pf-id').value = '';
    }
    openModal('product-form-modal');
  }

  function handleProductFormSubmit(e) {
    e.preventDefault();
    const id = $('#pf-id').value;
    const existing = id ? state.products.find((p) => p.id === id) : null;
    const compareRaw = $('#pf-compare').value.trim();
    const imgUrl = $('#pf-image-url').value.trim();

    const data = {
      name: $('#pf-name').value.trim(),
      category: $('#pf-category').value.trim() || 'General',
      stock: Math.max(0, parseInt($('#pf-stock').value, 10) || 0),
      price: Math.max(0, parseFloat($('#pf-price').value) || 0),
      compareAt: compareRaw ? Math.max(0, parseFloat(compareRaw) || 0) : null,
      description: $('#pf-desc').value.trim(),
      image: uploadedImageData || imgUrl || (existing ? existing.image : 'assets/tote.jpg'),
    };

    if (existing) {
      Object.assign(existing, data);
      showToast('Product updated');
    } else {
      state.products.unshift({ id: 'p' + Date.now(), ...data });
      showToast('Product added to storefront');
    }

    saveState();
    renderProductsTable();
    renderStorefront();
    closeModal('product-form-modal');
  }

  // ==================== VIEW 4: SETTINGS & PRICING ====================
  function renderSettings() {
    const s = state.settings;
    $('#set-store-name').value = s.name;
    $('#set-store-slug').value = s.slug;
    $('#set-tagline').value = s.tagline;
    $('#set-whatsapp').value = s.whatsapp;
    $('#set-handle').value = s.handle;
    $('#set-location').value = s.location;
    $('#set-hours').value = s.hours;
    $('#set-base-currency').value = s.baseCurrency || 'NGN';
    $('#set-delivery-fee').value = s.deliveryFee;
    $('#set-payment-link').value = s.paymentLink;
    $('#set-bank-details').value = s.bankDetails;
    $('#slug-preview').textContent = `selldesk.app/${s.slug}`;
    $('#share-url-display').textContent = getShopUrl();

    $('#region-ng').classList.toggle('active', state.billingRegion === 'NG');
    $('#region-gl').classList.toggle('active', state.billingRegion === 'GL');

    $('#pricing-grid').innerHTML = PLANS.map((plan) => {
      const price = state.billingRegion === 'NG' ? plan.ngPrice : plan.glPrice;
      const isCurrent = state.plan === plan.id;
      return `
        <div class="plan-card ${plan.featured ? 'featured' : ''}">
          <div class="plan-top">
            <span class="plan-name">${esc(plan.name)}</span>
            <span class="plan-tag">${esc(plan.tag)}</span>
          </div>
          <div class="plan-price">${esc(price)}<span>${esc(plan.period)}</span></div>
          <ul class="plan-features">
            ${plan.features.map((f) => `<li>${esc(f)}</li>`).join('')}
          </ul>
          <button type="button" class="btn ${isCurrent ? 'btn-secondary' : 'btn-primary'} btn-block" data-select-plan="${plan.id}" ${isCurrent ? 'disabled' : ''}>
            ${isCurrent ? 'Current plan' : `Switch to ${plan.name} (demo)`}
          </button>
        </div>
      `;
    }).join('');
  }

  function handleSettingsSubmit(e) {
    e.preventDefault();
    const rawSlug = $('#set-store-slug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    state.settings = {
      name: $('#set-store-name').value.trim(),
      slug: rawSlug || 'my-shop',
      tagline: $('#set-tagline').value.trim(),
      whatsapp: $('#set-whatsapp').value.trim(),
      handle: $('#set-handle').value.trim(),
      location: $('#set-location').value.trim(),
      hours: $('#set-hours').value.trim(),
      baseCurrency: $('#set-base-currency').value,
      deliveryFee: Math.max(0, parseFloat($('#set-delivery-fee').value) || 0),
      paymentLink: $('#set-payment-link').value.trim(),
      bankDetails: $('#set-bank-details').value.trim(),
    };
    saveState();
    renderSettings();
    renderStorefront();
    showToast('Store settings saved');
  }

  // ==================== EXPORTS ====================
  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportOrdersCSV() {
    const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Method', 'Address', 'Status', 'Currency', 'Subtotal', 'Delivery', 'Total', 'Items'];
    const rows = state.orders.map((o) => [
      o.id,
      o.createdAt,
      o.customerName,
      o.customerPhone,
      o.method,
      o.address,
      o.status,
      o.currency,
      o.subtotal,
      o.deliveryFee,
      o.total,
      o.items.map((it) => `${it.qty}x ${it.name}`).join(' | '),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadFile(`selldesk-orders-${state.settings.slug}.csv`, csv, 'text/csv;charset=utf-8;');
    showToast('Orders CSV exported');
  }

  function exportBackupJSON() {
    downloadFile(`selldesk-backup-${state.settings.slug}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Backup JSON exported');
  }

  // ==================== MODAL HELPERS ====================
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Navigation
    $$('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    $('#brand-home').addEventListener('click', () => switchView('storefront'));
    $('#header-plan-btn').addEventListener('click', () => {
      switchView('settings');
      setTimeout(() => $('#pricing-section').scrollIntoView({ behavior: 'smooth' }), 80);
    });
    $('#orders-go-store').addEventListener('click', () => switchView('storefront'));

    // Currency switcher
    $('#currency-select').addEventListener('change', (e) => {
      state.displayCurrency = e.target.value;
      saveState();
      renderStorefront();
      if (activeView === 'orders') renderOrders();
      if (activeView === 'products') renderProductsTable();
      if (!$('#cart-drawer').classList.contains('hidden')) renderCart();
    });

    // Storefront actions
    $('#copy-store-link-btn').addEventListener('click', () => copyText(getShopUrl(), 'Shop link copied!'));
    $('#preview-whatsapp-btn').addEventListener('click', () => {
      const href = `https://wa.me/${sanitizePhone(state.settings.whatsapp)}?text=${encodeURIComponent(`Hi ${state.settings.name}! I'm browsing your SellDesk shop.`)}`;
      window.open(href, '_blank', 'noopener');
    });
    $('#store-search').addEventListener('input', renderStorefront);
    $('#store-reset-filters').addEventListener('click', () => {
      storeCategory = 'All';
      $('#store-search').value = '';
      renderStorefront();
    });

    $('#store-category-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-store-cat]');
      if (!btn) return;
      storeCategory = btn.dataset.storeCat;
      renderStorefront();
    });

    $('#store-product-grid').addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-id]');
      if (addBtn) {
        addToCart(addBtn.dataset.addId);
        return;
      }
      const det = e.target.closest('[data-detail-id]');
      if (det) openProductDetail(det.dataset.detailId);
    });

    // Cart drawer
    $('#open-cart-btn').addEventListener('click', openCart);
    $('#close-cart-btn').addEventListener('click', closeCart);
    $('#cart-overlay').addEventListener('click', closeCart);
    $('#co-method').addEventListener('change', renderCart);
    $('#checkout-form').addEventListener('submit', handleCheckoutSubmit);
    $('#cart-items-container').addEventListener('click', (e) => {
      const inc = e.target.closest('[data-cart-inc]');
      const dec = e.target.closest('[data-cart-dec]');
      const rm = e.target.closest('[data-cart-rm]');
      if (inc) updateCartQty(inc.dataset.cartInc, 1);
      if (dec) updateCartQty(dec.dataset.cartDec, -1);
      if (rm) {
        state.cart = state.cart.filter((c) => c.productId !== rm.dataset.cartRm);
        saveState();
        updateGlobalChrome();
        renderCart();
      }
    });

    // Orders view
    $('#order-search').addEventListener('input', renderOrders);
    $('#order-status-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-order-filter]');
      if (!btn) return;
      orderStatusFilter = btn.dataset.orderFilter;
      renderOrders();
    });
    $('#orders-list').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-order-status]');
      if (!sel) return;
      const order = state.orders.find((o) => o.id === sel.dataset.orderStatus);
      if (!order) return;
      order.status = sel.value;
      saveState();
      updateGlobalChrome();
      renderOrders();
      showToast(`Order ${order.id} marked ${order.status}`);
    });
    $('#orders-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view-receipt]');
      if (!btn) return;
      const order = state.orders.find((o) => o.id === btn.dataset.viewReceipt);
      if (order) openReceiptModal(order, false);
    });
    $('#new-manual-order-btn').addEventListener('click', openManualOrderModal);
    $('#manual-order-form').addEventListener('submit', handleManualOrderSubmit);
    $('#export-csv-btn').addEventListener('click', exportOrdersCSV);

    // Products view
    $('#add-product-btn').addEventListener('click', () => openProductForm(null));
    $('#manage-search').addEventListener('input', renderProductsTable);
    $('#manage-category-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-manage-cat]');
      if (!btn) return;
      manageCategory = btn.dataset.manageCat;
      renderProductsTable();
    });
    $('#products-tbody').addEventListener('click', (e) => {
      const inc = e.target.closest('[data-stock-inc]');
      const dec = e.target.closest('[data-stock-dec]');
      const edit = e.target.closest('[data-edit-prod]');
      const del = e.target.closest('[data-del-prod]');
      if (inc) {
        const p = state.products.find((x) => x.id === inc.dataset.stockInc);
        if (p) { p.stock += 1; saveState(); renderProductsTable(); renderStorefront(); }
      }
      if (dec) {
        const p = state.products.find((x) => x.id === dec.dataset.stockDec);
        if (p) { p.stock = Math.max(0, p.stock - 1); saveState(); renderProductsTable(); renderStorefront(); }
      }
      if (edit) {
        const p = state.products.find((x) => x.id === edit.dataset.editProd);
        if (p) openProductForm(p);
      }
      if (del) {
        const p = state.products.find((x) => x.id === del.dataset.delProd);
        if (!p) return;
        state.products = state.products.filter((x) => x.id !== p.id);
        state.cart = state.cart.filter((c) => c.productId !== p.id);
        saveState();
        updateGlobalChrome();
        renderProductsTable();
        renderStorefront();
        showToast(`Deleted "${p.name}"`);
      }
    });
    $('#product-form').addEventListener('submit', handleProductFormSubmit);
    $('#pf-image-file').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedImageData = reader.result;
        showToast('Photo ready — click Save Product');
      };
      reader.readAsDataURL(file);
    });

    // Settings & pricing
    $('#settings-form').addEventListener('submit', handleSettingsSubmit);
    $('#reset-demo-btn').addEventListener('click', () => {
      state = createDefaultState();
      saveState();
      updateGlobalChrome();
      renderSettings();
      renderStorefront();
      renderOrders();
      renderProductsTable();
      showToast('Demo data restored');
    });
    $('#copy-url-settings-btn').addEventListener('click', () => copyText(getShopUrl(), 'Store URL copied!'));
    $('#copy-bio-btn').addEventListener('click', () =>
      copyText(`${state.settings.name} · Shop catalog & instant WhatsApp orders: ${getShopUrl()}`, 'Bio snippet copied!')
    );
    $('#copy-broadcast-btn').addEventListener('click', () =>
      copyText(`✨ New drops are live at ${state.settings.name}! Browse prices, stock & order in 30 seconds: ${getShopUrl()}`, 'Status text copied!')
    );
    $('#export-json-btn').addEventListener('click', exportBackupJSON);
    $('#export-csv-settings-btn').addEventListener('click', exportOrdersCSV);

    $('#region-ng').addEventListener('click', () => { state.billingRegion = 'NG'; saveState(); renderSettings(); });
    $('#region-gl').addEventListener('click', () => { state.billingRegion = 'GL'; saveState(); renderSettings(); });
    $('#pricing-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-plan]');
      if (!btn) return;
      state.plan = btn.dataset.selectPlan;
      saveState();
      updateGlobalChrome();
      renderSettings();
      if (activeView === 'products') renderProductsTable();
      showToast(`Switched to ${state.plan.toUpperCase()} plan (demo mode)`);
    });

    // Modal closing
    $$('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    $$('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
        $$('.modal-backdrop').forEach((bd) => bd.classList.add('hidden'));
      }
    });
  }

  // Init
  updateGlobalChrome();
  renderStorefront();
  bindEvents();
})();
