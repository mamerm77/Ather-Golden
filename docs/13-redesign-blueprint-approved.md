# ATHAR Golden — Deep Redesign Blueprint

**For Mohammed · 15 December 2026 · Response to his critique:** develop the apps carefully; redesign; it is **not React Native** — native Swift/Kotlin is primary; layouts must be like the **Golden Quran design**; flow and page sequences must be organised well.

**Status:** proposed blueprint for approval. Nothing here is a claim that the current build already meets it. Original design throughout: no Golden Quran (or any app's) name, icon, medallion, calligraphy, artwork, page images, translations, tafsir, or audio is copied. Patterns and dignity are learned; assets are ATHAR's own or licensed.

**Sources read:** consolidated document set (02 design system, 03 screen spec, 05 Golden Quran deep dive, 06 architecture, 09 roadmap), native `FEATURE-COVERAGE.md`, `shared/feature-matrix.csv` (144 features), `shared/mushafs.json` (14 editions), ATHAR deep audit. Evidence tags: **[O]** observed in documents/code, **[I]** inferred, **[P]** proposed.

---

## 0. Decision summary (read this first)

1. **Native-first, permanently.** SwiftUI (iOS) + Jetpack Compose (Android) are the product. React Native is demoted to a labelled web preview/catalogue on Vercel. It carries no parity promise and is never presented as the app.
2. **Five tabs, forever:** Home · Quran · Dhikr · Prayer · Me. Designs and Features are **not tabs**. Design packs live in Me → Look & Feel. The Feature Index is internal QA only.
3. **Sequence before coverage.** The app is organised by the worshipper's day, not by source app. Every one of the 144 features has one canonical home; other screens may hold a door, never a second copy.
4. **Golden is a design language, not a palette.** Mihrab arch for prayer, gold frame for the Mushaf, cream reserved for scripture, sand for daily life, emerald for orientation, gold only for significance, ornament rationed in three levels.
5. **One reader, many modes; one primary action per screen; daily worship ≤2 taps; any feature ≤3 taps from its tab root.**
6. **Placeholders are honest or absent.** Unbuilt/gated/unlicensed features do not appear in production navigation. No generic detail screens in the shipped app.
7. **Rebuild in phases** (270 enablement points, §10) sequencing — not replacing — the 958-point master register.

---

## 1. Honest diagnosis: why the current build fails the Golden standard

Mohammed's criticism is correct in substance. The three failures are different and must not be blurred: a React Native build cannot satisfy a native direction however it is recoloured; a native build organised around proving coverage cannot satisfy a Golden design direction however many hex values it shares with a Mushaf; neither satisfies a worship-flow direction if its first question is “where do 144 features go?” instead of “what is needed at Fajr, at work, after Maghrib, before sleep, in Ramadan?”

### 1.1 Evidence [O]

- **Stack contradicted direction.** Mohammed directed fully native Swift/Kotlin. An Expo React Native codebase and web prototype were also delivered and presented for testing. That is a category error: navigation feel, Arabic shaping risk, gestures, widgets/Live Activities/Watch, background adhan/audio — exactly where a Quran app earns trust — all differ. The native project is directionally right but its own coverage doc records Android not compile-verified and iOS routing 64/67 destinations to real screens, remainder to detail screens. “Native code exists” ≠ “a native app Mohammed can test.”
- **Coverage was the organising principle.** `FEATURE-COVERAGE.md` leads with 144 features by source app and a searchable Feature Index with source filters/status badges (`working`/`ui`/`placeholder`, many `generic` routes). That is an audit tool wearing an app's clothes. Nobody opens a Quran app wanting “the Athkar features”; they want today's wird, morning azkar, Maghrib, three ayahs. This recreates ATHAR's original burial defect (Ramadan/zakat/prayer depth in Settings) at larger scale with better labelling.
- **Meta-surfaces outranked worship.** RN tab bar: Home/Quran/Dhikr/Prayer/Me/**Designs** (emoji icons) + Feature Index route; native headline Feature Index. Exact tab count varies by build; defect identical: choosing a pack and browsing a catalogue were given the rank of prayer and Quran. Designs is a setting. Features is documentation. A Designs tab also teaches the app has no settled identity — the opposite of Golden-main.
- **Generic containers, not designed places.** Whole domains compressed into few files from shared `Screen/Card/Tile/Btn`; native long tail → generic detail screen. Primitives are fine; failure is nothing designed above them: no distinct composition for reader vs counter vs prayer hero, no one-primary-action hierarchy, no intention→completion sequence. A tile grid that can contain anything communicates nothing.
- **“Golden” was a token swap.** Native `ThemePack` = colour strings; 17 packs differ by strings. Golden pack: page `#FBF3DC`, surface `#FFF9E8`, header `#064E3B`, gold `#C9A227`. No arch geometry, frame construction, ornament hierarchy, typographic voice, patterns, motion. Doc 02's pack rule (tokens only, layout invariant) guarantees no pack can *feel* like its source. Same layout in seventeen colours is none of them.
- **Cream everywhere destroyed hierarchy.** Docs 02/05 argued correctly: cream `#FBF3DC` = Mushaf page only, threshold into scripture, mint/emerald chrome. Later Golden-main appendix set page ground itself to `#FBF3DC`. Result: home/lists/settings/reader on one warm field, hairlines only. If everywhere is paper, nowhere is the Mushaf; gold becomes wallpaper. Doc 05's own warning, introduced by the appendix meant to honour Golden.
- **Specification and build diverged.** Doc 03 specifies five tabs, emerald header, one icon family/no emoji, opaque sheets, unified reader, Home hierarchy. Builds optimised for demonstrable coverage; hierarchy treated as decoration for later. Later never arrives.

### 1.2 Inference [I]: why it feels disorganised

Not primarily visual — sequential. A feature-dump has no “what next?”; every door equal. Home = directory not day; Quran = catalogue not continuation; Dhikr = library not due-now set. Golden Quran as library can afford catalogue logic inside Quran; ATHAR Golden as daily companion cannot at top level. **Invert build order: sequence first, places second, coverage last.** Likewise 17 packs at launch = 17 chances to look unfinished; Golden standard = one design executed completely, few alternatives held to same bar.

---

## 2. Golden design language — original ATHAR interpretation

Honesty note: doc 05 assessed Golden Quran from listing/icon; internals not observed. Below is **original ATHAR Golden language** from directed pattern benchmarks — illuminated Mushaf, mihrab, gold frame, cream paper, deep emerald — no copied assets. Governing idea: **threshold and reverence through structure, not decoration.** Physical Mushaf sequence digitally: emerald frame → sand daily life → cream scripture → gold significance. Ornament rationed so presence always means something.

### 2.1 Mihrab arch (signature shape, structure not clip-art)
Exactly three places: (1) Home prayer hero + Qibla — tall arch-topped deep-emerald panel, apex centred, next prayer/countdown/place-method line; arch = prayer, learned without instruction. (2) Reader surah heading + daily-ayah card — shallow arch band, shaped Arabic surah name + transliteration. (3) Empty/completion — small gold-hairline arch outline, quiet, never animated over Arabic. Never on settings/catalogue/tiles. Geometry: hero top radius 999dp constrained width, height ≥1.4× arch zone; bands 28dp top radius + 2dp apex vector lift; bottom corners card radius; original vector, RTL-mirrored, grows at 200% text, never clips apex.

### 2.2 Gold frame (Mushaf announces itself)
Outer gold rule 1dp, 4dp cream gap, inner rule 2.5dp, four corner original eight-point star/diamond ≤14dp flat gold. Full strength: Mushaf reader, share studio. Half (single 1dp, no corners): flowing ayah blocks, deck card. None: hubs/lists/settings. Gradient = hierarchy: closer to scripture, more frame. Never behind body text, never carries information, hairline only in true-night.

### 2.3 Three-field hierarchy
- **Emerald depth** `#04382B→#064E3B`: frame, headers, prayer hero, selected tab; primary action `#0E7A4A`. “ATHAR, orientation, act here.”
- **Warm sand** page `#F3EAD3`, card `#FBF6E9`: Home/hubs/lists/azkar/settings. Warm like paper, visibly *not* Mushaf — threshold registers.
- **Mushaf cream** `#FBF3DC`: scripture/sacred text only — reader, ayah cards, Hisn/dua text, share cards. Ground lightens approaching Quran.
- **Gold** `#C9A227` (text-safe `#755C08`): medallion rings, selected indicator, large numerals, completion. Body text nowhere.

### 2.4 Ornament hierarchy (mechanical rule)
- **L1 Sacred** (reader, surah headings, completion): full frame, corners, arch band, medallions, geometric pattern ≤6% opacity emerald header only.
- **L2 Devotional** (daily ayah, azkar, counter): single gold rule/arch outline, medallion accents, no pattern behind text.
- **L3 Functional calm** (hubs/lists/settings/search/catalogue): gold hairline + selected indicator only, duotone line icons, whitespace.
Screen declares level; components refuse ornament above it.

### 2.5 Typography (Arabic first)
Quran: licensed Uthmani/Amiri-class, flowing 32sp default (22–40 user), line-height ≥2.1. Devotional Arabic vocalised Naskh 24–28sp, counter phrase 36sp, lh ≥2.0, tashkeel = content. Surah names/أثر: original artwork or correctly shaped live text — never per-letter spans/letter-spacing; shaping = release blocker. Latin one rounded sans, tabular numerals: title 28/32 bold, section 22/26, card title 17/22 semibold, body 16/24, secondary 14/20, caption ≥12.5/16, tab 11.5/14. Gold Latin only large numerals ≥20pt bold `#C9A227`; small gold `#755C08` only. Transliteration sage below Arabic, translation ink below; neither competes.

### 2.6 Spacing / radius / elevation
Scale 4/8/12/16/20/24/32/40/48/64dp; inline padding 20; card padding 16–20; tile gap 12; section gap 24–32; hub bottom padding = tab bar + safe area + 24. Radii: sheet-top 24, card 20, tile 18, button 16, input 14, chip pill, medallion/orb round, arch §2.1. Elevation rare/warm: flat cards hairline `#E7D9AE` sand / `#EFE3CC` cream; raised `0 4 16 rgba(67,48,8,.10)`; sheet `0 -8 32 rgba(4,56,43,.22)`; night hairlines only. Targets ≥44dp (48 Android), 8dp separation, whole row/tile tappable.

### 2.7 Card / list / reader patterns
Cards are places: prayer hero (arch/emerald), wird card (sand, gold progress rule, one Resume), daily ayah (cream, half frame, Arabic first), due-now azkar door (sand, time label, 2/5/10 min). One primary action each; completion collapses to quiet door. Lists calm: surah row = gold-ringed number medallion (one flourish), shaped Arabic unclipped, transliteration+meaning, ayah count, Makki/Madani; settings row icon/label/value/chevron or switch-with-text. Reader: one chrome all modes — emerald header surah+edition, cream page in frame, labelled toolbar (Contents, Translation/Tafseer, Audio, Bookmark, Settings, Exit), gold medallions, position by `surah:ayah` across modes/editions, fullscreen exit always visible. Ayah panel opaque sheet, source+review badge every annotation. Study desk, never generic detail.

### 2.8 Motion & night
150–250ms ease-out sheets/chips/tabs; page turn follows finger RTL-correct; counter orb gentle pulse + light haptic, double at goal; celebration ≤1.2s never over Arabic; reduce-motion = fades, pattern/pulse paused; auto-advance/infinite scroll off default. Night designed not inverted: page `#0A1510`, card `#12261B`, header `#04382B`, Mushaf `#141A12`, text `#E8E3D0`, gold `#D9B84A`, no pure white, frame hairline, pattern off. True-night reader page `#0A0F0D`, reader `#101613`, text `#D8D2C0`, gold `#B9974A` — suhoor/tahajjud, min-brightness one-handed tested. Prayer tint cross-fade 60s, pauses reading/counting.

### 2.9 Tokens (Golden main light; night in §2.8)
| Token | Value | Role |
|---|---|---|
| `surface.frame` | `#04382B→#064E3B` | header, prayer hero, arch |
| `surface.page` | `#F3EAD3` | sand ground |
| `surface.card` | `#FBF6E9` | cards on sand |
| `surface.sheet` | `#FBF7EE` | opaque sheets |
| `surface.mushaf` | `#FBF3DC` | scripture only |
| `surface.primary` | `#0E7A4A` pressed `#0B6B45` | primary action |
| `gold.accent/text` | `#C9A227` / `#755C08` | medallions/large / small text |
| `text.primary/secondary` | `#1E2A24` / `#5F7267` | ink/sage |
| `text.mushaf` | `#1A1A14` | Quran on cream 15.77:1 |
| `border.hairline` | `#E7D9AE` / `#EFE3CC` | sand/cream |
| `frame.rule` | 1dp/2.5dp `#C9A227`, 4dp gap | Mushaf frame |
| `radius` | card20 tile18 button16 sheet24 | family |
| `shadow` | §2.6 | rare warm |

Unlisted fg/bg pairings = build failure, every pack/appearance (WCAG table doc 02).

**Do:** cream=scripture, gold=significance, arch=prayer, frame=Mushaf, place+one action, Home=day, five tabs, hide index, one Golden complete before packs, shaped Arabic or nothing. **Don't:** RN vs native direction, Designs/Features tabs, generic screens, token-swap-as-design, cream everywhere, gold body text, emoji chrome, ornament behind Arabic, copied assets.

---

## 3. Information architecture

Rule: **organised by day/intention, not source app.** One canonical home per feature; doors allowed, copies forbidden. Modes ≠ rival readers. Packs change appearance only. Time-sensitive before timeless. Completion quiets screen. Counts hidden shareable default, missed = neutral ink, excused (illness/travel/menses/grief) propagates penalty-free. Sincerity/Presence/Mercy tests every screen.

### 3.1 Five tabs
| # | Tab | Question | Canonical contents |
|---|---|---|---|
|1|Home|What is due / next?|prayer hero, wird, due azkar, daily ayah, tracker strip, istighfar Begin/Resume, Continue doors|
|2|Quran|Read/listen/study/memorise|Continue, index, editions/Mushafs, unified reader, khatmah/wird, hifz/AI, tafseer, audio, bookmarks/notes, Root Galaxy, Learn/Qaida|
|3|Dhikr|Remember now|due azkar, counter, phrase library, sets, Hisn, duas, Rabbana, ruqyah, Names, hadith, calm, custom, loved-ones|
|4|Prayer|When/where/direction?|times/methods, adhan/Fajr alarm, Qibla, tracker/qada/fasting, Ramadan, Hijri, mosques/halal|
|5|Me|My record/people/settings|profile, progress, family/majlis, Legacy, journal, giving/zakat, downloads, Look & Feel/packs, settings, supporter, sources|

Designs → Me → Look & Feel → Design Packs (preview Home/reader/azkar; onboarding Light/Night/Golden only; order/targets/Mushaf invariant). Features → no tab; Search Everything (Home/Quran/Me headers) groups Features first (“zakat” → calculator). Search/Guide/Share Studio = utilities (overlay/sheet/contextual), no tab/stack. Gated/unlicensed = absent, not greyed teaser.

### 3.2 Hub pattern (learn once)
Every tab root, same four bands: **1 Resume/due-now** (one card/action) → **2 Core grid** 6–8 tiles ≥88–96dp labelled → **3 Grouped list** rows under plain headings (scales, reachable 360×640 largest text) → **4 Quiet footer** downloads/offline + Search door. Core grid fixed by blueprint; source-app example never promotes.

Canonical families: prayer/Qibla/tracker/Ramadan/Hijri/places→Prayer; reader/index/editions/khatmah/hifz/audio/Learn→Quran (tafseer/linguistics/Root/share inside reader); counter/azkar/Hisn/duas/Names/hadith/calm→Dhikr; giving/zakat/progress/family/Legacy/journal/packs/settings→Me; daily ayah Home card, archive Quran; Hajj/QuranTV/live Q&A/dreams gated absent until authorised/reviewed.

### 3.3 Navigation map
```mermaid
flowchart TD
 O[Onboarding 6] --> H[Home]
 H --- Q[Quran] --- D[Dhikr] --- P[Prayer] --- M[Me]
 H -->|hero| P; H -->|wird| WR[Wird reader]; H -->|due door| AZ[Adhkar set]; H -->|Begin| CT[Counter]
 Q --> IX[Index] --> RD[Unified reader]; Q --> ED[Edition sheet] --> RD
 RD --> AY[Ayah panel] --> ST[Study]; RD --> AU[Audio] --> PL[Playlists]
 Q --> KH[Khatmah] --> WR; Q --> HF[Hifz/AI]
 D --> AZ; D --> CT; D --> HN[Hisn] --> HC[Chapter]
 P --> QB[Qibla]; P --> TR[Tracker/qada]; P --> RM[Ramadan]; P --> MS[Mosques]
 M --> GV[Giving/zakat]; M --> LF[Look & Feel/packs]; M --> SE[Settings]; M --> LG[Legacy/journal/family]
```
Daily spine: `Fajr adhan ▶ Prayer mark ▶ Home morning azkar ▶ set ▶ wird card ▶ wird reader ▶ completion ▶ daily ayah ▶ istighfar ▶ Home quiet/next hero`

**Depth rule:** pushes from tab root; sheets/mode/mini-player don't add. Daily worship ≤2 taps cold start; any feature ≤3 taps tab root, ≤4 other tab; ayah study 2 taps reader. Break → merge section/sheet, never add tab. Independent stack per tab, preserved on switch.

## 4. Page sequences (entry · one primary action · exit)

### 4.1 Onboarding → Home (no account wall, explainer before permission, skippable)
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Welcome|first launch|Begin|Language|
|2|Language|1|choose (draft badged, RTL live)|Location|
|3|Location & method|2|Use location / city / Skip; method+Asr confirm|Notifications|
|4|Notifications/adhan|3|Enable adhan, verified “Maghrib 17:34 ✓”|Privacy|
|5|Privacy/offline|4|Understood (guest, mic off, on-device)|Look|
|6|Look/companion/edition|5|Golden/Light/Night, companion, riwayah|Home|
|7|Home first-run|6|Begin istighfar / intention|daily spine|

Denied location = labelled preset + gentle card, never silent wrong times; denied notifications = countdown + settings card; skipped edition = Hafs classic. Widget prompt day-2. Replayable Settings, no reset.

### 4.2 Daily Fajr→wird→azkar
Home fixed order hero → wird (Ramadan pos2 else3) → due azkar → daily ayah → tracker → Begin/Resume → Continue doors; completed collapse, next due rises. Morning without navigational decision.
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Adhan/Fajr alarm|notification|Open (or dismiss/snooze)|Prayer, Fajr highlighted|
|2|Prayer hub|adhan/hero/tab|mark prayed/excused|Home, morning door first|
|3|Morning adhkar|Home door/Dhikr|count cards (2/5/10 remembered)|completion→Home|
|4|Wird summary|wird card|Read today's portion|wird reader|
|5|Wird reader|4/Khatmah|read to boundary, honest credit|quiet completion, tomorrow preview|
|6|Daily ayah|Home|read/listen (share secondary hidden counts)|Home|
|7|Istighfar counter|Begin 1 tap|count, intention label|Home, exact save|
|8|Home quiet|completion|next countdown, nothing demanded|next due in time|

Mini-spine each prayer; evening after Asr; Kahf Friday, Mulk weekly; Ramadan card suhoor/iftar/taraweeh/giving. Interruption resumes exact phrase/count/ayah. Missed = catch-up-by-choice/extend, neutral, no debt/red.

### 4.3 Quran library→Mushaf→reader→study
One reader; Mushaf/flowing/scroll/deck/tadabbur/memorise modes preserve exact ayah. Edition sheet (Hafs classic/modern, Warsh, Qaloon, IndoPak, Nurani, Fahd-style; licence/download) not rival app. 14-edition catalogue data retained; unlicensed absent production.
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Quran hub|tab/Continue|Resume (first card)|reader exact position|
|2|Index|tile/search|tap surah/juz/hizb/page (“kahf” finds Kahf)|reader|
|3|Edition sheet|hub/header|select, position preserved|return sheet|
|4|Unified reader|1–2/wird/search/widget|read (Golden Mushaf default)|mode/ayah panel|
|5|Mode switch|chrome|switch mode|same ayah centred|
|6|Ayah panel sheet|tap ayah|meaning/tafseer/linguistics/context/similar/bookmark/share|study or dismiss same ayah|
|7|Study|panel|read sourced tafseer/translation|reader highlighted|
|8|Audio|Play/hub|play/pause word-follow|mini-player persists; playlists deeper|
|9|Khatmah/wird|tile/card|set/continue plan|wird reader|
|10|Hifz/AI|grouped list|record (consent, no upload default)|one correction→grade→queue once|

Bookmarks/stats/special/archive/Root/tajweed/Learn grouped-list single-task screens return reader/hub, no sub-hubs. Share Studio only ayah/card, shaping-verified preview+source+alt-text.

### 4.4 Prayer
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Hub|tab/hero/adhan|mark current; next hero|doors|
|2|Times/method sheet|header line|method/Asr/high-lat/city|dismiss, one engine everywhere|
|3|Qibla|door|align bearing (compass/map/globe/AR/blind modes in place)|hub|
|4|Tracker/qada/fasting|door/strip|mark/excuse today, qada by choice|hub, stats deeper|
|5|Ramadan|door/card|today fast suhoor/iftar/taraweeh/giving|wird/azkar/giving|
|6|Hijri/events|door|view month, sacred line|hub|
|7|Mosques/halal|door|nearest detail|directions handoff|
|8|Adhan/Fajr/reminders|doors/settings|set one, verified scheduled|hub|

No location/city = Makkah labelled default + banner. Forbidden bands on day rows.

### 4.5 Dhikr
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Hub|tab/Home door|open due-now set first|set|
|2|Adhkar set|hub/Home/notification|count inline complete|completion hub/Home|
|3|Counter|tile/Begin|count (Focus/walking/car in place)|exact save|
|4|Phrase library|tile|choose phrase|counter loaded|
|5|Hisn index|tile|open chapter 132 searchable|chapter|
|6|Hisn chapter|5/search|read/count|index position kept|
|7|Moments/Rabbana/ruqyah|grouped|dua for moment|read/count|
|8|Custom builder|grouped|build set phrase/count/source|hub+reminders|
|9|Loved-ones|hub/Me|open person file|dua intention|
|10|Names/hadith/calm|grouped|read/listen one|hub|

Counter full-screen: companion hidden, nav uncovered, count+intention only; interruption preserves exact, never auto-completes.

### 4.6 Me (relationship before configuration)
|#|Screen|Entry|Primary|Exit|
|---|---|---|---|---|
|1|Hub|tab|open door, guest-first no vanity|doors|
|2|Progress|door|view milestones (share hidden counts)|hub|
|3|Family/majlis|door/Home QR|join/host QR|group khatmah/circle|
|4|Legacy|door/Home|write/open letter, masked passphrase|hub export|
|5|Journal|door/Dhikr|tonight reflection/pause|hub|
|6|Giving/zakat|door/Ramadan/search|calculate assumptions shown / vetted handoff|external, optional encrypted ledger|
|7|Downloads|door|download bundle size/resumable|badges update|
|8|Look & Feel/packs|door/settings|preview/select Golden default|instant, layout unchanged|
|9|Settings searchable|door|change one grouped setting|hub|
|10|Supporter/feedback/sources|doors|tip capped unlocks nothing sacred / report / sources|hub|

Sacred free forever, never supporter prompt.

### 4.7 Deep links/widgets/notifications; back
Land exact task, canonical tab, way to root; never marketing/onboarding/paywall. Stable route registry shared Swift/Kotlin (`athar://quran/reader?surah=18&ayah=1` etc); search/widgets/notifications/QR/Spotlight resolve there. Deep link builds canonical stack beneath, preserves in-progress counter/wird/recording. Widgets: prayer→hub highlighted, wird→reader portion, ayah→reader, counter→session; same engine/ledgers, lock/watch minimum no totals. Notifications open exact set/phrase/reader, safe completion actions, expired→hub calm explanation, no shame/other data, Arabic shaping-verified. Pre-onboarding link held till step6; gated→nearest hub honest note.
Back: sheet first then one push, restore scroll/ayah/count/form; tab switch ≠ navigation, stacks preserved, re-tap tab pops root/scrolls top; cross-tab door switches canonical tab+push (modal task from Home returns Home); immersive chrome hides, close always reachable, no Mushaf trap, audio mini-player persists; drafts autosave, discard confirm, back never deletes/resets/completes; completion replaces task, back→hub/Home.

## 5. Layout grid, safe areas, components [P]
- **Grid:** 4dp base; phone inline 20, content max 640 reader centred; tablet reader spread gutter, hub 3-col tiles, list-detail; foldable hinge-aware no content under hinge. Breakpoints compact <600, medium 600–840, expanded >840 (dp/pt logical).
- **Safe areas:** header below status/Dynamic Island; tab bar 64 + bottom inset, opaque, hairline, selected duotone+gold dot+weight, never covered companion/toast/sheet; hub bottom pad tab+inset+24; reader page frame inside safe area, chrome overlay auto-hide visible return, page never cropped; counter thumb zone lower 40%, primary ≥64 height; sheets opaque cream/night, top radius24 grabber labelled close scrim `rgba(4,56,43,.45)`, focus trap/return, 3D paused.
- **Header:** emerald band, white title 28, context line (place/method, riwayah/edition, Hijri), labelled 44 back/search/close, gold أثر Home only. Companion Home safe zone ≤96×96, avatar 56 elsewhere, hides counter/reader/prayer/count/sheets.
- **Components:** primary button 56 full/minus margins emerald, secondary sand/gold hairline, destructive separated; chips pill selected emerald+check never colour-alone; inputs 56, secrets masked show/hide; switches with text; sliders/steppers labelled value; progress gold rule/bar, rings ledger-derived, heatmap neutral missed; counter orb round phrase/count/intention; toasts one above nav opaque pill Undo optional never over CTA; states skeleton=final layout, empty one next action, error plain+Retry+offline fallback, offline banner 32 never blocks count/azkar/saved prayer; icons one duotone line family 24, no emoji chrome.
- **RTL/a11y:** logical properties mirror, reader locked RTL, numerals tabular, Dynamic Type 200% wrap/grow no sacred truncation, VoiceOver/TalkBack order=visual/logical, focus ring 2dp emerald offset2, contrast §2.9, reduce motion/transparency, blind Qibla audio/haptic.

---

## 6. Feature placement matrix — all 144, no clutter

Tiers: **T1 visible** tab-root first viewport/tab/primary context, max6/root, seasonal displaces never accumulates. **T2 hub** one tap named hub ≤8 entries before grouping. **T3 search/settings/context/system**, indexed Arabic/transliteration/English synonyms — findable, not buried. Duplicates (halal×2, playlist×2, widgets/offline rows) = one canonical destination aliases; 144 rows <144 screens, nothing deleted. Status honesty: matrix 13 `working`, 66 `ui`, 65 `placeholder` [O] — placement ≠ completion.

|Home|T1|T2|T3|Total|
|---|---:|---:|---:|---:|
|Home|6|19|8|**33**|
|Quran|5|16|14|**35**|
|Dhikr|3|11|2|**16**|
|Prayer|2|9|7|**18**|
|Me|0|10|8|**18**|
|Contextual/sheet/system|2|4|18|**24**|
|**Total**|**18**|**69**|**57**|**144**|

Source reconciliation: ATHAR42 Athkar12 Golden11 QuranMajeed10 Huzur8 MuslimApp7 Deen7 NihAyet6 Tarteel6 Dua&Azkar6 MuslimMuna6 Khatmah5 iMuslim360 5 Islambook5 AyahDeck4 IhsanFlow4 = **144**.

### Home 33 — today/learn/give/explore
T1: Daily plan, Daily ayah editorial, Ayah for my heart, Blessed times, Friday Jumu'ah card (Fri), Ramadan mode (seasonal T1 else Me T3). T2 rhythm: Kahf/Mulk, Jumu'ah eve, Ayah deck, Guide scripted. Learn hub T2: Hadith 9, Seerah routes, Kids stories, Learn pathways, Academy, Kids/Qaida, Foundations, E-library, Imam Live. Give T2: Zakat, Sadaqa hub. Explore T2: Halal finder+restaurants merged, Islamic events, 3D island. T3: Past-days archive, Ethical donations (Give), Dreams gated off default, Community circles, Hajj/Umrah seasonal, Seerah collections (Learn), Family Circle, Schools.

### Quran 35 — read/study/memorise
T1: Mushaf Hafs default, Line-by-line Golden surface, Flowing, Scroll-to-read, Daily wird. Editions/library T2: Warsh, Fahd, Indo-Pak, Catalogue reciters/translations/tafseer, Playlist+repeat merged. Study T2: Word by Word, Tafseer 13, Tajweed reader, Tadabbur. Hifz T2: Recitation coach, Spaced review, AI mistake detection, Hidden/peeking, Word marking. Plan T2 Khatmah planner. T3: Root Galaxy (ayah sheet), Group khatmah, Surah audio offline (Downloads), Mistake log (Hifz), Teacher sharing, Transliteration (reader setting), Visual Quran, QuranTV, Qaloon (editions), Topic colour (layer), Linguistics i'rab (sheet), Mutashabihat (sheet), Nurani (editions), Offline audio (Downloads).

### Dhikr 16
T1: After-salah azkar (context promoted), Hisn 132, Istighfar journey. T2: Walking tasbih, Calm/sleep/breathing, Moments duas, Custom builder, Loved-ones, Ruqyah, Focus, 40 Rabbana, Personal duas, Dua wall, Pray for someone. T3: Ney/oud (Calm), Tasbih notes (counter).

### Prayer 18
T1: Prayer/qada tracker, Forbidden periods (times state). T2 times: End times, Imsakiyah seasonal, Fajr alarm, Adhan library, Masjid mode. Qibla T2 AR + Satellite. Masjid T2 Nearby+Mosque finder merged. T3: Special Fajr adhan settings, 3D globe Qibla, Timetable PDF share, Blind Qibla a11y+hub, Missed rakah tracker help, Muezzin merged Adhan, Mosque guide models detail.

### Me 18
T2: Companion studio, Legacy vault, Worship stats, Giving ledger, Simple mode, Journal, Reading stats, Themes/counter styles (Golden default; 20-theme estate reduced launch packs §8), Languages EN/AR/UR+drafts, Progress calendar. T3 settings: 33-language framework, Offline packs+Offline-first = Downloads & Storage, Engagement/gift pool reframed no virtual currency, 200/60/70 catalogue ops, Bangla/Bahasa packs, Error-report workflow everywhere+Settings.

### Contextual/system 24
T1: Onboarding first-run, Universal search every root. T2: Car mode context, AI assistant sheet search/ayah/hadith never tab, Friday Kahf notification+card, Voice search in search. T3 sheets: Majlis QR, Share wird, Custom toolbar reader long-press, Touch Cloth a11y, Greeting cards, Gift booklet PDF, Share ayah video, Share hide-counts default on. T3 system: Widgets/Live Activities, Favourite rotation, Widget designer, ATHAR widgets = one family four intents; Reading reminders, Watch, Desk clock/Focus, TV, Hijri icon, Spotlight.

### Progressive disclosure rules
1 One primary/screen; Home “what now”, Quran last position, Dhikr correct set, Prayer next. 2 Context promotes/time demotes seasonal. 3 Depth sheets not stacks; ayah actions sheet exact return; ≤3 pushes. 4 Search safety net not architecture; T3 unfound 2 keystrokes = defect. 5 No numbers-game: private counts, hidden share, descriptive stats, no streak-shame/leaderboard/ads/tracking/premium sacred. 6 Simple mode tier collapse elderly/new Muslim, not separate app. 7 Placeholder honest/absent production; registry/QA only.

## 7. Native-first architecture

**SwiftUI + Compose, shared specification/data, not UI.** Hard surfaces platform-specific: Mushaf typography/shaping, Live Activities/widgets/Watch/CarPlay-Auto, haptics, VoiceOver/TalkBack/Blind Qibla. Shared UI compromises them to save easy screens.

Shared `shared/` single truth:
- **Tokens JSON** colour/type/spacing/radii/elevation/motion/packs (Golden default) → codegen `Tokens.swift`/`Tokens.kt`, checked in, CI drift fail, no hand hex.
- **Feature registry** from matrix + placement/tier/route/status/synonyms YAML/JSON; apps+QA consume; coverage computed never asserted.
- **Content packs** versioned signed downloadable (riwayah text, translations, tafseer, hadith, Hisn, audio manifests) licence metadata each; Warsh/Qaloon text/page images blocked till licensed, never Hafs-substituted.
- **Canonical IDs** doc06: Quran (riwayah,surah,ayah,word), prayer day-model tracker/qada/fasting, stable dua/athkar/catalogue IDs; portable sync/deep links.

Modules mirrored: `AppShell DesignSystem CoreData Prayer Quran Dhikr Home Learn Give Me SystemSurfaces AI`; features depend DesignSystem/CoreData only, cross journeys typed routes. Offline SQLite GRDB/SQLDelight **shared schema/migrations**; read-only content store atomic pack replace + user store never overwritten; FTS5 Quran/hadith/duas/registry; T1 fully offline; sync optional encrypted, LWW preferences only, append-merge tracker/journal/ledger; network-only community/live/donations/AI degrade clear offline. Navigation typed route enum generated registry, preserved tab stacks, single sheet router, deep/Spotlight/widget any route, restoration tab/stack/reader/counter process death; notifications carry routes.
**RN demoted:** Vercel marketing/QA catalogue/design review, labelled preview, no parity.

Launch packs recommendation: Golden + Emerald Majeed + ATHAR Emerald + Deen Black + NihAyet Night (5) executed completely; remaining 12 pack definitions retained data, polish later. Pack = tokens/shapes/icons only, contrast gate, Mushaf/tajweed/shaping invariant, core free.

## 8. Phased rebuild tickets/points
Points relative 1≈focused dev-day incl tests. 270 enablement sequencing; master 958 per-app tickets slot Phases2–6, not replaced. Ramadan freeze 5 Feb 2027: Phases0–2 + narrow Ramadan cut is pre-freeze candidate pending developer count (unknown) — do not promise all.

- **P0 Freeze/truth 18:** AG-001 registry placement/tier/route+coverage compute5; AG-002 token JSON/codegen/CI5; AG-003 shared SQL/pack5; AG-004 strip unbuilt production nav3.
- **P1 Golden shell 34:** AG-101 five-tab/routing/restoration8; AG-102 Golden components light/dark/RTL13; AG-103 search FTS5/synonyms8; AG-104 onboarding/Simple5.
- **P2 Core worship 47:** AG-201 prayer/forbidden/end8; AG-202 adhan/Fajr/notifications8; AG-203 Qibla AR/satellite/globe/blind8; AG-204 Mushaf Hafs/line/flowing/scroll/editions13; AG-205 Dhikr after-salah/Hisn/istighfar/counter10.
- **P3 Quran depth 42:** AG-301 khatmah/wird/group8; AG-302 study word/tafseer/tajweed/tadabbur/transliteration10; AG-303 hifz review/hidden/marking/log10; AG-304 catalogue/playlists/offline8; AG-305 i'rab/mutashabihat/topic/Root/Visual6.
- **P4 Daily life 36:** AG-401 Home today/ayah/blessed/seasonal8; AG-402 tracker/qada/calendar/stats8; AG-403 duas moments/loved/personal/wall/ruqyah/Rabbana8; AG-404 masjid/halal/events6; AG-405 calm/walking/focus/car6.
- **P5 Learn/give/community 38:** AG-501 Learn hadith/seerah/pathways/academy/library/kids/foundations13; AG-502 zakat/sadaqa/donations/ledger/gift8; AG-503 journal/legacy/companion/themes/languages10; AG-504 circles/family/schools/majlis/teacher7.
- **P6 System/intelligence 34:** AG-601 widgets/Live/Watch/TV/Spotlight/Hijri13; AG-602 AI assistant/voice8; AG-603 AI recitation8; AG-604 Imam Live/QuranTV/share artefacts5.
- **P7 Hardening 21:** AG-701 a11y Blind/Dynamic/TalkBack-VoiceOver8; AG-702 performance/offline/sync8; AG-703 store/privacy/licence audit5.
**Total 270 pts, 31 tickets.**

Keep: consolidated docs spec; matrix/mushafs/themes seeds; 14 editions/17 packs data; ATHAR behavioural reference; GitHub/Vercel pipeline preview. Reference only: native scaffolds mine catalogue/routing/sketches, rebuild P1 shell; Feature Index internal QA flag. Demote RN preview. Discard RN parity claims, production placeholder screens, duplicate destinations, cream-everywhere Golden pack ground, emoji chrome, Designs/Features tabs.

## 9. Acceptance criteria — visual QA vs Golden
No phase done on word. Each ticket: (1) screenshot matrix iPhone small/large, iPad, Android phone/tablet, light/dark, Golden+one pack, EN+Arabic RTL, default+largest type; (2) Arabic shaping/Mushaf fidelity licensed source, markers/line breaks exact, Warsh/Qaloon never Hafs; (3) tokens only lint+visual diff approved Golden references, arch/frame/ornament level correct, cream scripture only, gold significance only; (4) states empty/loading/offline/error/seasonal; (5) a11y contrast≥4.5 body, 44pt/48dp, reader order, reduced motion, blind Qibla; (6) registry diff tier/placement, 144 reconciles, depth/tap rules, one primary; (7) iOS/Android side-by-side same content/hierarchy native idioms; (8) sequence test Fajr→azkar→wird no decision, reader mode/edition position preserved, deep/widget/notification exact task+back, pack/language/type change no sequence change. Feature “included” only registry `working` + QA matrix pass + licence recorded. Five tabs/no Designs-Features verified in build, not docs.

## 10. Decisions for Mohammed
Approve: (a) native-primary/RN-preview demotion; (b) five tabs, Designs→Me, index internal; (c) three-field Golden (sand daily, cream scripture) replacing cream-everywhere; (d) 5 launch packs vs 17; (e) placeholder-absent production rule; (f) Phase0–2 pre-Ramadan scope once developer count known. Recommendation: approve all; careful development = sequence/places first, coverage mapped into them, Golden executed completely on native.
