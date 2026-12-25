/**
 * Shared UI helpers
 */
const UI = {
  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  },

  renderBottomNav(active) {
    const nav = document.getElementById('bottom-nav');
    const cartCount = State.cartCount();
    nav.innerHTML = `
      <a href="#" class="${active === 'home' ? 'active' : ''}" onclick="App.showHome(); return false;">
        <span class="icon">🏠</span>Home
      </a>
      <a href="#" class="${active === 'orders' ? 'active' : ''}" onclick="Orders.show(); return false;">
        <span class="icon">📋</span>Orders
      </a>
      <a href="#" class="${active === 'cart' ? 'active' : ''}" onclick="Cart.show(); return false;" style="position:relative">
        <span class="icon">🛒</span>Cart
        ${cartCount ? `<span class="badge-count">${cartCount}</span>` : ''}
      </a>
      <a href="#" class="${active === 'favourites' ? 'active' : ''}" onclick="App.showFavourites(); return false;">
        <span class="icon">❤️</span>Saved
      </a>
      <a href="#" class="${active === 'profile' ? 'active' : ''}" onclick="App.showProfile(); return false;">
        <span class="icon">👤</span>Profile
      </a>
    `;
  },

  statusBadge(status) {
    const map = {
      open: 'open',
      closed: 'closed',
      busy: 'busy'
    };
    const cls = map[status] || '';
    const label = status === 'open' ? 'Open' : status === 'busy' ? 'Busy' : 'Closed';
    return `<span class="badge ${cls}">${label}</span>`;
  },

  formatPrice(n) {
    return '₹' + Number(n).toFixed(0);
  },

  backButton(onclick) {
    return `<button class="btn btn-outline btn-sm" onclick="${onclick}">← Back</button>`;
  }
};
