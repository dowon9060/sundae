-- 요일별 출몰 위치. nearby는 선택한 요일의 좌표를 사용한다.
CREATE TABLE IF NOT EXISTS store_day_locations (
  store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  address TEXT NOT NULL,
  location_note TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (store_id, day_of_week)
);

CREATE INDEX IF NOT EXISTS idx_day_locations_day_coords
  ON store_day_locations(day_of_week, lat, lng);

-- 기존 단일 위치를 요일별로 복사 (앱 노출이 끊기지 않게)
INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 0, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 1, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 2, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 3, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 4, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 5, lat, lng, address, location_note, updated_at FROM store_locations;

INSERT OR IGNORE INTO store_day_locations (
  store_id, day_of_week, lat, lng, address, location_note, updated_at
)
SELECT store_id, 6, lat, lng, address, location_note, updated_at FROM store_locations;
