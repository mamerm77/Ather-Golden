# ATHAR Golden — Android (Kotlin + Jetpack Compose)

Fully native Android half of ATHAR Golden, rebuilt to the approved
redesign blueprint (15 December 2026): native is the product, layouts
follow the Golden design language, and flow is organised by the
worshipper's day — not by source app or feature coverage.

## Shape of the app

- **Exactly five tabs:** Home · Quran · Dhikr · Prayer · Me.
  Design packs live in **Me → Look & Feel** (Golden main + 4 launch
  packs; 17 pack definitions retained as data). The 144-feature
  registry is **internal QA only** (debug builds, from the Me tab);
  it is not a tab and never appears in production navigation.
- **Golden language:** mihrab arch only on the prayer hero/Qibla, the
  reader surah heading/daily-ayah band, and completion states; three
  fields — emerald frame, warm sand `#F3EAD3` for daily life, Mushaf
  cream `#FBF3DC` for scripture only; gold for significance; ornament
  rationed L1 sacred / L2 devotional / L3 functional; Arabic-first type.
- **Four-band hubs** everywhere: resume/due-now → core grid → grouped
  list → quiet footer (downloads/offline + Search Everything).
  Home is the daily spine: Fajr hero → due azkar → wird → daily ayah →
  tracker strip → istighfar Begin/Resume.
- **Quran sequence:** hub → index → edition sheet → one unified reader
  (Mushaf/Flowing/Scroll/Deck/Tadabbur/Memorise, exact ayah preserved)
  → ayah panel sheet → study. 14 Mushaf editions in catalogue data;
  only licensed/live-text editions appear in production — Warsh/Qaloon
  and other pending riwayahs are absent, never substituted with Hafs.
- **All 144 features placed** in `data/FeaturePlacement.kt`:
  Home 33 · Quran 35 · Dhikr 16 · Prayer 18 · Me 18 · Contextual 24,
  with T1/T2/T3 tiers. Placeholder/gated features (dreams, live Q&A,
  QuranTV, Hajj guide, unlicensed texts…) are **absent from production**
  navigation and search; there are no generic detail screens.
- **Onboarding:** 7 steps, no account wall, explainer before any
  permission, skippable and replayable from Settings.
- **Deep links:** `athar://quran/reader?surah=18&ayah=1`,
  `athar://prayer`, `athar://dhikr/counter`,
  `athar://me/look-and-feel`, `athar://search?q=zakat` — landing on
  the exact task in its canonical tab. Per-tab stacks are preserved.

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
