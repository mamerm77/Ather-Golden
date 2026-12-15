# Quran Tayiba — Web Preview (React Native / Expo)

> **Quran Tayiba · Web preview — native app in development.**
> This codebase is a labelled web preview deployed to Vercel for
> design/flow review. It is **not the app** and carries **no parity
> promise**. The product is **native SwiftUI (iOS) + Jetpack Compose
> (Android)** — widgets/Live Activities/Watch, adhan, Arabic shaping,
> gestures and background audio are native surfaces. Do not present this
> preview as Quran Tayiba the app.

**Product name: Quran Tayiba** (renamed from ATHAR Golden, 15 Dec 2026;
saved preview state migrates from the legacy storage key). The Golden
Quran design language is the main design; the Mushaf and tools are
merged from **Quran Tayiba** (export 2026-12-13).

- **Exactly five tabs** in a floating pill: **Books · Audio · Alerts ·
  Tools · Quran** (Quran rightmost, home of the Mushaf). Extras live
  inside Tools/Books, never as extra tabs.
- **The Mushaf page is the printed page.** All 604 Mushaf al-Madinah
  pages are the exact KFQC Hafs vector artwork from quran-ws
  (`https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/NNN.svg`, viewBox
  345×550), fetched, sanitized and injected inline on web
  (`src/services/mushafSvg.ts`, `src/components/MadinahSvgPage.tsx`) —
  the exact printed words/letterforms, never re-typeset. Embedded
  `ayahPolygon` hit paths (surah/ayah attributes) make every ayah
  tappable into the ayah sheet; pinch/wheel/double-tap zoom 1–5× with
  pan; pages are cached (Cache Storage `quran-tayiba-mushaf-v1`) and
  neighbours prefetched. The physical book is unchanged: full-screen
  cover, title leaf, finger-drag RTL page turn with bend/shadow/edge
  stacks/ribbon, top pills, foot page pill. On artwork error (or
  non-Hafs editions, which are never substituted) the reader falls
  back to KFGQPC Uthmanic Hafs text, clearly labelled as not the
  printed page.
- **Quran Tayiba tools merged into Tools/Books:** Memorise (passages,
  repeat-each-ayah playback, spaced review), Qaida lessons, Hijri
  calendar (Umm al-Qura month + events), Nearby mosques/halal food
  (OpenStreetMap Overpass), Bookmarks (pages/ayahs/marks), Progress &
  khatm plan (reading log + history), 25 themes + System, Quranic duas
  by topic, 99 Names (Arabic/transliteration/meaning), ayah-text
  search (Arabic/English), and translation/tafsir/reciter pickers.
  Data catalogs are Tayiba's `src/data` JSON copied verbatim to
  `src/data/tayiba/`; logic is ported in `src/services/tayiba/`.
  Tasbeeh (Misbaha), zakat, prayer/Hijri strip and khatmah already
  existed and are kept.
- **Designs is not a tab.** Design packs live under Tools/Settings;
  Golden is the main design and default; five launch packs (Golden,
  Emerald Majeed, ATHAR Emerald, Deen Black, NihAyet Night) come first.
- **Feature Index is internal QA only** — a coverage registry, not
  navigation.
- A persistent **“Quran Tayiba · Web preview”** banner sits above the
  tab bar.

Consolidation scope: ATHAR + 15 analysed apps (Huzur, Khatmah,
iMuslim360, AyahDeck, NihAyet, Ihsan Flow, Tarteel, Islambook, Muslim
App, Quran Majeed, Athkar, Golden Quran, Deen, Dua & Azkar, Muslim
Muna) plus Quran Tayiba, good features only — no ads, tracking, streak
shame, leaderboards, virtual currency, or premium-locking sacred
content. Credits: Mushaf artwork quran-ws/quran-svg (KFQC Hafs); Quran
text Tanzil/Quran Foundation; recitation Islamic Network CDN;
translation Saheeh International (default picker choice).

## Run (preview only)
```bash
npm install
npx expo start --web   # the Vercel test surface
npm run typecheck
```
Vercel builds this folder with `npx expo export --platform web` (see
`vercel.json`). Expo Go / iOS / Android runs are for preview inspection
only; the shippable app is the native project.

## What's working in the preview
- Live prayer times + Hijri (Aladhan, Dubai/UAE default) with next-prayer
  hero and mark-prayed; daily ayah; due-now azkar by time of day.
- Full 114-surah library → edition choice → reader: Uthmani Arabic, Saheeh
  International translation, Alafasy per-ayah audio (AlQuran Cloud),
  bookmarks, playlist, hifz marking, hide-verses.
- Mushafs: Hafs (printed Madinah SVG artwork, above), Warsh, Fahd,
  Qaloon, Indo-Pak — edition selection and per-edition page position
  persist; unlicensed editions show labelled text, never substituted
  artwork (`src/data/content.ts`, `MUSHAFS`).
- Azkar sets with tap-to-count and completion, after-salah, ruqyah,
  Rabbana, 99 Names search, hadith with grading, tasbih/istighfar orb,
  personal duas / loved ones / custom azkar.
- Qibla bearing (Dubai), forbidden windows, Fajr alarm UI, Ramadan,
  tracker/qada/fasting, khatmah planner, zakat calculator, calm,
  Foundations/Seerah, sadaqa ledger — persisted with AsyncStorage.
- Design packs apply live from Me → Look & Feel; choice persists.

## Honest placeholders (labelled in-app, absent from native navigation)
Licensed catalogues (reciters, tafseer, translations), Mushaf page images
and Warsh/Qaloon page text, AI hifz ASR (spike-gated), Imam Live backend,
widgets/Watch/TV, halal/mosque data, dreams corpus (gated), QuranTV
streams, adhan library. Placeholder/gated/unlicensed features appear only
in the internal QA Feature Index — never as greyed teasers in the product.
Sacred content must be licensed/proofread and scholarly-reviewed before
release.

## Placement map
| Surface | Where it lives |
|---|---|
| Design packs | Tools → Design Packs / Settings → Appearance |
| Feature Index (144) | Internal QA only; single door in Me footer |
| Daily spine | Home (Fajr → azkar → wird → ayah → istighfar) |
| Mushaf editions | Books → My Quran Copies / Settings → Appearance |
| Memorise / Hijri / Nearby / Progress / Duas / Themes | Tools → Quran Tayiba Tools |
| Qaida / Bookmarks / Translations / Tafsir | Books → Quran Tayiba Study |
| Tracker/qada | Prayer (canonical); door from Home/Me |
| Khatmah/wird | Quran (canonical); door from Home/Me |
| Zakat/sadaqa | Me |
| Calm | Dhikr (canonical); door from Me |
