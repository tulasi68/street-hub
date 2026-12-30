/**
 * Orders + Bookings history + recent chats
 */
const Orders = {
  show() {
    const app = document.getElementById('app');
    UI.renderBottomNav('orders');

    const hasOrders = State.orders.length > 0;
    const hasBookings = State.bookings.length > 0;
    const chatThreads = (typeof Chat !== 'undefined') ? Chat.listThreads() : [];
    const hasChats = chatThreads.length > 0;

    if (!hasOrders && !hasBookings && !hasChats) {
      app.innerHTML = `
        <div class="empty">
          <div style="font-size:2.5rem; margin-bottom:12px;">📋</div>
          No orders, bookings or chats yet<br>
          <p class="text-muted" style="margin-top:8px; font-size:0.9rem;">Open any shop and use Chat to message the shopkeeper.</p>
          <button class="btn btn-primary" style="margin-top:16px;" onclick="App.showHome()">Browse shops</button>
        </div>
      `;
      return;
    }

    let html = `<h2 style="margin-bottom:14px;">Preview Orders, Bookings & Chats</h2><p class="text-muted">This history belongs to the sample preview on this device. Live community orders appear after signing in.</p>`;
    if (hasChats) {
      html += `<div class="section-title">Recent chats <a href="#" onclick="Chat.showInbox(); return false;">See all</a></div>`;
      chatThreads.slice(0, 3).forEach(t => {
        html += `
          <div class="card shop-card" onclick="Chat.open(${t.shopId})" style="cursor:pointer;">
            <div class="shop-img">${(typeof getShop === 'function' && getShop(t.shopId)?.emoji) || '💬'}</div>
            <div class="shop-info">
              <div class="flex-between">
                <h3>${t.shopName}</h3>
                ${t.unread ? '<span class="badge" style="background:var(--danger);color:white;">' + t.unread + '</span>' : ''}
              </div>
              <div class="shop-meta" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.lastText}</div>
            </div>
          </div>`;
      });
    }


    if (hasOrders) {
      html += `<div class="section-title">Product Orders</div>`;
      State.orders.forEach(o => {
        html += `
          <div class="card">
            <div class="flex-between">
              <strong>${o.id}</strong>
              <span class="badge badge-${o.status}">${o.status}</span>
            </div>
            <p class="text-muted" style="font-size:0.8rem; margin:4px 0;">${new Date(o.createdAt).toLocaleString()}</p>
            <p style="font-size:0.9rem;">${o.shopName}</p>
            <p style="font-size:0.85rem; color:var(--muted);">
              ${o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}
            </p>
            <div class="flex-between" style="margin-top:8px;">
              <span style="font-weight:600;">${UI.formatPrice(o.total)}</span>
              <span class="text-muted" style="font-size:0.8rem;">${o.fulfill} · ${o.payment}</span>
            </div>
          </div>
        `;
      });
    }

    if (hasBookings) {
      html += `<div class="section-title">Bookings & Reservations</div>`;
      State.bookings.forEach(b => {
        const title = b.service ? b.service.name : (b.package ? b.package.name : 'Booking');
        html += `
          <div class="card">
            <div class="flex-between">
              <strong>${b.id}</strong>
              <span class="badge badge-${b.status}">${b.status}</span>
            </div>
            <p class="text-muted" style="font-size:0.8rem; margin:4px 0;">${new Date(b.createdAt).toLocaleString()}</p>
            <p style="font-size:0.9rem;">${title}</p>
            <p style="font-size:0.85rem; color:var(--muted);">${b.shopName}</p>
            ${b.time ? `<p class="text-muted" style="font-size:0.8rem;">${b.time}</p>` : ''}
            ${b.date ? `<p class="text-muted" style="font-size:0.8rem;">${b.date} · ${b.pax || ''} people</p>` : ''}
          </div>
        `;
      });
    }

    app.innerHTML = html;
  }
};
