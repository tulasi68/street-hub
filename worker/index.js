const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });
const fail = (message, status = 400) => json({ error: message }, status);
const id = () => crypto.randomUUID();
const phoneOK = p => /^[6-9][0-9]{9}$/.test(String(p || ""));
const now = () => new Date().toISOString();
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));

async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:100000}, key, 256);
  return b64(salt) + "." + b64(bits);
}
async function passwordMatches(password, stored) {
  return (await hashPassword(password, unb64(stored.split(".")[0]))) === stored;
}
async function googleIdentity(token, clientId) {
  try {
    const [h,p,s] = String(token||"").split(".");
    const dec = x => JSON.parse(new TextDecoder().decode(unb64(x)));
    const head = dec(h), claim = dec(p);
    if (head.alg !== "RS256") return null;
    const certs = await (await fetch("https://www.googleapis.com/oauth2/v3/certs", {cf:{cacheTtl:3600,cacheEverything:true}})).json();
    const jwk = certs.keys.find(k => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"}, false, ["verify"]);
    if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unb64(s), enc.encode(h+"."+p)))) return null;
    if (claim.aud !== clientId || !["accounts.google.com","https://accounts.google.com"].includes(claim.iss) || !(claim.exp*1000 > Date.now()) || !claim.sub) return null;
    return claim;
  } catch { return null; }
}
const APARTMENTS = ["Shriram Surabhi","Mahindra Eden","Sattva Misty Charm","Godrej Eternity","Purva Highlands","Sirri Habitat","Anand Aster","Shriram Symphonye"];
async function residentHome(env, b) {
  const apartment = String(b.apartment||""), tower = String(b.tower||"").trim(), floor = String(b.floor||"").trim(), flat = String(b.flat||"").trim();
  if (!APARTMENTS.includes(apartment) || !flat || flat.length > 20 || tower.length > 40 || floor.length > 40) return null;
  await env.DB.prepare("INSERT OR IGNORE INTO units(apartment,tower,flat) VALUES(?,?,?)").bind(apartment,tower,flat).run();
  const unit = await env.DB.prepare("SELECT id FROM units WHERE apartment=? AND tower=? AND flat=?").bind(apartment,tower,flat).first();
  return {unitId:unit.id,floor};
}
async function googleAuth(b, env) {
  const g = await googleIdentity(b.credential, env.GOOGLE_CLIENT_ID);
  if (!g) return fail("Google sign-in failed. Please try again.",401);
  const code = String(env.ADMIN_ACCESS_CODE||env.AUTH_TEST_CODE||"");
  const codeOK = !!code && String(b.adminCode||"") === code;
  const phone = String(b.phone||""), isAdminPhone = p => p === String(env.ADMIN_PHONE||"");
  if (b.mode !== "login" && !(await phoneProof(b.phoneVerificationToken, phone, env))) return fail("Verify this mobile number by SMS before registering or linking an account",401);
  const enter = async u => {
    if (u.status !== "approved") return json({ok:true,pending:true,role:u.role});
    const t = await sign({uid:u.id,exp:Date.now()+400*86400000}, env.SESSION_SECRET);
    return json({ok:true,user:{id:u.id,phone:u.phone,name:u.name,role:u.role}},200,setCookie(t));
  };
  const mine = await env.DB.prepare("SELECT * FROM users WHERE google_sub=?").bind(g.sub).first();
  const link = u => env.DB.prepare("UPDATE users SET google_sub=?,phone_verified_at=?,failed_logins=0,must_change=0,updated_at=? WHERE id=?").bind(g.sub,now(),now(),u.id).run();
  if (mine) {
    if (b.mode !== "login" && mine.role !== "admin") return fail("This Google account is already registered. Sign in instead.",409);
    if (mine.role === "admin") {
      if (!isAdminPhone(mine.phone)) return fail("Admin account is not allowed",403);
    }
    return enter(mine);
  }
  if (b.mode === "login") return json({ok:true,needsPhone:true});
  if (!phoneOK(phone)) return fail("Enter a valid 10-digit Indian mobile number");
  const found = await env.DB.prepare("SELECT * FROM users WHERE phone=?").bind(phone).first();
  if (isAdminPhone(phone) || b.role === "admin") {
    if (!isAdminPhone(phone) || !codeOK || (found && found.role !== "admin")) return fail("Admin phone or admin access code is incorrect",401);
    if (found) { await link(found); return enter(found); }
    const uid = id();
    await env.DB.prepare("INSERT INTO users(id,phone,name,role,status,google_sub,phone_verified_at) VALUES(?,?,?,'admin','approved',?,?)").bind(uid,phone,String(b.name||"Administrator").slice(0,80),g.sub,now()).run();
    return enter({id:uid,phone,name:b.name||"Administrator",role:"admin",status:"approved"});
  }
  if (found) {
    // An existing account is linked only with proof: its password or an admin's temporary password.
    if (b.mode !== "link") return json({ok:true,needsLink:true});
    if (found.google_sub) return fail("This number is linked to another Google account. Ask the admin.",409);
    if (found.failed_logins >= 10) return fail("Too many wrong tries. Ask the admin for a temporary password.",429);
    if (!found.password_hash) return fail("Ask the admin for a temporary password",403);
    if (!(await passwordMatches(String(b.password||""),found.password_hash))) {
      await env.DB.prepare("UPDATE users SET failed_logins=failed_logins+1 WHERE id=?").bind(found.id).run();
      return fail("Incorrect password",401);
    }
    await link(found);
    return enter(found);
  }
  if (b.role !== "resident" && b.role !== "vendor") return fail("Choose Resident or Vendor");
  const role = b.role, name = String(b.name||"").trim();
  if (!name || name.length > 80) return fail("Enter your name");
  const uid = id(), stmts = [];
  let home = {unitId:null,floor:""};
  if (role === "resident") {
    home = await residentHome(env,b);
    if (!home) return fail("Select your apartment and enter your apartment number");
  }
  const status = role === "resident" ? "approved" : "pending";
  stmts.push(env.DB.prepare("INSERT INTO users(id,phone,name,role,unit_id,floor,status,google_sub,phone_verified_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(uid,phone,name,role,home.unitId,home.floor,status,g.sub,now()));
  if (role === "vendor") {
    const storeName = String(b.storeName||"").trim(), categoryId = String(b.categoryId||"");
    if (!storeName || storeName.length > 100 || !(await env.DB.prepare("SELECT id FROM store_categories WHERE id=? AND active=1").bind(categoryId).first())) return fail("Enter a store name and choose a store type");
    stmts.push(env.DB.prepare("INSERT INTO vendor_store_requests(id,vendor_id,store_name,category_id) VALUES(?,?,?,?)").bind(id(),uid,storeName,categoryId));
  }
  await env.DB.batch(stmts);
  return enter({id:uid,phone,name,role,status});
}
async function phoneProof(token, phone, env) {
  const proof = await verify(token, env.SESSION_SECRET);
  return proof && proof.purpose === "phone-verification" && proof.phone === phone ? proof : null;
}
async function sign(payload, secret) {
  const data = b64(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return data + "." + b64(sig);
}
async function verify(token, secret) {
  if (!token || !secret) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
  const ok = await crypto.subtle.verify("HMAC", key, unb64(sig), enc.encode(data));
  if (!ok) return null;
  const p = JSON.parse(new TextDecoder().decode(unb64(data)));
  return p.exp > Date.now() ? p : null;
}
function cookie(req) {
  return (req.headers.get("cookie") || "").split(";").map(x=>x.trim()).find(x=>x.startsWith("sh_session="))?.slice(11) || "";
}
async function currentUser(req, env) {
  const s = await verify(cookie(req), env.SESSION_SECRET);
  if (!s) return null;
  return await env.DB.prepare("SELECT id,phone,name,role,unit_id,floor,status FROM users WHERE id=? AND sessions_valid_from<=?").bind(s.uid,s.exp-400*86400000).first();
}
function setCookie(token) {
  return { "set-cookie": "sh_session="+token+"; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=34560000" };
}
async function body(req) { try { return await req.json(); } catch { return {}; } }
async function requireUser(req, env, roles = []) {
  const u = await currentUser(req, env);
  if (!u || u.status !== "approved" || (roles.length && !roles.includes(u.role))) return null;
  return u;
}
const storePublic = s => ({
  id:s.id,name:s.name,categoryId:s.category_id,address:s.address,phone:s.phone||'',openingHours:s.opening_hours||'',description:s.description||'',isOpen:!!s.is_open,
  announcement:s.announcement,announcementExpiresAt:s.announcement_expires_at,
  fulfilment:{delivery:!!s.fulfil_delivery,pickup:!!s.fulfil_pickup},
  payment:{upiId:s.payment_upi,paymentLink:s.payment_link,qrData:s.payment_qr_data},
  catalogue:s.published_json ? JSON.parse(s.published_json) : [], publishedAt:s.published_at
});

export default {
 async fetch(req, env) {
  const url = new URL(req.url), path = url.pathname, method = req.method;
  const origin = req.headers.get("origin");
  if (origin && origin !== url.origin) return fail("Cross-origin requests are not allowed",403);
  if (method === "OPTIONS") return new Response(null,{headers:{"access-control-allow-origin":url.origin,"access-control-allow-credentials":"true","access-control-allow-methods":"GET,POST,PUT,PATCH,DELETE,OPTIONS","access-control-allow-headers":"content-type","vary":"Origin"}});
  if (!path.startsWith("/api/")) {
   if (!env.ASSETS) return new Response("StreetHub API");
   const page = await env.ASSETS.fetch(req), shopId = url.searchParams.get("shop");
   if (path !== "/" || !shopId) return page;
   const shop = await env.DB.prepare("SELECT s.* FROM stores s LEFT JOIN users v ON v.id=s.vendor_id WHERE s.id=? AND (s.vendor_id IS NULL OR (v.status='approved' AND s.published_json IS NOT NULL))").bind(shopId).first();
   if (!shop) return page;
   const title = storePublic(shop).name + " on StreetHub";
   return new HTMLRewriter().on('meta[property="og:title"]', { element(e) { e.setAttribute("content", title); } }).transform(page);
  }
  try {
   if (method==="POST" && path==="/api/auth/start") {
    const b=await body(req), phone=String(b.phone||"");
    if(!phoneOK(phone)) return fail("Enter a valid 10-digit Indian mobile number");
    const account=String(env.TWILIO_ACCOUNT_SID||""), auth=String(env.TWILIO_AUTH_TOKEN||""), service=String(env.TWILIO_VERIFY_SERVICE_SID||"");
    if(!account||!auth||!service) return fail("SMS verification is not configured. Registration and mobile-number changes are temporarily unavailable; existing password sign-in remains available.",503);
    const recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM phone_verification_requests WHERE phone=? AND created_at>=datetime('now','-10 minutes')").bind(phone).first();
    if(Number(recent?.count||0)>=3) return fail("Too many verification requests. Please wait 10 minutes before trying again.",429);
    const response=await fetch("https://verify.twilio.com/v2/Services/"+encodeURIComponent(service)+"/Verifications",{method:"POST",headers:{authorization:"Basic "+btoa(account+":"+auth),"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({To:"+91"+phone,Channel:"sms"})});
    if(!response.ok) return fail("SMS verification could not be started. Please try again later.",502);
    await env.DB.prepare("INSERT INTO phone_verification_requests(id,phone) VALUES(?,?)").bind(id(),phone).run();
    return json({ok:true,message:"Verification code sent by SMS"});
   }
   if (method==="POST" && path==="/api/auth/otp/verify") {
    const b=await body(req), phone=String(b.phone||""), code=String(b.code||"").trim();
    if(!phoneOK(phone)||!/^\d{4,10}$/.test(code)) return fail("Enter your 10-digit mobile number and SMS verification code");
    const account=String(env.TWILIO_ACCOUNT_SID||""), auth=String(env.TWILIO_AUTH_TOKEN||""), service=String(env.TWILIO_VERIFY_SERVICE_SID||"");
    if(!account||!auth||!service) return fail("SMS verification is not configured",503);
    const response=await fetch("https://verify.twilio.com/v2/Services/"+encodeURIComponent(service)+"/VerificationChecks",{method:"POST",headers:{authorization:"Basic "+btoa(account+":"+auth),"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({To:"+91"+phone,Code:code})});
    if(!response.ok) return fail("The verification code is incorrect or expired. Request a new code and try again.",401);
    const result=await response.json();
    if(result.status!=="approved") return fail("The verification code is incorrect or expired.",401);
    const token=await sign({phone,purpose:"phone-verification",exp:Date.now()+10*60*1000},env.SESSION_SECRET);
    return json({ok:true,phoneVerificationToken:token});
   }
   if (method==="GET" && path==="/api/auth/config") return json({googleClientId:env.GOOGLE_CLIENT_ID||""});
   if (method==="POST" && path==="/api/auth/verify") {
    if(env.GOOGLE_CLIENT_ID) return await googleAuth(await body(req),env);
    const b=await body(req), phone=String(b.phone||""), role=b.mode==="login"?"admin":b.role==="vendor"?"vendor":b.role==="admin"?"admin":"resident";
    if(!phoneOK(phone)) return fail("Enter a valid 10-digit Indian mobile number");
    const password=String(b.password||""), login=b.mode==="login";
    if(!login && !(await phoneProof(b.phoneVerificationToken,phone,env))) return fail("Verify this mobile number by SMS before registering",401);
    if(password.length<8||password.length>128) return fail("Password must be 8 to 128 characters");
    const isAdminPhone=phone===String(env.ADMIN_PHONE||"");
    if(login) {
      const found=await env.DB.prepare("SELECT * FROM users WHERE phone=?").bind(phone).first();
      if(!found) return fail("This number is not registered. Tap Register.",404);
      if(found.role==="admin" || isAdminPhone) {
        if(found.role!=="admin"||!isAdminPhone) return fail("This mobile number is reserved for the Admin account",403);
        if(!b.adminCode) return json({ok:true,needsAdminCode:true});
      } else {
        const locked=()=>json({error:"Wrong password entered 10 times.",locked:true},429);
        if(found.failed_logins>=10) return locked();
        if(!found.password_hash) return fail("Ask the admin for a temporary password",403);
        if(!(await passwordMatches(password,found.password_hash))) {
          const f=await env.DB.prepare("UPDATE users SET failed_logins=failed_logins+1 WHERE id=? RETURNING failed_logins").bind(found.id).first();
          return f.failed_logins>=10 ? locked() : fail("Incorrect password",401);
        }
        await env.DB.prepare("UPDATE users SET failed_logins=0 WHERE id=?").bind(found.id).run();
        if(found.must_change) {
          const next=String(b.newPassword||"");
          if(!next) return json({ok:true,mustChange:true});
          if(next.length<8||next.length>128||next===password) return fail("Choose a new password of 8 to 128 characters");
          await env.DB.prepare("UPDATE users SET password_hash=?,must_change=0,updated_at=? WHERE id=?").bind(await hashPassword(next),now(),found.id).run();
        }
        if(found.status!=="approved") return json({ok:true,pending:true,role:found.role});
        const t=await sign({uid:found.id,exp:Date.now()+400*86400000},env.SESSION_SECRET);
        return json({ok:true,user:{id:found.id,phone:found.phone,name:found.name,role:found.role}},200,setCookie(t));
      }
    }
    if((role==="admin"||login) && (!isAdminPhone || !(env.ADMIN_ACCESS_CODE||env.AUTH_TEST_CODE) || String(b.adminCode||"")!==String(env.ADMIN_ACCESS_CODE||env.AUTH_TEST_CODE))) return fail("Admin phone or admin access code is incorrect",401);
    if(isAdminPhone && role!=="admin") return fail("This mobile number is reserved for the Admin account",403);
    let user=await env.DB.prepare("SELECT * FROM users WHERE phone=?").bind(phone).first();
    if(user && user.role==="admin" && (!isAdminPhone || String(b.adminCode||"")!==String(env.ADMIN_ACCESS_CODE||env.AUTH_TEST_CODE||""))) return fail("Admin access code is incorrect",401);
    if(user && user.role!=="admin") return fail("This number is already registered. Use Sign in.",409);
    if(!user) {
      if(role==="admin") {
        const uid=id(); await env.DB.prepare("INSERT INTO users(id,phone,name,role,status,phone_verified_at) VALUES(?,?,?,'admin','approved',?)").bind(uid,phone,String(b.name||"Administrator").slice(0,80),now()).run();
      } else {
        const name=String(b.name||"").trim();
        if(!name || name.length>80) return fail("Enter your name");
        let home={unitId:null,floor:""};
        if(role==="resident") {
          home=await residentHome(env,b);
          if(!home) return fail("Select your apartment and enter your apartment number");
        }
        if(role==="vendor") {
          const storeName=String(b.storeName||"").trim(),categoryId=String(b.categoryId||"");
          if(!storeName||storeName.length>100||!categoryId) return fail("Enter a store name and choose a store type");
          const category=await env.DB.prepare("SELECT id FROM store_categories WHERE id=? AND active=1").bind(categoryId).first();
          if(!category) return fail("Choose a valid store type");
        }
        const uid=id();
        await env.DB.prepare("INSERT INTO users(id,phone,name,role,unit_id,floor,status,phone_verified_at) VALUES(?,?,?,?,?,?,?,?)").bind(uid,phone,name,role,home.unitId,home.floor,role==="resident"?"approved":"pending",now()).run();
        if(role==="vendor") {
          await env.DB.prepare("INSERT INTO vendor_store_requests(id,vendor_id,store_name,category_id) VALUES(?,?,?,?)").bind(id(),uid,String(b.storeName).trim(),String(b.categoryId)).run();
        }
      }
      user=await env.DB.prepare("SELECT * FROM users WHERE phone=?").bind(phone).first();
    } else if(user.role!=="admin" && role!==user.role) {
      return fail("This mobile number is already registered as "+user.role+". Sign in using that account type.",409);
    }
    if(user && !user.password_hash) await env.DB.prepare("UPDATE users SET password_hash=?,phone_verified_at=COALESCE(phone_verified_at,?) WHERE id=?").bind(await hashPassword(password),now(),user.id).run();
    if(user && user.role==="vendor" && user.status==="pending" && !login) {
      const storeName=String(b.storeName||"").trim(),categoryId=String(b.categoryId||"");
      if(!storeName||storeName.length>100||!categoryId) return fail("Enter a store name and choose a store type");
      const category=await env.DB.prepare("SELECT id FROM store_categories WHERE id=? AND active=1").bind(categoryId).first();
      if(!category) return fail("Choose a valid store type");
      const pendingRequest=await env.DB.prepare("SELECT id FROM vendor_store_requests WHERE vendor_id=? AND status='pending' ORDER BY created_at DESC LIMIT 1").bind(user.id).first();
      if(pendingRequest) {
        await env.DB.prepare("UPDATE vendor_store_requests SET store_name=?,category_id=? WHERE id=?").bind(storeName,categoryId,pendingRequest.id).run();
      } else {
        await env.DB.prepare("INSERT INTO vendor_store_requests(id,vendor_id,store_name,category_id) VALUES(?,?,?,?)").bind(id(),user.id,storeName,categoryId).run();
      }
    }
    if(!user) return fail("Could not create account",500);
    if(user.status!=="approved") return json({ok:true,pending:true,role:user.role,message:"Your registration is awaiting admin approval"});
    const token=await sign({uid:user.id,exp:Date.now()+400*86400000},env.SESSION_SECRET);
    return json({ok:true,user:{id:user.id,phone:user.phone,name:user.name,role:user.role}},200,setCookie(token));
   }
   const me=await currentUser(req,env);
   if(method==="GET" && path==="/api/me") {
    if(!me) return fail("Not signed in",401);
    const unit=me.unit_id?await env.DB.prepare("SELECT apartment,tower,flat FROM units WHERE id=?").bind(me.unit_id).first():null;
    return json({user:{...me,...(unit||{})}});
   }
   if(method==="POST" && path==="/api/auth/logout") return json({ok:true},200,{"set-cookie":"sh_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"});
   if(method==="PUT" && path==="/api/profile") {
    const u=await requireUser(req,env,["resident","vendor","admin"]);if(!u)return fail("Not signed in",401);
    const b=await body(req),name=String(b.name||"").trim();
    if(!name||name.length>80)return fail("Name must contain 1 to 80 characters");
    await env.DB.prepare("UPDATE users SET name=?,updated_at=? WHERE id=?").bind(name,now(),u.id).run();
    return json({ok:true,name});
   }
   if(method==="GET" && path==="/api/units") {
    const rows=await env.DB.prepare("SELECT id,apartment,tower,flat FROM units ORDER BY apartment,tower,flat").all();
    return json({units:rows.results});
   }
   if(method==="GET" && path==="/api/categories") {
    const rows=await env.DB.prepare("SELECT id,name,emoji FROM store_categories WHERE active=1 ORDER BY name").all();
    return json({categories:rows.results});
   }
   if(method==="GET" && path==="/api/stores") {
    const rows=await env.DB.prepare("SELECT s.* FROM stores s LEFT JOIN users v ON v.id=s.vendor_id WHERE s.vendor_id IS NULL OR (v.status='approved' AND s.published_json IS NOT NULL) ORDER BY s.name").all();
    return json({stores:rows.results.map(storePublic)});
   }
   const admin=await requireUser(req,env,["admin"]);
   if(admin && path==="/api/admin/reset-password" && method==="POST") {
    const b=await body(req);
    const target=await env.DB.prepare("SELECT id,name FROM users WHERE phone=? AND role!='admin'").bind(String(b.phone||"")).first();
    if(!target) return fail("No resident or vendor has that number",404);
    const temporary=b64(crypto.getRandomValues(new Uint8Array(9)));
    await env.DB.prepare("UPDATE users SET password_hash=?,google_sub=NULL,must_change=1,failed_logins=0,sessions_valid_from=?,updated_at=? WHERE id=?").bind(await hashPassword(temporary),Date.now(),now(),target.id).run();
    return json({ok:true,name:target.name,temporary});
   }
   if(admin && path==="/api/admin/units" && method==="POST") {
    const b=await body(req); if(!Array.isArray(b.units)||b.units.length>20000) return fail("Provide a units array (maximum 20,000 rows)");
    const stmts=b.units.map(x=>env.DB.prepare("INSERT OR IGNORE INTO units(apartment,tower,flat) VALUES(?,?,?)").bind(String(x.apartment||"").trim(),String(x.tower||"").trim(),String(x.flat||"").trim()));
    if(stmts.some((_,i)=>!b.units[i].apartment||!b.units[i].tower||!b.units[i].flat)) return fail("Every unit needs apartment, tower and flat");
    await env.DB.batch(stmts); return json({ok:true,count:stmts.length});
   }
   if(admin && path==="/api/admin/categories" && method==="POST") {
    const b=await body(req); if(!b.id||!b.name) return fail("Category id and name required");
    await env.DB.prepare("INSERT INTO store_categories(id,name,emoji,active) VALUES(?,?,?,1) ON CONFLICT(id) DO UPDATE SET name=excluded.name,emoji=excluded.emoji,active=1").bind(String(b.id),String(b.name),String(b.emoji||"🏪")).run();
    return json({ok:true});
   }
   const categoryMatch=path.match(/^\/api\/admin\/categories\/([^/]+)$/);
   if(admin && categoryMatch && method==="PATCH") {
    const b=await body(req);if(!String(b.name||"").trim())return fail("Category name required");
    const r=await env.DB.prepare("UPDATE store_categories SET name=? WHERE id=? AND active=1").bind(String(b.name).trim(),categoryMatch[1]).run();
    return json({ok:true,changes:r.meta.changes});
   }
   if(admin && categoryMatch && method==="DELETE") {
    const used=await env.DB.prepare("SELECT id FROM stores WHERE category_id=? LIMIT 1").bind(categoryMatch[1]).first();
    if(used)return fail("This store type is in use. Change the store types first.",409);
    const r=await env.DB.prepare("UPDATE store_categories SET active=0 WHERE id=?").bind(categoryMatch[1]).run();
    return json({ok:true,changes:r.meta.changes});
   }
   if(admin && path==="/api/admin/vendors" && method==="POST") {
    const b=await body(req),name=String(b.name||"").trim(),phone=String(b.phone||""),storeName=String(b.storeName||"").trim(),categoryId=String(b.categoryId||"");
    if(!name||name.length>80) return fail("Vendor name must contain 1 to 80 characters");
    if(!phoneOK(phone)) return fail("Enter a valid 10-digit Indian mobile number");
    if(!storeName||storeName.length>100) return fail("Store name must contain 1 to 100 characters");
    const category=await env.DB.prepare("SELECT id FROM store_categories WHERE id=? AND active=1").bind(categoryId).first();
    if(!category) return fail("Choose a valid store type");
    const existing=await env.DB.prepare("SELECT id FROM users WHERE phone=?").bind(phone).first();
    if(existing) return fail("That mobile number is already registered",409);
    const vendorId=id(),storeId=id();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users(id,phone,name,role,unit_id,status) VALUES(?,?,?,'vendor',NULL,'approved')").bind(vendorId,phone,name),
      env.DB.prepare("INSERT INTO stores(id,vendor_id,name,category_id,address) VALUES(?,?,?,?,?)").bind(storeId,vendorId,storeName,categoryId,"")
    ]);
    return json({ok:true,vendorId,storeId,status:"approved"});
   }
   if(admin && path==="/api/admin/stores" && method==="POST") {
    const b=await body(req); if(!b.name||!b.categoryId) return fail("Store name and type required");
    const vendor= b.vendorPhone ? await env.DB.prepare("SELECT id FROM users WHERE phone=? AND role='vendor' AND status='approved'").bind(String(b.vendorPhone)).first() : null;
    if(b.vendorPhone && !vendor) return fail("No approved vendor found for that phone number");
    const sid=id();
    await env.DB.prepare("INSERT INTO stores(id,vendor_id,name,category_id,address) VALUES(?,?,?,?,?)").bind(sid,vendor?.id||null,String(b.name),String(b.categoryId),String(b.address||"")).run();
    return json({ok:true,storeId:sid});
   }
   if(admin && path==="/api/admin/approve" && method==="POST") {
    const b=await body(req); if(!b.userId||!["approved","rejected","suspended"].includes(b.status)) return fail("Invalid approval update");
    await env.DB.prepare("UPDATE users SET status=?,updated_at=? WHERE id=? AND role!='admin'").bind(b.status,now(),b.userId).run();
    return json({ok:true});
   }
   if(admin && path==="/api/admin/requests" && method==="GET") {
    const users=await env.DB.prepare("SELECT id,phone,name,role,unit_id,status,created_at FROM users WHERE status='pending' ORDER BY created_at").all();
    const requests=await env.DB.prepare("SELECT r.*,u.phone,u.name,c.name AS category_name FROM vendor_store_requests r JOIN users u ON u.id=r.vendor_id JOIN store_categories c ON c.id=r.category_id WHERE r.status='pending' ORDER BY r.created_at").all();
    return json({users:users.results,storeRequests:requests.results});
   }

   if(admin && path==="/api/admin/stores" && method==="GET") {
    const rows=await env.DB.prepare("SELECT s.id,s.name,s.category_id,c.name AS category_name,s.vendor_id,v.phone AS vendor_phone,s.address,s.phone,s.opening_hours,s.description,s.is_open FROM stores s LEFT JOIN store_categories c ON c.id=s.category_id LEFT JOIN users v ON v.id=s.vendor_id ORDER BY s.name").all();
    return json({stores:rows.results});
   }
   if(admin && path==="/api/admin/users" && method==="GET") {
    const rows=await env.DB.prepare("SELECT u.id,u.phone,u.name,u.role,u.status,u.unit_id,u.floor,u.created_at,un.apartment,un.tower,un.flat FROM users u LEFT JOIN units un ON un.id=u.unit_id ORDER BY u.created_at DESC LIMIT 1000").all();
    return json({users:rows.results});
   }

   const adminStoreMatch=path.match(/^\/api\/admin\/stores\/([^/]+)$/);
   if(admin && adminStoreMatch && method==="PUT") {
    const b=await body(req),name=String(b.name||"").trim(),categoryId=String(b.categoryId||"");
    const address=String(b.address||"").trim().slice(0,250),phone=String(b.phone||"").trim(),openingHours=String(b.openingHours||"").trim().slice(0,100),description=String(b.description||"").trim().slice(0,500);
    if(!name||name.length>100)return fail("Store name must contain 1 to 100 characters");
    const category=await env.DB.prepare("SELECT id FROM store_categories WHERE id=? AND active=1").bind(categoryId).first();
    if(!category)return fail("Choose a valid store type");
    if(phone&&!phoneOK(phone))return fail("Enter a valid 10-digit Indian mobile number or leave the phone blank");
    const result=await env.DB.prepare("UPDATE stores SET name=?,category_id=?,address=?,phone=?,opening_hours=?,description=?,is_open=?,updated_at=? WHERE id=?")
     .bind(name,categoryId,address,phone,openingHours,description,b.isOpen?1:0,now(),adminStoreMatch[1]).run();
    if(!result.meta.changes)return fail("Store not found",404);
    return json({ok:true});
   }
   if(admin && path==="/api/admin/assign-vendor" && method==="POST") {
    const b=await body(req);
    const vendor=await env.DB.prepare("SELECT id FROM users WHERE phone=? AND role='vendor' AND status='approved'").bind(String(b.vendorPhone||"")).first();
    if(!vendor) return fail("An approved vendor with that phone number was not found");
    const store=await env.DB.prepare("SELECT id,vendor_id FROM stores WHERE id=?").bind(String(b.storeId||"")).first();
    if(!store) return fail("Store not found",404);
    if(store.vendor_id && store.vendor_id!==vendor.id) return fail("This store already has a vendor assigned",409);
    await env.DB.prepare("UPDATE stores SET vendor_id=?,updated_at=? WHERE id=?").bind(vendor.id,now(),store.id).run();
    return json({ok:true});
   }
   if(admin && path==="/api/admin/delete-store" && method==="POST") {
    const b=await body(req);
    const r=await env.DB.prepare("DELETE FROM stores WHERE id=?").bind(String(b.storeId||"")).run();
    return json({ok:true,deleted:r.meta.changes});
   }
   if(admin && path==="/api/admin/requests/decision" && method==="POST") {
    const b=await body(req), status=b.status==="approved"?"approved":"rejected";
    const request=await env.DB.prepare("SELECT * FROM vendor_store_requests WHERE id=? AND status='pending'").bind(String(b.requestId||"")).first();
    if(!request) return fail("Request not found",404);
    if(status==="approved") {
      if(request.requested_store_id) {
        const target=await env.DB.prepare("SELECT vendor_id FROM stores WHERE id=?").bind(request.requested_store_id).first();
        if(!target || target.vendor_id) return fail("That store is no longer available",409);
        await env.DB.prepare("UPDATE stores SET vendor_id=?,updated_at=? WHERE id=?").bind(request.vendor_id,now(),request.requested_store_id).run();
      } else {
        const storeName=String(request.store_name||"").trim();
        if(!storeName||!request.category_id) return fail("Vendor application is missing its store details");
        const storeId=id();
        await env.DB.prepare("INSERT INTO stores(id,vendor_id,name,category_id,address) VALUES(?,?,?,?,?)").bind(storeId,request.vendor_id,storeName,request.category_id,String(request.address||"")).run();
      }
      await env.DB.prepare("UPDATE users SET status='approved',updated_at=? WHERE id=? AND role='vendor'").bind(now(),request.vendor_id).run();
    } else {
      await env.DB.prepare("UPDATE users SET status='rejected',updated_at=? WHERE id=? AND role='vendor' AND status='pending'").bind(now(),request.vendor_id).run();
    }
    await env.DB.prepare("UPDATE vendor_store_requests SET status=? WHERE id=?").bind(status,request.id).run();
    return json({ok:true});
   }
   if(admin && path==="/api/admin/suspend-vendor" && method==="POST") {
    const b=await body(req), status=b.suspended?"suspended":"approved";
    const r=await env.DB.prepare("UPDATE users SET status=?,updated_at=? WHERE id=? AND role='vendor'").bind(status,now(),String(b.userId||"")).run();
    return json({ok:true,changes:r.meta.changes});
   }
   if(admin && path==="/api/admin/delete-user" && method==="POST") {
    const b=await body(req); if(!b.userId) return fail("User id required");
    const target=await env.DB.prepare("SELECT id,role FROM users WHERE id=? AND role!='admin'").bind(b.userId).first();
    if(!target) return fail("User not found",404);
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(target.id).run();
    return json({ok:true,deletedRole:target.role});
   }
   const user=await requireUser(req,env,["resident","vendor","admin"]);
   if(!user) return fail("Account is pending, suspended or not signed in",403);

   if(path==="/api/vendor/request-store" && method==="POST" && user.role==="vendor") {
    const b=await body(req), store=await env.DB.prepare("SELECT id,vendor_id FROM stores WHERE id=?").bind(String(b.storeId||"")).first();
    if(!store || store.vendor_id) return fail("That store is not available for assignment",409);
    const existing=await env.DB.prepare("SELECT id FROM vendor_store_requests WHERE vendor_id=? AND requested_store_id=? AND status='pending'").bind(user.id,store.id).first();
    if(existing) return fail("You already have a pending request for this store",409);
    await env.DB.prepare("INSERT INTO vendor_store_requests(id,vendor_id,requested_store_id) VALUES(?,?,?)").bind(id(),user.id,store.id).run();
    return json({ok:true,message:"Request sent to admin"});
   }
   if(path==="/api/vendor/stores" && method==="GET" && user.role==="vendor") {
    const rows=await env.DB.prepare("SELECT * FROM stores WHERE vendor_id=? ORDER BY name").bind(user.id).all();
    return json({stores:rows.results.map(s=>({...storePublic(s),vendorId:s.vendor_id}))});
   }
   const storeMatch=path.match(/^\/api\/vendor\/stores\/([^/]+)(?:\/(publish|status))?$/);
   if(storeMatch && user.role==="vendor") {
    const sid=storeMatch[1], action=storeMatch[2];
    const store=await env.DB.prepare("SELECT * FROM stores WHERE id=? AND vendor_id=?").bind(sid,user.id).first();
    if(!store) return fail("Store not found",404);
    const b=await body(req);
    if(method==="PUT" && !action) {
      const announcement=String(b.announcement||"").trim();
      const upi=String(b.payment?.upiId||"").trim(),link=String(b.payment?.paymentLink||"").trim(),qr=String(b.payment?.qrData||"");
      if(announcement.length>280||announcement.split("\n").length>4)return fail("Announcement must be four lines or fewer and at most 280 characters");
      if(link&&!/^https:\/\//i.test(link))return fail("Payment link must use HTTPS");
      if(upi&&!/^[A-Za-z0-9._-]{2,100}@[A-Za-z0-9.-]{2,64}$/.test(upi))return fail("Enter a valid UPI ID");
      if(qr&&(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(qr)||qr.length>210000))return fail("QR image must be PNG, JPG or WebP and under 150 KB");
      await env.DB.prepare("UPDATE stores SET name=?,category_id=?,address=?,announcement=?,announcement_expires_at=?,fulfil_delivery=?,fulfil_pickup=?,payment_upi=?,payment_link=?,payment_qr_data=?,updated_at=? WHERE id=?")
       .bind(String(b.name||store.name).slice(0,100),String(b.categoryId||store.category_id),String(b.address||"").slice(0,250),announcement,b.announcementExpiresAt||null,b.fulfilment?.delivery?1:0,b.fulfilment?.pickup?1:0,upi,link,qr,now(),sid).run();
      return json({ok:true});
    }
    if(method==="POST" && action==="publish") {
      if(!Array.isArray(b.catalogue)||b.catalogue.length>500) return fail("Catalogue must contain no more than 500 products");
      const seen=new Set(),catalogue=[];
      for(const item of b.catalogue){
        const pid=String(item?.id||""),name=String(item?.name||"").trim(),price=Number(item?.price);
        if(!pid||pid.length>80||seen.has(pid)||!name||name.length>120||!Number.isFinite(price)||price<0)return fail("Each product needs a unique ID, a name and a valid non-negative price");
        seen.add(pid);
        catalogue.push({id:pid,name,category:String(item.category||"").slice(0,60),weight:String(item.weight||"").slice(0,40),price,mrp:Math.max(price,Number(item.mrp)||price),stock:Math.max(0,Math.floor(Number(item.stock)||0))});
      }
      await env.DB.prepare("UPDATE stores SET published_json=?,published_at=?,updated_at=? WHERE id=?").bind(JSON.stringify(catalogue),now(),now(),sid).run();
      return json({ok:true,publishedAt:now()});
    }
    if(method==="POST" && action==="status") {
      await env.DB.prepare("UPDATE stores SET is_open=?,updated_at=? WHERE id=?").bind(b.isOpen?1:0,now(),sid).run();
      return json({ok:true});
    }
   }
   if(path==="/api/orders" && method==="POST" && user.role==="resident") {
    const b=await body(req), store=await env.DB.prepare("SELECT * FROM stores WHERE id=?").bind(String(b.storeId||"")).first();
    if(!store||!store.vendor_id||!store.is_open||!store.published_json) return fail("This store is not accepting orders",409);
    const catalogue=JSON.parse(store.published_json), items=[], seenProducts=new Set();
    if(!Array.isArray(b.items)||b.items.length===0||b.items.length>100) return fail("Cart must contain between 1 and 100 products");
    for(const requested of b.items) {
      const productId=String(requested?.productId||""), qty=Number(requested?.qty);
      const p=catalogue.find(x=>String(x.id)===productId);
      if(!p) return fail("A product is no longer available in the published catalogue",409);
      if(seenProducts.has(productId)) return fail("Cart contains a duplicate product",400);
      if(!Number.isInteger(qty)||qty<1||qty>99) return fail("Each product quantity must be a whole number between 1 and 99");
      seenProducts.add(productId);
      const price=Number(p.price);
      if(!Number.isFinite(price)||price<0) return fail("A product has an invalid published price",409);
      items.push({productId:p.id,name:p.name,price,qty,lineTotal:price*qty});
    }
    const fulfilment=b.fulfilment;
    if(fulfilment!=="delivery"&&fulfilment!=="pickup") return fail("Choose delivery or pickup");
    if(fulfilment==="delivery"&&!store.fulfil_delivery) return fail("Delivery is not offered by this store");
    if(fulfilment==="pickup"&&!store.fulfil_pickup) return fail("Pickup is not offered by this store");
    const payment=String(b.paymentMethod||"cash_pickup");
    if(!["upi","payment_link","cash_delivery","cash_pickup"].includes(payment)) return fail("Invalid payment method");
    if(payment==="upi"&&!store.payment_upi)return fail("This store has not configured UPI payment");
    if(payment==="payment_link"&&!store.payment_link)return fail("This store has not configured a payment link");
    if(payment==="cash_delivery"&&fulfilment!=="delivery" || payment==="cash_pickup"&&fulfilment!=="pickup") return fail("Cash payment option does not match fulfilment");
    const total=items.reduce((s,x)=>s+x.lineTotal,0), oid=id();
    const unit=await env.DB.prepare("SELECT apartment,tower,flat FROM units WHERE id=?").bind(user.unit_id).first();
    const snapshot={name:user.name,phone:user.phone,floor:user.floor||"",...(unit||{})};
    await env.DB.prepare("INSERT INTO orders(id,store_id,vendor_id,resident_id,status,fulfilment,payment_method,total,items_json,resident_snapshot_json,notes) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
     .bind(oid,store.id,store.vendor_id,user.id,"received",fulfilment,payment,total,JSON.stringify(items),JSON.stringify(snapshot),String(b.notes||"").slice(0,500)).run();
    return json({ok:true,orderId:oid,total});
   }
   if(path==="/api/orders" && method==="GET") {
    const q=user.role==="vendor"
      ? await env.DB.prepare("SELECT o.*,s.name AS store_name FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.vendor_id=? ORDER BY o.created_at DESC").bind(user.id).all()
      : user.role==="admin"
      ? await env.DB.prepare("SELECT o.*,s.name AS store_name FROM orders o JOIN stores s ON s.id=o.store_id ORDER BY o.created_at DESC LIMIT 500").all()
      : await env.DB.prepare("SELECT o.*,s.name AS store_name FROM orders o JOIN stores s ON s.id=o.store_id WHERE o.resident_id=? ORDER BY o.created_at DESC").bind(user.id).all();
    return json({orders:q.results.map(o=>({...o,items:JSON.parse(o.items_json),resident:user.role==="vendor"||user.role==="admin"?JSON.parse(o.resident_snapshot_json):undefined}))});
   }
   const orderMatch=path.match(/^\/api\/orders\/([^/]+)$/);
   if(orderMatch && method==="PATCH" && user.role==="vendor") {
    const b=await body(req), target=String(b.status||"");
    const order=await env.DB.prepare("SELECT id,status,fulfilment FROM orders WHERE id=? AND vendor_id=?").bind(orderMatch[1],user.id).first();
    if(!order) return fail("Order not found",404);
    const transitions={
      received:["accepted","rejected"],
      accepted:["preparing","cancelled"],
      preparing:order.fulfilment==="delivery"?["out_for_delivery","cancelled"]:["ready","cancelled"],
      ready:["completed"],
      out_for_delivery:["completed"]
    };
    if(!(transitions[order.status]||[]).includes(target)) return fail("That status change is not allowed. Refresh the order and choose its next available step.",409);
    const r=await env.DB.prepare("UPDATE orders SET status=?,updated_at=? WHERE id=? AND vendor_id=? AND status=?").bind(target,now(),orderMatch[1],user.id,order.status).run();
    if(!r.meta.changes) return fail("Order changed elsewhere. Refresh and try again.",409);
    return json({ok:true,status:target});
   }
   const chatMatch=path.match(/^\/api\/stores\/([^/]+)\/messages$/);
   if(chatMatch && user.role!=="admin") {
    const store=await env.DB.prepare("SELECT * FROM stores WHERE id=?").bind(chatMatch[1]).first();
    if(!store) return fail("Store not found",404);
    const other=user.role==="vendor"?null:store.vendor_id;
    if(user.role==="vendor"&&store.vendor_id!==user.id) return fail("Not your store",403);
    if(method==="GET") {
      if(user.role==="resident") {
        const residentOrder=await env.DB.prepare("SELECT id FROM orders WHERE store_id=? AND resident_id=? AND vendor_id=? LIMIT 1").bind(store.id,user.id,store.vendor_id).first();
        if(!residentOrder) return fail("Chat is available only after ordering from this store",403);
      }
      const rows=await env.DB.prepare("SELECT * FROM messages WHERE store_id=? AND (sender_id=? OR recipient_id=?) ORDER BY created_at LIMIT 300").bind(store.id,user.id,user.id).all();
      return json({messages:rows.results});
    }
    if(method==="POST") {
      const b=await body(req), recipient=user.role==="vendor"?String(b.residentId||""):store.vendor_id;
      if(!recipient||!String(b.body||"").trim()) return fail("Message and recipient required");
      const order=await env.DB.prepare("SELECT id FROM orders WHERE store_id=? AND resident_id=? AND vendor_id=? LIMIT 1").bind(store.id,user.role==="resident"?user.id:recipient,user.role==="resident"?store.vendor_id:user.id).first();
      if(!order) return fail("Chat is available only between a vendor and a resident who has ordered from this store",403);
      const mid=id();
      await env.DB.prepare("INSERT INTO messages(id,store_id,sender_id,recipient_id,body) VALUES(?,?,?,?,?)").bind(mid,store.id,user.id,recipient,String(b.body).slice(0,2000)).run();
      return json({ok:true,messageId:mid});
    }
   }
   if(path==="/api/profile/phone" && method==="POST") {
    const b=await body(req),phone=String(b.phone||"");
    if(!phoneOK(phone))return fail("Enter a valid 10-digit Indian mobile number");
    if(!(await phoneProof(b.phoneVerificationToken,phone,env)))return fail("Verify the new mobile number by SMS before changing it",401);
    const taken=await env.DB.prepare("SELECT id FROM users WHERE phone=? AND id!=?").bind(phone,user.id).first();
    if(taken)return fail("That mobile number is already registered",409);
    await env.DB.prepare("UPDATE users SET phone=?,phone_verified_at=?,updated_at=? WHERE id=?").bind(phone,now(),now(),user.id).run();
    return json({ok:true});
   }
   if(path==="/api/push/subscribe" && method==="POST") {
    const b=await body(req); if(!b.subscription?.endpoint) return fail("Invalid push subscription");
    await env.DB.prepare("INSERT INTO push_subscriptions(id,user_id,endpoint,subscription_json) VALUES(?,?,?,?) ON CONFLICT(user_id,endpoint) DO UPDATE SET subscription_json=excluded.subscription_json").bind(id(),user.id,b.subscription.endpoint,JSON.stringify(b.subscription)).run();
    return json({ok:true,configured:!!env.VAPID_PRIVATE_KEY});
   }
   return fail("Not found",404);
  } catch(e) {
   return json({error:e.message||"Unexpected server error"},500);
  }
 }
};
