-- Bilingual cases.
--
-- A case keeps one identity row in `videos` (id, slug, tags, status, featured,
-- counters) and stores a second set of media + editorial fields for Arabic.
-- Existing English columns remain the English variant, so this migration is
-- additive and the original published cases stay live without a backfill.

ALTER TABLE videos ADD COLUMN title_ar TEXT NOT NULL DEFAULT '';
ALTER TABLE videos ADD COLUMN description_ar TEXT NOT NULL DEFAULT '';
ALTER TABLE videos ADD COLUMN transcript_ar TEXT NOT NULL DEFAULT '';
ALTER TABLE videos ADD COLUMN video_key_ar TEXT;
ALTER TABLE videos ADD COLUMN poster_key_ar TEXT;
ALTER TABLE videos ADD COLUMN preview_key_ar TEXT;
ALTER TABLE videos ADD COLUMN mime_type_ar TEXT NOT NULL DEFAULT 'video/mp4';
ALTER TABLE videos ADD COLUMN size_bytes_ar INTEGER NOT NULL DEFAULT 0;
ALTER TABLE videos ADD COLUMN duration_seconds_ar REAL NOT NULL DEFAULT 0;
ALTER TABLE videos ADD COLUMN width_ar INTEGER NOT NULL DEFAULT 0;
ALTER TABLE videos ADD COLUMN height_ar INTEGER NOT NULL DEFAULT 0;
