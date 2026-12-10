-- Transcripts make the reels readable, accessible and indexable by search
-- engines and LLM crawlers.

ALTER TABLE videos ADD COLUMN transcript TEXT NOT NULL DEFAULT '';
