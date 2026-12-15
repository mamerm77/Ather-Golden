# ATHAR Golden — Web Preview (React Native / Expo, demoted)

> **Web preview — native app in development.**
> This codebase is a labelled web preview and catalogue deployed to Vercel
> for design/flow review. It is **not the app** and carries **no parity
> promise**. The product is **native SwiftUI (iOS) + Jetpack Compose
> (Android)** — widgets/Live Activities/Watch, adhan, Arabic shaping,
> gestures and background audio are native surfaces. Do not present this
> preview as ATHAR Golden the app.

It mirrors the deep redesign blueprint
(`athar-golden-redesign-blueprint.md`, 15 Dec 2026) so the Vercel test
reflects the redesign:

- **Exactly five tabs:** Home · Quran · Dhikr · Prayer · Me. No emoji chrome;
  gold dot marks the selected tab.
- **Designs is not a tab.** Design packs live in **Me → Look & Feel →
  Design Packs**. Golden is the main design and default; five launch packs
  (Golden, Emerald Majeed, ATHAR Emerald, Deen Black, NihAyet Night) come
  first, remaining pack definitions are retained as data.
- **Feature Index is internal QA only** — no tab, no door on any product
  surface; one labelled entry in Me's quiet footer. It is a coverage
  registry (144 features), not navigation.
- **Golden three fields:** emerald frame/header/prayer hero orients; warm
  sand `#F3EAD3` (card `#FBF6E9`) is daily life — Home, hubs, lists,
  settings; Mushaf cream `#FBF3DC` is **scripture only** (reader, ayah
  cards, dua/Hisn text). Gold `#C9A227` is significance only (medallion
  rings, selected indicator, large numerals, completion), never body text.
- **Mihrab arch = prayer** (Home hero, Qibla, shallow surah band, quiet
  completion outline) and nowhere else. **Gold frame = Mushaf** (full in
  the reader, half on ayah blocks, none on hubs/lists/settings).
- **Home is the daily spine:** Fajr/next-prayer hero → azkar due now →
  today's wird → daily ayah (cream) → istighfar Begin, then a quiet
  tracker strip and Continue doors.
- **Quran sequence:** Library → Edition → Reader, one reader, position by
  surah:ayah across modes/editions.
- **Every tab root is a four-band hub:** 1 Resume/due-now → 2 Core grid →
  3 Grouped list → 4 Quiet footer.
- A persistent **“Web preview — native app in development”** banner sits
  above the tab bar, and each header carries a WEB PREVIEW mark.

Consolidation scope is unchanged: ATHAR + 15 analysed apps (Huzur, Khatmah,
iMuslim360, AyahDeck, NihAyet, Ihsan Flow, Tarteel, Islambook, Muslim App,
Quran Majeed, Athkar, Golden Quran, Deen, Dua & Azkar, Muslim Muna), good
features only — no ads, tracking, streak shame, leaderboards, virtual
currency, or premium-locking sacred content. All design work is original;
no other app's name, artwork, calligraphy, page images, translations,
tafsir or audio is copied.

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
- ATHAR Mushafs: Hafs, Warsh, Fahd, Qaloon, Indo-Pak — edition selection
  and per-edition page position persist; licensed page-image packs plug
  into `src/data/content.ts` (`MUSHAFS`).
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
| Design packs | Me → Look & Feel → Design Packs |
| Feature Index (144) | Internal QA only; single door in Me footer |
| Daily spine | Home (Fajr → azkar → wird → ayah → istighfar) |
| Mushaf editions | Quran → Library → Edition → Reader |
| Tracker/qada | Prayer (canonical); door from Home/Me |
| Khatmah/wird | Quran (canonical); door from Home/Me |
| Zakat/sadaqa | Me |
| Calm | Dhikr (canonical); door from Me |
