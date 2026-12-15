# ATHAR Golden — iOS native (SwiftUI)

Fully native Swift/SwiftUI — the product. Design/flow now follow Mohammed's
Golden Quran screen recording (2026-12-15): layout/flow/behaviour duplicated,
artwork/text/branding original. Design packs live in
**Settings → Design packs** (never a tab). The Feature Index is internal QA
only. Original branding, no copied assets.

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

## Five tabs, as recorded
Books · Audio · Alerts · Tools · Quran (Quran rightmost, opens first) in a
floating white pill tab bar, preserved stacks (`Features/Golden/`).
Quran = ornate navy/gold cover, Current badge, Continue reading brown pill,
Start Al-Fatihah, Add new Quran Copy → cream Mushaf page (bookmark/Juz'/grid/
surah-name pills, ornate surah band, swipe pages, page/hizb pill).
Tools = Today's Worship (Athkar/Khatmah), Hijri/prayer strip, Qibla &
Mosques, Statistics, Explore. ATHAR extras (daily spine, prayer/dhikr hubs,
Me, zakat, e-library…) live inside Tools/Books so the Golden flow is intact.
Gear+search pill top-left, share/swap top-right on every tab root.

## Golden language
Light grey `#F2F2F4` ground → white rounded cards → brown/bronze primary
`#8A5A12`, black bold titles, gold/brown icons; Mushaf cream `#FBF3DC`
(scripture page only); navy `#14264C` + gold `#C9A227` original cover.
Arabic-first typography, shaped as single strings. Prior audit fixes kept:
place-timezone prayer/due-adhkar, Sunrise never "next prayer", honest
loading/saved times, real wird progress, unlicensed prints absent/labelled.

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
