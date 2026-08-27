-- Add is_hidden column to reading_list
ALTER TABLE reading_list
  ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT FALSE;

-- Index for querying active vs hidden items sorted by updated_at
CREATE INDEX IF NOT EXISTS reading_list_user_hidden_idx
  ON reading_list (user_id, is_hidden, updated_at DESC);
