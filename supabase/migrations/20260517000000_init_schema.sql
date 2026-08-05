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
  last_chapter    FLOAT,
  last_volume     INT,
  source_url      TEXT,   -- where the user reads (e.g. mangadex.org/...)
  notes           TEXT,

  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- Chapter update history
CREATE TABLE chapter_logs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_list_id   UUID REFERENCES reading_list ON DELETE CASCADE,
  chapter           FLOAT NOT NULL,
  logged_at         TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE reading_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapter_logs ENABLE ROW LEVEL SECURITY;

-- Users can only see and modify their own data
CREATE POLICY "Users own their reading list"
  ON reading_list FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own their chapter logs"
  ON chapter_logs FOR ALL
  USING (
    reading_list_id IN (
      SELECT id FROM reading_list WHERE user_id = auth.uid()
    )
  );
