-- Brings a database created by the original init migration up to the current
-- schema. Idempotent: a fresh database already has all of this from init, so
-- running it there is a no-op.

-- last_chapter must never be NULL (the detail screen reads it as a number)
UPDATE reading_list SET last_chapter = 0 WHERE last_chapter IS NULL;
ALTER TABLE reading_list ALTER COLUMN last_chapter SET DEFAULT 0;
ALTER TABLE reading_list ALTER COLUMN last_chapter SET NOT NULL;

-- Unused since the beginning: nothing writes it any more, nothing ever read it
ALTER TABLE reading_list DROP COLUMN IF EXISTS last_volume;

-- Library screen filters by user and sorts by recency
CREATE INDEX IF NOT EXISTS reading_list_user_idx
  ON reading_list (user_id, updated_at DESC);

-- One entry per title per user.
-- If this errors with "could not create unique index", you already have
-- duplicates. Delete the older copies, then re-run:
--   DELETE FROM reading_list a USING reading_list b
--   WHERE a.user_id = b.user_id AND a.anilist_id = b.anilist_id
--     AND a.anilist_id IS NOT NULL AND a.created_at > b.created_at;
CREATE UNIQUE INDEX IF NOT EXISTS reading_list_anilist_uniq
  ON reading_list (user_id, anilist_id) WHERE anilist_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS reading_list_mangadex_uniq
  ON reading_list (user_id, mangadex_id) WHERE mangadex_id IS NOT NULL;

-- Keep updated_at honest instead of relying on every client call site
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS reading_list_set_updated_at ON reading_list;
CREATE TRIGGER reading_list_set_updated_at
  BEFORE UPDATE ON reading_list
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DESTRUCTIVE: chapter_logs was written but never read anywhere in the app.
-- Comment this out if you'd rather keep the history for a future feature.
DROP TABLE IF EXISTS chapter_logs;
