/**
 * Public, read-only shop view. Catalogue editing is only in portal.js,
 * behind vendor/admin sign-in checked by the server.
 * Edits saved on a device by the old open tools are ignored.
 */
const Vendor = {
  shop(shop) { return shop; },
  products(shopId) { return PRODUCTS[shopId] || []; },
  escape(value) { return String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
};
