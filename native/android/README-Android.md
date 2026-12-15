# ATHAR Golden — Android (Kotlin + Jetpack Compose)

Fully native Android half of ATHAR Golden, matching the iOS SwiftUI build:
100% of the ATHAR prototype (athar-web-two.vercel.app) merged with every
good feature of the 15 analysed apps — **144 features** in a searchable
Feature Index, **Golden design main + 16 selectable design packs**,
**14 Mushaf editions** (Hafs, Warsh, King Fahd, flowing, tajweed, Qaloon,
Indo-Pak, Nurani, line-by-line, word-by-word, large print, kids, hifz,
night), each with its own saved position.

## Build

Requirements: Android Studio (Ladybug+) or JDK 17 + Android SDK 35.

```bash
cd android
# Generate the wrapper jar once if absent (or open in Android Studio):
gradle wrapper --gradle-version 8.9
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
```

Install the debug APK from `app/build/outputs/apk/debug/` or run from
Android Studio on a device/emulator (minSdk 26).

> This package was written and structurally verified on Linux without an
> Android SDK/Java, so it is **not compile-verified**. Expect small
> first-build fix-ups in Android Studio. The Gradle wrapper jar is not
> bundled (binary); Android Studio regenerates it on open.

## Architecture

- `MainActivity` — Compose entry, theme pack applied from store
- `theme/Theme.kt` — 17 design packs, semantic tokens (mirrors iOS)
- `model/Models.kt` — prayer, Quran, dhikr, personal records
- `data/Catalogs.kt` — 144-feature catalogue + 114 surahs (generated to
  match iOS/shared matrix exactly)
- `data/ContentData.kt` — 14 Mushafs, sourced adhkar/Rabbana samples,
  catalogue manifests with honesty rules
- `data/AppStore.kt` — on-device persistence (SharedPreferences;
  DataStore declared for async migration), privacy-first, no tracking
- `service/Services.kt` — Aladhan prayer/Hijri/Qibla, AlQuran Cloud
  surah/ayah/search/audio via HttpURLConnection + coroutines; zakat and
  khatmah maths
- `ui/` — components, state navigation (Home/Quran/Dhikr/Prayer/Me/
  Designs/Features), destination router for every catalogue key
- `screens/` — Home, Quran hub, Mushaf library/page, reader (pickers,
  word marking, hide-verses, bookmarks, playlists, audio), Dhikr sets,
  Hisn, hadith, 99 Names, Rabbana, Prayer/Qibla modes/tracker/zakat/
  Ramadan, Me/journal/Legacy/settings, Designs, Feature Index/detail,
  and long-tail screens (istighfar island, khatmah, ayah deck, calm,
  Fajr alarm, sadaqa ledger, academy, hifz, Guide, mosques/halal,
  Imam Live, dreams gated, e-library, seerah, kids, ruqyah, car,
  family/majlis/dua wall, cards, study desk, QuranTV, missed rakah,
  masjid mode, engagement, widgets/wearables, onboarding)
- `widget/` — home-screen widget (RemoteViews; Glance migration path)

## Honest placeholders

Licensed Mushaf page images, Warsh/Qaloon text (never substituted with
Hafs), 200/60/70 catalogues, full Hisn/hadith/99 Names/Rabbana texts,
QuranTV/Imam Live/group backends, AI hifz ASR (spike-gated, on-device
only), Wear OS/TV/Android Auto targets, halal/mosque datasets, dreams
(gated on named scholarly ownership): labelled in-app, never faked.
Original branding only; no copied artwork, text or audio. Sacred
content is never premium-gated; no ads or tracking SDKs.
