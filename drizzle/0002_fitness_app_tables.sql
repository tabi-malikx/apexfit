DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE profile (
  id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE day_logs (
  date TEXT PRIMARY KEY,
  water_ml INTEGER NOT NULL DEFAULT 0,
  sleep_h REAL,
  soreness INTEGER,
  energy INTEGER,
  weight_kg REAL,
  meals TEXT NOT NULL DEFAULT '{}',
  cheat_food TEXT,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE workout_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  mode TEXT NOT NULL,
  sets_json TEXT NOT NULL,
  volume_kg REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
