/**
 * Home screen – category grid + quick sections
 */
const Home = {
  render() {
    const app = document.getElementById('app');
    UI.renderBottomNav('home');

    const openCount = SHOPS.filter(s => s.status === 'open').length;

    app.innerHTML = `
      <div class="card" role="note"><strong>Sample preview only</strong><p class="text-muted" style="margin:6px 0 0;">Shops and prices below are demo data. Preview orders and bookings stay on this device and are not sent to vendors. Use the community marketplace sign-in for live stores and real orders.</p></div>
      <div class="card" style="background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%); color: white; border: none;">
        <h2 style="color:white; margin-bottom:6px;">Hello${State.user ? ', ' + (State.user.name || '') : ''} 👋</h2>
        <p style="opacity:0.95; font-size:0.9rem; line-height:1.45; margin:0;">
          Discover the shops around your community and support them.
          Grocery, medical, clinics, services and more — all nearby.
        </p>
        <p style="opacity:0.85; font-size:0.8rem; margin-top:10px;">${openCount} places open right now</p>
      </div>

      <section class="card community-entry" aria-labelledby="community-entry-title">
        <h3 id="community-entry-title">Your community marketplace</h3>
        <p class="text-muted">Sign in to browse live shop catalogues, place orders and manage your community account.</p>
        <button class="btn btn-primary btn-block" type="button" onclick="Portal.init()">Sign in or create an account</button>
      </section>

      <div class="section-title">What do you need?</div>
      <div class="category-grid">
        ${CATEGORIES.map(c => {
          const openShops = getShopsByCategory(c.id).filter(s => s.status === 'open').length;
          const hasClosedOnly = getShopsByCategory(c.id).length > 0 && openShops === 0;
          return `
            <button class="cat-item" type="button" aria-label="Browse ${c.label}" onclick="Home.openCategory('${c.id}')">
              <span class="status ${hasClosedOnly ? 'closed' : (openShops ? '' : 'closed')}"></span>
              <span class="emoji">${c.emoji}</span>
              <span class="label">${c.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="section-title">
        Popular today
        <a href="#" onclick="Home.openCategory('grocery'); return false;">See all</a>
      </div>
      <div class="chips">
        <button class="chip active" type="button" onclick="Home.quickSearch('milk')">Milk</button>
        <button class="chip" type="button" onclick="Home.quickSearch('tomato')">Tomatoes</button>
        <button class="chip" type="button" onclick="Home.quickSearch('apollo')">Apollo</button>
        <button class="chip" type="button" onclick="Home.quickSearch('malgudi')">Malgudi</button>
        <button class="chip" type="button" onclick="Home.quickSearch('bikaner')">Bikaner</button>
        <button class="chip" type="button" onclick="Home.quickSearch('holiday')">Holiday Village</button>
        <button class="chip" type="button" onclick="Home.quickSearch('lenskart')">Lenskart</button>
      </div>

      <div class="section-title">Nearby & Open</div>
      ${SHOPS.filter(s => s.status === 'open').slice(0, 5).map(s => `
        <div class="card shop-card" onclick="Shops.openShop(${s.id})">
          <div class="shop-img">${s.emoji}</div>
          <div class="shop-info">
            <h3>${s.name}</h3>
            <div class="shop-meta">${s.distance} · ${s.openHours.split(',')[0]}</div>
            <div class="shop-tags">
              ${UI.statusBadge(s.status)}
              <span class="badge">★ ${s.rating}</span>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  },

  openCategory(catId) {
    State.selectedCategory = catId;
    Shops.showCategory(catId);
  },

  quickSearch(term) {
    App.openSearch(term);
  }
};
