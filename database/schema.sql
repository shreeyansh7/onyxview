CREATE TABLE IF NOT EXISTS furniture (
  id     SERIAL PRIMARY KEY,
  name   TEXT NOT NULL UNIQUE,
  length INTEGER NOT NULL,
  width  INTEGER NOT NULL,
  height INTEGER NOT NULL
);

-- One saved configuration per product; defaults above stay untouched.
CREATE TABLE IF NOT EXISTS configurations (
  furniture_id INTEGER PRIMARY KEY REFERENCES furniture(id) ON DELETE CASCADE,
  length     INTEGER NOT NULL CHECK (length BETWEEN 100 AND 5000),
  width      INTEGER NOT NULL CHECK (width  BETWEEN 100 AND 5000),
  height     INTEGER NOT NULL CHECK (height BETWEEN 100 AND 5000),
  texture    TEXT NOT NULL CHECK (texture IN ('oak','walnut','white','grey')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO furniture (name, length, width, height) VALUES
  ('Sofa', 1800, 800, 850),
  ('Wardrobe', 1200, 600, 2100),
  ('Study Table', 1200, 600, 750),
  ('Bed', 2000, 1500, 900)
ON CONFLICT (name) DO NOTHING;
