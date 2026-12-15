# ATHAR Golden iOS — Blueprint Implementation (2026-12-15)

Response to Mohammed's critique (layouts not Golden Quran, flow/sequences
disorganised, native not React) and the approved redesign blueprint
(`athar-golden-redesign-blueprint.md`). Native Swift/SwiftUI is the product.
This document records what changed in code, honestly: **iOS cannot compile
on Linux** (no Swift/Xcode toolchain here), so verification is structural
(grep counts, brace balance, reference checks) plus unit tests written for
the first macOS build. Nothing below claims a compiled/tested-on-device app.

## 1. Navigation — exactly five tabs

`RootTabView`: Home · Quran · Dhikr · Prayer · Me (`.tabItem` count = 5,
verified by grep). Independent `NavigationStack` per tab, selection bound to
`AppStore.selectedTab` so cross-tab doors switch the canonical tab and stacks
are preserved. Deep links `athar://home|quran/reader?surah=18|dhikr|prayer|me`
land in the canonical tab (`AppRoute`).

- **Designs is not a tab and not a hub tile.** `Features/Designs/` deleted;
  packs live in **Me → Look & Feel** (`LookAndFeelView`): live preview
  (prayer/reader/adhkar), appearance, **5 launch packs primary** (Golden,
  Emerald Majeed, ATHAR Emerald, Deen Black, NihAyet Night), remaining 12
  retained packs under "More packs".
- **Feature Index is internal QA only.** `Features/FeatureIndex/` deleted;
  `Features/QA/InternalFeatureIndexView` is reachable only via
  Me → About & sources → Internal QA toggle. It is not a tab, not a tile,
  and production search never returns internal entries.

## 2. Golden language in code

- **Three fields** (`ThemePack.swift`): emerald frame `#04382B→#064E3B`
  (`frameDeep`/`frame`, gradient), warm sand page `#F3EAD3` / card `#FBF6E9`
  (daily life), Mushaf cream `#FBF3DC` (**scripture only** — Golden and
  AyahDeck packs previously used cream as the page ground; grep now shows
  zero `page: "#FBF3DC"` in any pack). Gold `#C9A227` significance only,
  small gold text `#755C08`. New tokens: `sheet #FBF7EE`,
  `primaryPressed #0B6B45`, `mushafBorder #EFE3CC`. Night tokens unchanged
  (designed night, §2.8).
- **Mihrab arch** (`GoldenDesign.swift`, `MihrabArchShape`/`ArchBandShape`/
  `CompletionArch`) in exactly three places: (1) Home + Prayer arch heroes
  (Qibla is inside Prayer), (2) reader surah heading + daily-ayah heading
  (shallow arch band), (3) completion/empty states (gold-hairline arch).
  Never on settings, catalogue or tiles.
- **Gold frame** (`goldFrame(.full/.half/.none)`): full double rule +
  original eight-point-star corners on the Mushaf reader page; half single
  rule on ayah/daily-ayah/adhkar scripture cards; none on hubs/lists.
- **Ornament levels** L1 sacred / L2 devotional / L3 functional declared in
  `OrnamentLevel` and applied by component choice.
- **Arabic-first typography** (`GoldenType`, `ArabicText`): Quran 22–40pt
  user size, devotional 27pt, counter phrase 36pt, shaped single strings,
  RTL, generous line height; Arabic surah names for all 114 surahs
  (`SurahMeta.arabicName`) primary in index/reader, transliteration below;
  gold Latin numerals ≥20pt only. Spacing/radius tokens per §2.6
  (inline 20, card 20, tile 18, button 16, sheet 24).
- Components rebuilt (`Components.swift`): sand `AGCard`, cream
  `ScriptureCard`, `ResumeCard` (band 1, gold rule), `HubTile` (≥104pt),
  `GroupedRow`, `QuietFooter` (band 4: Search door + offline line),
  `GoldProgressRule`, `NumberMedallion`, emerald-header `ScreenScaffold`,
  56pt primary / gold-hairline secondary buttons, haptic counter orb.

## 3. Sequences (one primary action per screen, depth daily ≤2 / any ≤3)

- **Onboarding 7 steps**: Welcome → Language → Place & method →
  Notifications/adhan (explainer first, verified next-prayer line) →
  Privacy/offline → Look/companion/edition (Golden/Light/Night) →
  Home first-run (intention → Begin istighfar). Skippable, replayable from
  Settings, no account wall.
- **Home daily spine** in fixed order: arch prayer hero (Open Prayer) →
  Ramadan card (seasonal, position 2) → due adhkar door (morning/evening/
  after-salah by hour, remembered 2/5/10 min) → wird (Resume reading, gold
  progress) → daily ayah (cream, arch heading) → tracker strip (mark/
  excused, penalty-free) → istighfar Begin/Resume → Continue doors →
  grouped Learn/Give/Explore → quiet footer. The old Explore tile grid
  (Quran/Dhikr/Prayer/All Features/Designs/Me) is gone.
- **Quran**: Resume card → core grid (Index, Editions, Search, Khatmah &
  wird, Bookmarks, Listen) → grouped Study/Memorise/Learn → footer.
  Index = 114 surahs, medallion + Arabic name + ayahs/Makki-Madani/juz/page.
  **One reader, modes Mushaf/Flowing/Memorise** preserving ayah; arch surah
  heading; labelled toolbar (Contents/Audio/Settings/Fullscreen, exit
  always visible); controls moved to a settings sheet; tap ayah → opaque
  ayah panel (meaning, bookmark, share, Mutashabihat, linguistics, tafseer,
  note) → study doors.
- **Dhikr**: due-now resume → grid (Morning/Evening/After salah/Tasbih/
  Hisn/Rabbana) → grouped Duas/Learn & calm/Make your own → footer.
  Seerah/Kids/Car tiles removed (canonical homes elsewhere). Adhkar set =
  scripture card, one orb, auto-advance, quiet arch completion.
- **Prayer**: arch hero with next prayer + countdown + place/method and
  **Mark current prayed** as primary (excused penalty-free) → grid (Qibla,
  Tracker & qada, Ramadan, Mosques, Fajr alarm, Hijri) → grouped Times &
  method (own screen: today, place/method, forbidden periods) / Places /
  Help → footer. Zakat tile removed (canonical Me → Giving), khatmah tile
  removed (canonical Quran).
- **Me**: progress resume → grid (Family & majlis, Legacy, Journal,
  Giving & zakat, Look & Feel, Settings) → grouped People/Library/App
  (Downloads & storage, About & sources) → footer. Gated tiles (Imam Live,
  QuranTV, Dreams, Root Galaxy, Hifz, Designs, All features) removed.
- **Search Everything** (`UniversalSearchView`, quiet-footer utility):
  features first ("zakat" → calculator, "designs" → Look & Feel), then
  surahs; production-visible features only.

## 4. All 144 features placed; 14 Mushaf editions; honest placeholders

- **Registry** (`Core/Data/FeatureRegistry.swift`, mirrored in
  `docs/feature-registry.csv`): every feature has one placement + tier +
  route + max taps + production visibility. Counts verified:
  **Home 33 · Quran 35 · Dhikr 16 · Prayer 18 · Me 18 · Contextual 24 = 144**;
  tiers **T1 18 · T2 69 · T3 57**. (CSV placed under `ios/docs/`; the
  coordinator may mirror it into `native/shared/` when integrating with
  Android — shared/ was not touched by this workstream.)
- **14 Mushaf editions** retained as data (`ContentData.mushafEditions`).
  Production library lists only licensed/ready editions
  (`isLicensedForProduction`: flowing, Hafs Madani text, large print,
  night, hifz). Warsh/Qaloon/page-image prints are **absent** from
  production (not greyed, never Hafs-substituted) and labelled in QA.
- **Placeholders absent from production**: `PlaceholderNote` renders
  nothing unless the internal QA flag is on; user-facing source/safety
  text uses always-visible `SourceNote`. Gated destinations (Imam Live,
  QuranTV, Dreams, Root Galaxy, Car mode, AI listening/coach, voice
  search) have no production doors (grep-verified); they remain compiled
  and reachable only through the QA registry. Production search filters
  to the 80 production-visible features; 64 are internal-only.
- Working services/persistence kept untouched (`Services.swift`,
  prayer/Quran APIs, counters, bookmarks, tracker, journal, legacy…).
  `AppStore` gained only shell state: selected tab, QA flag, preferred
  edition, adhkar minutes, intention, excused prayers.

## 5. Structural verification (Linux, no compiler)

- `.tabItem` count **5** (Home/Quran/Dhikr/Prayer/Me); `DesignsView` and
  `FeatureIndexView` references **0**; `Features/Designs` and
  `Features/FeatureIndex` directories deleted.
- Counts: `FeatureItem(` **144**, `SurahMeta(` **114**, Mushaf editions
  **14**, theme packs **17** (launch **5**), registry CSV **144 rows**
  with placement/tier counts above.
- Brace/paren/bracket balance: clean in every changed/new file
  (interpolation-aware check). The only imbalance reported is in
  untouched `Services.swift`, an artifact of regex/string contents.
- View reference check: every `*View()` used is defined (104 view structs);
  only system views (TabView/ScrollView/…) are external.
- Swift files: 22 app files, 6,340 lines. Tracked diff: 17 files,
  +2,125/−662, plus 5 new Swift files (915 lines) and docs/CSV.
- Unit tests updated (`Tests/AtharGoldenTests.swift`): catalogue counts,
  placement matrix, placeholder-absence, three-field tokens, launch
  packs, editions, 7-step onboarding, Arabic names — for first macOS run.

## 6. Not done / next (honest)

- **Not compile-verified** (Linux): first macOS/XcodeGen build may surface
  small SwiftUI fixes. Screenshot matrix, Arabic shaping golden tests,
  VoiceOver/Dynamic Type passes (§9 acceptance) still required.
- Content licences/reviews unchanged: Warsh/Qaloon/page images, full
  Hisn/hadith/Names/Rabbana, tafseer/morphology datasets, governed
  backend (group khatmah, majlis, live), AI recitation model.
- Widgets/Watch targets untouched by this workstream.
- No git commit made (coordinator integrates).
