/**
 * Global state + localStorage helpers
 */
const State = {
  user: null,           // { name, mobile }
  cart: [],             // [{ product, shopId, shopName, qty }]
  currentView: 'home',
  selectedCategory: null,
  selectedShop: null,
  orders: [],           // local mock orders
  bookings: [],

  init() {
    try {
      const u = localStorage.getItem('sh_user');
      if (u) this.user = JSON.parse(u);
      const c = localStorage.getItem('sh_cart');
      if (c) this.cart = JSON.parse(c);
      const o = localStorage.getItem('sh_orders');
      if (o) this.orders = JSON.parse(o);
      const b = localStorage.getItem('sh_bookings');
      if (b) this.bookings = JSON.parse(b);
    } catch (e) {}
  },

  setUser(user) {
    this.user = user;
    localStorage.setItem('sh_user', JSON.stringify(user));
  },

  logout() {
    this.user = null;
    this.cart = [];
    localStorage.removeItem('sh_user');
    localStorage.removeItem('sh_cart');
  },

  saveCart() {
    localStorage.setItem('sh_cart', JSON.stringify(this.cart));
  },

  addToCart(product, shopId, shopName, qty = 1) {
    const existing = this.cart.find(c => c.product.id === product.id && c.shopId === shopId);
    if (existing) {
      existing.qty += qty;
    } else {
      this.cart.push({ product, shopId, shopName, qty });
    }
    this.saveCart();
    UI.toast(`${product.name} added`);
  },

  updateQty(productId, shopId, delta) {
    const item = this.cart.find(c => c.product.id === productId && c.shopId === shopId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.cart = this.cart.filter(c => !(c.product.id === productId && c.shopId === shopId));
    }
    this.saveCart();
  },

  cartCount() {
    return this.cart.reduce((s, c) => s + c.qty, 0);
  },

  cartTotal() {
    return this.cart.reduce((s, c) => s + c.product.price * c.qty, 0);
  },

  clearCart() {
    this.cart = [];
    this.saveCart();
  },

  addOrder(order) {
    this.orders.unshift(order);
    localStorage.setItem('sh_orders', JSON.stringify(this.orders));
  },

  addBooking(booking) {
    this.bookings.unshift(booking);
    localStorage.setItem('sh_bookings', JSON.stringify(this.bookings));
  }
};
