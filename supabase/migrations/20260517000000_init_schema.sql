-- Core reading list
CREATE TABLE reading_list (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users NOT NULL,

  -- Metadata (auto-filled from API)
  title           TEXT NOT NULL,
  cover_url       TEXT,
  format          TEXT CHECK (format IN ('MANGA', 'MANHWA', 'MANHUA', 'NOVEL')),
  description     TEXT,
  anilist_id      INT,
  mangadex_id     TEXT,

  -- Reading progress (user-managed)
  status          TEXT CHECK (status IN (
                    'reading', 'plan_to_read', 'on_hold', 'completed', 'dropped'
                  )) DEFAULT 'plan_to_read',
  last_chapter    FLOAT NOT NULL DEFAULT 0,
  source_url      TEXT,   -- where the user reads (e.g. mangadex.org/...)
  notes           TEXT,

  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- Library screen filters by user and sorts by recency
CREATE INDEX reading_list_user_idx ON reading_list (user_id, updated_at DESC);

-- One entry per title per user
CREATE UNIQUE INDEX reading_list_anilist_uniq
  ON reading_list (user_id, anilist_id) WHERE anilist_id IS NOT NULL;
CREATE UNIQUE INDEX reading_list_mangadex_uniq
  ON reading_list (user_id, mangadex_id) WHERE mangadex_id IS NOT NULL;

-- Keep updated_at honest instead of relying on every client call site
CREATE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reading_list_set_updated_at
  BEFORE UPDATE ON reading_list
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS Policies
ALTER TABLE reading_list ENABLE ROW LEVEL SECURITY;

-- Users can only see and modify their own data
CREATE POLICY "Users own their reading list"
  ON reading_list FOR ALL USING (auth.uid() = user_id);
