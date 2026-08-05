# chaptr

Track your Manga, Manhwa, Manhua &amp; Light Novel reading progress in one place.

Expo SDK 54 (React Native 0.81, new architecture) · expo-router · NativeWind · Zustand · Supabase.
Metadata comes from AniList, falling back to MangaDex.

## Setup

```sh
npm install
cp .env.example .env      # then fill in your Supabase URL + anon key
```

Both variables are **required** — the app throws at startup without them.
They are inlined at build time, so restart the bundler after editing `.env`.

### Database

Apply everything in `supabase/migrations/` to your Supabase project, oldest first.
Either paste each file into the SQL editor (Dashboard → SQL Editor), or use the CLI:

```sh
supabase link --project-ref <your-project-ref>
supabase db push
```

Auth uses email + password. Supabase requires email confirmation by default, so
new accounts must click the link before they can sign in — turn that off under
Authentication → Providers → Email if you don't want it in development.

## Running it

`expo-dev-client` is a dependency, so `npx expo start` expects a **development
build** rather than Expo Go. `/ios` and `/android` aren't checked in; the
`run:` commands generate them via prebuild on first use.

### Local build (needs Xcode / Android Studio)

```sh
npm run ios        # or: npm run android
```

This compiles the native app, installs it, and starts the dev server. Afterwards
just `npm start` — the native build only needs redoing when native dependencies
or `app.json` change.

### Cloud build (no local toolchain)

```sh
npm install --global eas-cli
eas login
eas build --profile development --platform ios   # or: android, all
```

Install the resulting artifact on your device/simulator from the build page, then
`npm start` and open it from the dev client.

### Expo Go

Every native module here ships inside the Expo Go runtime, so `npx expo start --go`
works for JS-only changes if you'd rather skip a build.

### Web

```sh
npm run web
```

## Building for distribution

Profiles live in `eas.json`:

| Profile | What it makes | Notes |
| --- | --- | --- |
| `development` | Debug build with the dev client | Internal distribution, Android APK |
| `preview` | Release build, no dev client | Internal distribution — for testers |
| `production` | Release build | Auto-increments the version |

```sh
eas build --profile preview --platform android
eas build --profile production --platform all
```

**EAS builds do not read your local `.env`** (it's gitignored and never uploaded).
Set the variables on EAS once per environment, or the build will produce an app
that throws on launch:

```sh
eas env:set --name EXPO_PUBLIC_SUPABASE_URL --value https://xxx.supabase.co \
  --environment development --environment preview --environment production \
  --visibility plaintext
eas env:set --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <anon-key> \
  --environment development --environment preview --environment production \
  --visibility plaintext
```

Profiles inherit their environment from their type: `development` → development,
`preview` → preview, `production` → production.

Two things to know before shipping:

- `appVersionSource` is `remote`, so EAS owns the build number — bump versions
  with `eas build:version:set`, not by hand in `app.json`.
- The `production` profile builds an **APK**. Google Play needs an AAB — drop
  `"buildType": "apk"` from that profile before submitting.

## Scripts

| Command | Does |
| --- | --- |
| `npm start` | Dev server |
| `npm run ios` / `npm run android` | Prebuild + compile + run natively |
| `npm run web` | Dev server in the browser |
| `npm run typecheck` | `tsc --noEmit` |

## Layout

```
app/              expo-router routes — (auth), (tabs), title/[id]
components/       shared UI; components/ui holds the primitives
hooks/            useAuth, useReadingList, useSearch
lib/              supabase client, AniList + MangaDex clients
store/            zustand auth store
supabase/         SQL migrations
```
