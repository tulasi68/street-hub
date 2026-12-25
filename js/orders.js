/**
 * Orders + Bookings history
 */
const Orders = {
  show() {
    const app = document.getElementById('app');
    UI.renderBottomNav('orders');

    const hasOrders = State.orders.length > 0;
    const hasBookings = State.bookings.length > 0;

    if (!hasOrders && !hasBookings) {
      app.innerHTML = `
        <div class="empty">
          <div style="font-size:2.5rem; margin-bottom:12px;">📋</div>
          No orders or bookings yet<br>
          <button class="btn btn-primary" style="margin-top:16px;" onclick="App.showHome()">Start shopping</button>
        </div>
      `;
      return;
    }

    let html = `<h2 style="margin-bottom:14px;">Orders & Bookings</h2>`;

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
