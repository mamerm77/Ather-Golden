# Quran Tayiba — Android (Kotlin + Jetpack Compose)

Fully native Android Quran Tayiba: the Golden flow (Books · Audio ·
Alerts · Tools · Quran) with Quran Tayiba merged in (15 December
2026). User-facing name is **Quran Tayiba** (app label, cover,
titles); package/applicationId remain `com.athargolden.app`.

## Mushaf

- Cold start / Quran tab: the closed Mushaf cover **full screen**;
  tap or drag flips it open around the right spine (physical book:
  cover → title page → pages 1–604 → end page → back cover).
- Each leaf is the **exact printed Mushaf al-Madinah page**: 604
  KFQC Hafs SVG pages from
  `https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/NNN.svg`
  (quran-ws/quran-svg), rendered in a Compose WebView
  (`screens/MadinahSvgPage.kt`). Embedded `path.ayahPolygon`
  hit areas bridge taps to the ayah menu (listen, bookmark, copy,
  share, study); edge taps turn the leaf, a horizontal drag drives
  the same finger-following flip, pinch zooms.
- Pages download once into `filesDir/mushaf-svg-v1.1.1/`, neighbours
  are prefetched, visited pages read offline; cache size/clear in
  Downloads & Storage. Nothing is bundled (~422 MB set). If a page
  cannot be downloaded, the leaf falls back to the KFGQPC Uthmanic
  Hafs text page — scripture is never fabricated.

## Quran Tayiba tools (Tools / Books)

25 themes + System (Golden remains the main design), memorise with
spaced review (1/3/14 days), Qaida lessons, the full 99 Names,
33 duas from the Quran, tasbeeh, zakat, Hijri calendar (Umalqura +
sighting adjustment), nearby mosques/halal food (OpenStreetMap
Overpass, © OSM contributors ODbL), Quran-text search, bookmarks,
and reading progress (log written as Mushaf leaves settle).
Deep links: `tayiba://…` (legacy `athar://…` alias), e.g.
`tayiba://quran/reader?surah=18&ayah=1`, `tayiba://tools/hijri`.

## Build

Requirements: Android Studio (Ladybug+) or JDK 17 + Android SDK 35.

```bash
cd native/android
# Generate the wrapper jar once if absent (or open in Android Studio):
gradle wrapper --gradle-version 8.9
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
```

Install the debug APK from `app/build/outputs/apk/debug/` or run from
Android Studio on a device/emulator (minSdk 26).

> This code was written and structurally verified on a Linux machine
> **without Java or the Android SDK**, so it is **not compile-verified**.
> Structural checks (brace balance, route/tab/placement counts, screen
> reference resolution) pass; expect possible small first-build
> fix-ups in Android Studio. The Gradle wrapper jar is not bundled
> (binary); Android Studio regenerates it on open.

## Architecture

- `MainActivity` — Compose entry, production pack applied, deep links
- `theme/Theme.kt` — Golden tokens (three fields, ornament levels,
  spacing/radii, Arabic-first type), 5 launch packs + retained data
- `model/Models.kt` — prayer, Quran (Arabic surah names, edition
  availability, reader modes), dhikr, personal records, placement enums
- `data/Catalogs.kt` — 144-feature catalogue + 114 surahs
- `data/FeaturePlacement.kt` — canonical placement/tier/route/synonyms
  for all 144; production visibility rule
- `data/ContentData.kt` — 14 Mushaf editions with licensing state,
  sourced adhkar/Rabbana/Names samples, catalogue manifests
- `data/AppStore.kt` — on-device persistence (SharedPreferences),
  privacy-first, no tracking
- `service/Services.kt` — Aladhan prayer/Hijri/Qibla, AlQuran Cloud
  surah/ayah/search/audio; zakat and khatmah maths
- `ui/` — Golden components (arch, gold frame, scripture card, hub
  bands, core grid, medallion), five-tab navigator with preserved
  stacks and deep links, root shell and canonical destination router
- `screens/` — Home daily spine; Quran hub/index/library/reader/study;
  Dhikr hub/sets/counter/Hisn; Prayer hub/Qibla/tracker/Ramadan/adhan/
  places/events; Me hub/Look & Feel/settings/journal/Legacy; search,
  onboarding and contextual screens; debug-only internal QA registry
- `widget/` — home-screen widget (no worship totals shown)

## Honest limits

Licensed Mushaf page images and Warsh/Qaloon text, full Hisn/hadith/
99 Names/Rabbana corpora, tafseer book texts, places dataset, governed
backends (family sync, dua wall, donations) and on-device recitation
listening connect only with their licences, scholarly review and
consent gates in place. Until then those features are absent from
production rather than faked or teased. Original branding only; no
copied artwork, text or audio. Sacred content is never premium-gated;
no ads or tracking SDKs.
