# ATHAR Golden — iOS native (SwiftUI)

Fully native Swift/SwiftUI, from scratch. Golden design is the main design;
16 further design packs selectable in-app. Original branding, no copied assets.

## Build (macOS required)
```bash
brew install xcodegen
cd ios && xcodegen generate
open AtharGolden.xcodeproj   # set signing team, run on iPhone (iOS 16+)
```
`Package.swift` builds the app library target for CI/syntax checks
(`swift build` on macOS). Widgets/ and Watch/ are separate XcodeGen targets.
This code was authored on Linux where no Swift/iOS toolchain exists, so it
has not been compiled here — first macOS build may surface small fixes.

## Honest placeholders (labelled in-app, never faked)
- Licensed Mushaf page images + Warsh/Qaloon text (Hafs/flowing/tajweed live)
- Reciter/translation/tafsir catalogues: goals 200/60/70, counts from manifest
- Hisn 132 / hadith 9 / 99 Names / 40 Rabbana full verified texts (samples live)
- QuranTV/Imam Live streams, group khatmah, dua wall (governed backend)
- WidgetKit/Watch targets included; App Group + signing needed on macOS

## Live now
Aladhan prayer/Hijri/Qibla, AlQuran Cloud surah/ayah/search/audio, counters,
bookmarks/notes/word-marking, wird/khatmah, zakat, tracker/qada/fasting,
journal/legacy (masked passphrase)/ledger/custom athkar — all persisted
on-device. No ads, tracking, streak shame, leaderboards, or paywalled sacred content.
