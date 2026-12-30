/**
 * Multi-shop cart + checkout
 */
const Cart = {
  show() {
    const app = document.getElementById('app');
    UI.renderBottomNav('cart');

    if (State.cart.length === 0) {
      app.innerHTML = `
        <div class="empty">
          <div style="font-size:2.5rem; margin-bottom:12px;">🛒</div>
          Your cart is empty<br>
          <button class="btn btn-primary" style="margin-top:16px;" onclick="App.showHome()">Browse shops</button>
        </div>
      `;
      return;
    }

    // Group by shop
    const byShop = {};
    State.cart.forEach(item => {
      if (!byShop[item.shopId]) byShop[item.shopId] = { shopName: item.shopName, items: [] };
      byShop[item.shopId].items.push(item);
    });

    let html = `<h2 style="margin-bottom:12px;">Preview Cart</h2><p class="text-muted">This demo cart is stored only on this device. It does not create a real vendor order.</p>`;

    Object.entries(byShop).forEach(([shopId, group]) => {
      html += `
        <div class="card">
          <h3 style="margin-bottom:10px;">${group.shopName}</h3>
          ${group.items.map(c => `
            <div class="product-item">
              <div class="product-info">
                <h4>${c.product.name}</h4>
                <div class="meta">${UI.formatPrice(c.product.price)} × ${c.qty}</div>
              </div>
              <div class="qty-control">
                <button onclick="Cart.changeQty(${c.product.id}, ${c.shopId}, -1)">−</button>
                <span>${c.qty}</span>
                <button onclick="Cart.changeQty(${c.product.id}, ${c.shopId}, 1)">+</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    });

    html += `
      <div class="card">
        <div class="flex-between" style="font-weight:700; font-size:1.1rem;">
          <span>Separate shop totals</span>
          <span>${Object.values(byShop).map(g=>UI.formatPrice(g.items.reduce((s,i)=>s+i.product.price*i.qty,0))).join(" + ")}</span>
        </div>
        <p class="text-muted" style="margin-top:6px; font-size:0.8rem;">Each vendor receives a separate order and bill.</p>
      </div>

      <button class="btn btn-success btn-block" onclick="Cart.showCheckout()">Proceed to Checkout</button>
      <button class="btn btn-outline btn-block" onclick="App.showHome()">Continue Shopping</button>
    `;

    app.innerHTML = html;
  },

  changeQty(productId, shopId, delta) {
    State.updateQty(productId, shopId, delta);
    this.show();
  },

  showCheckout() {
    const app = document.getElementById('app');

    // Group summary
    const byShop = {};
    State.cart.forEach(item => {
      if (!byShop[item.shopId]) byShop[item.shopId] = { shopName: item.shopName, items: [], total: 0 };
      byShop[item.shopId].items.push(item);
      byShop[item.shopId].total += item.product.price * item.qty;
    });

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton("Cart.show()")}
        <h2 style="font-size:1.1rem; margin:0;">Checkout</h2>
        <span style="width:60px"></span>
      </div>

      ${Object.values(byShop).map(g => `
        <div class="card">
          <strong>${g.shopName}</strong>
          <p class="text-muted" style="font-size:0.85rem;">${g.items.length} item(s) · ${UI.formatPrice(g.total)}</p>
        </div>
      `).join('')}

      <div class="card">
        <h3>Delivery / Pickup</h3>
        <label style="display:flex; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid var(--border);">
          <input type="radio" name="fulfill" value="pickup" checked />
          <div><strong>Pickup from shop</strong><div class="text-muted" style="font-size:0.8rem;">Usually ready in 15–30 min</div></div>
        </label>
        <label style="display:flex; align-items:center; gap:10px; padding:10px 0;">
          <input type="radio" name="fulfill" value="delivery" />
          <div><strong>Home delivery</strong><div class="text-muted" style="font-size:0.8rem;">Small fee may apply · 30–60 min</div></div>
        </label>
      </div>

      <div class="card">
        <h3>Payment</h3>
        <label style="display:flex; align-items:center; gap:10px; padding:8px 0;">
          <input type="radio" name="pay" value="upi" checked />
          <strong>UPI / GPay / PhonePe</strong>
        </label>
        <label style="display:flex; align-items:center; gap:10px; padding:8px 0;">
          <input type="radio" name="pay" value="cash" />
          <strong>Cash on Delivery / Pickup</strong>
        </label>
      </div>

      <div class="card">
        <div class="form-group">
          <label>Your name</label>
          <input type="text" id="co-name" class="form-control" value="${State.user?.name || ''}" />
        </div>
        <div class="form-group">
          <label>Mobile</label>
          <input type="tel" id="co-mobile" class="form-control" value="${State.user?.mobile || ''}" maxlength="10" />
        </div>
        <div class="form-group">
          <label>Apartment / Flat (for delivery)</label>
          <input type="text" id="co-address" class="form-control" placeholder="e.g. Block B, Flat 302" />
        </div>
        <div class="form-group">
          <label>Notes for shops</label>
          <input type="text" id="co-notes" class="form-control" placeholder="Any special instructions..." />
        </div>
      </div>

      <div class="card">
        <div class="flex-between" style="font-weight:700; font-size:1.15rem;">
          <span>Separate vendor bills</span>
          <span>${Object.values(byShop).map(g=>UI.formatPrice(g.total)).join(" + ")}</span>
        </div>
      </div>

      <button class="btn btn-success btn-block" onclick="Cart.placeOrder()">Save preview order</button>
    `;
  },

  placeOrder() {
    const name = document.getElementById('co-name').value.trim() || 'Guest';
    const mobile = document.getElementById('co-mobile').value.trim();
    const address = document.getElementById('co-address').value.trim();
    const notes = document.getElementById('co-notes').value.trim();
    const fulfill = document.querySelector('input[name="fulfill"]:checked')?.value || 'pickup';
    const pay = document.querySelector('input[name="pay"]:checked')?.value || 'upi';

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      UI.toast('Enter a valid 10-digit mobile number');
      return;
    }

    // Create one order per shop for simplicity
    const byShop = {};
    State.cart.forEach(item => {
      if (!byShop[item.shopId]) byShop[item.shopId] = { shopName: item.shopName, items: [], total: 0 };
      byShop[item.shopId].items.push(item);
      byShop[item.shopId].total += item.product.price * item.qty;
    });

    const orderGroup = 'O' + Date.now().toString().slice(-6);
    Object.entries(byShop).forEach(([shopId, group]) => {
      const order = {
        id: orderGroup + '-' + shopId,
        groupId: orderGroup,
        shopId: Number(shopId),
        shopName: group.shopName,
        items: group.items.map(i => ({
          name: i.product.name,
          qty: i.qty,
          price: i.product.price,
          lineTotal: i.product.price * i.qty
        })),
        total: group.total,
        name, mobile, address, notes,
        fulfill, payment: pay,
        status: 'placed',
        createdAt: new Date().toISOString()
      };
      State.addOrder(order);
    });

    if (!State.user) State.setUser({ name, mobile });
    State.clearCart();

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="card" style="text-align:center; padding:28px 16px;">
        <div style="font-size:3rem;">✅</div>
        <h2 style="margin:12px 0;">Preview order saved</h2>
        <p style="font-size:1.1rem;">Reference</p>
        <p style="font-size:1.5rem; font-weight:700; letter-spacing:1px; margin:8px 0;">${orderGroup}</p>
        <p class="text-muted">This order is saved on this device only. It has not been sent to a shop and no vendor updates will arrive.</p>
        <button class="btn btn-primary btn-block" style="margin-top:20px;" onclick="Orders.show()">View Orders</button>
        <button class="btn btn-outline btn-block" onclick="App.showHome()">Back to Home</button>
      </div>
    `;
  }
};
