-- Difficulty is a shared case property used to browse and filter the library.

ALTER TABLE videos ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'basic'
  CHECK (difficulty IN ('basic', 'medium', 'hard'));

CREATE INDEX IF NOT EXISTS idx_videos_difficulty
  ON videos (difficulty, featured DESC, published_at DESC);
