/**
 * StreetHub – Main application controller
 */
const App = {
  init() {
    State.init();
    this.showHome();

    // Search button
    document.getElementById('search-btn').addEventListener('click', () => this.openSearch());
    document.getElementById('notif-btn').addEventListener('click', () => {
      UI.toast('No new notifications');
    });
  },

  showHome() {
    State.currentView = 'home';
    State.selectedCategory = null;
    State.selectedShop = null;
    Home.render();
  },

  showFavourites() {
    const app = document.getElementById('app');
    UI.renderBottomNav('favourites');
    app.innerHTML = `
      <div class="empty">
        <div style="font-size:2.5rem; margin-bottom:12px;">❤️</div>
        Saved shops & items will appear here<br>
        <p class="text-muted" style="margin-top:8px; font-size:0.9rem;">Coming in the next version</p>
        <button class="btn btn-primary" style="margin-top:16px;" onclick="App.showHome()">Explore shops</button>
      </div>
    `;
  },

  showProfile() {
    const app = document.getElementById('app');
    UI.renderBottomNav('profile');

    if (!State.user) {
      app.innerHTML = `
        <div class="card">
          <h2>Profile</h2>
          <p class="text-muted" style="margin:12px 0;">Sign in with your mobile to save orders and bookings on this device.</p>
          <div class="form-group">
            <label>Your name</label>
            <input type="text" id="prof-name" class="form-control" placeholder="Name" />
          </div>
          <div class="form-group">
            <label>Mobile number</label>
            <input type="tel" id="prof-mobile" class="form-control" placeholder="10-digit mobile" maxlength="10" />
          </div>
          <button class="btn btn-primary btn-block" onclick="App.saveProfile()">Save & Continue</button>
          <button class="btn btn-outline btn-block" onclick="Vendor.show()">Vendor catalogue tools / Import catalogue</button>
        </div>
        <div class="card">
          <h3>About StreetHub</h3>
          <p class="text-muted" style="font-size:0.85rem; margin-top:6px;">
            Discover the shops around your community and support them.
            Grocery, medical, clinics, services and more — all nearby.
          </p>
        </div>
      `;
      return;
    }

    app.innerHTML = `
      <div class="card">
        <h2 style="margin-bottom:4px;">${State.user.name || 'User'}</h2>
        <p class="text-muted">+91 ${State.user.mobile}</p>
        <p style="font-size:0.85rem; color:var(--muted); margin-top:10px;">Orders & bookings are saved on this device.</p>
      </div>

      <div class="card">
        <h3>Account</h3>
        <button class="btn btn-outline btn-block" style="margin-top:8px; color:#dc2626; border-color:#fecaca;" onclick="App.logout()">
          Log out
        </button>
        <p class="text-muted" style="font-size:0.75rem; margin-top:8px; text-align:center;">Clears your name and cart on this device</p>
      </div>

      <div class="card">
        <h3>Vendor tools</h3>
        <p class="text-muted" style="font-size:0.85rem;">Manage a shop, update products and share its catalogue file. All vendor data stays on this phone.</p>
        <button class="btn btn-primary btn-block" onclick="Vendor.show()">Open vendor catalogue tools</button>
      </div>

      <div class="card">
        <h3>About StreetHub</h3>
        <p class="text-muted" style="font-size:0.85rem; margin-top:6px;">
          Discover the shops around your community and support them.
          Grocery, veggies, medical, clinics, salon, scooter repair, resort & brewery — all in one place.
        </p>
      </div>
    `;
  },

  saveProfile() {
    const name = document.getElementById('prof-name').value.trim();
    const mobile = document.getElementById('prof-mobile').value.trim();
    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      UI.toast('Enter a valid 10-digit mobile');
      return;
    }
    State.setUser({ name: name || 'Guest', mobile });
    UI.toast('Profile saved');
    this.showProfile();
  },

  logout() {
    State.logout();
    UI.toast('Logged out');
    this.showProfile();
  },

  openSearch(prefill = '') {
    // Simple search overlay
    let overlay = document.getElementById('search-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'search-overlay';
      overlay.className = 'search-overlay';
      document.body.appendChild(overlay);
    }

    overlay.classList.add('open');
    overlay.innerHTML = `
      <div class="search-header">
        <input type="search" id="search-input" class="form-control" placeholder="Search shops, items, services..." value="${prefill}" autofocus />
        <button class="btn btn-outline" onclick="App.closeSearch()">Close</button>
      </div>
      <div id="search-results"></div>
    `;

    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');

    const runSearch = () => {
      const q = input.value.trim();
      if (q.length < 2) {
        results.innerHTML = '<p class="text-muted" style="padding:20px; text-align:center;">Type at least 2 characters</p>';
        return;
      }
      const { shops, products, services } = searchAll(q);

      let html = '';
      if (shops.length) {
        html += `<div class="section-title">Shops</div>`;
        shops.forEach(s => {
          html += `
            <div class="card shop-card" onclick="App.closeSearch(); Shops.openShop(${s.id})">
              <div class="shop-img">${s.emoji}</div>
              <div class="shop-info">
                <h3>${s.name}</h3>
                <div class="shop-meta">${s.distance} · ${s.category}</div>
              </div>
            </div>
          `;
        });
      }
      if (products.length) {
        html += `<div class="section-title">Products</div>`;
        products.slice(0, 8).forEach(p => {
          html += `
            <div class="card" style="padding:12px;" onclick="App.closeSearch(); Shops.openShop(${p.shopId})">
              <strong>${p.name}</strong>
              <div class="text-muted" style="font-size:0.8rem;">${p.shopName} · ${UI.formatPrice(p.price)}</div>
            </div>
          `;
        });
      }
      if (services.length) {
        html += `<div class="section-title">Services</div>`;
        services.slice(0, 6).forEach(s => {
          html += `
            <div class="card" style="padding:12px;" onclick="App.closeSearch(); Shops.openShop(${s.shopId})">
              <strong>${s.name}</strong>
              <div class="text-muted" style="font-size:0.8rem;">${s.shopName} · ${s.price > 0 ? UI.formatPrice(s.price) : 'On request'}</div>
            </div>
          `;
        });
      }
      if (!html) {
        html = '<div class="empty">No results found</div>';
      }
      results.innerHTML = html;
    };

    input.addEventListener('input', runSearch);
    if (prefill) runSearch();
    input.focus();
  },

  closeSearch() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) overlay.classList.remove('open');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
