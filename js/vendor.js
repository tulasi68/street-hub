/**
 * Vendor-owned catalogue tools. All vendor data remains in this browser's localStorage.
 * Sharing is explicit: export a catalogue snapshot and send it to buyers.
 */
const Vendor = {
  key: 'sh_vendor_catalogues_v1',
  all() { try { return JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (_) { return {}; } },
  saveAll(data) { localStorage.setItem(this.key, JSON.stringify(data)); },
  record(shopId) { return this.all()[String(shopId)] || null; },
  shop(shop) { const r=this.record(shop.id); if (!r) return shop; const merged={...shop,...(r.shop||{}),announcement:r.announcement||''}; if (merged.paymentLink && !/^https:\/\//i.test(merged.paymentLink)) merged.paymentLink=''; return merged; },
  products(shopId) { const r=this.record(shopId); return r && Array.isArray(r.products) ? r.products : (PRODUCTS[shopId] || []); },
  setRecord(shopId, patch) {
    const all=this.all(), old=all[String(shopId)] || {};
    all[String(shopId)]={...old,...patch, updatedAt:new Date().toISOString()};
    this.saveAll(all);
  },
  escape(value) { return String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
  show() {
    const app=document.getElementById('app'); UI.renderBottomNav('profile');
    app.innerHTML=`
      <div class="flex-between mb-12">${UI.backButton("App.showProfile()")}<h2>Vendor catalogue</h2><span></span></div>
      <div class="card">
        <p class="text-muted">Manage a shop on this phone. Changes stay in this browser until you export and share the catalogue.</p>
        <div class="form-group"><label>Choose shop</label><select id="vendor-shop" class="form-control">${SHOPS.map(s=>`<option value="${s.id}">${this.escape(s.name)}</option>`).join('')}</select></div>
        <button class="btn btn-primary btn-block" onclick="Vendor.loadEditor()">Manage this shop</button>
      </div>
      <div class="card">
        <h3>Import a shared catalogue</h3>
        <p class="text-muted">Buyers can load a catalogue file received from a vendor. This replaces that shop's local catalogue on this phone only.</p>
        <input id="vendor-import-file" type="file" accept=".json,application/json" class="form-control" />
        <button class="btn btn-outline btn-block" onclick="Vendor.importSnapshot()">Import catalogue file</button>
      </div>
      <p class="text-muted" style="font-size:.75rem;">No account, central database, or background synchronisation is used. Keep your own exported backup if you change or reset phones.</p>`;
  },
  loadEditor() {
    const id=Number(document.getElementById('vendor-shop').value), shop=getShop(id), saved=this.record(id)||{};
    const current=this.shop(shop), products=this.products(id);
    const app=document.getElementById('app');
    app.innerHTML=`
      <div class="flex-between mb-12">${UI.backButton("Vendor.show()")}<h2>Manage shop</h2><span></span></div>
      <div class="card">
        <h3>${this.escape(shop.name)}</h3>
        <div class="form-group"><label>Vendor phone number (for calls)</label><input id="v-phone" class="form-control" inputmode="numeric" value="${this.escape(current.phone||'')}" placeholder="10-digit number"></div>
        <div class="form-group"><label>WhatsApp number</label><input id="v-whatsapp" class="form-control" inputmode="numeric" value="${this.escape(current.whatsapp||'')}"></div>
        <div class="form-group"><label>UPI ID (optional)</label><input id="v-upi" class="form-control" value="${this.escape(current.upiId||'')}" placeholder="name@bank"></div>
        <div class="form-group"><label>UPI payment link (optional)</label><input id="v-payment" class="form-control" value="${this.escape(current.paymentLink||'')}" placeholder="https://..."></div>
        <div class="form-group"><label>Daily announcement (4 lines maximum)</label><textarea id="v-announcement" class="form-control" rows="4" maxlength="280" placeholder="Today's offers, fresh arrivals, timings...">${this.escape(current.announcement||'')}</textarea></div>
        <button class="btn btn-primary btn-block" onclick="Vendor.saveShop(${id})">Save shop details</button>
      </div>
      <div class="card">
        <h3>Products</h3>
        <p class="text-muted">Add or update one item. For many items, use the CSV upload below.</p>
        <div class="form-group"><label>Product name</label><input id="v-product-name" class="form-control" placeholder="Product name"></div>
        <div class="form-group"><label>Category</label><input id="v-product-category" class="form-control" placeholder="e.g. Staples"></div>
        <div class="form-group"><label>Pack size / weight</label><input id="v-product-weight" class="form-control" placeholder="e.g. 1 kg"></div>
        <div class="form-group"><label>Price (₹)</label><input id="v-product-price" type="number" min="0" step=".01" class="form-control"></div>
        <div class="form-group"><label>MRP (₹, optional)</label><input id="v-product-mrp" type="number" min="0" step=".01" class="form-control"></div>
        <div class="form-group"><label>Stock quantity</label><input id="v-product-stock" type="number" min="0" step="1" value="0" class="form-control"></div>
        <button class="btn btn-primary btn-block" onclick="Vendor.addProduct(${id})">Add product</button>
        <div class="section-title">Current products (${products.length})</div>
        ${products.map(p=>`<div class="product-item"><div class="product-info"><strong>${this.escape(p.name)}</strong><div class="meta">${this.escape(p.category||'')} · ₹${Number(p.price||0)} · Stock: ${Number(p.stock||0)}</div></div><button class="btn btn-outline btn-sm" onclick="Vendor.editProduct(${id},${Number(p.id)})">Edit</button></div>`).join('')}
      </div>
      <div class="card">
        <h3>Bulk upload / update (CSV)</h3>
        <p class="text-muted">Columns: name, category, weight, price, mrp, stock. Existing products with the same name are updated.</p>
        <button class="btn btn-outline btn-block" onclick="Vendor.downloadCsvTemplate()">Download CSV template</button>
        <input id="v-csv-file" type="file" accept=".csv,text/csv" class="form-control">
        <button class="btn btn-outline btn-block" onclick="Vendor.importCsv(${id})">Import CSV</button>
      </div>
      <button class="btn btn-success btn-block" onclick="Vendor.exportSnapshot(${id})">Export / share catalogue with buyers</button>`;
  },
  saveShop(id) {
    const phone=document.getElementById('v-phone').value.trim(), whatsapp=document.getElementById('v-whatsapp').value.trim();
    const upiId=document.getElementById('v-upi').value.trim(), paymentLink=document.getElementById('v-payment').value.trim();
    if(phone && !/^[6-9]\d{9}$/.test(phone)){UI.toast('Enter a valid 10-digit vendor phone');return;}
    if(whatsapp && !/^[6-9]\d{9}$/.test(whatsapp)){UI.toast('Enter a valid 10-digit WhatsApp number');return;}
    if(paymentLink && !/^https:\/\//i.test(paymentLink)){UI.toast('Payment link must start with https://');return;}
    const shop=this.record(id)?.shop||{};
    this.setRecord(id,{shop:{...shop,phone,whatsapp,upiId,paymentLink},announcement:document.getElementById('v-announcement').value.trim().split('\n').slice(0,4).join('\n')});
    UI.toast('Shop details saved on this phone'); this.loadEditor();
  },
  addProduct(id) {
    const name=document.getElementById('v-product-name').value.trim(), price=Number(document.getElementById('v-product-price').value);
    if(!name || !Number.isFinite(price) || price<0){UI.toast('Enter product name and valid price');return;}
    const items=this.products(id).slice(), category=document.getElementById('v-product-category').value.trim();
    const next=Math.max(Date.now(),...items.map(p=>Number(p.id)||0))+1;
    items.push({id:next,name,category,weight:document.getElementById('v-product-weight').value.trim(),price,mrp:Number(document.getElementById('v-product-mrp').value)||price,stock:Math.max(0,Number(document.getElementById('v-product-stock').value)||0)});
    this.setRecord(id,{products:items}); UI.toast('Product added'); this.loadEditor();
  },
  editProduct(id, productId) {
    const p=this.products(id).find(x=>Number(x.id)===productId); if(!p)return;
    const name=prompt('Product name',p.name); if(name===null)return;
    const priceText=prompt('Price (₹)',p.price); if(priceText===null)return;
    const price=Number(priceText); if(!name.trim()||!Number.isFinite(price)||price<0){UI.toast('Invalid product details');return;}
    const items=this.products(id).map(x=>Number(x.id)===productId?{...x,name:name.trim(),price}:x);
    this.setRecord(id,{products:items}); this.loadEditor();
  },
  parseCsv(text) {
    const rows=[]; let row=[], cell='', quoted=false;
    for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"'){quoted=!quoted;}else if(ch===','&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}else cell+=ch;}
    row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows;
  },
  importCsv(id) {
    const file=document.getElementById('v-csv-file').files[0]; if(!file){UI.toast('Choose a CSV file');return;}
    const reader=new FileReader(); reader.onload=()=>{try{
      const rows=this.parseCsv(String(reader.result||'')); if(rows.length<2)throw new Error('CSV has no product rows');
      const headers=rows.shift().map(x=>x.trim().toLowerCase()); const idx=k=>headers.indexOf(k);
      const required=['name','price']; if(required.some(k=>idx(k)<0))throw new Error('CSV needs name and price columns');
      const items=this.products(id).slice(); let count=0;
      rows.forEach(row=>{const name=(row[idx('name')]||'').trim(), price=Number(row[idx('price')]);if(!name||!Number.isFinite(price)||price<0)return;
        const product={id:Date.now()+count,name,category:row[idx('category')]||'Other',weight:row[idx('weight')]||'',price,mrp:Number(row[idx('mrp')])||price,stock:Math.max(0,Number(row[idx('stock')])||0)};
        const existing=items.findIndex(p=>p.name.toLowerCase()===name.toLowerCase()); if(existing>=0)items[existing]={...items[existing],...product,id:items[existing].id};else items.push(product);count++;
      });
      if(!count)throw new Error('No valid product rows found'); this.setRecord(id,{products:items}); UI.toast(count+' products imported'); this.loadEditor();
    }catch(e){UI.toast(e.message||'Could not import CSV');}}; reader.readAsText(file);
  },
  downloadCsvTemplate() { this.download('street-hub-products-template.csv','name,category,weight,price,mrp,stock\nExample Rice,Staples,1 kg,80,90,20\n'); },
  exportSnapshot(id) {
    const shop=getShop(id), data={format:'street-hub-catalogue',version:1,shop:this.shop(shop),products:this.products(id),exportedAt:new Date().toISOString()};
    this.download('street-hub-'+id+'-catalogue.json',JSON.stringify(data,null,2));
    UI.toast('Catalogue exported. Share this file with buyers.');
  },
  importSnapshot() {
    const file=document.getElementById('vendor-import-file').files[0];if(!file){UI.toast('Choose a catalogue JSON file');return;}
    const reader=new FileReader();reader.onload=()=>{try{
      const data=JSON.parse(String(reader.result||''));if(data.format!=='street-hub-catalogue'||data.version!==1||!data.shop||!Array.isArray(data.products))throw new Error('This is not a valid StreetHub catalogue');
      const id=Number(data.shop.id);if(!getShop(id))throw new Error('Shop is not part of this StreetHub version');
      this.setRecord(id,{shop:data.shop,announcement:data.shop.announcement||'',products:data.products});
      UI.toast('Catalogue imported on this phone');this.show();
    }catch(e){UI.toast(e.message||'Could not import catalogue');}};reader.readAsText(file);
  },
  download(filename,content) { const blob=new Blob([content],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
};
