/**
 * Shop list, shop detail, catalogue, services, venues
 */
const Shops = {
  showCategory(catId) {
    const cat = CATEGORIES.find(c => c.id === catId);
    const shops = getShopsByCategory(catId);
    const app = document.getElementById('app');
    UI.renderBottomNav('home');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton("App.showHome()")}
        <h2 style="font-size:1.1rem; margin:0;">${cat.emoji} ${cat.label}</h2>
        <span style="width:60px"></span>
      </div>

      ${shops.length === 0 ? '<div class="empty">No shops in this category yet.</div>' :
        shops.map(s => `
          <div class="card shop-card" onclick="Shops.openShop(${s.id})">
            <div class="shop-img">${s.emoji}</div>
            <div class="shop-info">
              <h3>${s.name}</h3>
              <div class="shop-meta">${s.distance} · ${s.address}</div>
              <div class="shop-tags">
                ${UI.statusBadge(s.status)}
                <span class="badge">★ ${s.rating} (${s.ratingCount})</span>
              </div>
            </div>
          </div>
        `).join('')
      }
    `;
  },

  openShop(shopId) {
    const shop = getShop(shopId);
    if (!shop) return;
    State.selectedShop = shop;

    const cat = CATEGORIES.find(c => c.id === shop.category);
    if (cat.type === 'product') {
      this.showProductCatalogue(shop);
    } else if (cat.type === 'service') {
      this.showServiceList(shop);
    } else {
      this.showVenue(shop);
    }
  },

  /** Catalogue products + user-added custom medicines for medical shops */
  getMedicalProducts(shopId) {
    const base = getProducts(shopId) || [];
    const custom = State.getCustomMedicines() || [];
    // Custom first so newly added ones are easy to find; avoid name duplicates
    const baseNames = new Set(base.map(p => p.name.toLowerCase()));
    const extras = custom.filter(c => !baseNames.has(c.name.toLowerCase()));
    return [...extras, ...base];
  },

  showProductCatalogue(shop) {
    const isMedical = shop.category === 'medical';
    const products = isMedical ? this.getMedicalProducts(shop.id) : getProducts(shop.id);
    const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
    let filter = 'All';

    const app = document.getElementById('app');
    UI.renderBottomNav('home');

    const renderList = () => {
      const filtered = filter === 'All' ? products : products.filter(p => p.category === filter);
      const customCount = (State.getCustomMedicines() || []).length;

      app.innerHTML = `
        <div class="flex-between mb-12">
          ${UI.backButton(`Shops.showCategory('${shop.category}')`)}
          <div style="text-align:center; flex:1;">
            <strong>${shop.name}</strong>
            <div class="text-muted" style="font-size:0.75rem;">${shop.distance} · ${UI.statusBadge(shop.status)}</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="Chat.open(${shop.id})" title="Chat">💬</button>
        </div>

        ${shop.announcement ? '<div class="card" style="white-space:pre-line;"><strong>Today\'s update</strong><div>' + Vendor.escape(shop.announcement) + '</div></div>' : ''}

        ${isMedical ? `
        <div class="card" style="background:#f0fdfa; border-color:#99f6e4;">
          <h3 style="margin-bottom:8px; font-size:0.95rem;">💊 Quick order medicines</h3>
          <p class="text-muted" style="font-size:0.8rem; margin-bottom:12px;">Pick from the list or type a new medicine — new ones stay available for next time.</p>

          <div class="form-group" style="margin-bottom:10px;">
            <label>Select from list</label>
            <select id="med-select" class="form-control">
              <option value="">— Choose a medicine —</option>
              ${products.map(p => `
                <option value="${p.id}">${p.custom ? '★ ' : ''}${p.name}${p.weight || p.volume ? ' (' + (p.weight || p.volume) + ')' : ''} · ${UI.formatPrice(p.price)}</option>
              `).join('')}
            </select>
          </div>

          <div class="form-group" style="margin-bottom:12px;">
            <label>Quantity</label>
            <div style="display:flex; align-items:center; gap:10px;">
              <input type="number" id="med-qty" class="form-control" value="1" min="1" max="20" style="width:90px;" />
              <button class="btn btn-primary" style="flex:1;" onclick="Shops.addFromDropdown(${shop.id}, '${shop.name.replace(/'/g, "\\'")}')">+ Add selected</button>
            </div>
          </div>

          <hr style="border:none; border-top:1px solid #99f6e4; margin:14px 0;" />

          <h4 style="font-size:0.88rem; margin-bottom:8px;">Or type a new medicine</h4>
          <div class="form-group" style="margin-bottom:8px;">
            <label>Medicine name</label>
            <input type="text" id="med-new-name" class="form-control" placeholder="e.g. Azithromycin 500" />
          </div>
          <div style="display:flex; gap:8px; margin-bottom:8px;">
            <div class="form-group" style="flex:1; margin-bottom:0;">
              <label>Pack / size</label>
              <input type="text" id="med-new-pack" class="form-control" placeholder="e.g. 10 tabs" />
            </div>
            <div class="form-group" style="width:100px; margin-bottom:0;">
              <label>Price ₹</label>
              <input type="number" id="med-new-price" class="form-control" placeholder="0" min="0" step="1" />
            </div>
            <div class="form-group" style="width:70px; margin-bottom:0;">
              <label>Qty</label>
              <input type="number" id="med-new-qty" class="form-control" value="1" min="1" max="20" />
            </div>
          </div>
          <button class="btn btn-success btn-block" onclick="Shops.addCustomMedicine(${shop.id}, '${shop.name.replace(/'/g, "\\'")}')">
            + Save & add to cart
          </button>
          <p class="text-muted" style="font-size:0.72rem; margin-top:8px; text-align:center;">
            Saved medicines appear with ★ in the list above (${customCount} saved)
          </p>
        </div>
        ` : ''}

        <div class="chips">
          ${categories.map(c => `
            <span class="chip ${c === filter ? 'active' : ''}" data-cat="${c}">${c}</span>
          `).join('')}
        </div>

        <div class="card" style="padding: 4px 16px;">
          ${filtered.length === 0 ? '<div class="empty">No items in this category</div>' :
            filtered.map(p => `
              <div class="product-item">
                <div class="product-info">
                  <h4>${p.custom ? '★ ' : ''}${p.name}</h4>
                  <div class="meta">${[p.weight, p.volume].filter(Boolean).join(' · ') || p.category || ''}</div>
                  <div>
                    <span class="price">${UI.formatPrice(p.price)}</span>
                    ${p.mrp && p.mrp > p.price ? `<span class="mrp">${UI.formatPrice(p.mrp)}</span>` : ''}
                  </div>
                </div>
                <button class="btn btn-primary btn-sm" onclick='Shops.addProduct(${JSON.stringify(p).replace(/'/g, "&#39;")}, ${shop.id}, "${shop.name.replace(/"/g, '"')}")'>+ Add</button>
              </div>
            `).join('')
          }
        </div>

        <div class="card">
          ${shop.paymentLink ? '<a class="btn btn-success btn-block" href="' + shop.paymentLink + '" target="_blank" rel="noopener">Pay this shop</a>' : (shop.upiId ? '<a class="btn btn-success btn-block" href="upi://pay?pa=' + encodeURIComponent(shop.upiId) + '">Pay via UPI</a>' : '')}
          <button class="btn btn-primary btn-block" onclick="Chat.open(${shop.id})">💬 Chat with shop – type what you need</button>
          <p class="text-muted" style="font-size:0.75rem; margin-top:8px; text-align:center;">No catalogue item? Just message the shopkeeper.</p>
        </div>

        ${State.cartCount() > 0 ? `
          <div class="cart-bar" onclick="Cart.show()">
            <span>${State.cartCount()} items</span>
            <span>${UI.formatPrice(State.cartTotal())} · View Cart →</span>
          </div>
        ` : ''}
      `;

      app.querySelectorAll('.chip').forEach(el => {
        el.addEventListener('click', () => {
          filter = el.dataset.cat;
          renderList();
        });
      });
    };

    renderList();
  },

  addFromDropdown(shopId, shopName) {
    const select = document.getElementById('med-select');
    const qtyInput = document.getElementById('med-qty');
    if (!select || !select.value) {
      UI.toast('Please select a medicine');
      return;
    }
    const rawId = select.value;
    const qty = Math.max(1, Math.min(20, parseInt(qtyInput?.value, 10) || 1));
    const products = this.getMedicalProducts(shopId);
    // ids can be number (catalogue) or string (custom cm...)
    const product = products.find(p => String(p.id) === String(rawId));
    if (!product) {
      UI.toast('Medicine not found');
      return;
    }
    State.addToCart(product, shopId, shopName, qty);
    if (qtyInput) qtyInput.value = '1';
    if (select) select.value = '';
    if (State.selectedShop) this.showProductCatalogue(State.selectedShop);
  },

  addCustomMedicine(shopId, shopName) {
    const nameEl = document.getElementById('med-new-name');
    const packEl = document.getElementById('med-new-pack');
    const priceEl = document.getElementById('med-new-price');
    const qtyEl = document.getElementById('med-new-qty');

    const name = (nameEl?.value || '').trim();
    if (!name) {
      UI.toast('Enter medicine name');
      return;
    }

    const pack = (packEl?.value || '').trim();
    const price = parseFloat(priceEl?.value);
    const qty = Math.max(1, Math.min(20, parseInt(qtyEl?.value, 10) || 1));

    const med = State.addCustomMedicine({
      name,
      weight: pack,
      price: isNaN(price) ? 0 : price,
      mrp: isNaN(price) ? 0 : price,
      category: 'Custom'
    });

    if (!med) {
      UI.toast('Could not save medicine');
      return;
    }

    State.addToCart(med, shopId, shopName, qty);

    if (nameEl) nameEl.value = '';
    if (packEl) packEl.value = '';
    if (priceEl) priceEl.value = '';
    if (qtyEl) qtyEl.value = '1';

    if (State.selectedShop) this.showProductCatalogue(State.selectedShop);
  },

  addProduct(product, shopId, shopName) {
    State.addToCart(product, shopId, shopName, 1);
    if (State.selectedShop) this.showProductCatalogue(State.selectedShop);
  },

  showServiceList(shop) {
    const services = getServices(shop.id);
    const app = document.getElementById('app');
    UI.renderBottomNav('home');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton(`Shops.showCategory('${shop.category}')`)}
        <div style="text-align:center; flex:1;">
          <strong>${shop.name}</strong>
          <div class="text-muted" style="font-size:0.75rem;">${shop.distance}</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="Chat.open(${shop.id})" title="Chat">💬</button>
      </div>

      <div class="card">
        <p class="text-muted" style="margin-bottom:12px;">${shop.description}</p>
        <div class="shop-tags" style="margin-bottom:8px;">
          ${UI.statusBadge(shop.status)}
          <span class="badge">★ ${shop.rating}</span>
          <span class="badge">${shop.openHours}</span>
        </div>
      </div>

      <div class="section-title">Services</div>
      <div class="card" style="padding: 4px 16px;">
        ${services.map(s => `
          <div class="service-item">
            <div class="service-info">
              <h4>${s.name}</h4>
              <div class="meta">${s.duration ? s.duration + ' min' : ''} ${s.description ? '· ' + s.description : ''}</div>
              <div class="price">${s.price > 0 ? UI.formatPrice(s.price) : 'Free / On request'}</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick='Shops.bookService(${JSON.stringify(s).replace(/'/g, "&#39;")}, ${shop.id})'>Book</button>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <button class="btn btn-primary btn-block" onclick="Chat.open(${shop.id})">💬 Chat with shop</button>
        <button class="btn btn-outline btn-block" onclick="Shops.whatsappShop(${shop.id})">WhatsApp</button>
        <button class="btn btn-outline btn-block" onclick="Shops.callShop(${shop.id})">📞 Call now</button>
      </div>
    `;
  },

  bookService(service, shopId) {
    const shop = getShop(shopId);
    const app = document.getElementById('app');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton(`Shops.openShop(${shopId})`)}
        <h2 style="font-size:1.1rem; margin:0;">Book Service</h2>
        <span style="width:60px"></span>
      </div>

      <div class="card">
        <h3>${service.name}</h3>
        <p class="text-muted">${shop.name}</p>
        <p style="margin-top:8px;">${service.duration ? service.duration + ' minutes · ' : ''}${service.price > 0 ? UI.formatPrice(service.price) : 'Price on request'}</p>
      </div>

      <div class="card">
        <div class="form-group">
          <label>Preferred time</label>
          <select id="book-time" class="form-control">
            <option>As soon as possible / Walk-in</option>
            <option>Today – Afternoon</option>
            <option>Today – Evening</option>
            <option>Tomorrow – Morning</option>
            <option>Tomorrow – Afternoon</option>
            <option>Choose specific slot later</option>
          </select>
        </div>
        <div class="form-group">
          <label>Notes (optional)</label>
          <input type="text" id="book-notes" class="form-control" placeholder="Any special request..." />
        </div>
        <div class="form-group">
          <label>Your name</label>
          <input type="text" id="book-name" class="form-control" value="${State.user?.name || ''}" placeholder="Name" />
        </div>
        <div class="form-group">
          <label>Mobile</label>
          <input type="tel" id="book-mobile" class="form-control" value="${State.user?.mobile || ''}" placeholder="10-digit mobile" maxlength="10" />
        </div>
      </div>

      <button class="btn btn-success btn-block" onclick='Shops.confirmBooking(${JSON.stringify(service).replace(/'/g, "&#39;")}, ${shopId})'>Save preview booking</button>
      <button class="btn btn-outline btn-block" onclick="Chat.open(${shopId})">Or chat with shop</button>
    `;
  },

  confirmBooking(service, shopId) {
    const shop = getShop(shopId);
    const name = document.getElementById('book-name').value.trim() || 'Guest';
    const mobile = document.getElementById('book-mobile').value.trim();
    const time = document.getElementById('book-time').value;
    const notes = document.getElementById('book-notes').value.trim();

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      UI.toast('Enter a valid 10-digit mobile');
      return;
    }

    const booking = {
      id: 'B' + Date.now().toString().slice(-6),
      service,
      shopId,
      shopName: shop.name,
      name,
      mobile,
      time,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    State.addBooking(booking);
    if (!State.user) State.setUser({ name, mobile });

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="card" style="text-align:center; padding: 28px 16px;">
        <div style="font-size:3rem;">✅</div>
        <h2 style="margin:12px 0;">Preview booking saved</h2>
        <p style="font-size:1.1rem; font-weight:600;">${booking.id}</p>
        <p class="text-muted" style="margin:8px 0;">${service.name} at ${shop.name}</p>
        <p class="text-muted">${time}</p>
        <p style="margin-top:16px; font-size:0.9rem;">This is a local demo only. No booking was sent to the shop. Contact the shop directly to make a real booking.</p>
        <button class="btn btn-primary btn-block" style="margin-top:20px;" onclick="Orders.show()">View My Bookings</button>
        <button class="btn btn-outline btn-block" onclick="App.showHome()">Back to Home</button>
      </div>
    `;
  },

  showVenue(shop) {
    const details = getVenueDetails(shop.id);
    const app = document.getElementById('app');
    UI.renderBottomNav('home');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton(`Shops.showCategory('${shop.category}')`)}
        <div style="text-align:center; flex:1;">
          <strong>${shop.name}</strong>
          <div class="text-muted" style="font-size:0.75rem;">${shop.distance}</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="Chat.open(${shop.id})" title="Chat">💬</button>
      </div>

      <div class="card" style="text-align:center; padding: 20px;">
        <div style="font-size:3rem; margin-bottom:8px;">${shop.emoji}</div>
        <h2>${shop.name}</h2>
        <p class="text-muted" style="margin:8px 0;">${shop.description}</p>
        <div class="shop-tags" style="justify-content:center; margin-top:10px;">
          ${UI.statusBadge(shop.status)}
          <span class="badge">★ ${shop.rating} (${shop.ratingCount})</span>
        </div>
      </div>

      ${details ? `
        <div class="section-title">Highlights</div>
        <div class="card">
          <ul style="padding-left:18px; font-size:0.9rem;">
            ${details.highlights.map(h => `<li style="margin-bottom:6px;">${h}</li>`).join('')}
          </ul>
        </div>

        <div class="section-title">Packages & Options</div>
        <div class="card" style="padding:4px 16px;">
          ${details.packages.map(p => `
            <div class="service-item">
              <div class="service-info">
                <h4>${p.name}</h4>
                <div class="meta">${p.desc}</div>
                <div class="price">${p.price > 0 ? UI.formatPrice(p.price) : 'Free'}</div>
              </div>
              <button class="btn btn-primary btn-sm" onclick='Shops.bookVenue(${JSON.stringify(p).replace(/'/g, "&#39;")}, ${shop.id})'>
                ${p.price === 0 ? 'Reserve' : 'Book'}
              </button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="card">
        <p class="text-muted" style="margin-bottom:10px;">${shop.openHours}</p>
        <button class="btn btn-primary btn-block" onclick="Chat.open(${shop.id})">💬 Chat with shop</button>
        <button class="btn btn-outline btn-block" onclick="Shops.whatsappShop(${shop.id})">WhatsApp for availability</button>
        <button class="btn btn-outline btn-block" onclick="Shops.callShop(${shop.id})">📞 Call Reception</button>
        <button class="btn btn-outline btn-block" onclick="window.open('https://maps.google.com/?q=${encodeURIComponent(shop.address + " Bangalore")}', '_blank')">🗺️ Directions</button>
      </div>
    `;
  },

  bookVenue(pkg, shopId) {
    const shop = getShop(shopId);
    const app = document.getElementById('app');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton(`Shops.openShop(${shopId})`)}
        <h2 style="font-size:1.1rem; margin:0;">${pkg.price === 0 ? 'Reserve' : 'Book'}</h2>
        <span style="width:60px"></span>
      </div>

      <div class="card">
        <h3>${pkg.name}</h3>
        <p class="text-muted">${shop.name}</p>
        <p style="margin-top:6px;">${pkg.desc}</p>
        <p class="price" style="margin-top:8px; font-size:1.1rem;">${pkg.price > 0 ? UI.formatPrice(pkg.price) : 'No charge to reserve'}</p>
      </div>

      <div class="card">
        <div class="form-group">
          <label>Date preference</label>
          <select id="venue-date" class="form-control">
            <option>Today</option>
            <option>Tomorrow</option>
            <option>This weekend</option>
            <option>Next week</option>
            <option>Flexible – call me</option>
          </select>
        </div>
        <div class="form-group">
          <label>Number of people</label>
          <input type="number" id="venue-pax" class="form-control" value="2" min="1" max="20" />
        </div>
        <div class="form-group">
          <label>Your name</label>
          <input type="text" id="venue-name" class="form-control" value="${State.user?.name || ''}" />
        </div>
        <div class="form-group">
          <label>Mobile</label>
          <input type="tel" id="venue-mobile" class="form-control" value="${State.user?.mobile || ''}" maxlength="10" />
        </div>
        <div class="form-group">
          <label>Notes</label>
          <input type="text" id="venue-notes" class="form-control" placeholder="Any special request..." />
        </div>
      </div>

      <button class="btn btn-success btn-block" onclick='Shops.confirmVenue(${JSON.stringify(pkg).replace(/'/g, "&#39;")}, ${shopId})'>
        Confirm ${pkg.price === 0 ? 'Reservation' : 'Booking Request'}
      </button>
    `;
  },

  confirmVenue(pkg, shopId) {
    const shop = getShop(shopId);
    const name = document.getElementById('venue-name').value.trim() || 'Guest';
    const mobile = document.getElementById('venue-mobile').value.trim();
    const date = document.getElementById('venue-date').value;
    const pax = document.getElementById('venue-pax').value;
    const notes = document.getElementById('venue-notes').value.trim();

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      UI.toast('Enter a valid mobile number');
      return;
    }

    const booking = {
      id: 'V' + Date.now().toString().slice(-6),
      package: pkg,
      shopId,
      shopName: shop.name,
      name, mobile, date, pax, notes,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      type: 'venue'
    };

    State.addBooking(booking);
    if (!State.user) State.setUser({ name, mobile });

    document.getElementById('app').innerHTML = `
      <div class="card" style="text-align:center; padding:28px 16px;">
        <div style="font-size:3rem;">🎉</div>
        <h2 style="margin:12px 0;">Preview request saved</h2>
        <p style="font-weight:600;">${booking.id}</p>
        <p class="text-muted" style="margin:8px 0;">${pkg.name} · ${shop.name}</p>
        <p class="text-muted">${date} · ${pax} people</p>
        <p style="margin-top:16px; font-size:0.9rem;">This is a local demo only. No request was sent to the venue. Contact the venue directly to make a real reservation.</p>
        <button class="btn btn-primary btn-block" style="margin-top:20px;" onclick="Orders.show()">My Bookings</button>
        <button class="btn btn-outline btn-block" onclick="App.showHome()">Home</button>
      </div>
    `;
  },

  callShop(shopId) {
    const shop = getShop(shopId);
    if (shop?.phone) {
      window.location.href = `tel:+91${shop.phone}`;
    } else {
      UI.toast('Phone number not available');
    }
  },

  whatsappShop(shopId) {
    const shop = getShop(shopId);
    if (shop?.whatsapp) {
      const text = encodeURIComponent(`Hi, I found you on StreetHub. I have a query.`);
      window.open(`https://wa.me/91${shop.whatsapp}?text=${text}`, '_blank');
    } else {
      UI.toast('WhatsApp not available');
    }
  }
};
