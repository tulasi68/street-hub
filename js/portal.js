/* StreetHub role-based portal. Vendor drafts/catalogues stay on this device; only explicit publish reaches the marketplace. */
const Portal = {
  user:null, stores:[], categories:[], units:[], selectedStore:null, phoneVerificationToken:'', otpPurpose:'register', phoneChangeTarget:'',
  esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));},
  money(v){return '₹'+Number(v||0).toFixed(2);},
  statusLabel(status){
    return ({received:'Order received',accepted:'Accepted by shop',preparing:'Being prepared',ready:'Ready for pickup',out_for_delivery:'Out for delivery',completed:'Completed',rejected:'Declined by shop',cancelled:'Cancelled'})[status]||String(status||'Unknown').replace(/_/g,' ');
  },
  nextOrderStatuses(order){
    const map={received:['accepted','rejected'],accepted:['preparing','cancelled'],preparing:order.fulfilment==='delivery'?['out_for_delivery','cancelled']:['ready','cancelled'],ready:['completed'],out_for_delivery:['completed']};
    return map[order.status]||[];
  },
  async api(path,method='GET',data){
    const r=await fetch('/api'+path,{method,credentials:'same-origin',headers:data?{'content-type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
    const j=await r.json().catch(()=>({error:'Unexpected server response'}));
    if(!r.ok) throw Object.assign(new Error(j.error||'Request failed'),{locked:j.locked});
    return j;
  },
  toast(msg){if(typeof UI!=='undefined')UI.toast(msg);else alert(msg);},
  async init(){
    const app=document.getElementById('app');
    app.innerHTML='<div class="card">Loading StreetHub…</div>';
    try{
      const [cats,units,config]=await Promise.all([this.api('/categories'),this.api('/units'),this.api('/auth/config')]);
      this.googleClientId=config.googleClientId;
      this.categories=cats.categories||[];this.units=units.units||[];
      try{const m=await this.api('/me');this.user=m.user;}catch(_){this.user=null;}
      if(!this.user){this.loginScreen();return;}
      await this.refresh();
      this.home();
    }catch(e){app.innerHTML='<div class="card"><h2>StreetHub</h2><p>'+this.esc(e.message)+'</p><button class="btn btn-primary" onclick="Portal.init()">Retry</button><button class="btn btn-outline btn-block" onclick="App.showHome()">Browse sample preview</button></div>';}
  },
  async refresh(){
    if(!this.user)return;
    if(this.user.role==='admin'){
      const [a,b,c]=await Promise.all([this.api('/admin/requests'),this.api('/admin/stores'),this.api('/admin/users')]);
      this.pending=a;this.adminStores=b.stores||[];this.adminUsers=c.users||[];
    }else if(this.user.role==='vendor'){
      const r=await this.api('/vendor/stores');this.stores=r.stores||[];
    }else{
      const r=await this.api('/stores');this.stores=r.stores||[];
    }
  },
  shell(content,active='home'){
    document.getElementById('app').innerHTML=content;
    const nav=document.getElementById('bottom-nav');
    if(!this.user){nav.innerHTML='';return;}
    const tabs=this.user.role==='admin'?[['home','Admin'],['stores','Stores'],['orders','Orders'],['profile','Profile']]:
      this.user.role==='vendor'?[['home','My stores'],['orders','Orders'],['profile','Profile']]:
      [['home','Explore'],['cart','Cart'],['orders','Orders'],['profile','Profile']];
    nav.innerHTML=tabs.map(([id,label])=>'<button class="nav-item '+(active===id?'active':'')+'" onclick="Portal.go(\''+id+'\')">'+label+'</button>').join('');
  },
  loginScreen(){
    this.pendingPassword='';
    document.getElementById('bottom-nav').innerHTML='';
    this.credential='';
    if(this.googleClientId){this.googleScreen();return;}
    document.getElementById('app').innerHTML='<section class="card" role="dialog" aria-label="Sign in"><h2>StreetHub sign in</h2><div class="form-group"><label>Phone number</label><input id="login-phone" class="form-control" inputmode="numeric" autocomplete="username" maxlength="10" placeholder="10-digit mobile number"></div><div class="form-group"><label>Password</label><input id="login-password" type="password" class="form-control" autocomplete="current-password" maxlength="128" placeholder="At least 8 characters"></div><button class="btn btn-outline btn-block" onclick="Portal.startRegister()">Register</button><button class="btn btn-primary btn-block" onclick="Portal.signIn()">Sign in</button><p class="text-muted">Forgot your password? Ask the StreetHub admin for a temporary one.</p><button class="btn btn-outline btn-block" onclick="App.showHome()">Browse sample preview</button></section>';
  },
  googleScreen(){
    document.getElementById('app').innerHTML='<section class="card" role="dialog" aria-label="Sign in"><h2>StreetHub sign in</h2><p class="text-muted">Sign in or register with your Google account.</p><div id="google-button"></div><button class="btn btn-outline btn-block" onclick="App.showHome()">Browse sample preview</button></section>';
    const show=()=>{
      google.accounts.id.initialize({client_id:this.googleClientId,callback:r=>this.googleSignedIn(r.credential)});
      google.accounts.id.renderButton(document.getElementById('google-button'),{theme:'outline',size:'large',text:'continue_with',width:260});
    };
    if(window.google?.accounts?.id){show();return;}
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=show;
    s.onerror=()=>this.toast('Could not load Google sign-in. Check your connection and reload.');
    document.head.appendChild(s);
  },
  async googleSignedIn(credential){
    this.credential=credential;
    try{
      const r=await this.api('/auth/verify','POST',{credential,mode:'login'});
      if(r.needsPhone){this.authScreen();return;}
      if(r.needsAdminCode){this.pendingPhone=r.phone;await this.authRegistration(r.phone);this.adminForm();return;}
      if(r.pending){this.toast('Your account is awaiting admin approval');return;}
      await this.init();
    }catch(e){this.toast(e.message);}
  },
  adminForm(){
    document.getElementById('auth-role').value='admin';this.toggleVendorJoin();document.getElementById('auth-name').value='Administrator';
  },
  linkScreen(){
    document.getElementById('app').innerHTML='<section class="card"><h2>This number already has an account</h2><p>Enter its password, or a temporary password from the admin, to connect your Google account.</p><div class="form-group"><label>Password</label><input id="link-password" type="password" class="form-control" maxlength="128"></div><button class="btn btn-primary btn-block" onclick="Portal.linkAccount()">Connect Google account</button><button class="btn btn-outline btn-block" onclick="Portal.loginScreen()">Back</button></section>';
  },
  async linkAccount(){
    try{
      const r=await this.api('/auth/verify','POST',{credential:this.credential,mode:'link',phone:this.pendingPhone,password:document.getElementById('link-password').value,phoneVerificationToken:this.phoneVerificationToken});
      if(r.pending){this.loginScreen();this.toast('Connected. Your account is awaiting admin approval');return;}
      await this.init();
    }catch(e){this.toast(e.message);}
  },
  readLogin(){
    const phone=document.getElementById('login-phone').value.trim(),password=document.getElementById('login-password').value;
    if(!/^[6-9]\d{9}$/.test(phone)){this.toast('Enter a valid 10-digit Indian mobile number');return null;}
    if(password.length<8){this.toast('Password must be at least 8 characters');return null;}
    this.pendingPhone=phone;this.pendingPassword=password;
    return {phone,password};
  },
  startRegister(){
    this.pendingPassword='';this.authScreen();
  },
  async signIn(){
    const x=this.readLogin();if(!x)return;
    try{
      const r=await this.api('/auth/verify','POST',{...x,mode:'login'});
      if(r.needsAdminCode){await this.authRegistration(x.phone);document.getElementById('auth-role').value='admin';this.toggleVendorJoin();document.getElementById('auth-name').value='Administrator';document.getElementById('auth-password').value=x.password;return;}
      if(r.mustChange){document.getElementById('app').innerHTML='<section class="card"><h2>Choose a new password</h2><div class="form-group"><label>New password</label><input id="new-password" type="password" class="form-control" autocomplete="new-password" maxlength="128" placeholder="At least 8 characters"></div><button class="btn btn-primary btn-block" onclick="Portal.changePassword()">Save password</button></section>';return;}
      if(r.pending){this.toast('Your account is awaiting admin approval');return;}
      await this.init();
    }catch(e){
      if(e.locked){alert(e.message+' To reset your password, contact the StreetHub admin.');}
      else this.toast(e.message);
    }
  },
  authScreen(){
    const app=document.getElementById('app');
    app.innerHTML='<section class="card"><h2>Welcome to StreetHub</h2><p class="text-muted">A marketplace for residents of this community.</p><div class="form-group"><label>Mobile number</label><input id="auth-phone" class="form-control" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number"></div><button class="btn btn-primary btn-block" onclick="Portal.beginAuth()">Continue without OTP</button><p class="text-muted" style="font-size:.8rem;margin-top:12px">For community residents and approved vendors.</p></section>';
  },
  async beginAuth(){
    const phone=document.getElementById('auth-phone').value.trim();
    if(!/^[6-9]\d{9}$/.test(phone)){this.toast('Enter a valid 10-digit Indian mobile number');return;}
    try{await this.api('/auth/start','POST',{phone});this.otpPurpose='register';this.phoneChangeTarget='';this.showPhoneOtp(phone);}
    catch(e){this.toast(e.message);}
  },
  showPhoneOtp(phone){
    this.pendingPhone=phone;
    document.getElementById('app').innerHTML='<section class="card"><h2>Verify your mobile number</h2><p class="text-muted">Enter the SMS code sent to +91 '+this.esc(phone)+'.</p><div class="form-group"><label>SMS verification code</label><input id="phone-otp-code" class="form-control" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Enter code"></div><button class="btn btn-primary btn-block" onclick="Portal.verifyPhoneOtp()">Verify mobile number</button><button class="btn btn-outline btn-block" onclick="Portal.loginScreen()">Cancel</button></section>';
  },
  async verifyPhoneOtp(){
    const code=document.getElementById('phone-otp-code')?.value.trim()||'';
    try{
      const r=await this.api('/auth/otp/verify','POST',{phone:this.pendingPhone,code});
      this.phoneVerificationToken=r.phoneVerificationToken;
      if(this.otpPurpose==='phone-change'){
        await this.api('/profile/phone','POST',{phone:this.phoneChangeTarget,phoneVerificationToken:this.phoneVerificationToken});
        this.user.phone=this.phoneChangeTarget;this.phoneChangeTarget='';this.phoneVerificationToken='';this.toast('Verified mobile number updated');await this.profile();
      }else this.authRegistration(this.pendingPhone);
    }catch(e){this.toast(e.message);}
  },
  async beginPhoneChange(){
    const phone=document.getElementById('profile-new-phone')?.value.trim()||'';
    if(!/^[6-9]\d{9}$/.test(phone)){this.toast('Enter a valid 10-digit Indian mobile number');return;}
    try{await this.api('/auth/start','POST',{phone});this.otpPurpose='phone-change';this.phoneChangeTarget=phone;this.showPhoneOtp(phone);}
    catch(e){this.toast(e.message);}
  },
  async changePassword(){
    const newPassword=document.getElementById('new-password').value;
    if(newPassword.length<8){this.toast('Password must be at least 8 characters');return;}
    try{
      const r=await this.api('/auth/verify','POST',{phone:this.pendingPhone,password:this.pendingPassword,newPassword,mode:'login'});
      this.pendingPassword='';
      if(r.pending){this.loginScreen();this.toast('Password saved. Your account is awaiting admin approval');return;}
      await this.init();
    }catch(e){this.toast(e.message);}
  },
  async adminResetPassword(){
    const phone=document.getElementById('admin-reset-phone').value.trim(),out=document.getElementById('admin-reset-result');
    out.textContent='';
    if(!/^[6-9]\d{9}$/.test(phone)){this.toast('Enter a valid 10-digit mobile number');return;}
    if(!confirm('Have you confirmed this person by calling +91 '+phone+'?'))return;
    try{const r=await this.api('/admin/reset-password','POST',{phone});out.textContent='Temporary password for '+r.name+': '+r.temporary;}
    catch(e){this.toast(e.message);}
  },
  async authRegistration(phone){
    this.pendingPhone=phone;
    const app=document.getElementById('app');
    app.innerHTML='<section class="card"><h2>Complete your StreetHub sign-in</h2><p>Your mobile number must be verified by SMS before registration can be completed.</p><div class="form-group"><label>Your name</label><input id="auth-name" class="form-control" placeholder="Full name"></div>'+(this.credential?'':'<div class="form-group"><label>Choose a password</label><input id="auth-password" type="password" class="form-control" autocomplete="new-password" maxlength="128" placeholder="At least 8 characters"></div>')+'<div class="form-group"><label>Account type</label><select id="auth-role" class="form-control" onchange="Portal.toggleVendorJoin()"><option value="">Choose account type</option><option value="resident">Resident / Buyer</option><option value="vendor">Vendor</option><option value="admin">Admin</option></select></div><div id="auth-admin-group" class="form-group" style="display:none"><label>Admin access code</label><input id="auth-admin-code" type="password" class="form-control" autocomplete="current-password" placeholder="Admin-only passcode"></div><div id="auth-unit-group" style="display:none"><div class="form-group"><label>Apartment name</label><select id="auth-apartment" class="form-control"><option value="">Choose apartment</option>'+['Shriram Surabhi','Mahindra Eden','Sattva Misty Charm','Godrej Eternity','Purva Highlands','Sirri Habitat','Anand Aster','Shriram Symphonye'].map(a=>'<option>'+a+'</option>').join('')+'</select></div><div class="form-group"><label>Tower / Block (optional)</label><input id="auth-tower" class="form-control" maxlength="40"></div><div class="form-group"><label>Floor / Other (optional)</label><input id="auth-floor" class="form-control" maxlength="40"></div><div class="form-group"><label>Apartment number</label><input id="auth-flat" class="form-control" maxlength="20"></div></div><div id="auth-vendor-group" style="display:none"><p class="text-muted">No apartment or flat details are required. Admin approval is needed before you can use your vendor account.</p><div class="form-group"><label>Store type</label><select id="auth-vendor-category" class="form-control"><option value="">Choose store type</option>'+this.categories.map(c=>'<option value="'+this.esc(c.id)+'">'+this.esc(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label>Store name</label><input id="auth-vendor-store" class="form-control" maxlength="100" placeholder="Name of your shop"></div></div><button class="btn btn-primary btn-block" onclick="Portal.verifyAuth()">Continue & register</button><button class="btn btn-outline btn-block" onclick="Portal.authScreen()">Back</button></section>';
  },
  toggleVendorJoin(){
    const role=document.getElementById('auth-role').value;
    const v=role==='vendor',a=role==='admin';
    document.getElementById('auth-vendor-group').style.display=v?'block':'none';
    document.getElementById('auth-unit-group').style.display=role==='resident'?'block':'none';
    document.getElementById('auth-admin-group').style.display=a?'block':'none';
  },
  async verifyAuth(){
    const phone=this.pendingPhone,password=document.getElementById('auth-password')?.value||'';
    if(!this.credential&&password.length<8){this.toast('Password must be at least 8 characters');return;}
    const adminCode=document.getElementById('auth-admin-code')?.value||'',name=document.getElementById('auth-name').value.trim();
    const role=document.getElementById('auth-role').value;
    const value=i=>document.getElementById(i).value.trim();
    const home={apartment:value('auth-apartment'),tower:value('auth-tower'),floor:value('auth-floor'),flat:value('auth-flat')};
    if(!role){this.toast('Choose Resident or Vendor');return;}
    const storeName=document.getElementById('auth-vendor-store')?.value.trim()||'';
    const categoryId=document.getElementById('auth-vendor-category')?.value||'';
    if(!name){this.toast('Enter your name');return;}
    if(role==='resident'&&(!home.apartment||!home.flat)){this.toast('Select your apartment and enter your apartment number');return;}
    if(role==='vendor'&&(!storeName||!categoryId)){this.toast('Enter your store name and choose a store type');return;}
    if(role==='admin'&&!adminCode){this.toast('Enter the Admin access code');return;}
    
    try{
      const r=await this.api('/auth/verify','POST',{phone,password,credential:this.credential,name,role,...home,storeName,categoryId,adminCode,phoneVerificationToken:this.phoneVerificationToken});
      if(r.needsLink){this.linkScreen();return;}
      if(r.pending){document.getElementById('app').innerHTML='<div class="card"><h2>Registration received</h2><p>Your account is awaiting admin approval. You can sign in after approval.</p><button class="btn btn-outline btn-block" onclick="Portal.loginScreen()">Return</button></div>';return;}
      await this.init();
    }catch(e){this.toast(e.message);}
  },
  async go(tab){
    try{if(tab==='home')return this.home();if(tab==='stores')return this.admin();if(tab==='cart')return this.cart();if(tab==='orders')return this.orders();if(tab==='profile')return this.profile();}
    catch(e){this.toast(e.message);}
  },
  async home(){
    await this.refresh();
    if(this.user.role==='admin')return this.admin();
    if(this.user.role==='vendor')return this.vendorHome();
    const categoryTiles=this.categories.map(c=>'<div class="cat-item" onclick="Portal.filterCategory(\''+this.esc(c.id)+'\')"><span class="emoji">'+this.esc(c.emoji||'🏪')+'</span><span class="label">'+this.esc(c.name)+'</span></div>').join('');
    this.shell('<section class="card" style="background:linear-gradient(135deg,#0f766e 0%,#0d9488 100%);color:white;border:0;padding:20px"><h2 style="color:white;margin-bottom:5px">Welcome to StreetHub 👋</h2><p style="opacity:.92">Discover and support the shops around your neighbourhood.</p></section><div class="section-title">What do you need?</div><div class="category-grid">'+categoryTiles+'</div><div class="section-title"><span>Nearby shops</span><span class="text-muted">'+this.stores.length+' shops</span></div><input class="form-control" id="store-search" placeholder="Search shops and services" oninput="Portal.filterStores()"><div id="store-list">'+this.storeCards(this.stores)+'</div>','home');
  },
  filterCategory(id){
    const input=document.getElementById('store-search');if(!input)return;
    input.value=this.categoryName(id);this.filterStores();
    document.getElementById('store-list')?.scrollIntoView({behavior:'smooth',block:'start'});
  },
  storeCards(rows){
    if(!rows.length)return '<div class="empty">No stores have published their catalogue yet.</div>';
    return rows.map(s=>'<article class="card"><div class="flex-between"><div><h3>'+this.esc(s.name)+'</h3><p class="text-muted">'+this.esc(this.categoryName(s.categoryId))+(s.address?' · '+this.esc(s.address):'')+'</p></div><span class="badge">'+(s.isOpen?(s.openingHours?'Open':'Listing'): 'Details pending')+'</span></div>'+(s.description?'<p class="text-muted">'+this.esc(s.description)+'</p>':'')+(s.openingHours?'<p class="text-muted">'+this.esc(s.openingHours)+'</p>':'')+(s.announcement?'<p class="announcement">'+this.esc(s.announcement).replace(/\n/g,'<br>')+'</p>':'')+'<button class="btn btn-primary btn-block" onclick="Portal.openStore(\''+s.id+'\')">View store · '+(s.catalogue||[]).length+' items</button></article>').join('');
  },
  filterStores(){
    const q=document.getElementById('store-search').value.toLowerCase();
    document.getElementById('store-list').innerHTML=this.storeCards(this.stores.filter(s=>(s.name+' '+s.address+' '+this.categoryName(s.categoryId)+' '+(s.catalogue||[]).map(p=>p.name).join(' ')).toLowerCase().includes(q)));
  },
  categoryName(id){return (this.categories.find(c=>c.id===id)||{}).name||id||'Store';},
  async openStore(id){
    const s=this.stores.find(x=>x.id===id);if(!s)return;
    this.selectedStore=s;
    const products=s.catalogue||[];
    const pharmacyPaused=s.categoryId==='pharmacy';
    let payment='';
    if(!pharmacyPaused&&(s.payment?.upiId||s.payment?.paymentLink)){
      payment='<div class="card"><h3>Pay this vendor</h3>'+(s.payment.upiId?'<p>UPI ID: <strong>'+this.esc(s.payment.upiId)+'</strong></p>':'')+(s.payment.paymentLink?'<p><a href="'+this.esc(s.payment.paymentLink)+'" target="_blank" rel="noopener">Open payment link</a></p>':'')+'<div id="store-qr" style="margin-top:10px"></div></div>';
    }
    this.shell('<button class="btn btn-outline btn-sm" onclick="Portal.home()">← Back to stores</button><div class="card"><h2>'+this.esc(s.name)+'</h2><p class="text-muted">'+this.esc(this.categoryName(s.categoryId))+' · '+this.esc(s.address)+'</p><p>'+(s.isOpen?'🟢 Open':'🔴 Temporarily closed')+'</p>'+(s.announcement?'<div class="announcement">'+this.esc(s.announcement).replace(/\n/g,'<br>')+'</div>':'')+'</div>'+(pharmacyPaused?'<div class="card"><strong>Pharmacy ordering is temporarily unavailable.</strong><p class="text-muted">This pharmacy listing has not completed community pharmacist and licence review. Please contact the shop directly; do not pay through StreetHub for medicines.</p></div>':'')+payment+'<h3>Catalogue</h3>'+(products.length?products.map(p=>'<div class="card product-row"><div><strong>'+this.esc(p.name)+'</strong><p class="text-muted">'+this.esc(p.category||'')+' '+this.esc(p.weight||'')+'</p><strong>'+this.money(p.price)+'</strong>'+(p.stock!==undefined?'<p class="text-muted">Stock information: '+Number(p.stock)+'</p>':'')+'</div><button class="btn btn-primary btn-sm" '+(!s.isOpen||pharmacyPaused?'disabled':'')+' onclick="Portal.addCart(\''+s.id+'\',\''+this.esc(p.id)+'\')">Add</button></div>').join(''):'<div class="empty">No products published yet.</div>')+'<div class="card"><h3>Contact vendor</h3>'+((s.phone||s.vendorPhone)?'<a class="btn btn-outline btn-block" href="tel:'+this.esc(s.phone||s.vendorPhone)+'">Call shop</a><a class="btn btn-outline btn-block" href="https://wa.me/91'+this.esc(s.phone||s.vendorPhone)+'" target="_blank" rel="noopener">WhatsApp shop</a>':'<p class="text-muted">Contact details not available.</p>')+'<button class="btn btn-outline btn-block" onclick="Portal.chat(\''+s.id+'\',\'\')">Chat with vendor (after an order)</button></div>','home');
    if(window.QRCode&&(s.payment?.upiId||s.payment?.paymentLink)){
      const value=s.payment.upiId?'upi://pay?pa='+encodeURIComponent(s.payment.upiId)+'&pn='+encodeURIComponent(s.name):s.payment.paymentLink;
      if(s.payment.qrData){const img=document.createElement('img');img.src=s.payment.qrData;img.alt='Vendor payment QR';img.style.cssText='width:190px;max-width:100%';document.getElementById('store-qr')?.appendChild(img);}
      else QRCode.toCanvas(document.createElement('canvas'),value,{width:170},(err,canvas)=>{if(!err)document.getElementById('store-qr')?.appendChild(canvas);});
    }
  },
  cartData(){try{return JSON.parse(localStorage.getItem('sh_cart_v2')||'{}')}catch(_){return {}}},
  saveCartData(x){localStorage.setItem('sh_cart_v2',JSON.stringify(x));},
  addCart(storeId,productId){
    const s=this.stores.find(x=>x.id===storeId),p=(s?.catalogue||[]).find(x=>String(x.id)===String(productId));if(!p)return;
    const c=this.cartData();c[storeId]=c[storeId]||{storeName:s.name,items:[]};
    const old=c[storeId].items.find(x=>String(x.productId)===String(productId));
    if(old)old.qty++;else c[storeId].items.push({productId:p.id,name:p.name,price:Number(p.price)||0,qty:1});
    this.saveCartData(c);this.toast(p.name+' added to cart');
  },
  async cart(){
    const c=this.cartData(),groups=Object.entries(c).filter(([k,v])=>v.items?.length);
    this.shell('<h2>Your cart</h2>'+(!groups.length?'<div class="empty">Your cart is empty.</div>':groups.map(([id,g])=>'<section class="card"><h3>'+this.esc(g.storeName)+'</h3>'+g.items.map(i=>'<div class="flex-between"><span>'+this.esc(i.name)+' × '+i.qty+'</span><strong>'+this.money(i.price*i.qty)+'</strong></div>').join('')+'<p class="text-right"><strong>Subtotal: '+this.money(g.items.reduce((a,i)=>a+i.price*i.qty,0))+'</strong></p><button class="btn btn-primary btn-block" onclick="Portal.checkout(\''+id+'\')">Checkout this store only</button></section>').join('')),'cart');
  },
  async checkout(storeId){
    const c=this.cartData(),g=c[storeId];if(!g)return;
    const s=this.stores.find(x=>x.id===storeId);if(s?.categoryId==='pharmacy'){this.toast('Pharmacy ordering is paused until pharmacist and licence review is completed');return;}if(!s?.isOpen){this.toast('This store is temporarily closed');return;}
    const methods=[];
    if(s.payment?.upiId)methods.push('<option value="upi">UPI payment</option>');
    if(s.payment?.paymentLink)methods.push('<option value="payment_link">Payment link</option>');
    methods.push('<option value="cash_pickup">Cash on pickup</option>');
    if(s.fulfilment?.delivery)methods.push('<option value="cash_delivery">Cash on delivery</option>');
    const fulfil=s.fulfilment||{};
    const delivery=fulfil.delivery?'<option value="delivery">Delivery</option>':'';
    const pickup=fulfil.pickup?'<option value="pickup">Pickup</option>':'';
    const total=g.items.reduce((a,i)=>a+i.price*i.qty,0);
    this.checkoutStoreId=storeId;this.selectedStore=s;
    this.shell('<button class="btn btn-outline btn-sm" onclick="Portal.cart()">← Back to cart</button><section class="card"><h2>Checkout · '+this.esc(g.storeName)+'</h2><p>Only this store will be checked out. Other vendors remain separate in your cart.</p><h3>Total: '+this.money(total)+'</h3><div class="form-group"><label>Fulfilment</label><select id="co-fulfil" class="form-control" onchange="Portal.checkoutPaymentOptions()">'+pickup+delivery+'</select></div><div class="form-group"><label>Payment</label><select id="co-payment" class="form-control">'+methods.join('')+'</select></div><div class="form-group"><label>Order note (optional)</label><textarea id="co-notes" class="form-control" rows="2"></textarea></div><button class="btn btn-primary btn-block" onclick="Portal.placeOrder(\''+storeId+'\')">Place order</button></section>','cart');
    this.checkoutPaymentOptions();
  },
  checkoutPaymentOptions(){
    const s=this.selectedStore||this.stores.find(x=>x.id===this.checkoutStoreId),fulfil=document.getElementById('co-fulfil')?.value,select=document.getElementById('co-payment');
    if(!select||!s)return;const values=[];
    if(s.payment?.upiId)values.push(['upi','UPI payment']);
    if(s.payment?.paymentLink)values.push(['payment_link','Payment link']);
    values.push([fulfil==='delivery'?'cash_delivery':'cash_pickup',fulfil==='delivery'?'Cash on delivery':'Cash on pickup']);
    select.innerHTML=values.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');
  },
  async placeOrder(storeId){
    const c=this.cartData(),g=c[storeId];if(!g)return;
    const fulfilment=document.getElementById('co-fulfil').value,paymentMethod=document.getElementById('co-payment').value;
    try{
      const r=await this.api('/orders','POST',{storeId,items:g.items,fulfilment,paymentMethod,notes:document.getElementById('co-notes').value});
      delete c[storeId];this.saveCartData(c);
      const s=this.stores.find(x=>x.id===storeId);
      this.toast('Order placed: '+r.orderId.slice(0,8));
      if(paymentMethod==='payment_link'&&s?.payment?.paymentLink)window.open(s.payment.paymentLink,'_blank','noopener');
      if(paymentMethod==='upi'&&s?.payment?.upiId){const amount=g.items.reduce((a,i)=>a+i.price*i.qty,0);location.href='upi://pay?pa='+encodeURIComponent(s.payment.upiId)+'&pn='+encodeURIComponent(s.name)+'&am='+amount.toFixed(2)+'&cu=INR';}
      this.orders();
    }catch(e){this.toast(e.message);}
  },
  async orders(){
    const r=await this.api('/orders'),rows=r.orders||[];
    const cards=rows.map(o=>{
      const steps=['received','accepted','preparing',o.fulfilment==='delivery'?'out_for_delivery':'ready','completed'];
      const terminal=['rejected','cancelled'].includes(o.status);
      const currentIndex=steps.indexOf(o.status);
      const progress=terminal
        ? '<p class="text-muted">'+this.statusLabel(o.status)+'</p>'
        : '<ol class="order-progress">'+steps.map((s,i)=>'<li class="'+(i<=currentIndex?'done':'')+'">'+this.statusLabel(s)+'</li>').join('')+'</ol>';
      const updated=o.updated_at||o.created_at;
      const vendorActions=this.user.role==='vendor'?(()=>{
        const next=this.nextOrderStatuses(o);
        return next.length?'<div class="form-group"><label for="order-status-'+this.esc(o.id)+'">Next status</label><select id="order-status-'+this.esc(o.id)+'" class="form-control">'+next.map(s=>'<option value="'+s+'">'+this.statusLabel(s)+'</option>').join('')+'</select></div><button class="btn btn-outline btn-block" onclick="Portal.updateOrder(\''+this.esc(o.id)+'\')">Update order</button>':'<p class="text-muted">No further status changes are available.</p>';
      })():'';
      return '<article class="card"><div class="flex-between"><strong>'+this.esc(o.store_name||o.store_id)+'</strong><span class="badge">'+this.statusLabel(o.status)+'</span></div><p class="text-muted">'+new Date(o.created_at+'Z').toLocaleString()+' · '+this.money(o.total)+'</p>'+(this.user.role==='resident'?'<p class="text-muted">Last updated: '+new Date(updated+'Z').toLocaleString()+'</p>'+progress:'')+(o.resident?'<p>'+this.esc(o.resident.name)+' · +91 '+this.esc(o.resident.phone)+'<br>'+this.esc(o.resident.apartment||'')+' '+this.esc(o.resident.tower||'')+' '+this.esc(o.resident.floor||'')+' '+this.esc(o.resident.flat||'')+'</p>':'')+'<ul>'+o.items.map(i=>'<li>'+this.esc(i.name)+' × '+i.qty+' — '+this.money(i.lineTotal)+'</li>').join('')+'</ul>'+vendorActions+(this.user.role==='vendor'?'<button class="btn btn-outline btn-block" onclick="Portal.chat(\''+this.esc(o.store_id)+'\',\''+this.esc(o.resident_id)+'\',true)">Message buyer</button>':'')+'</article>';
    }).join('');
    this.shell('<h2>Orders</h2>'+(!rows.length?'<div class="empty">No orders yet.</div>':cards),'orders');
  },
  async updateOrder(id){
    const status=document.getElementById('order-status-'+id)?.value;
    if(!status)return;
    try{await this.api('/orders/'+id,'PATCH',{status});this.toast('Order updated');await this.orders();}catch(e){this.toast(e.message);}
  },
  async chat(storeId,residentId,vendor=false){
    const app=document.getElementById('app');
    try{
      const r=await this.api('/stores/'+storeId+'/messages');
      app.innerHTML='<button class="btn btn-outline btn-sm" onclick="Portal.orders()">← Back</button><h2>Chat</h2><div class="card" id="chat-list">'+(r.messages||[]).map(m=>'<p><strong>'+(m.sender_id===this.user.id?'You':'Other')+':</strong> '+this.esc(m.body)+'</p>').join('')+'</div><div class="form-group"><textarea id="chat-message" class="form-control" rows="2" placeholder="Type a message"></textarea></div><button class="btn btn-primary btn-block" onclick="Portal.sendChat(\''+storeId+'\',\''+(residentId||'')+'\')">Send</button>';
    }catch(e){this.toast(e.message);}
  },
  async sendChat(storeId,residentId){
    try{await this.api('/stores/'+storeId+'/messages','POST',{residentId,body:document.getElementById('chat-message').value});this.chat(storeId,residentId);}catch(e){this.toast(e.message);}
  },
  async vendorHome(){
    this.shell('<div class="page-head"><div><h2>My stores</h2><p class="text-muted">Manage each store separately. Tap the status control to change availability.</p></div><button class="btn btn-outline btn-sm" onclick="Portal.requestStore()">Add store</button></div>'+(!this.stores.length?'<div class="empty">No stores are assigned to your account yet. Ask the admin to assign one.</div>':this.stores.map(s=>'<section class="card"><div class="flex-between"><h3>'+this.esc(s.name)+'</h3><button type="button" class="btn btn-sm '+(s.isOpen?'btn-success':'btn-outline')+'" aria-label="Shop is '+(s.isOpen?'open':'closed')+'. Tap to '+(s.isOpen?'close':'open')+'" onclick="Portal.toggleStore(\''+s.id+'\','+(!s.isOpen)+',true)">'+(s.isOpen?'● Open':'○ Closed')+'</button></div><p class="text-muted">'+this.esc(this.categoryName(s.categoryId))+' · '+this.esc(s.address)+'</p><button class="btn btn-primary btn-block" onclick="Portal.editStore(\''+s.id+'\')">Manage this store</button></section>').join('')),'home');
  },
  async requestStore(){
    const r=await this.api('/vendor/available-stores'),list=r.stores||[];
    if(!list.length){this.toast('No unassigned stores are available. Contact admin.');return;}
    const choice=prompt('Enter the number of the store:\n'+list.map((s,i)=>(i+1)+'. '+s.name+' ('+s.category_name+')').join('\n'));
    const n=Number(choice);if(!n||!list[n-1])return;
    try{await this.api('/vendor/request-store','POST',{storeId:list[n-1].id});this.toast('Request sent to admin');}catch(e){this.toast(e.message);}
  },
  vendorDraft(id){
    try{return JSON.parse(localStorage.getItem('sh_vendor_v2_'+id)||'{}')}catch(_){return {}}
  },
  saveVendorDraft(id,d){localStorage.setItem('sh_vendor_v2_'+id,JSON.stringify(d));},
  async editStore(id){
    const s=this.stores.find(x=>x.id===id);if(!s)return;
    const d=this.vendorDraft(id),products=Array.isArray(d.products)?d.products:(s.catalogue||[]);
    const meta={name:s.name,address:s.address,categoryId:s.categoryId,announcement:s.announcement||'',expiry:s.announcementExpiresAt||'',upiId:s.payment?.upiId||'',paymentLink:s.payment?.paymentLink||'',qrData:d.meta?.payment?.qrData||s.payment?.qrData||'',delivery:!!s.fulfilment?.delivery,pickup:s.fulfilment?.pickup!==false,...(d.meta||{})};
    this.selectedStore=id;
    this.shell('<button class="btn btn-outline btn-sm" onclick="Portal.vendorHome()">← My stores</button><h2>'+this.esc(s.name)+'</h2><section class="card"><h3>Store details</h3><div class="form-group"><label>Store name</label><input id="v2-name" class="form-control" value="'+this.esc(meta.name)+'"></div><div class="form-group"><label>Store type</label><select id="v2-category" class="form-control">'+this.categories.map(c=>'<option value="'+c.id+'" '+(c.id===meta.categoryId?'selected':'')+'>'+this.esc(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label>Address</label><input id="v2-address" class="form-control" value="'+this.esc(meta.address)+'"></div><div class="form-group"><label>Announcement (up to 4 lines)</label><textarea id="v2-announcement" class="form-control" rows="4" maxlength="280">'+this.esc(meta.announcement)+'</textarea></div><div class="form-group"><label>Announcement expiry</label><select id="v2-expiry" class="form-control"><option value="">Keep until changed</option><option value="24">24 hours</option><option value="48">48 hours</option><option value="72">72 hours</option></select></div><div class="form-group"><label>UPI ID</label><input id="v2-upi" class="form-control" value="'+this.esc(meta.upiId)+'" placeholder="name@bank"></div><div class="form-group"><label>Payment link (https://)</label><input id="v2-link" class="form-control" value="'+this.esc(meta.paymentLink)+'"></div><div class="form-group"><label>Vendor payment QR image (optional)</label><input type="file" id="v2-qr-file" accept="image/png,image/jpeg,image/webp" class="form-control"><button class="btn btn-outline btn-block" onclick="Portal.uploadQr(\''+id+'\')">Save QR image on this phone</button>'+(meta.qrData?'<img alt="Payment QR" src="'+this.esc(meta.qrData)+'" style="width:180px;max-width:100%;display:block;margin-top:8px">':'')+'</div><label><input type="checkbox" id="v2-delivery" '+(meta.delivery?'checked':'')+'> Delivery available</label><br><label><input type="checkbox" id="v2-pickup" '+(meta.pickup?'checked':'')+'> Pickup available</label><button class="btn btn-outline btn-block" onclick="Portal.saveStoreDraft(\''+id+'\')">Save store details on this phone</button></section><section class="card"><h3>Store availability</h3><p>Residents can browse while closed, but cannot order.</p><button class="btn '+(s.isOpen?'btn-outline':'btn-primary')+' btn-block" onclick="Portal.toggleStore(\''+id+'\','+(!s.isOpen)+')">'+(s.isOpen?'Temporarily close store':'Reopen store')+'</button></section><section class="card"><h3>Catalogue · '+products.length+' items</h3><div class="form-group"><label>Product name</label><input id="v2-pname" class="form-control"></div><div class="form-group"><label>Category</label><input id="v2-pcat" class="form-control"></div><div class="form-group"><label>Pack size / weight</label><input id="v2-pweight" class="form-control"></div><div class="form-group"><label>Price (₹)</label><input id="v2-pprice" type="number" min="0" step=".01" class="form-control"></div><div class="form-group"><label>Stock (informational)</label><input id="v2-pstock" type="number" min="0" step="1" value="0" class="form-control"></div><button class="btn btn-primary btn-block" onclick="Portal.addProductV2(\''+id+'\')">Add product</button><div id="v2-product-list">'+products.map(p=>'<div class="product-row"><div><strong>'+this.esc(p.name)+'</strong><p class="text-muted">'+this.money(p.price)+' · Stock '+Number(p.stock||0)+'</p></div><button class="btn btn-outline btn-sm" onclick="Portal.removeProductV2(\''+id+'\',\''+this.esc(p.id)+'\')">Remove</button></div>').join('')+'</div><hr><h4>Bulk CSV import / update</h4><p class="text-muted">Columns: name, category, weight, price, mrp, stock. Existing names are updated.</p><input type="file" id="v2-csv" accept=".csv,text/csv" class="form-control"><button class="btn btn-outline btn-block" onclick="Portal.importCsvV2(\''+id+'\')">Import CSV</button><button class="btn btn-outline btn-block" onclick="Portal.downloadCsvV2()">Download CSV template</button></section><section class="card"><h3>Backup & restore</h3><p>Vendor data stays on this phone. Please download and keep a backup.</p><button class="btn btn-outline btn-block" onclick="Portal.backupStore(\''+id+'\')">Download backup</button><input type="file" id="v2-backup" accept=".json,application/json" class="form-control"><button class="btn btn-outline btn-block" onclick="Portal.restoreStore(\''+id+'\')">Restore backup</button></section><button class="btn btn-success btn-block" onclick="Portal.publishStore(\''+id+'\')">Publish catalogue & store changes</button>','home');
    document.getElementById('v2-expiry').value=meta.expiry&&meta.expiry.includes('T')?(Date.parse(meta.expiry)>Date.now()?'24':''):(meta.expiry||'');
  },
  readStoreForm(id){
    const expiry=document.getElementById('v2-expiry').value;
    return {name:document.getElementById('v2-name').value.trim(),categoryId:document.getElementById('v2-category').value,address:document.getElementById('v2-address').value.trim(),announcement:document.getElementById('v2-announcement').value.trim().split('\n').slice(0,4).join('\n'),announcementExpiresAt:expiry?new Date(Date.now()+Number(expiry)*3600000).toISOString():(this.stores.find(s=>s.id===id)?.announcementExpiresAt||null),payment:{upiId:document.getElementById('v2-upi').value.trim(),paymentLink:document.getElementById('v2-link').value.trim(),qrData:this.vendorDraft(id).meta?.payment?.qrData||this.stores.find(s=>s.id===id)?.payment?.qrData||''},fulfilment:{delivery:document.getElementById('v2-delivery').checked,pickup:document.getElementById('v2-pickup').checked}};
  },
  async uploadQr(id){
    const f=document.getElementById('v2-qr-file').files[0];if(!f){this.toast('Choose a QR image');return;}
    if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>150000){this.toast('Use a PNG, JPG or WebP QR image under 150 KB');return;}
    const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(f);});
    const d=this.vendorDraft(id);d.meta=d.meta||{};d.meta.payment=d.meta.payment||{};d.meta.payment.qrData=data;this.saveVendorDraft(id,d);this.toast('QR image saved on this phone');this.editStore(id);
  },
  saveStoreDraft(id){
    const d=this.vendorDraft(id);d.meta=this.readStoreForm(id);this.saveVendorDraft(id,d);this.toast('Store details saved on this phone.');
  },
  async publishStore(id){
    try{
      const d=this.vendorDraft(id),meta=this.readStoreForm(id),products=Array.isArray(d.products)?d.products:(this.stores.find(s=>s.id===id)?.catalogue||[]);
      if(meta.payment.paymentLink&&!/^https:\/\//i.test(meta.payment.paymentLink))throw new Error('Payment link must start with https://');
      if(meta.announcement.split('\n').length>4)throw new Error('Announcement can have four lines maximum');
      await this.api('/vendor/stores/'+id,'PUT',meta);
      const r=await this.api('/vendor/stores/'+id+'/publish','POST',{catalogue:products});
      d.meta=meta;d.products=products;d.publishedAt=r.publishedAt;this.saveVendorDraft(id,d);
      this.toast('Catalogue published to residents');await this.home();
    }catch(e){this.toast(e.message);}
  },
  async toggleStore(id,isOpen,returnToList=false){
    try{await this.api('/vendor/stores/'+id+'/status','POST',{isOpen});this.toast(isOpen?'Store is now open':'Store is now closed');await this.refresh();if(returnToList)await this.vendorHome();else await this.editStore(id);}catch(e){this.toast(e.message);}
  },
  addProductV2(id){
    const name=document.getElementById('v2-pname').value.trim(),price=Number(document.getElementById('v2-pprice').value);if(!name||!Number.isFinite(price)||price<0){this.toast('Enter product name and valid price');return;}
    const d=this.vendorDraft(id),s=this.stores.find(x=>x.id===id),items=Array.isArray(d.products)?d.products.slice():(s?.catalogue||[]).slice();
    items.push({id:crypto.randomUUID(),name,category:document.getElementById('v2-pcat').value.trim(),weight:document.getElementById('v2-pweight').value.trim(),price,mrp:price,stock:Math.max(0,Number(document.getElementById('v2-pstock').value)||0)});
    d.products=items;this.saveVendorDraft(id,d);this.editStore(id);
  },
  removeProductV2(id,pid){
    const d=this.vendorDraft(id),s=this.stores.find(x=>x.id===id),items=(Array.isArray(d.products)?d.products:(s?.catalogue||[])).filter(p=>String(p.id)!==String(pid));d.products=items;this.saveVendorDraft(id,d);this.editStore(id);
  },
  async importCsvV2(id){
    const file=document.getElementById('v2-csv').files[0];if(!file){this.toast('Choose a CSV file');return;}
    const text=await file.text(),rows=this.parseCsvV2(text);if(rows.length<2){this.toast('CSV has no product rows');return;}
    const headers=rows.shift().map(x=>x.trim().toLowerCase()),col=k=>headers.indexOf(k);
    if(col('name')<0||col('price')<0){this.toast('CSV must include name and price columns');return;}
    const d=this.vendorDraft(id),s=this.stores.find(x=>x.id===id),items=(Array.isArray(d.products)?d.products:(s?.catalogue||[])).slice();
    rows.forEach(row=>{const name=(row[col('name')]||'').trim(),price=Number(row[col('price')]);if(!name||!Number.isFinite(price)||price<0)return;const item={id:crypto.randomUUID(),name,category:row[col('category')]||'',weight:row[col('weight')]||'',price,mrp:Number(row[col('mrp')])||price,stock:Math.max(0,Number(row[col('stock')])||0)};const ix=items.findIndex(p=>p.name.toLowerCase()===name.toLowerCase());if(ix>=0){item.id=items[ix].id;items[ix]=item;}else items.push(item);});
    d.products=items;this.saveVendorDraft(id,d);this.toast('CSV imported. Review and publish when ready.');this.editStore(id);
  },
  parseCsvV2(text){
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=!quoted;else if(ch===','&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell='';}else cell+=ch;}
    row.push(cell);if(row.some(x=>x.trim()))rows.push(row);return rows;
  },
  downloadCsvV2(){
    const blob=new Blob(['name,category,weight,price,mrp,stock\nExample item,Staples,1 kg,100,120,10\n'],{type:'text/csv'});this.download(blob,'street-hub-products-template.csv');
  },
  backupStore(id){
    const d=this.vendorDraft(id),s=this.stores.find(x=>x.id===id);const data={format:'StreetHubVendorBackup',version:1,storeId:id,storeName:s?.name,meta:d.meta||{},products:d.products||s?.catalogue||[],createdAt:new Date().toISOString()};
    this.download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'street-hub-'+id+'-backup.json');
  },
  async restoreStore(id){
    const f=document.getElementById('v2-backup').files[0];if(!f){this.toast('Choose a backup JSON file');return;}
    try{const b=JSON.parse(await f.text());if(b.format!=='StreetHubVendorBackup'||!Array.isArray(b.products))throw new Error('Invalid StreetHub backup');const d=this.vendorDraft(id);d.meta=b.meta||{};d.products=b.products;this.saveVendorDraft(id,d);this.toast('Backup restored on this phone. Publish when ready.');this.editStore(id);}catch(e){this.toast(e.message);}
  },
  download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);},
  async admin(){
    if(this.user.role!=='admin')return this.home();
    await this.refresh();
    const pend=(this.pending?.users||[]).filter(u=>u.role!=='vendor'),req=this.pending?.storeRequests||[];
    this.shell('<h2>Admin dashboard</h2><section class="card"><h3>Pending registrations ('+pend.length+')</h3>'+(pend.length?pend.map(u=>'<div class="product-row"><div><strong>'+this.esc(u.name||u.phone)+'</strong><p class="text-muted">'+this.esc(u.role)+' · +91 '+this.esc(u.phone)+'</p></div><button class="btn btn-primary btn-sm" onclick="Portal.approve(\''+u.id+'\',\'approved\')">Approve</button></div>').join(''):'<p class="text-muted">No pending registrations.</p>')+'</section><section class="card"><h3>Vendor applications ('+req.length+')</h3>'+(req.length?req.map(r=>'<div class="product-row"><div><strong>'+this.esc(r.name||r.phone)+'</strong><p class="text-muted">+91 '+this.esc(r.phone)+' · '+this.esc(r.category_name||r.category_id)+' · '+this.esc(r.store_name)+'</p></div><button class="btn btn-primary btn-sm" onclick="Portal.decideRequest(\''+r.id+'\',\'approved\')">Approve</button></div>').join(''):'<p class="text-muted">No pending vendor store requests.</p>')+'</section><section class="card"><h3>Reset a password</h3><p class="text-muted">Call the person on their registered number first.</p><div class="form-group"><label>Mobile number</label><input id="admin-reset-phone" class="form-control" inputmode="numeric" maxlength="10"></div><button class="btn btn-outline btn-block" onclick="Portal.adminResetPassword()">Create temporary password</button><p id="admin-reset-result"></p></section><section class="card"><h3>Create vendor & store</h3><p class="text-muted">Vendors must register with their own verified mobile number. Approve their application above.</p><div class="form-group"><label>Vendor name</label><input id="admin-vendor-name" class="form-control" maxlength="80" placeholder="Full name of vendor"></div><div class="form-group"><label>Vendor mobile number</label><input id="admin-vendor-phone" class="form-control" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number"></div><div class="form-group"><label>Store type</label><select id="admin-vendor-cat" class="form-control">'+this.categories.map(c=>'<option value="'+this.esc(c.id)+'">'+this.esc(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label>Store name</label><input id="admin-vendor-store" class="form-control" maxlength="100" placeholder="Name of the shop"></div><button class="btn btn-primary btn-block" onclick="Portal.createVendor()">Vendor registration required</button></section><section class="card"><h3>Create unassigned store</h3><div class="form-group"><label>Store name</label><input id="admin-store-name" class="form-control"></div><div class="form-group"><label>Store type</label><select id="admin-store-cat" class="form-control">'+this.categories.map(c=>'<option value="'+c.id+'">'+this.esc(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label>Address</label><input id="admin-store-address" class="form-control"></div><button class="btn btn-primary btn-block" onclick="Portal.createStore()">Create store</button></section><section class="card"><h3>Store types</h3><div class="form-group"><label>New store type</label><input id="admin-cat-name" class="form-control" placeholder="e.g. Tailor"></div><button class="btn btn-outline btn-block" onclick="Portal.createCategory()">Add store type</button><ul>'+this.categories.map(c=>'<li>'+this.esc(c.name)+' <button class="btn btn-outline btn-sm" onclick="Portal.renameCategory(\''+c.id+'\',\''+this.esc(c.name)+'\')">Rename</button> <button class="btn btn-outline btn-sm" onclick="Portal.removeCategory(\''+c.id+'\')">Remove</button></li>').join('')+'<section class="card"><div class="flex-between"><h3>Manage neighbourhood shops ('+(this.adminStores||[]).length+')</h3><span class="badge">Edit anytime</span></div><p class="text-muted">Fill in verified address, phone and opening hours now or later.</p>'+(this.adminStores||[]).map(s=>'<div class="product-row"><div><strong>'+this.esc(s.name)+'</strong><p class="text-muted">'+this.esc(s.category_name||s.category_id)+' · '+(s.vendor_phone?'+91 '+this.esc(s.vendor_phone):'No vendor assigned')+'</p><p class="text-muted">'+(s.address?this.esc(s.address):'Address pending')+' · '+(s.phone?'+91 '+this.esc(s.phone):'Phone pending')+'</p></div><div><button class="btn btn-primary btn-sm" onclick="Portal.editAdminStore(\''+s.id+'\')">Edit</button> <button class="btn btn-outline btn-sm" onclick="Portal.deleteStore(\''+s.id+'\')">Delete</button></div></div>').join('')+'</section>'+(this.adminUsers||[]).length+' accounts shown (maximum 1,000).</p>'+(this.adminUsers||[]).slice(0,40).map(u=>'<div class="product-row"><div><strong>'+this.esc(u.name||u.phone)+'</strong><p class="text-muted">'+this.esc(u.role)+' · '+this.esc(u.status)+' · '+this.esc([u.apartment,u.tower,u.flat].filter(Boolean).join(' / '))+'</p></div>'+(u.role==='vendor'?'<button class="btn btn-outline btn-sm" onclick="Portal.deleteUser(\''+u.id+'\')">Delete</button>':'')+'</div>').join('')+'</section>','home');
  },
  async approve(id,status){try{await this.api('/admin/approve','POST',{userId:id,status});this.toast('Account '+status);this.admin();}catch(e){this.toast(e.message);}},
  async decideRequest(id,status){try{await this.api('/admin/requests/decision','POST',{requestId:id,status});this.toast(status==='approved'?'Vendor approved and store created':'Vendor application rejected');this.admin();}catch(e){this.toast(e.message);}},
  async createVendor(){
    this.toast('Ask the vendor to register with their own mobile number and complete SMS verification. Their application will appear above for approval.');
  },
  async createStore(){
    const name=document.getElementById('admin-store-name').value.trim(),categoryId=document.getElementById('admin-store-cat').value,address=document.getElementById('admin-store-address').value.trim();if(!name){this.toast('Enter store name');return;}
    try{await this.api('/admin/stores','POST',{name,categoryId,address});this.toast('Store created. Vendor can request assignment.');this.admin();}catch(e){this.toast(e.message);}
  },
  async renameCategory(id,oldName){const name=prompt('New store type name',oldName);if(!name||!name.trim())return;try{await this.api('/admin/categories/'+id,'PATCH',{name:name.trim()});this.categories=(await this.api('/categories')).categories;this.admin();}catch(e){this.toast(e.message);}},
  async removeCategory(id){if(!confirm('Remove this store type? It must not be in use by a store.'))return;try{await this.api('/admin/categories/'+id,'DELETE');this.categories=(await this.api('/categories')).categories;this.admin();}catch(e){this.toast(e.message);}},
  async createCategory(){
    const name=document.getElementById('admin-cat-name').value.trim();if(!name)return;
    const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');try{await this.api('/admin/categories','POST',{id,name});this.categories=(await this.api('/categories')).categories;this.toast('Store type added');this.admin();}catch(e){this.toast(e.message);}
  },
  editAdminStore(id){
    const s=(this.adminStores||[]).find(x=>x.id===id);if(!s)return;
    this.shell('<button class="btn btn-outline btn-sm" onclick="Portal.admin()">← Back to admin</button><section class="card"><h2>Edit shop listing</h2><p class="text-muted">Enter confirmed details; you can return and edit this listing at any time.</p><div class="form-group"><label>Shop name</label><input id="edit-shop-name" class="form-control" maxlength="100" value="'+this.esc(s.name)+'"></div><div class="form-group"><label>Category</label><select id="edit-shop-category" class="form-control">'+this.categories.map(c=>'<option value="'+this.esc(c.id)+'" '+(c.id===s.category_id?'selected':'')+'>'+this.esc(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label>Address / landmark</label><input id="edit-shop-address" class="form-control" maxlength="250" value="'+this.esc(s.address||'')+'" placeholder="Add verified address"></div><div class="form-group"><label>Contact phone (optional)</label><input id="edit-shop-phone" class="form-control" inputmode="numeric" maxlength="10" value="'+this.esc(s.phone||'')+'" placeholder="10-digit mobile number"></div><div class="form-group"><label>Opening hours</label><input id="edit-shop-hours" class="form-control" maxlength="100" value="'+this.esc(s.opening_hours||'')+'" placeholder="e.g. 9 AM – 9 PM"></div><div class="form-group"><label>Short description</label><textarea id="edit-shop-description" class="form-control" rows="3" maxlength="500" placeholder="What does this shop offer?">'+this.esc(s.description||'')+'</textarea></div><div class="form-group"><label>Listing status</label><select id="edit-shop-open" class="form-control"><option value="0" '+(!s.is_open?'selected':'')+'>Details pending / Closed</option><option value="1" '+(s.is_open?'selected':'')+'>Open</option></select></div><button class="btn btn-primary btn-block" onclick="Portal.saveAdminStore(\''+s.id+'\')">Save changes</button></section>','stores');
  },
  async saveAdminStore(id){
    const data={name:document.getElementById('edit-shop-name').value.trim(),categoryId:document.getElementById('edit-shop-category').value,address:document.getElementById('edit-shop-address').value.trim(),phone:document.getElementById('edit-shop-phone').value.trim(),openingHours:document.getElementById('edit-shop-hours').value.trim(),description:document.getElementById('edit-shop-description').value.trim(),isOpen:document.getElementById('edit-shop-open').value==='1'};
    try{await this.api('/admin/stores/'+id,'PUT',data);this.toast('Shop details updated');await this.refresh();this.admin();}catch(e){this.toast(e.message);}
  },
  async deleteStore(id){if(!confirm('Delete this store? Its shared orders and messages will also be deleted.'))return;try{await this.api('/admin/delete-store','POST',{storeId:id});this.toast('Store deleted');this.admin();}catch(e){this.toast(e.message);}},
  async deleteUser(id){if(!confirm('Permanently delete this vendor account and its stores?'))return;try{await this.api('/admin/delete-user','POST',{userId:id});this.toast('Vendor deleted');this.admin();}catch(e){this.toast(e.message);}},
  async importUnits(){
    const f=document.getElementById('admin-units-csv').files[0];if(!f){this.toast('Choose a CSV file');return;}
    try{const rows=this.parseCsvV2(await f.text()),h=rows.shift().map(x=>x.trim().toLowerCase()),at=k=>h.indexOf(k);if(at('apartment')<0||at('tower')<0||at('flat')<0)throw new Error('CSV needs apartment,tower,flat headers');const units=rows.map(r=>({apartment:r[at('apartment')]||'',tower:r[at('tower')]||'',flat:r[at('flat')]||''})).filter(x=>x.apartment&&x.tower&&x.flat);const res=await this.api('/admin/units','POST',{units});this.toast(res.count+' home entries imported');this.units=(await this.api('/units')).units;this.admin();}catch(e){this.toast(e.message);}
  },
  async profile(){
    const unit=[this.user.apartment,this.user.tower,this.user.floor,this.user.flat].filter(Boolean).join(' · ');
    this.shell('<h2>My profile</h2><section class="card"><div class="form-group"><label>Name</label><input id="profile-name" class="form-control" value="'+this.esc(this.user.name||'')+'"></div><button class="btn btn-outline btn-block" onclick="Portal.saveProfile()">Save profile</button><p>Active mobile: +91 '+this.esc(this.user.phone||'')+'</p><div class="form-group"><label>Change mobile number</label><input id="profile-new-phone" class="form-control" inputmode="numeric" maxlength="10" placeholder="New 10-digit number"></div><button class="btn btn-outline btn-block" onclick="Portal.beginPhoneChange()">Verify and update mobile number</button><p class="text-muted">The new number must be verified by SMS. Your home details are fixed.</p><p class="text-muted">'+this.esc(this.user.role)+'</p><p>Home: '+this.esc(unit||'Not available')+'</p><p class="text-muted">Your home details are fixed to the community whitelist. Each family member can have a separate account.</p></section><section class="card"><button class="btn btn-outline btn-block" onclick="Portal.logout()">Sign out</button></section>','profile');
  },
  async saveProfile(){try{await this.api('/profile','PUT',{name:document.getElementById('profile-name').value.trim()});this.user.name=document.getElementById('profile-name').value.trim();this.toast('Profile updated');this.profile();}catch(e){this.toast(e.message);}},
  async changePhone(){return this.beginPhoneChange();},
  async logout(){try{await this.api('/auth/logout','POST',{});}catch(_){}this.user=null;this.pendingPassword='';this.init();}
};
