PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  apartment TEXT NOT NULL,
  tower TEXT NOT NULL,
  flat TEXT NOT NULL,
  UNIQUE(apartment, tower, flat)
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK(role IN ('admin','resident','vendor')),
  unit_id INTEGER REFERENCES units(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','suspended','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS store_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  emoji TEXT NOT NULL DEFAULT '🏪',
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY,
  vendor_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES store_categories(id),
  address TEXT NOT NULL DEFAULT '',
  is_open INTEGER NOT NULL DEFAULT 1,
  announcement TEXT NOT NULL DEFAULT '',
  announcement_expires_at TEXT,
  fulfil_delivery INTEGER NOT NULL DEFAULT 0,
  fulfil_pickup INTEGER NOT NULL DEFAULT 1,
  payment_upi TEXT NOT NULL DEFAULT '',
  payment_link TEXT NOT NULL DEFAULT '',
  payment_qr_data TEXT NOT NULL DEFAULT '',
  published_json TEXT,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vendor_store_requests (
  id TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_store_id TEXT REFERENCES stores(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL DEFAULT '',
  category_id TEXT NOT NULL REFERENCES store_categories(id),
  address TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  vendor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resident_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'received',
  fulfilment TEXT NOT NULL CHECK(fulfilment IN ('delivery','pickup')),
  payment_method TEXT NOT NULL CHECK(payment_method IN ('upi','payment_link','cash_delivery','cash_pickup')),
  total REAL NOT NULL,
  items_json TEXT NOT NULL,
  resident_snapshot_json TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at TEXT
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  subscription_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, endpoint)
);

CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role,status);
CREATE INDEX IF NOT EXISTS idx_stores_vendor ON stores(vendor_id);
CREATE INDEX IF NOT EXISTS idx_stores_public ON stores(is_open,published_at);
CREATE INDEX IF NOT EXISTS idx_orders_resident ON orders(resident_id,created_at);
CREATE INDEX IF NOT EXISTS idx_orders_vendor ON orders(vendor_id,created_at);
CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(store_id,sender_id,recipient_id,created_at);

INSERT OR IGNORE INTO store_categories(id,name,emoji) VALUES
 ('grocery','Grocery','🛒'),('vegetables','Vegetables & Fruits','🥬'),
 ('pharmacy','Pharmacy','💊'),('bakery','Bakery','🥐'),('dairy','Dairy','🥛'),
 ('food','Food & Snacks','🍲'),('stationery','Stationery','✏️'),
 ('services','Home & Personal Services','🧰'),('other','Other','🏪');
