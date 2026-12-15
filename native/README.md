# ATHAR Golden - Native Project

Fully native SwiftUI iOS + Kotlin/Jetpack Compose Android app merging 100% of the ATHAR prototype (athar-web-two.vercel.app) with every good feature of 15 analysed apps. Golden Quran design is the main design; 16 other designs selectable.

## Contents
- `ios/` - Swift/SwiftUI app (28 files, 4,228 lines Swift, 76 views), WidgetKit + Watch targets, XCTest
- `android/` - Kotlin/Jetpack Compose app (32 files, 19 Kotlin files, 4,210 lines Kotlin), Gradle project, home-screen widget, unit tests — see `android/README-Android.md`
- `shared/` - feature-matrix.csv (144 features), mushafs.json (14 editions), themes.json (17 packs), api-contracts.md
- `FEATURE-COVERAGE.md` - coverage proof

## Build iOS (macOS required)
```bash
brew install xcodegen
cd ios && xcodegen generate
open AtharGolden.xcodeproj   # set signing team, build/run
```
iOS cannot compile on Linux; structurally verified, not compile-verified. Expect small first-build fix-ups on macOS.

## Build Android (Android Studio / JDK 17 + SDK 35)
```bash
cd android
gradle wrapper --gradle-version 8.9   # once, if wrapper jar absent
./gradlew :app:assembleDebug
./gradlew :app:testDebugUnitTest
```
Android was written and structurally verified on Linux **without Java/Android SDK, so it is not compile-verified**; expect small first-build fix-ups in Android Studio. Feature coverage matches iOS: 144-feature catalogue, 14 Mushaf editions, 17 design packs, 114 surahs, live Aladhan/AlQuran Cloud services.

## Honest placeholders
Licensed Mushaf page images, Warsh/Qaloon text, 200/60/70 catalogues, full Hisn/hadith texts, QuranTV/Imam Live streams, group backend, AI hifz ASR (spike-gated): labelled in-app, never faked. Original branding only.
