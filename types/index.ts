export type ReadingFormat = "MANGA" | "MANHWA" | "MANHUA" | "NOVEL";
export type ReadingStatus =
  | "reading"
  | "plan_to_read"
  | "on_hold"
  | "completed"
  | "dropped";

export interface MangaMetadata {
  title: string;
  cover_url: string | null;
  format: ReadingFormat;
  description: string | null;
  anilist_id?: number;
  mangadex_id?: string;
  status?: string;
}

export interface ReadingListItem extends MangaMetadata {
  id: string;
  user_id: string;
  status: ReadingStatus;
  last_chapter: number;
  source_url?: string;
  notes?: string;
  is_hidden?: boolean;
  created_at: string;
  updated_at: string;
}
