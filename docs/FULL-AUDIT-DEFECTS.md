# Quran Tayiba — Full Audit & Defect Register

Date: 2026-12-16 (Asia/Dubai). HEAD audited: `4f270d8f`.
Scope: web preview code + live site, native Swift/Kotlin (static),
data counts, routes, reader rules, Golden clone coverage (Videos 1–6),
books/data, settings, audio, athkar, khatmah, Qibla/map,
misbaha/competition, Kids/Qaida, Zakat/Names/calendar, accessibility,
performance, licences, executables/CI.
Method: code inspection with file:line evidence, typecheck, node tests,
Expo web export, live HTTP check, GitHub Actions public API. Native was
not compile-verified locally (no Xcode/Android SDK here); CI is the proof.
Personal material in recordings was excluded throughout.

## Headline verdict

The preview is a broad, mostly honest sample-depth clone with strong
reader-rule compliance, but it is **not release-ready and not a 100%
clone**: both native apps currently fail CI (iOS has never built),
core content licences are unverified, most content depth is sample-sized,
several settings persist without effect, and headline counts have
outrun the data. Critical/high items fixable in code were fixed in this
audit round (see §9); the rest are registered below with severity,
evidence and fix.

## 1. Verification results (this audit)

| Check | Result |
|---|---|
| TypeScript `tsc --noEmit` | Clean |
| Node tests | 94/94 before fixes; **97/97 after** (3 new honesty tests) |
| Expo web export | Bundles, 323 modules, JS 2.12 MB |
| Live preview | HTTP 200, title "Quran Tayiba — Web Preview", ~0.37 s HTML |
| Routes | 74 route cases; every literal `go()` target resolves; 0 dead routes |
| Tabs | Dashboard·Books·Audio·Alerts·Tools·Quran, Dashboard landing, Quran rightmost |
| Secrets in code | None found (grep api-key/secret/password/token) |
| External APIs | aladhan, alquran.cloud, quran.com, islamic.network, cdn.quran.ws, dorar.net, Overpass/OSM |

## 2. Executables / CI (GitHub Actions, 29 runs)

| Workflow | Success | Failure | Latest |
|---|---:|---:|---|
| Windows exe | 11 | 0 | Success `f7214205`, artifact ~165 MB, unsigned |
| Android APK/AAB | 3 | 6 | **Failure** `4ba31c34` run 49636726116 (last success Video3) |
| iOS unsigned | 0 | 7 (+2 cancelled) | **Failure** `4ba31c34` run 49636726134 — never built |

Failures are in the compile steps; checkout/asset materialisation/setup
pass. Annotations expose only exit codes (65/1); full logs need auth.
Local HEAD `4f270d8f` had not been CI-compiled at audit time.
No artifact on any platform is signed/installable as a release:
iOS zips a raw unsigned `.app`, Android AAB is unsigned (debug APK only
installable), Windows exe unsigned (SmartScreen expected).

## 3. Reader rules — compliance

Verified good: bands 44/56 at 844pt (floors 36/46), side margin 14,
pages 1–2 exact-aspect large-margin exempt, page number always visible
odd-right/even-left, hizb follows auto-hide, auto-hide opt-in default
off (fresh `autoHideBarsV4`), long-press drag chrome persisted with
Settings reset, font gate (no scripture in substitute face), labelled
text fallback, SVG cache + neighbour prefetch, both covers selectable.

Defects:
- **C1 Critical — Quran tab does not land on a full-screen cover.**
  `MushafReader.tsx:2445` renders `CopiesCarousel` (cream carousel,
  cover `min(width-84,330)`, chrome around it); only the opening
  animation is full-bleed. Fix: selected copy cover fills viewport
  edge-to-edge; carousel behind an explicit Copies affordance.
- H6 High — reader touch targets ≪44pt (toolbar ≈22×30, zoom 14pt,
  Exit 24pt). Fix hitSlop/overflow; bands stay 44/56.
- H8 High — no safe-area insets anywhere; 44pt top band includes
  notch/status. Fix insets outside bands.
- M1 Med — hizb pill only when a quarter boundary falls inside the
  page; most pages show no hizb. Derive per page.
- M2 Med — pages 1–2 exemption leaks in text fallback zoom.
- M10 Med — ayah search opens surah first page; Juz chips `(j-1)*20+1`
  wrong. Needs ayah→page table + real juz starts.
- L1/L4 Low — page-number/Exit inset asymmetry; chrome stretches on
  wide screens while page box is capped.
- Native: Android bottom-band floor 48 vs iOS/preview formula — align.

## 4. Preview defects

Critical:
- **C2 (FIXED) Persistence race + corrupt overwrite** — writes before
  hydration could destroy stored data; corrupt blob destroyed on next
  write; unvalidated shape could crash callers. Fixed: hydration gate,
  corrupt backup key + legacy fallback, shape sanitisation.

High:
- H1 Language/RTL dead pref: pill cycles 4 languages, UI stays English
  LTR, no i18n/RTL. Ship localisation or label not-applied.
- H2 Inert settings claiming effect: account sync (label fixed this
  audit), notifications schedule nothing (no expo-notifications use),
  darkMode/colorScheme/appIconColor/readingLayout/verseMarks/
  autoNextPage/offline/wifi/asrMethod, showTranslation/wordByWord/
  keepScreenOn/tajweed, mushafTint never reaches reader.
- H3 Prayer method/Asr/offsets/Hijri adjust ignored by prayer/calendar.
- H4 "Today" state never resets: `prayed`/`athkarDone` have no date key.
- H5 Audio orphan playback + wrong reciter/ayah — **partially fixed**:
  unmount unload + real global-ayah numbers for all 114 surahs.
  Remaining: every row still plays Alafasy under other reciters' names;
  label sample voice or wire per-reciter audio; surface errors.
- H7 Dark packs broken by hardcoded colours (96× `#111`, 22 white cards).
- H9 Bundle: all 74 routes static, 924 KB inline base64 covers in JS.
- H10 Re-render/write amplification: no memo, whole-blob write per tap.
- H11 API layer no ok/shape/timeout — **FIXED** (`fetchJson`).

Medium: M3 no back/deep-link/URL sync, duplicate stack pushes;
M4 nested pressables Dashboard; M5 small text/low contrast, 5
accessibilityRoles; M6 ScrollView+map lists not virtualised (144/116/
114/99 rows); M7 unbounded SVG/ayah caches; M8 simulated downloads as
real state (done-label fixed; `downloaded` prefs + fake cache delete
remain); M9 SVG sanitiser leaves style/animate/external href;
M11 map pins sample + tiny targets; M12 Internal QA in product nav;
M13 Zakat prefilled example figures, unpersisted inputs.
Low: L2 chips 40–42pt; L3 stale `v3Open` door.

Verified good (18): tabs/landing, cover reset, page fit, page number,
auto-hide default, drag chrome, font gate, fallback honesty, SVG cache,
Dashboard prayer states/timezone, route integrity, athkar/khatmah/
misbaha labelling + empty states, Kids/Qaida locks/gate, calendar,
a11y basics (193 labels, ≥46pt shared controls), persistence keys,
player race guard, broad empty/error states.

## 5. Data counts (recount) & honesty defects

| Dataset | Count | Reality |
|---|---:|---|
| Library books | 79 | 45 in-app · 3 stream · 31 catalogue |
| Books total UI | 116 | 79+7 Mushafs+14+16 translations (metadata) |
| Hadith | 24 rows | 23 unique refs (Muslim 223 ×2), incipits, sample |
| Alerts feed | 17 | 5+12 hadith, no explanations |
| Athkar | 6 sets/33 | Core four 28/76 claimed (37%) |
| Hisn | 114 titles | 6 sample phrases cycled; no corpus |
| Awrad | 7 sections | "189" claimed; 1 sample/section; counts invented |
| Names | 99 | Glosses; 4 typos fixed this audit; no source field |
| Duas / Rabbana | 33 / 40 refs | References/titles only |
| Reciters | 8 + 14 catalogue | Audio always Alafasy; overlaps in 14 |
| Translations | 14 + 16 | Streamed IDs; licence unverified |
| Tafsir | 3 + 7 | Extra duplicates library shelf |
| Themes | 25 | Registry said 20 — fixed |
| Mushafs | 7 | Only Hafs artwork real; docs said 14 |
| Qaida / Kids | 17 / 10 worlds | Kids 30 letter cards vs Golden 51 lessons |
| Badges | 75 | Generated rules, local earning |
| Places | 16 sample | Ratings/hours invented, labelled sample |
| Languages | 18 names | Not localisation |
| Features | 144 | 13 working · 66 ui · 65 placeholder; 95 doors, 49 none |

Defects: D2 Warsh/Qaloon selectable with Hafs/placeholder artwork
(riwayah substitution risk — make non-selectable until licensed);
D3 Hisn/Awrad mismatched sample duas under unrelated chapters (show
title + licence-pending, no substitute dua); D4 books search claimed
116 searched 79 (**fixed** placeholder); D5 reciter voice mismatch;
D6 simulated download done-state (**fixed** label); D7 full-set badges
more prominent than sample reality ("8 of 24 sample" format needed);
D8 catalogue double-counting; D9 surah pages regressed 104–114
(**fixed**: 22 pages corrected vs Quran.com chapters API, monotonic
test added); D10 hadith thinness + dorar iframe not hadith-specific;
D11 Names provenance; D12 language list ≠ localisation;
D13 docs stale (§18 vs §23, README tabs/Mushafs, VIDEO-FEATURES);
D14 Internal QA product-visible vs docs; D15 duplicate datasets drift;
D16 tests encoded inflation (honesty tests added this audit).
Inflated labels fixed: Hisn 132→114 categories, Themes 20→25,
Tafseer 13→catalogue wording, across preview/native/registry/docs.

## 6. Golden clone coverage (Videos 1–6)

Spec §23: 63 rows = 18 implemented · 32 sample · 7 licence-blocked ·
6 missing. Observed-only (excluding parent-supplied V5-P/S-P):
49 rows = 17 · 23 · 7 · 2. §23 already stale post-Video6; recount
required. Competition/badges/Kids XP kept per Mohammed's ruling;
real leaderboard needs backend/accounts (currently simulated-labelled).

## 7. Native defects

Critical: both fail CI, iOS never built (above).
High: books catalogue preview-only (native sample shelf, Rabbana 5 not
40 despite "40" UI); Android permissions declared never requested, no
notification scheduling (prayer alerts cannot fire); Video6 settings
inert both platforms (keys with zero consumers, fake delete-cache,
empty download-all); no signing; iOS widget/watch decorative
(no App Group writer/entitlements, hardcoded watch values).
Medium: CI path filters miss coverData.ts dependency; no tests in CI
(12 iOS + 11 Android exist); persistence fragility (silent decode wipe,
StringSet order loss, delimiter records); Android band floor;
iOS permission strings for unimplemented features; no iOS app icon;
Mushaf network-first; accessibility (fixed fonts, unlabelled icons).
Low: stale FEATURE-COVERAGE.md; no gradlew; unpinned CI; 165 MB
Windows artifact; minify off.
Verified good: 6 tabs/dashboard/cover, reader rules mirrored, Video3–6
modules routed, asset materialisation validates magic, font
registration correct, no duplicate types.

## 8. Licences — all gates open (release-blocking)

KFQC/quran-ws 604 SVG pages; KFGQPC font EULA; Quran.com QPC text;
AlQuran Cloud translations/tafsir; reciter audio; Warsh/Qaloon/prints;
Hisn/Awrad corpus + translations; dorar.net; 99 Names provenance;
Aladhan terms; Qaida/Kids audio; creator assets. OSM attribution is
present (best-labelled). Policy doc exists; no rights register with
holder/licence/territory/term/evidence per asset. Flagging ≠ clearance.

## 9. Fixed in this audit round

1. Persistence hydration gate + corrupt backup + shape sanitisation (C2).
2. API `fetchJson`: status check, 12 s timeout, shape validation (H11).
3. Audio: unload on unmount; global ayah numbers all 114 surahs (H5 part).
4. Surah start pages: 22 corrected (Quran.com), monotonic (D9).
5. Honesty labels: Hisn 114, Themes 25, Tafseer catalogue, simulated
   download done-state, sync label, books search scope (D4/D6/D7 part).
6. 99 Names typos ×4 across preview/iOS/Android.
7. Honesty tests added (97/97 pass, typecheck clean, export bundles).

## 10. Priority fix order

1. Pull Android/iOS CI logs, fix compile, green run on current HEAD.
2. Full-screen cover landing (C1); safe-area; reader hit targets.
3. Riwayah non-selectable until licensed; Hisn/Awrad placeholder removal.
4. Wire or label inert settings; prayer method/Hijri; date-keyed today.
5. Rights register + licence clearance before any store submission.
6. Native parity: books catalogue, Android notifications/permissions,
   Video6 wiring, signing, icons, widget/watch or removal.
7. Performance: lazy routes, cover assets not base64, virtualised lists,
   LRU caches, debounced partial persistence.
8. Docs regeneration from one coverage matrix; spec §23 recount.

## 11. Fix round 2026-12-16 (Mohammed: fix all reported issues)

Fixed in code: C1 full-screen cover landing (carousel behind Copies);
D2 Warsh/Qaloon/non-Hafs non-selectable preview+native, never
substituted; D3 Hisn/Awrad placeholders removed (114/7 titles,
licence-pending, no substitute dua); H1 ar/ur/fa/he core labels+RTL,
others labelled not-applied; H2/H3 dark/scheme/page-colour/marks/
keep-awake/auto-next/translation/word-by-word wired, rest labelled
not-applied; prayer method/Asr/offsets + Hijri adjust applied
(Dashboard + helpers); H4 date-keyed today reset; H5 per-reciter
streams for verified editions, sample-voice labels + error surfacing
elsewhere; H6 44pt reader/map targets; H7 theme colours in audited
screens; H8 safe-area; M1 hizb every page; M2 pages1-2 fallback;
M10 real juz starts; hadith deduped 29 unique; athkar expanded
sourced; Names provenance; catalogue counts de-duplicated; render
caps/show-more; LRU caches; SVG sanitiser hardened; simulated
downloads labelled; Internal QA removed from product nav; Zakat
unprefilled+persisted; native 79-book/40-Rabbana/114-Hisn catalogue,
Android prayer notifications+permission, Video6 consumers,
persistence corrupt backup, band floor, iOS icon, widget App Group,
watch sample label; CI actions pinned, path filters, native tests in
CI; Android OutlinePill/import compile errors and iOS Swift escape/
bundle-ID errors fixed (kotlinc type-check 0 errors, swiftc -parse
clean; CI rerun is proof). Rights register: docs/RIGHTS-REGISTER.md.

Truly blocked (not code): licence clearance + scholarly review
(register gates), signing certificates/TestFlight/Play (owner),
real leaderboard backend/accounts, full licensed corpora
(Hisn/Awrad/books/translations/tafsir/reciters), full localisation
beyond core labels, sunset-accurate dark, WatchConnectivity sync,
non-prayer notification schedulers, bundle lazy-loading/base64-cover
refactor (H9/H10 partial: render caps + LRU done).
