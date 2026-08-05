# Chaptr — Project Plan

> Track your Manga, Manhwa, Manhua & Light Novel reading progress in one place.

---

## Overview

**App Name:** Chaptr  
**Platform:** iOS & Android  
**Tech Stack:** React Native + Expo, Supabase, AniList GraphQL API, MangaDex REST API  
**Goal:** Personal reading tracker that auto-fills metadata from public APIs, so users never lose track of which chapter they're on — regardless of where they read.

---

## Tech Stack

| Layer            | Tech                          | Notes                                         |
| ---------------- | ----------------------------- | --------------------------------------------- |
| Framework        | React Native + Expo (SDK 51+) | File-based routing via Expo Router            |
| Language         | TypeScript                    | Strict mode on                                |
| Database         | Supabase (PostgreSQL)         | Auth + realtime + storage                     |
| Primary API      | AniList GraphQL               | Manga, manhwa, manhua, LN — no API key needed |
| Secondary API    | MangaDex REST                 | Fallback for titles not on AniList            |
| State Management | Zustand                       | Lightweight, minimal boilerplate              |
| Styling          | NativeWind (Tailwind for RN)  | Minimalis modern design                       |
| Navigation       | Expo Router v3                | Tab + stack navigation                        |

---

## Public APIs

### AniList GraphQL (Primary)

- **Endpoint:** `POST https://graphql.anilist.co`
- **Auth required:** ❌ None
- **Covers:** Manga, Manhwa, Manhua, Light Novel (format: NOVEL under type: MANGA)
- **Data available:** Title (romaji/english/native), cover image, genres, status, format, description, chapter count

### MangaDex REST (Fallback)

- **Endpoint:** `GET https://api.mangadex.org/manga`
- **Auth required:** ❌ None for search
- **Covers:** Strong on manhwa/manhua that may not be indexed on AniList
- **Data available:** Title, cover art (separate `/covers` endpoint), tags, status

### Search Strategy

```
User types title
  → Query AniList first
  → If no results → fallback to MangaDex
  → User selects result
  → Metadata auto-filled into form
  → Saved to Supabase
```

---

## Database Schema (Supabase)

```sql
-- Users handled by Supabase Auth (auth.users)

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
```

---

## Project Structure

```
chaptr/
├── app/                          # Expo Router — file-based routing
│   ├── _layout.tsx               # Root layout (auth gate)
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx             # Login screen
│   │   └── register.tsx          # Register screen
│   └── (tabs)/
│       ├── _layout.tsx           # Tab bar config
│       ├── index.tsx             # Home — reading list
│       ├── search.tsx            # Search & add titles
│       ├── stats.tsx             # Reading stats
│       └── title/
│           └── [id].tsx          # Title detail + update chapter
│
├── components/
│   ├── ui/                       # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Badge.tsx
│   ├── TitleCard.tsx             # Reading list item card
│   ├── SearchResult.tsx          # Search result row
│   ├── StatusPicker.tsx          # Reading status selector
│   └── ChapterInput.tsx          # Chapter number input
│
├── lib/
│   ├── supabase.ts               # Supabase client init
│   ├── anilist.ts                # AniList GraphQL queries
│   ├── mangadex.ts               # MangaDex REST calls
│   └── utils.ts                  # Helpers (format detection, etc.)
│
├── hooks/
│   ├── useAuth.ts                # Auth state
│   ├── useReadingList.ts         # Fetch + mutate reading list
│   └── useSearch.ts              # API search with debounce
│
├── store/
│   └── useStore.ts               # Zustand global state
│
├── types/
│   └── index.ts                  # Shared TypeScript types
│
└── constants/
    └── theme.ts                  # Colors, spacing, typography
```

---

## Screens & Features

### Auth Screens

- **Login** — email/password via Supabase Auth
- **Register** — email/password + confirm

### Tab 1 — Home (Reading List)

- Filter tabs: All / Reading / On Hold / Plan to Read / Completed
- Card per title: cover, title, format badge, last chapter, status
- Tap card → Title Detail screen
- Quick swipe action: update chapter

### Tab 2 — Search & Add

- Search bar with 300ms debounce
- Hits AniList first, fallback MangaDex
- Result list: cover thumbnail, title, format, status
- Tap result → confirm screen → auto-filled form → save

### Tab 3 — Stats

- Total titles by status (donut chart)
- Format breakdown: Manga / Manhwa / Manhua / Novel
- Total chapters read (sum of chapter logs)
- Most recently updated

### Title Detail Screen (`/title/[id]`)

- Full cover, title, description
- Current chapter + update button
- Chapter log history (last 10 updates)
- Source URL input
- Notes field
- Status picker
- Delete from list option

---

## Design System

**Vibe:** Minimalis, dark-first, clean typography, manga-adjacent without being weeby.

| Token          | Value                       |
| -------------- | --------------------------- |
| Primary        | `#E94560` (red-pink accent) |
| Background     | `#0F0F0F`                   |
| Surface        | `#1A1A1A`                   |
| Surface 2      | `#242424`                   |
| Text Primary   | `#FFFFFF`                   |
| Text Secondary | `#888888`                   |
| Border         | `#2A2A2A`                   |
| Success        | `#4CAF50`                   |
| Font           | Inter (via expo-font)       |

**Format Badges:**

- MANGA → `#3B82F6` (blue)
- MANHWA → `#8B5CF6` (purple)
- MANHUA → `#F59E0B` (amber)
- NOVEL → `#10B981` (green)

---

## MVP Milestone Plan

### Phase 1 — Foundation (Week 1)

- [ ] Init Expo project with TypeScript + Expo Router
- [ ] Setup NativeWind
- [ ] Setup Supabase project + run schema migrations
- [ ] Implement Supabase Auth (login, register, session persistence)
- [ ] Auth gate in root layout

### Phase 2 — Core Feature (Week 2)

- [ ] AniList search integration
- [ ] MangaDex fallback integration
- [ ] Search screen UI
- [ ] Add to reading list flow (auto-fill → confirm → save)
- [ ] Home screen — reading list with filter tabs
- [ ] TitleCard component

### Phase 3 — Detail & Progress (Week 3)

- [ ] Title detail screen
- [ ] Update chapter + log to `chapter_logs`
- [ ] Status picker
- [ ] Source URL + notes
- [ ] Delete from list

### Phase 4 — Polish (Week 4)

- [ ] Stats screen with charts
- [ ] Empty states & loading skeletons
- [ ] Error handling & toast notifications
- [ ] Pull-to-refresh
- [ ] App icon + splash screen
- [ ] TestFlight / internal track build

---

## Post-MVP Ideas

- **Notifications** — reminder if a title hasn't been updated in X days
- **Discover tab** — trending manga from AniList
- **Import** — bulk import from AniList or MyAnimeList via their APIs
- **Share** — share reading list as card image
- **Widgets** — iOS/Android home screen widget showing "currently reading"
- **Multiple source links** — store several URLs per title

---

## Environment Variables

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

No API keys needed for AniList or MangaDex.

---

_Last updated: May 2026_
