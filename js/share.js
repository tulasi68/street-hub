/* Shop links, WhatsApp sharing and order hand-off. Loaded after portal.js. */
(() => {
  const P = Portal, appInit = App.init, openStore = P.openStore, home = P.home,
        placeOrder = P.placeOrder, orders = P.orders;
  const PENDING = 'sh_pending_shop';
  const pending = {
    get() { try { return sessionStorage.getItem(PENDING); } catch (_) { return null; } },
    set(v) { try { v ? sessionStorage.setItem(PENDING, v) : sessionStorage.removeItem(PENDING); } catch (_) {} }
  };
  const wa = (text, phone = '') => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
  const link = id => location.origin + '/?shop=' + encodeURIComponent(id);
  const button = (label, href) => '<a class="btn btn-success btn-block" target="_blank" rel="noopener" href="' + P.esc(href) + '">' + label + '</a>';

  P.openStore = async function (id) {
    const s = this.stores.find(x => String(x.id) === String(id));
    if (!s) { this.toast('This shop is not available'); return; }
    await openStore.call(this, s.id);
    const card = document.querySelector('#app .card');
    card.insertAdjacentHTML('beforeend', button('Share on WhatsApp', wa(s.name + ' on StreetHub\n' + link(s.id))));
    if (!this.user) {
      document.querySelector('#app [onclick^="Portal.chat"]')?.remove();
      pending.set(String(s.id));
      card.insertAdjacentHTML('beforeend', '<button class="btn btn-primary btn-block" onclick="Portal.init()">Sign in to order</button>');
    }
  };

  P.home = async function () {
    if (!this.user) return this.init();
    const id = pending.get();
    if (id && this.user.role === 'resident') { pending.set(null); return this.openStore(id); }
    return home.call(this);
  };

  P.placeOrder = async function (storeId) {
    const g = this.cartData()[storeId], s = this.stores.find(x => x.id === storeId);
    if (!g || !s) return;
    const items = g.items.map(i => '• ' + i.name + ' × ' + i.qty).join('\n');
    const total = this.money(g.items.reduce((a, i) => a + i.price * i.qty, 0));
    const how = document.getElementById('co-fulfil').value;
    const note = document.getElementById('co-notes').value.trim();
    const u = this.user, flat = [u.apartment, u.tower, u.flat].filter(Boolean).join(', ');
    const api = this.api;
    let ref = '';
    this.api = async (...a) => { const r = await api.apply(this, a); if (r.orderId) ref = r.orderId.slice(0, 8); return r; };
    const phone = String(s.phone || s.vendorPhone || '').replace(/\D/g, '').slice(-10);
    // Set before ordering, because placeOrder opens the Orders screen itself.
    this.lastOrder = () => ref && phone.length === 10 ? wa(
      'StreetHub order ' + ref + '\n' + items + '\nTotal: ' + total + '\n' + (how === 'delivery' ? 'Delivery' : 'Pickup') +
      '\nFrom: ' + u.name + (flat ? ', ' + flat : '') + (note ? '\nNote: ' + note : ''), '91' + phone) : '';
    try { await placeOrder.call(this, storeId); } finally { this.api = api; }
  };

  P.orders = async function () {
    await orders.call(this);
    const href = this.lastOrder?.();
    if (href) document.getElementById('app').insertAdjacentHTML('afterbegin',
      '<div class="card"><h3>Order saved</h3><p>Tell the shop on WhatsApp too.</p>' + button('Send order on WhatsApp', href) + '</div>');
  };

  App.init = async function () {
    const id = new URLSearchParams(location.search).get('shop');
    if (!id) return appInit.call(this);
    State.init();
    UI.renderTopBar();
    try {
      const [cats, stores, config] = await Promise.all([P.api('/categories'), P.api('/stores'), P.api('/auth/config')]);
      P.categories = cats.categories || [];
      P.stores = stores.stores || [];
      P.googleClientId = config.googleClientId;
      try { P.user = (await P.api('/me')).user; } catch (_) { P.user = null; }
      if (!P.stores.some(s => String(s.id) === id)) return appInit.call(this);
      await P.openStore(id);
    } catch (_) { appInit.call(this); }
  };
})();
