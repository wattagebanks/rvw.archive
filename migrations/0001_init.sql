CREATE TABLE IF NOT EXISTS garments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  image_url TEXT,
  color TEXT,
  materials TEXT,
  sizes_json TEXT,
  date_made TEXT,
  year INTEGER,
  collection TEXT,
  price_cents INTEGER,
  show_price INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_garments_created_at ON garments(created_at DESC);

