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
  customMedicines: [],  // user-added medicines that stay available in dropdown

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
      const m = localStorage.getItem('sh_custom_medicines');
      if (m) this.customMedicines = JSON.parse(m);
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
  },

  /** User-added medicines – available across medical shops for frequent reorder */
  getCustomMedicines() {
    return this.customMedicines || [];
  },

  addCustomMedicine(med) {
    const name = (med.name || '').trim();
    if (!name) return null;

    // Avoid exact duplicate by name (case-insensitive)
    const existing = this.customMedicines.find(
      m => m.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      // Update pack/price if provided, keep same id
      if (med.weight) existing.weight = med.weight;
      if (med.volume) existing.volume = med.volume;
      if (med.price != null && !isNaN(med.price)) existing.price = Number(med.price);
      if (med.mrp != null && !isNaN(med.mrp)) existing.mrp = Number(med.mrp);
      this._saveCustomMedicines();
      return existing;
    }

    const id = 'cm' + Date.now().toString().slice(-8);
    const entry = {
      id,
      category: med.category || 'Custom',
      name,
      weight: med.weight || '',
      volume: med.volume || '',
      mrp: med.mrp != null ? Number(med.mrp) : (med.price != null ? Number(med.price) : 0),
      price: med.price != null ? Number(med.price) : 0,
      stock: 99,
      custom: true
    };
    this.customMedicines.unshift(entry);
    this._saveCustomMedicines();
    return entry;
  },

  removeCustomMedicine(id) {
    this.customMedicines = this.customMedicines.filter(m => m.id !== id);
    this._saveCustomMedicines();
  },

  _saveCustomMedicines() {
    localStorage.setItem('sh_custom_medicines', JSON.stringify(this.customMedicines));
  }
};
