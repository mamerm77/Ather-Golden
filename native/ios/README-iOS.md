# ATHAR Golden — iOS native (SwiftUI)

Fully native Swift/SwiftUI — the product (blueprint 2026-12-15, approved by
Mohammed). React Native is a labelled web preview only, never the app.
Golden design is the main design; design packs live in **Me → Look & Feel**
(never a tab). The Feature Index is internal QA only
(Me → About → Internal QA). Original branding, no copied assets.

See `docs/BLUEPRINT-IMPLEMENTATION.md` for the redesign as implemented and
`docs/feature-registry.csv` for the 144-feature placement matrix
(Home 33 · Quran 35 · Dhikr 16 · Prayer 18 · Me 18 · Contextual 24).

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
Structural verification (tab count, registry counts, brace balance) is
recorded in `docs/BLUEPRINT-IMPLEMENTATION.md`.

## Five tabs, daily spine
Home · Quran · Dhikr · Prayer · Me — exactly five, preserved stacks.
Home is the day: mihrab-arch prayer hero → due adhkar → wird → daily ayah
(cream scripture card) → tracker strip → istighfar → doors → grouped
Learn/Give/Explore → quiet footer. Every hub follows the 4-band pattern
(resume/due-now → core grid → grouped list → quiet footer); one primary
action per screen; daily worship ≤2 taps, any feature ≤3 from its tab root.

## Golden language
Emerald frame `#04382B→#064E3B` (orientation) → warm sand `#F3EAD3`
(daily life) → Mushaf cream `#FBF3DC` (scripture only); gold `#C9A227`
for significance only. Mihrab arch in exactly three places (prayer hero/
Qibla, reader & daily-ayah heading, completion). Gold frame full on the
Mushaf reader, half on ayah blocks, none on hubs. Three ornament levels.
Arabic-first typography, shaped as single strings.

## Honest placeholders — absent from production, labelled in QA only
Unbuilt/gated/unlicensed features do not appear in production navigation
(no greyed teasers, no generic detail screens): licensed Warsh/Qaloon and
page-image Mushafs (14-edition catalogue retained as data; production
library lists licensed editions only, never Hafs-substituted), full
Hisn/hadith/Names/Rabbana verified texts, live Q&A/streams, AI recitation,
Root Galaxy dataset, group backend. Turn on Me → About → Internal QA to
see every label and the full registry.

## Live now
Aladhan prayer/Hijri/Qibla, AlQuran Cloud surah/ayah/search/audio, counters,
bookmarks/notes/word-marking, wird/khatmah, zakat, tracker/qada/fasting,
journal/legacy (masked passphrase)/ledger/custom athkar — all persisted
on-device. No ads, tracking, streak shame, leaderboards, or paywalled sacred content.
