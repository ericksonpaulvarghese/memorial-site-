CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'family' CHECK (role IN ('admin','family')),
  must_change_password INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE memorials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  tagline TEXT,
  photo_key TEXT,
  birth_date TEXT,
  death_date TEXT,
  native_place TEXT,
  house_name TEXT,
  community TEXT,            -- parish, mahal, temple, etc. (free text)
  story TEXT,
  faith TEXT NOT NULL DEFAULT 'none' CHECK (faith IN ('none','hindu','christian','muslim')),
  show_symbol INTEGER NOT NULL DEFAULT 1,
  opening_line TEXT,
  privacy TEXT NOT NULL DEFAULT 'link' CHECK (privacy IN ('public','link','pin')),
  pin TEXT,
  auto_approve INTEGER NOT NULL DEFAULT 0,
  resting_place TEXT,
  map_url TEXT,
  timeline_json TEXT NOT NULL DEFAULT '[]',
  videos_json TEXT NOT NULL DEFAULT '[]',
  dates_json TEXT NOT NULL DEFAULT '[]',
  family_json TEXT NOT NULL DEFAULT '[]',
  is_sample INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_memorials_owner ON memorials(owner_id);

CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  memorial_id INTEGER NOT NULL REFERENCES memorials(id) ON DELETE CASCADE,
  r2_key TEXT NOT NULL,
  caption TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_photos_memorial ON photos(memorial_id);

CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  memorial_id INTEGER NOT NULL REFERENCES memorials(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  relation TEXT,
  body TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'memory',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','hidden')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_messages_memorial ON messages(memorial_id, status);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  country TEXT,
  plan TEXT NOT NULL,
  deceased_name TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','paid','done','cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  memorial_id INTEGER NOT NULL REFERENCES memorials(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  contact TEXT,
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
