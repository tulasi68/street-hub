/**
 * Per-shop chat – messages stored only in localStorage on this device.
 * Resident types what they need; shopkeeper replies (same device for demo,
 * or later via real push when backend is added).
 */
const Chat = {
  /** Get all threads: { [shopId]: { shopName, messages: [...] } } */
  getAll() {
    try {
      return JSON.parse(localStorage.getItem('sh_chats') || '{}');
    } catch (e) {
      return {};
    }
  },

  saveAll(data) {
    localStorage.setItem('sh_chats', JSON.stringify(data));
  },

  getThread(shopId) {
    const all = this.getAll();
    return all[shopId] || { shopName: getShop(shopId)?.name || 'Shop', messages: [] };
  },

  addMessage(shopId, shopName, text, from) {
    // from: 'resident' | 'shop'
    const all = this.getAll();
    if (!all[shopId]) {
      all[shopId] = { shopName, messages: [] };
    }
    all[shopId].shopName = shopName;
    all[shopId].messages.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text: text.trim(),
      from,
      at: new Date().toISOString(),
      read: from === 'resident' ? false : true
    });
    this.saveAll(all);
    return all[shopId];
  },

  markRead(shopId) {
    const all = this.getAll();
    if (!all[shopId]) return;
    all[shopId].messages.forEach(m => {
      if (m.from === 'shop') m.read = true;
    });
    this.saveAll(all);
  },

  unreadCount() {
    const all = this.getAll();
    let n = 0;
    Object.values(all).forEach(t => {
      t.messages.forEach(m => {
        if (m.from === 'shop' && !m.read) n++;
      });
    });
    return n;
  },

  /** List of shops that have any chat, newest last message first */
  listThreads() {
    const all = this.getAll();
    return Object.entries(all)
      .map(([shopId, t]) => {
        const last = t.messages[t.messages.length - 1];
        const unread = t.messages.filter(m => m.from === 'shop' && !m.read).length;
        return {
          shopId: Number(shopId),
          shopName: t.shopName,
          lastText: last?.text || '',
          lastAt: last?.at || '',
          unread
        };
      })
      .filter(t => t.lastAt)
      .sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));
  },

  open(shopId) {
    const shop = getShop(shopId);
    if (!shop) {
      UI.toast('Shop not found');
      return;
    }
    this._shopId = shopId;
    this._shopName = shop.name;
    this.markRead(shopId);
    this.render();
  },

  render() {
    const shopId = this._shopId;
    const shop = getShop(shopId);
    const thread = this.getThread(shopId);
    const app = document.getElementById('app');
    UI.renderBottomNav('orders');

    const messagesHtml = thread.messages.length === 0
      ? `<div class="empty" style="padding:24px 12px;">
           No messages yet.<br>
           <span class="text-muted" style="font-size:0.85rem;">Type what you need – the shopkeeper will reply here.</span>
         </div>`
      : thread.messages.map(m => {
          const isMe = m.from === 'resident';
          const time = new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          return `
            <div style="display:flex; justify-content:${isMe ? 'flex-end' : 'flex-start'}; margin-bottom:10px;">
              <div style="
                max-width:80%;
                padding:10px 12px;
                border-radius:14px;
                background:${isMe ? 'var(--primary)' : '#f1f5f9'};
                color:${isMe ? 'white' : 'var(--text)'};
                font-size:0.9rem;
                line-height:1.35;
              ">
                ${this._escape(m.text)}
                <div style="font-size:0.68rem; opacity:0.75; margin-top:4px; text-align:right;">${time}</div>
              </div>
            </div>
          `;
        }).join('');

    app.innerHTML = `
      <div class="flex-between mb-12">
        ${UI.backButton(`Shops.openShop(${shopId})`)}
        <div style="text-align:center; flex:1; min-width:0;">
          <strong style="font-size:0.95rem;">${shop.name}</strong>
          <div class="text-muted" style="font-size:0.72rem;">Chat · stored on this phone only</div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="Shops.callShop(${shopId})" title="Call">📞</button>
      </div>

      <div class="card" style="padding:12px; min-height:220px; max-height:48vh; overflow-y:auto;" id="chat-messages">
        ${messagesHtml}
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:8px;">
        <p class="text-muted" style="font-size:0.75rem; margin-bottom:8px;">
          No catalogue needed – just type what you want (e.g. “2 packets milk, 1 bread”).
        </p>
        <div style="display:flex; gap:8px; align-items:flex-end;">
          <textarea id="chat-input" class="form-control" rows="2" placeholder="What do you need?"
            style="resize:none; flex:1; min-height:44px;"></textarea>
          <button class="btn btn-primary" style="height:44px; padding:0 16px;" onclick="Chat.sendResident()">Send</button>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; background:#f8fafc;">
        <p class="text-muted" style="font-size:0.75rem; margin-bottom:8px;">
          <strong>Demo – shopkeeper reply</strong> (on a real phone the shopkeeper would reply from their device)
        </p>
        <div style="display:flex; gap:8px;">
          <input type="text" id="chat-shop-input" class="form-control" placeholder="Shopkeeper types reply…" style="flex:1;" />
          <button class="btn btn-outline btn-sm" onclick="Chat.sendShop()">Reply</button>
        </div>
      </div>
    `;

    const box = document.getElementById('chat-messages');
    if (box) box.scrollTop = box.scrollHeight;

    const input = document.getElementById('chat-input');
    if (input) {
      input.focus();
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          Chat.sendResident();
        }
      });
    }
  },

  sendResident() {
    const el = document.getElementById('chat-input');
    const text = (el?.value || '').trim();
    if (!text) {
      UI.toast('Type a message first');
      return;
    }
    this.addMessage(this._shopId, this._shopName, text, 'resident');
    UI.toast('Sent to ' + this._shopName);
    this.render();
  },

  sendShop() {
    const el = document.getElementById('chat-shop-input');
    const text = (el?.value || '').trim();
    if (!text) {
      UI.toast('Type a reply first');
      return;
    }
    this.addMessage(this._shopId, this._shopName, text, 'shop');
    UI.toast('Reply sent – resident notified (on this device)');
    this.render();
  },

  showInbox() {
    const threads = this.listThreads();
    const app = document.getElementById('app');
    UI.renderBottomNav('orders');

    if (threads.length === 0) {
      app.innerHTML = `
        <h2 style="margin-bottom:12px;">Chats</h2>
        <div class="empty">
          No chats yet.<br>
          <span class="text-muted" style="font-size:0.9rem;">Open any shop and tap Chat to message the shopkeeper.</span>
          <button class="btn btn-primary" style="margin-top:16px;" onclick="App.showHome()">Browse shops</button>
        </div>
      `;
      return;
    }

    app.innerHTML = `
      <h2 style="margin-bottom:12px;">Chats</h2>
      <p class="text-muted" style="font-size:0.8rem; margin-bottom:12px;">Stored only on this phone. No central server.</p>
      ${threads.map(t => `
        <div class="card shop-card" onclick="Chat.open(${t.shopId})" style="cursor:pointer;">
          <div class="shop-img">${getShop(t.shopId)?.emoji || '💬'}</div>
          <div class="shop-info">
            <div class="flex-between">
              <h3>${t.shopName}</h3>
              ${t.unread ? `<span class="badge" style="background:var(--danger); color:white;">${t.unread}</span>` : ''}
            </div>
            <div class="shop-meta" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
              ${this._escape(t.lastText)}
            </div>
            <div class="text-muted" style="font-size:0.72rem; margin-top:2px;">
              ${t.lastAt ? new Date(t.lastAt).toLocaleString() : ''}
            </div>
          </div>
        </div>
      `).join('')}
    `;
  },

  _escape(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }
};
