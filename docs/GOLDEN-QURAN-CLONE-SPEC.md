# GOLDEN-QURAN-CLONE-SPEC — exhaustive behaviour & design specification

**Product:** Quran Tayiba (ATHAR Golden codebase) — an original app that
reproduces the *behaviour, layout language and feature scope* Mohammed
directed us to match from his installed Golden Quran, with original
branding/artwork and licensed-or-labelled content only.
**Prepared:** 15 December 2026 (Asia/Dubai), for Mohammed and the
implementing developers. **Status:** specification, not a claim of
completion. The gap matrix in §18 states what is actually built.

## 0. Evidence, method and how to read this document

### 0.1 Sources

| Source | What it evidences | Limits |
|---|---|---|
| Mohammed's Golden Quran screen recording, 277 s (4:37), 384×832, frames `/tmp/gq2/f001–f069.jpg` at ≈4 s intervals (f069 ≈4:32 is the screen-recorder app, excluded) | Every screen, element and state tagged **[V]** below, cited as `f### ~m:ss` | A 4 s sampling misses taps, menus that open and close between frames, and any screen never visited. Frame times are approximate (±4 s). |
| `docs/VIDEO-FEATURES.md` (audit of the same recording at 1 frame/2 s, 139 frames) | Finer timestamps, the ✅/🟡/⛔/❓ status audit of preview + native, the 144-feature registry audit | Statuses were true when written; §18 re-states them against the later Mohammed-directed changes. |
| `docs/05-golden-quran-deep-dive.md` (App Store listing study, id852497554, v17.1.10) | Listing-claimed scope tagged **[L]**: riwayat, catalogue sizes, linguistics, mutashabihat, kids/Qaida, Hajj/Umrah, widgets/Watch | A listing claim evidences that it is *claimed*, not its quality, licensing or exact UI. Nothing [L]-only is described here as observed UI. |
| Current Quran Tayiba code (`react-native/` preview, `native/` SwiftUI + Compose) and Mohammed's directions of 2026-12-15 | Everything tagged **[T]** (Tayiba current) and **[M]** (Mohammed-directed divergence) | Native is structurally checked only on the Linux build machine; neither platform is compile-verified here (iOS needs Mac/Xcode, Android needs Android Studio/JDK 17 + SDK 35). |
| This spec's own design decisions where the recording is silent | Tagged **[P]** (proposed) | [P] is a build instruction, never a description of Golden Quran. |

**We cannot access Mohammed's installed app.** Ember has no way to open,
tap or screenshot apps on his iPhone. Everything not in the recording is
therefore either [L], [P] or listed in §19 (not observed) with a capture
request in §20. No screen in this document is described from imagined
access to his phone.

### 0.2 Tags and status words

- **[V]** observed in the recording frames · **[L]** listing claim ·
  **[T]** Tayiba current behaviour · **[M]** Mohammed-directed ·
  **[P]** proposed where unobserved.
- Gap status (§18): **Match** (behaviour + layout equivalent),
  **Partial** (screen/flow exists, depth or content is a labelled sample),
  **Missing** (no honest screen), **Divergence** (deliberately different
  by Mohammed's direction — not a defect), **Licence-blocked** (cannot
  ship until rights verified), **Sample** (labelled placeholder content).

### 0.3 The one-paragraph product

A light-grey, white-card app whose five Golden tabs — **Books · Audio ·
Alerts · Tools · Quran** (Quran rightmost) [V] — sit in a floating white
pill bar, plus a sixth **Dashboard** tab added at Mohammed's direction as
the landing page [M]. Selecting Quran does not open a list: it presents a
physical book — navy/gold cover full-screen, then a cream printed Madinah
page turned RTL like paper [V]. Everything else (library, reciters, hadith
alerts, athkar, khatmah, prayer strip, Qibla map, statistics, settings)
exists to serve reading that book. The clone is judged first on the book:
cover, page geometry, font, turn gesture; second on the five tabs feeling
identical in structure; third on catalogue depth, which is gated by
licensing and proofreading, never by copying.

### 0.4 Non-negotiables inherited from the programme

1. Original name, icon, cover artwork, illustrations and copy. Behaviour
   and layout language transfer; assets do not (§21).
2. No ads, tracking, streak shame, leaderboards, virtual currency, or
   premium-locking sacred content — even where the source app has streaks/
   milestones [L], they are refused (doc 05 §10).
3. Every count label derives from a licensed-content manifest, never from
   marketing numbers (doc 05 §5). Sample content is labelled sample.
4. Arabic/RTL quality, sourced religious content with grading/source
   lines, and honest empty/loading/failure states are release gates.
5. Mohammed's reader geometry decisions (§6.3) override Golden parity
   where they conflict; they are marked [M], not treated as gaps.

---

## 1. Information architecture

### 1.1 Tabs [V] + Dashboard [M]

| Order | Tab | Root screen | Icon [V] | Notes |
|---|---|---|---|---|
| 0 | **Dashboard** [M] | Landing: greeting/Hijri, next prayer, continue reading, daily ayah/azkar, khatmah, tiles to all tabs/features | ⌂-style home glyph [T] | Not in Golden; Mohammed directed it 2026-12-15 as landing + leftmost tab. Golden purists: it is a Divergence, kept. |
| 1 | **Books** | Books Library (§9) | stacked books | Copies, downloaded, suggested, categories |
| 2 | **Audio** | My Media Library (§10) | headphones | Generations, playlists, reciter sections |
| 3 | **Alerts** | Notifications feed (§11) | envelope/bell | Hadith cards |
| 4 | **Tools** | Muslim Tools (§12) | grid of four | Athkar, Khatmah, prayer strip, Qibla, Statistics, Explore |
| 5 | **Quran** | Book cover → Mushaf reader (§5–§6) | Arabic calligraphy medallion [V] / original glyph [T] | Full-screen book; tab bar hidden inside the book |

Rules:
- Each tab owns an independent navigation stack; switching tabs preserves
  each stack and scroll position [P — standard iOS behaviour, consistent
  with the recording's returns to Tools state f002→f009→f031].
- Re-tapping the selected tab pops to its root [P]. Re-tapping Quran while
  in the book returns to the cover [P].
- Deep links (search result, khatmah Continue, daily ayah, widget) land on
  canonical `surah:ayah` position, never on a bare page number, so edition
  switches cannot strand the reader (doc 05 §6.2) [P].
- The internal Feature Index / All-Features Directory (144 registry
  features) is QA tooling, reachable from Tools → More and Books [T]; it
  is not part of the Golden clone surface and must not appear in
  production navigation as a user feature.

### 1.2 Top chrome [V]

Two variants, both floating pills over the light-grey ground:

- **Tab roots:** left pill = gear (Settings) + magnifier (Search);
  right circular pill = share/switch-copy glyph (f002 ~0:04). On Books
  the right pill carries the switch-copy affordance (f017 ~1:04); exact
  per-tab right-pill action is [V] for Tools/Books, [P] elsewhere:
  Audio = share library, Alerts = share, Dashboard = share.
- **Sub-screens:** left circular back pill (`<`), centred title in
  brown/bronze semibold, right pill only where the screen has an action
  (Athkar counter: bell · star · menu, f036 ~2:20; Qibla: search,
  f056 ~3:40; Khatmah: clock/history · `+`, f048 ~3:08; Settings sheet:
  `×` top-right, f019 ~1:12).
- Chrome pills are white/translucent-white, fully rounded, soft shadow,
  ≥44 pt touch target even when the visible pill is ~36 pt [P].
- In the reader, chrome becomes the tan reader pills (§6.2) and the tab
  bar disappears [V f001].

### 1.3 Modal vs push

- **Sheets (modal, drag-dismiss, `×` or Cancel):** Settings (f019),
  Search overlay (f029 ~1:52), Add New Khatmah (f046 ~3:00, Cancel left /
  title centre), Special Khatmah picker (f047 ~3:04), Location On Map
  (f060 ~3:56, Cancel left), ayah menu [P], edition/copy picker [P].
- **Pushes:** Athkar hub → chapter → counter; Tools → Qibla; Books →
  category; Audio → reciter; Alerts card → Open.
- A sheet never stacks a second sheet except system share / date-time
  pickers [P]. Dismissing a sheet returns focus and scroll to the invoker.

---

## 2. Design tokens

Measured from frames (JPEG-sampled, ±few units) and reconciled with the
Tayiba implementation tokens. Where they differ, the frame value is the
clone target and the Tayiba value is noted.

### 2.1 Colour

| Token | Value | Use |
|---|---|---|
| `ground` | `#F2F2F4`–`#EBEAEF` sampled f002 | App background behind cards; light neutral grey, never cream outside the book |
| `card` | `#FFFFFF` | Cards, tab bar, chrome pills, list groups |
| `ink` | `#111111`–`#1A1A14` | Titles, body text |
| `ink.secondary` | `#6E6E73` [T] | Subtitles, source lines, counts |
| `ink.tertiary` | `#9A9AA0` [T] | Chevrons, placeholders, `--:--` |
| `primary.brown` | `#8A5A12` [T]; frame-sampled button `#6C502B`–`#795219` (f014, f036, JPEG-darkened) | Primary buttons (Continue reading, Create, counter), selected tab label/icon tint, links ("Read morning Athkar"), toggles ON |
| `primary.brown.deep` | `#6E5518` [T] | Reader pill text |
| `gold` | `#C29A3B` [T], highlights `#E8C766`/`#D9BC72` | Cover ornament, ayah medallion rings, progress ring accents, large numerals only — never body text (contrast) |
| `tan.pill` | `rgba(240,225,192,0.88)` [T]; sampled `#FDF4E3` f001 | Reader top/foot pills over cream |
| `tan.button` | `#EFE6D0`–`#F3E2C2` [T] | Secondary buttons (Start from Al-Fatihah, Add a new Quran Copy) |
| `page.cream` | `#FFF9EA` [T]; sampled ≈`#F7EFD8` f001/f050 | Mushaf page only. Cream anywhere else is a defect. |
| `cover.navy` | `#0C1626`–`#151C24` sampled f006 | Cover field; gold ornament on navy |
| `cover.ground` | warm beige gradient ≈`#E4D1C2`→`#F6EBDD` f006 | Cover screen backdrop (soft light, blurred) |
| `success.green` | ≈`#2E7D4F` text / pale green wash card f054 | Athkar complete state, "Resume" khatmah label, Wird complete check |
| `athkar.warm` | cream-yellow wash f002 → green wash when complete f054 | Today's Worship Athkar card state tint |
| `destructive` | system red, sparing | Delete copy/playlist, Restart Khatmah (shown tan/red-tinted f049) |
| `map.pin.brown` | brown teardrop, white mosque glyph f067 | Mosque pins; selected pin expands to name pill |

Dark mode: Appearance offers page-colour swatches and auto-by-device dark
[V via VIDEO-FEATURES §5.2; not in gq2 frames]. Clone rule [P]: dark
ground `#0A1510`-family night tokens (doc 05 §4.2), cards one step
lighter, brown primary lightens to keep ≥4.5:1, page cream becomes the
selected page colour, gold numerals `#D9B84A`. Never a naive inversion.

Page colours [V/VIDEO §5.2]: cream, green, blue, pink, black swatches.
Each swatch must pass Arabic-ink contrast ≥7:1 before it can ship [P];
black page = warm off-white ink `#E8E3D0`, tajweed hues re-tested.

### 2.2 Typography

| Role | Spec |
|---|---|
| Screen title ("Muslim Tools", "Notifications") | System sans (SF Pro / Roboto), ~28–32 pt, bold/extrabold, black, left-aligned (RTL: right) |
| Section header ("Today's Worship", "Statistics") | ~17–19 pt bold |
| Card title | ~16–17 pt semibold |
| Body / list row | ~15–16 pt regular |
| Subtitle / source / count | ~13 pt, `ink.secondary` |
| Tab label | ~11 pt, medium; selected brown semibold |
| Primary button | ~16 pt semibold white on brown |
| Arabic UI (athkar titles, surah names) | System Arabic, ~17–20 pt; chapter rows right-aligned RTL even in English UI (f033) |
| Athkar counter Arabic | ~24–28 pt, generous line-height (≥1.9), centred-right |
| Mushaf page | Printed-page vector artwork (Tayiba: 604 SVG leaves) — not live text; text fallback uses KFGQPC Uthmanic Hafs V22 [T, licence to verify] |
| Numerals | Latin digits in UI chrome (Juz' 1, 1/24, 5%); Arabic-Indic where the printed page itself uses them; bidi-safe in mixed lines |

Dynamic Type / font scaling: Settings Font Size slider applies to
Notifications, Tafsir, Translations and info cards [V/VIDEO §5.3] — clone
must apply it app-wide to non-Mushaf text [P] and survive 200% without
truncating Arabic (doc 05 §12.1).

### 2.3 Geometry, spacing, elevation

- Screen side margin 16 pt; card gutter 12 pt; section gap 20–24 pt.
- Cards: radius 20–24 pt (Today's Worship pair), list groups radius
  16–20 pt, pills fully rounded, buttons radius = height/2 (capsule) for
  cover/khatmah primaries, counter button is a circle ~64 pt (f036).
- Tab bar: floating capsule, inset ~12 pt sides, ~14–18 pt above bottom
  safe area, white, shadow `0 8 24 rgba(0,0,0,0.14)` [T]; selected tab
  sits on a light-grey/tan capsule highlight (f002 Tools).
- Shadows are soft and single-layer; no borders on white cards over grey
  ground. Hairline separators inside list groups only.
- Touch targets ≥44×44 pt; list rows ≥52 pt; tab items ≥48 pt wide.
- Reader geometry is its own system — §6.3. Do not reuse card margins
  inside the book.

### 2.4 Iconography

- Line/filled hybrid glyphs in black (unselected) and brown (selected/
  primary): gear, magnifier, share/switch, chevron, star, bell, grid,
  bookmark ribbon, headphones, envelope, book stack, mosque pin.
- Athkar set icons are coloured discs: Morning brown sun, Evening navy
  moon, Sleep purple, After prayer green, Awrad maroon book (f032).
  Clone: original discs, same colour-coding logic [P].
- Reciter rows use circular avatar photos [V f014] — clone uses licensed
  photos or initial-monogram discs; never scraped portraits (§21).
- Book covers are small rounded rectangles with spine shading [V f017] —
  clone covers are original designs per licensed work.

### 2.5 Motion

- Page turn: finger-following RTL curl/bend with spine shadow and next
  page peeking at the edge (§7) — the signature motion.
- Sheets slide up with spring; tab switch is instant with highlight slide;
  counter button scales 0.96 on press and the ring advances; progress
  rings animate on value change; Qibla compass rotates with heading,
  damped, never jittering.
- Reduce Motion: page turn becomes crossfade/slide, rings set instantly,
  no parallax [P].

---

## 3. Global behaviour

### 3.1 Loading, empty, error, offline (every screen)

| State | Clone rule |
|---|---|
| Loading | Skeleton in the screen's own geometry ≤100 ms (reader: labelled skeleton page); spinners only where Golden shows one (Qibla "Find your Qibla orientation", f056–f058) |
| Empty | Honest sentence + one action ("Nothing recorded this week", f055; Favourites empty; playlists empty). Never fake content to fill space. |
| Error | What failed + retry + manual alternative (Qibla failure: Try Again / Choose your location, f059). Never a blank screen. |
| Offline | Downloaded copies/books/audio/athkar work fully; stream-only items say so before tap; prayer times show last computed with a "saved" label, never silently stale [T]. |
| No location | Prayer strip shows `--:--` (f002) — the clone must reproduce this honest state, not invent Dubai times. Tayiba currently defaults to Dubai live times: **Partial** (§18). |
| Permission denied | Explain what the permission is for, offer manual path (city/map pin), never re-prompt in a loop [P]. |

### 3.2 Search behaviour (global)

One search entry (chrome magnifier) opens the Search overlay (§8) from any
tab root. In-screen searches (Audio library f014, Athkar f032, map city
f060) filter only their own corpus and say so in the placeholder.

### 3.3 Sharing

System share sheet everywhere; shared payloads carry source labels
(surah:ayah, translation, reciter, hadith source) and no user statistics,
no watermark paywall [P, doc 05 §9]. Preview share sends a generic
message [T]; native shares the current item [T].

### 3.4 Persistence

Reading position, bookmarks, copies, khatmah plans, athkar stars/counts,
notification toggles, appearance/reading prefs, chrome drag positions [M]
and statistics logs persist locally first; Account & Sync is additive and
guest-first (§13.2). Killing the app mid-counter, mid-khatmah or mid-page
restores exactly [P acceptance].

### 3.5 Accessibility

VoiceOver/TalkBack labels on every pill/icon ("Juz' 1", "Surah index",
"Al-Baqarah, current surah"); page change announces "Page 5, Surah
Al-Baqarah, Juz' 1"; counter announces count and target; colour never the
sole carrier (tajweed/topic/complete states pair icon+text); contrast
gates §2.1; RTL mirroring complete in Arabic UI, including page-turn
direction and chevrons [P].

---

## 4. Dashboard (Mohammed-added landing) [M][T]

Not a Golden screen. Specified here because it is the first screen and
must not break the Golden illusion elsewhere.

**Elements (top→bottom):** greeting + Hijri date; next-prayer card
(name, time, countdown, Sunrise shown as boundary, never as "next
prayer"); Continue Reading card (copy, surah, page, resume); daily ayah
card; due athkar card; khatmah card (progress or Start); tiles for
Books/Audio/Alerts/Tools/Quran and feature doors.
**Behaviour:** every card is a door to the real screen; Quran tile opens
the full-screen cover; no card is decorative. **States:** no location →
prayer card shows set-location action, not fake times [P]; no khatmah →
Start; athkar complete → green check state mirroring Tools.
**Edge:** Dashboard is the landing root; back from any tab root does not
exit the app unexpectedly [P]. **Gap:** Divergence by direction — keep;
ensure its visual language is the Golden card language, not a second
design system.

---

## 5. Quran cover & copies carousel [V f006 ~0:20]

### 5.1 Elements

- Full-screen warm beige backdrop, soft vignette; **no tab bar, no top
  chrome** except language pill top-right ("🌐 English" capsule).
- Centred physical book, ~78% screen width, portrait ≈1:1.45, navy field,
  gold arabesque frame, central medallion, drop shadow, slight top light.
  Clone artwork must be original (§21) — same *presence*, different
  ornament.
- "Current" badge: small tan capsule overlapping the cover's top edge,
  centred, on the active copy only.
- Edit pencil: cream circle overlapping top-right cover corner.
- Copy name under the book, Arabic bold (مصحف التلاوة in the recording —
  clone shows the user's copy name), then edition line in grey:
  "Hafs narration second Madinah print 2001 (1422H)" [V exact string
  pattern: `{riwayah} narration {print} {year} ({hijri}H)`].
- Button row: **Continue reading** (brown capsule, white text) +
  **Start from Al-Fatihah** (tan capsule, brown/black text), equal width.
- **+ Add a new Quran Copy** tan capsule, centred, narrower.
- Carousel dots / edge peek: adjacent copy peeks at the right edge with a
  dot indicator (f006) — horizontal swipe cycles copies.

### 5.2 Behaviour

- Tap cover or Continue reading → book opens (§6) at last position of
  that copy. Start from Al-Fatihah → opens at page 1 without erasing the
  saved position [P: confirm only if it would move a khatmah anchor].
- Swipe left/right (RTL-aware) cycles copies; the centred copy becomes
  Current on settle [P — verify against capture §20]; dots update.
- Edit pencil → copy options sheet [P, not observed]: rename, edition/
  riwayah, page colour, set current, download/remove offline pages,
  delete copy (destructive confirm; deleting the last copy is blocked).
- Language pill → language list (§13.7); changing language re-renders UI
  and edition line, position preserved.
- + Add a new Quran Copy → edition picker (§5.3) → new copy appears in
  carousel and in Books → My Quran Copies, marked Current [P].

### 5.3 Edition / riwayah picker [L][P]

Golden claims Hafs classic, Hafs modern, Warsh, Qaloon [L]; the picker UI
itself is not in the recording. Clone spec (doc 05 §6): each edition row =
Arabic + Latin name, riwayah, print tradition, publisher/licence line,
page count, download size/state, selected = border + check. Unlicensed
editions are **absent**, not greyed teasers. Switching edition preserves
canonical `surah:ayah`, bookmarks, wird and repeat range; a sourced
"reading differs" marker appears only on reviewer-approved difference
notes. Tayiba today: Hafs SVG leaf + cover editions in Books [T];
Warsh/Qaloon page content is licence-blocked sample [T].

### 5.4 States & edges

- First run: one default copy (Hafs), Continue reading becomes
  "Start reading" or Continue = page 1 [P].
- Copy downloading: progress ring on cover, reading allowed for fetched
  pages, unfetched page shows download state (§6.6).
- Many copies: carousel dots collapse to `n / total` past 7 [P].
- Cover is the Quran tab root: leaving via system back/gesture returns to
  the previous tab, not out of the app [P].

**Current Tayiba:** photoreal cover (2 editions), Continue/Start/Add in
Books; **no edit pencil or language pill on the cover itself** — Partial
(VIDEO §2.7).

---

## 6. Mushaf reader — the book [V f001, f004–f005, f007–f008, f050–f053]

The most important screen in the clone. Mohammed: the Quran layout is
"the most importance" and must be the same exactly; where his later
geometry directions refine it, those win and are marked [M].

### 6.1 The page

- Full-bleed cream printed page, 15-line Madinah layout, ornate surah
  band with surah name in calligraphy, Basmala on its own line, ayah
  medallion markers with numerals, justified lines edge-to-edge
  (f001 Al-Baqarah p.5; f005/f007 Al-Fatihah p.1; f050 p.1 with band).
- Tayiba renders the real printed page as 604 vector SVG leaves
  (Tayiba/KFQC Hafs) with embedded ayah tap polygons, cached offline
  after first view [T]; text fallback (QPC Hafs + KFGQPC Uthmanic Hafs
  V22) is labelled not-the-printed-page. SVG/font licence terms must be
  verified before release — Licence-blocked until then.
- Al-Fatihah (p.1) and Al-Baqarah opening (p.2) are centred, ornate,
  with large cream margins — see §6.3 exemption [M]. The band is never
  amputated by cropping; true-ink bounds include band + Basmala + first
  row (the page-2 first-row defect and its fix are the cautionary tale).
- Page furniture printed on the leaf (juz/hizb markers in margins) stays
  part of the artwork; app chrome never redraws over ink at default
  positions (§6.3 bands).

### 6.2 Reader pills [V]

Top row, tan translucent capsules, brown text, over/above the page:

| Pill | Content | Action |
|---|---|---|
| Left | bookmark ribbon icon + `Juz' n` | Bookmark toggle for current page/ayah + juz indicator; long-press → bookmarks list [P] |
| Centre-left (appears in khatmah/toolbar state f050) | open-book icon | Reader tools / copy switch [P — not observed tapped] |
| Centre | grid (4 dots) icon | Surah index (§6.7) |
| Right | `<` + surah name (Al-Baqarah / Al-Fatihah) | Surah picker / back-to-cover affordance [P — verify §20] |

Foot row:

| Element | Content | Notes |
|---|---|---|
| Left/centre pill (khatmah state f050) | book icon + `197` + progress track + `5%` | Khatmah wird progress: pages read in wird + %; pointer-transparent in Tayiba [T] |
| Right pill | `Quarter of Hizb 1` + page number `5` (f001); `Hizb 1 · 1` (f050) | Hizb fraction label + printed page number |

Tayiba divergence [M]: **only the page number is always shown**, fixed
alone in the extreme bottom corner (right on odd pages, left on even —
book-spread logic); hizb info is a separate pill that follows auto-hide
with all other chrome. This is Mohammed's explicit correction and
supersedes the combined Golden foot pill.

### 6.3 Page geometry — Mohammed's settled rules [M][T]

These override Golden parity. Reference device 390×844 pt.

1. **Reserved bands:** top **44 pt**, bottom **56 pt** at 844 pt height,
   scaled proportionally on shorter screens (floors 36/46). Header pills
   live in the top band, footer/toolbar in the bottom band; **chrome
   never overlaps Quran ink at default positions.**
2. **Side margins 14 pt** each side on full-fit pages; page box at
   390×844 is 362×744. Spine/gutter shading and page-edge stack stay
   inside the 14 pt margin, off the ink.
3. **Pages 3–604 full-fit (Option C, Mohammed's choice):** fill the box
   height and width; letters stretch vertically (~28% preview / ~18%
   iPhone 14 Plus) — his explicit trade for maximum page size over
   exact aspect. Balanced side margins prevent horizontal stretch.
4. **Pages 1–2 exempt:** exact aspect, large cream margins, unzoomed by
   default; other pages unchanged.
5. **Auto-hide is opt-in, disabled by default** (Settings → Reading):
   bars always shown unless the reader enables auto-hide; when enabled,
   centre tap toggles bars + toolbar, auto-hide after delay
   (2/4/6/10 s, default 4 s). Page number never hides.
6. **Long-press drag chrome [M]:** header, footer/page-number, hizb,
   khatmah/clock and toolbar can each be long-pressed, dragged to a
   user-chosen location, remembered across pages and reloads; reset in
   Settings → Reading. While dragging: auto-hide pauses, page-turn and
   centre-tap are suppressed, element lifts with shadow. A dragged
   element may sit over ink — that is the user's choice, defaults never do.
7. Cover opens full-screen when Quran is selected; customisation
   (page colour, font size A−/A+, themes) remains available as options
   without changing the default Golden look.

Acceptance: screenshot matrix (device × page 1/2/3/604 × chrome default/
dragged × auto-hide on/off) with zero cropped glyphs and zero default
chrome-over-ink.

### 6.4 Book sequence & page turn [V f008, f051–f053]

- Sequence: **cover → title leaf → pages 1…604 → end pages → back
  cover**. Swiping past p.604 reaches end matter/back cover; swiping
  before p.1 returns through title leaf to cover.
- Turn is RTL and physical: drag left-to-right reveals the next page
  (Arabic reading order), finger-following bend with shadow, spine
  shading, page-edge stack thickness varying with position in the book,
  next page peeking at the edge, side thumb/index tab while turning
  (f051–f053). Release past threshold completes; release early settles
  back. Velocity flings turn one page; no multi-page fling [P].
- Tap zones [P]: left third = next page, right third = previous (RTL),
  centre = chrome toggle (auto-hide mode) / nothing (auto-hide off,
  except toolbar reveal where applicable). Ayah tap (§6.5) wins over
  tap-zone when it hits a polygon.
- Edge scrub thumb with page/juz tooltip while dragging the edge:
  Golden shows a side tab [V]; Tayiba has the edge stack but **no scrub
  thumb** — Partial (VIDEO §2.9).
- Vertical scrolling, landscape single-large-font vs two-page spread,
  landscape touch: Golden Reading settings claim these [V/VIDEO §2.10];
  Tayiba keeps translation/transliteration/word-by-word/auto-scroll/
  keep-screen-on and a working visible-clock pill, but vertical scroll +
  landscape spread are labelled gaps — **no fake toggles**.

### 6.5 Ayah interaction

- Tap ayah → ayah menu/sheet: play from here, bookmark, share (image/
  text/video [L]), copy, translation, tafsir, word tools, mutashabihat
  marker where similars exist [L][P]. Tayiba: menu exists; tafsir/
  translation/word depth is sample [T].
- Long-press ayah → study panel (§17.1) [P].
- During recitation: current ayah highlighted (follow-along), page
  auto-turns, resume-from-ayah-beginning and return-to-Mushaf-while-
  listening per Reading settings [V/VIDEO §2.10 — Partial].
- Highlight must not obscure diacritics: translucent wash behind ink,
  medallion ring emphasis [P].

### 6.6 Reader states

| State | Behaviour |
|---|---|
| Page loading (first view, online) | Cream skeleton with surah/juz/page label ≤100 ms; leaf fades in; never blank white |
| Page not downloaded (offline) | Cream page frame + "Download this copy" action + size; navigation still works |
| Zoomed | Pinch 1–3×, pan, double-tap toggles 1×/2×; page-turn gesture disabled above 1×; pills stay fixed |
| Khatmah active | Khatmah bar (§6.2) below top pills, transparency per Appearance slider; absent with no khatmah |
| Clock visible | Small clock pill ticks each minute (Reading toggle) [T] |
| End of book | Back cover; Continue becomes Restart/Close; khatmah completion flow if wird finished (§15) |
| Rotation | Portrait locked by default [P]; landscape spread is a labelled gap, not a broken rotation |

### 6.7 Surah index (grid pill)

Grid/list of 114 surahs: number, Arabic name, transliteration, ayah
count, revelation place, starting page/juz [P layout; door observed V].
Search filter at top; current surah highlighted; tap jumps and closes.
Juz' index (30) reachable by segment or from Search juz chips (§8).
Tayiba index exists [T].

### 6.8 Reader toolbar

Slim row in the bottom band [T]: play/pause page recitation, A−/A+ font
zoom (one-touch, iMuslim360 inheritance), translation toggle, bookmark,
share, settings shortcut. Golden's exact toolbar composition is only
partly observed (book icon f050) — capture request §20. Audio is sample
ayah streaming [T]; licensed full-Mushaf recitation + highlighting is
Licence-blocked/Partial.

---

## 7. Gesture map (global)

| Gesture | Where | Result |
|---|---|---|
| Tap tab | Tab bar | Switch stack; Quran → cover full-screen |
| Tap chrome gear / magnifier | Tab roots | Settings sheet / Search overlay |
| Swipe ←/→ (RTL book) | Cover | Cycle copies |
| Drag page edge / swipe | Reader | Finger-following RTL page turn (§6.4) |
| Tap left/right third | Reader | Next / previous page (RTL) |
| Tap centre | Reader | Toggle chrome (auto-hide enabled only) |
| Tap ayah | Reader | Ayah menu |
| Long-press ayah | Reader | Study panel [P] |
| Long-press + drag pill | Reader chrome [M] | Reposition chrome; persists; reset in Settings |
| Pinch / double-tap / pan | Reader page | Zoom 1–3× / toggle 2× / pan when zoomed |
| Pull down | Sheets | Dismiss (with unsaved-changes guard where relevant [P]) |
| Swipe row ← | Lists (bookmarks, playlists, downloads) | Delete/remove actions [P] |
| Long-press row | Athkar chapter, book, reciter | Context menu: favourite, download, share [P] |
| Drag map / pinch map | Qibla, Location On Map | Pan/zoom; pin stays centred or draggable (§14) |
| Tap counter circle | Athkar counter | Count +1, ring advance, haptic tick [P] |
| Long-press counter | Athkar counter | Reset / set count [P — verify §20] |
| Rotate device | Qibla | Compass heading follows, damped |

Conflict rules: ayah polygon > tap zone; chrome drag > page turn;
zoom pan > page turn; sheet drag > underlying scroll; map pan > tab
swipe (no tab swipe exists). Every gesture has a non-gesture equivalent
(button/menu) for accessibility [P].

---

## 8. Search overlay [V f029–f030 ~1:52–1:56]

### 8.1 Elements

- Sheet over dimmed previous screen; search field top with placeholder
  "Search: Page, Surah, Reciter, etc." and `×`/Cancel; keyboard up.
- Filter chips row (brown selected): **All · Surah · Quran Text ·
  Arabic Quran Topics · …** (further chips scroll horizontally; full set
  not captured — §20).
- **Books** shelf: horizontal book covers with download badges (f029).
- **Juz'** chip row: Juz' 16 · 17 · 18 · 19 · … (all 30, scrollable).
- **Suggestions:** surah cards two-up with Arabic + transliteration
  (Al-Baqarah, As-Sajdah, Ad-Dukhan, Al-Muzzammil, An-Naba') + Ayat
  Al-Kursi card [V/VIDEO §3.4].

### 8.2 Behaviour

- Typing searches live across the selected filter: page number (1–604),
  surah name (Arabic/transliteration/English), ayah text (Arabic
  diacritic-insensitive + English translation [T]), reciter, book,
  topic. Results grouped by type with source labels.
- Tap surah/juz/page/ayah → reader at canonical position, overlay
  closes. Tap reciter → Audio reciter screen. Tap book → Books detail.
  Download badge → download flow (§9.4), never a fake badge.
- Recent searches + clear [P]; empty query shows Suggestions; no results
  shows honest empty with spelling/script hint (try Arabic / try
  transliteration) [P].
- Arabic Quran Topics: Tayiba has 10 sample topics [T]; clone needs a
  sourced, review-badged topic index — Partial.

**Current:** Page/Surah/Ayah/Reciter modes + chips + 30 juz + suggestions
[T]; suggested shelf has dismiss + save-to-list labelled not-downloaded,
no download badges — Partial (VIDEO §3.2).

---

## 9. Books Library [V f017–f018 ~1:04–1:08]

### 9.1 Elements (top→bottom)

- Chrome: gear+search pill left, switch-copy pill right; title
  "Books Library" centred in sub-screen style (f017) — note Books root
  uses centred title, Tools root uses large left title; reproduce both.
- **My Quran Copies** group: current copy row (cover thumb, Arabic name,
  edition line, "Current" label) + **Change** affordance.
- **Downloaded Books** group: rows with cover, title, language/format
  (English Translations; البلاغة in recording).
- **Suggested for you** group: book row (English Translation – Rowwad
  Translation Center pattern) with download icon and dismiss `×`.
- **Books** categories list with counts: Quran prints (5), Arabic Tafsir
  Books (82), Translations (160), Hadith Books, Arabic Causes of
  Revelation, Arabic Meanings of Words, Arabic Grammar (I'rab), Arabic
  Morphology (Sarf), Arabic Balaghah [V counts as shown; clone counts
  come from the manifest, §0.4.3].

### 9.2 Behaviour

- Change → copies carousel/edition picker (§5.3); selecting a copy makes
  it Current everywhere (cover, reader, Dashboard).
- Category → book list (cover, title, author, language, size, download
  state) → book detail [P, not observed]: description, contents,
  download/read, licence/source line. Reading a tafsir/translation opens
  it anchored to current ayah where applicable [P].
- Suggested dismiss persists; save-to-list persists; neither pretends a
  download happened [T].
- Downloaded row swipe → remove download (keeps licence/entitlement);
  storage line links to Settings → Storage & Downloads.

### 9.3 States

No downloads → group collapses to an honest empty with Browse action
[P]. Offline → downloaded readable, others show size + "needs connection".
**Current:** copies shelf + add copy + cover editions [T]; downloaded =
Mushaf copies only; 9 categories with preview counts (12/18/42/24/6/9/7/
5/4) and sample shelves — Partial, licence-blocked for real catalogue.

### 9.4 Download manager (shared with Audio/Settings) [P]

Queue with per-item progress, pause/resume, size before download,
Wi-Fi-only option, delete, total storage; resumable signed packs;
install ≤60 MB + packs (refusing Golden's 459.1 MB bundle, doc 05).
Tayiba: row with offline copy count only — Missing/Partial.

---

## 10. Audio — My Media Library [V f014–f016 ~0:52–1:00]

### 10.1 Elements

- Centred title "My Media Library"; search field "Search the audio
  library".
- **My generations** card: "Turn verses and their recitation into a
  video to share" + brown **+ Create your first video** button.
- **My Playlists** section (icon + label, chevron).
- Reciter sections, each a white group of rows (avatar, name, chevron)
  ending in a "+N more" row with stacked avatars:
  **Suggested Recitations** (incl. "translated (Arabic – English)"),
  **Murattal Recitations**, **Mujawwad**, **Hadr**, **Learning
  Recitations**, **Translated Recitations** (Arabic–Bosnian, Arabic–
  French, Arabic–Indonesian…) [V].

### 10.2 Behaviour

- In-library search filters reciters/sections live, honest empty [T].
- Reciter row → reciter screen [P, not observed]: surah list (114),
  play, download per surah/juz/full, repeat ayah/passage/hizb/juz with
  count + delay [L], speed, sleep timer [P]. Playback: background audio,
  lock-screen controls, ayah highlight in reader, resume position.
- "+N more" → full section list with same row pattern.
- Playlists: create/rename/delete/reorder; add from reader/audio/search;
  mixed listen/read items; offline prefetch with total size; share as
  references-only link/QR [P, doc 05 §9]. Tayiba: create/delete/play
  sample [T].
- Generations → ayah-video creator [L]: pick ayah range, template
  (9:16/1:1), licensed recitation audio, translation line, source label,
  export/share; music-free by default. Tayiba: **Missing** (registry
  placeholder) — the card must not fake a creator.

### 10.3 States

Streaming vs downloaded badge per reciter/surah; buffering indicator in
player; offline play only for downloads; interrupted playback resumes.
**Current:** same sections, sample reciters, sample-ayah streaming;
translated rows are labels, not translated audio — Partial/
licence-blocked (200+ claim needs a manifest).

---

## 11. Alerts — Notifications feed [V f010–f013 ~0:36–0:48]

### 11.1 Elements

- Large title "Notifications"; vertical feed of long Arabic hadith
  cards: narrator chain, hadith text (Arabic, right-aligned), highlighted
  key phrase, explanation (شرح الحديث), source line with dorar.net link
  pattern, date stamp, footer actions **Share** (left) / **Open** (right).
- Cards are white, radius ~20, generous Arabic line-height; explanation
  block on pale wash.

### 11.2 Behaviour

- Scroll feed (newest first); Open → hadith detail [P]: full text,
  translation, grading, explanation, source link (external, labelled),
  related hadith. Share → share sheet with source label.
- Mark read / unread dot; notification settings deep-link from feed
  header [P]. Delivery cadence is governed by Settings → Notifications
  (§13.5); the feed is the in-app record of what was sent.
- Clone corpus must be licensed with explanations + source links;
  dorar.net content is not copied (§21).

**Current:** 5 sample hadith, Arabic + translation + source + grade,
Share/Open/Mark-read; no explanations or source links — Partial.

---

## 12. Tools — Muslim Tools [V f002–f003, f009, f031, f045, f054–f055]

### 12.1 Elements (top→bottom)

- Chrome pills (§1.2); large title **Muslim Tools**.
- **Today's Worship** section header; two equal cards:
  - **Athkar card:** moon+sun discs, hands icon, "Athkar", brown action
    line "Read morning Athkar" (due set by time of day), warm wash.
    Complete state (f045/f054): brown disc with white check, green wash,
    "Read 500+ Athkar", grey line "Evening Athkar at Asr" (next due set).
    Clone must not claim "500+" until the corpus earns it [T: no such
    claim — correct].
  - **Khatmah card:** progress ring (empty `–` when none; `1/207` when
    active f054), book icon, "Khatmah", action "Start one" / green
    "Resume", sub-line "Day 1 of 3".
- **Prayer strip card:** Hijri day block (`6 Rajab`) left, "After
  --:--" countdown right; six columns Fajr · Sunrise · Dhuhr · Asr ·
  Maghrib · Isha with times or `--:--` when location unset (f002).
- **Qibla & Mosques** row card: title + chevron; compass-arrow icon +
  "Find your Qibla orientation" + chevron.
- **Statistics** header; horizontally paging cards: Reading (average
  daily pages), Athkar (dhikr/day), Misbaha (tasbeeh/day, "0 tasbeeh per
  day", "Nothing recorded this week"), weekly bar chart (f055).
- **Explore** tiles: Misbaha, Islamic (Names · Rabbana · Hadith),
  Ramadan countdown ("Ramadan begins in 55 days" pattern [V/VIDEO §4.5]).

### 12.2 Behaviour

- Athkar card → due athkar set counter (§14 Athkar); complete state →
  athkar hub. Khatmah card → create (§15) or details/resume.
- Prayer strip tap → prayer screen [P, not observed in video]: today's
  times, method, location, monthly timetable (printable/shareable [L]),
  adhan settings. Sunrise is a boundary, never "next prayer"; countdown
  targets the next obligatory prayer; `--:--` until location set.
- Qibla row → §16. Statistics cards → detail [P]: week/month bars,
  totals, daily averages — descriptive only, no streaks/leaderboards/
  achievements (refused, doc 05). Explore tiles → Misbaha counter,
  Islamic hub (99 Names, Rabbana duas, Hadith), Ramadan hub (countdown
  labelled moon-sighting dependent [T], fasting/missed-fasts [L]).
- Due-set logic: morning athkar after Fajr, evening after Asr (per
  f054), sleep at night; computed from prayer times, not device clock
  alone [T].

**Current:** due set + khatmah progress + statistics from real local logs
with honest empty + Ramadan countdown to expected 8 Feb 2027 labelled
[T]; prayer strip uses Dubai live times with saved-times labelling and
lacks the `--:--` no-location state — Partial.

---

## 13. Settings [V f019–f028 ~1:12–1:48]

Sheet from gear pill; title "Settings", `×` top-right; grouped white
list cards on grey; section labels small grey above groups.

### 13.1 Root structure [V]

| Section | Rows (value shown right) |
|---|---|
| — | Account & Sync (**On**) |
| Mushaf | Appearance › · Reading › |
| Reminders & Progress | Notifications (**10 on**) › · Progress Levels (**As it changes**) › |
| General | Language (**English**) › · Hijri Date (**Rajab 06**) › · Storage & Downloads › |
| Support | Contact Us › · Share the app › · Follow Us › · Credits › |

Row pattern: small brown/gold glyph, label, value in grey, chevron.
Values are live (notification count updates as toggles change [T]).

### 13.2 Account & Sync

Golden shows On [V]; account model not observed. Clone [P]: guest-first,
optional account, sync scope listed (bookmarks, copies, khatmah, athkar,
prefs), export-my-data, delete account, privacy line. Tayiba: toggle
only — Partial. No sacred content behind account.

### 13.3 Appearance [V/VIDEO §5.2–5.5]

- Page colour swatches: cream / green / blue / pink / black (selected
  ring). Applies to reader page ground (§2.1 contrast gates).
- Dark mode: auto-by-device toggle + Light/Dark choice [P].
- Font Size slider (applies to Notifications/Tafsir/Translations/info
  cards [V]; clone: all non-Mushaf text [P]).
- Tajweed colours toggle; Colour verses by topic toggle (legend door;
  taxonomy sourced/opt-in, doc 05 §7.3).
- Player & Khatmah bar transparency slider (60% in recording) + auto-hide
  behaviour. Tayiba: transparency chips apply to khatmah bar/clock;
  auto-hide of player bar missing — Partial. (Reader chrome auto-hide is
  the separate [M] opt-in, §6.3.5.)

### 13.4 Reading [V/VIDEO §2.10, §5.6] + [M] additions

Golden toggles: visible clock while reading; vertical page scrolling;
landscape single-large-font vs two side-by-side pages; touch in
landscape; resume from ayah beginning; return to Mushaf while listening.
Tayiba keeps: translation, transliteration, word-by-word, auto-scroll,
keep-screen-on, visible clock (working) [T]; vertical scroll + landscape
are labelled gaps.
[M] additions that must live here: **Auto-hide reader bars (off by
default)** + delay picker (2/4/6/10 s); **Reset reader chrome positions**
(undo long-press drag); page-fit explanation (Option C) in plain words.

### 13.5 Notifications [V f021 ~1:20]

Toggle list, brown ON switches, grouped:

- Quran: Read Al-Kahf every Friday · Daily quotes · Quran reading
  reminders · Long time since you last recited Quran · Weekly reading
  summary · Daily reminder for active Khatmah(s)
- Prayer & Worship: Prayer time notifications · Athkar and dhikr
  reminders · Dhikr reminders
- Islamic Calendar: Islamic events reminders · Monday/Thursday fasting
  (off by default) · White Days fasting (off by default)

Clone rules: each toggle schedules/cancels real native notifications;
permission prompt on first enable with explanation; quiet hours [P];
preview sends nothing and says so [T]. Tayiba: full set persisted +
live "N on", fasting pair off; scheduling labelled (iOS prayer alerts
only, Android planned) — Partial.

### 13.6 Progress Levels

Value "As it changes" [V]; screen not observed. Clone [P]: descriptive
levels from local record (pages/athkar/misbaha), no streaks, no
leaderboard, hide-counts option. Tayiba: descriptive screen from local
record [T] — Partial.

### 13.7 Language [V/VIDEO §5.8]

List with native names: العربية, English, Indonesia, हिन्दी, اردو,
Türkçe, Shqip, Français, Deutsch, Azərbaycanca, বাংলা, کوردی, 简体中文,
Pulaar… (27 claimed [L]). Selecting re-renders UI, flips RTL for
Arabic/Urdu/Kurdish, preserves position. Clone ships a language only
when UI + religious content proofreading exist for it. Tayiba: few chips,
UI not localised — Partial.

### 13.8 Hijri Date [V f024 ~1:32]

"Hijri Date Manual Adjustment" slider with current date (Rajab 06);
clone: ±day stepper/slider (−2…+2), live preview of adjusted date,
applies to Tools strip, Dashboard, Ramadan countdown, khatmah naming.
Tayiba: ±day chips [T] — Match in behaviour.

### 13.9 Storage & Downloads

Rows: Manage downloaded audio files · Books storage management [V/VIDEO
§5.10] → download manager (§9.4) with per-category totals. Tayiba: row
with offline copy count only — Partial.

### 13.10 Support

- **Contact Us:** honest channel screen; no invented address [T].
- **Share the app:** system share sheet, working [T].
- **Follow Us:** Facebook, X in Golden [V/VIDEO §5.11]; clone lists only
  real published channels, honest empty until then [T].
- **Credits:** real attributions — Tayiba lists KFQC/quran-ws SVG,
  KFGQPC font, Quran.com QPC Hafs text fallback (not transliteration),
  AlQuran Cloud, islamic.network sample audio, Aladhan, OSM/Overpass
  ODbL, with licence-verify flags [T]. Golden credits transliteration to
  Quran.com (Quran Foundation) [V]; clone credits only what it uses.

---

## 14. Athkar [V f032–f044 ~2:04–2:52]

### 14.1 Hub

- Back pill, title "Athkar"; search field "Search by the name of Dhikr
  or Dua".
- Set cards two-up with coloured disc icons + counts: **Morning Athkar
  (24)**, **Evening Athkar**, **Sleep Athkar**, **After prayer**, then
  **Awrad (189 duas)** full-width-ish (f032, f035).
- **Favorites** section: starred chapters, gold star + title (Arabic
  titles in Arabic list f032; English titles when UI English f041:
  Morning Remembrances, Evening Remembrances, What to say before
  sleeping, …).
- **Athkar** chapter list (Hisn al-Muslim): long RTL rows — waking,
  leaving home, adhan, funeral, visiting the sick, Day of Arafat, etc.
  (f033–f034 Arabic; f044 English: "Invocation for someone who does good
  to you", …). 132 chapters in the full Hisn [P]; Tayiba lists 16 titles
  — Partial, licence-blocked for full corpus.

### 14.2 Search

Name search across sets/chapters (Arabic diacritic-insensitive,
translation, source); result opens the counter at that phrase [T].
Empty result honest; search field placeholder states scope.

### 14.3 Counter screen [V f036–f040, f043]

- Header: back, truncated set title ("Morning Rememb…"), bell, star,
  menu icons right.
- Body: Arabic dhikr large RTL; English translation; virtue/source
  block in small grey (narrator, collection, number, grading, "Translation:
  Hisn al-Muslim edition" pattern); item progress `1/24` bottom-left.
- **Count button:** brown circle bottom-centre showing current count
  (`1`, `4`, `5`…), target as fraction where >1; tap = +1 with ring
  fill; reaching target advances to next item (swipe/paging between
  items visible f037–f040 mid-swipe); final item → **Wird complete**
  green check + Done (f~2:54 [V/VIDEO §6.5]).
- Star toggles favourite (persisted, derived Favourites list [T]); bell
  = reminder for this set [P]; menu = share, copy, reset count, font
  size [P]. Share carries source line.
- Counts survive leaving mid-set; resuming returns to item + count [P].
  Daily totals feed Tools Statistics (dhikr/day) [T].

### 14.4 States & edges

Sample corpus today (Morning 4, Evening 3, Sleep 3, After Salah 4,
Awrad 3 items [T]) must be labelled; counts on cards must equal real
items. Audio athkar [L] not observed — [P] play per item with licensed
audio. **Current:** search + starring + counter + complete [T];
bell/menu partial; corpus Partial/licence-blocked.

---

## 15. Khatmah [V f046–f049 ~3:00–3:12]

### 15.1 Create (Add New Khatmah sheet)

- Cancel left, title "Add New Khatmah".
- **Khatmah Name** field prefilled "Khatmah – Rajab 1448" (Hijri month +
  year pattern), editable.
- **Khatmah duration** row: "Select Khatmah duration" chevron → §15.2.
- **Preferred reminder time:** segmented **Specific time | Related to
  prayer**; time row "Preferred reminder time: 4:00 PM" → time picker.
- **Continuous Khatmah** toggle + explanation ("When you finish this
  Khatmah, it starts again… ready for you to resume" pattern).
- Brown capsule **Create** pinned bottom. Validation: name non-empty,
  duration chosen; reminder optional [P].

### 15.2 Special Khatmah picker

- **No set number of days** — "Read at your own pace…" radio row.
- **Special Khatmah** list with icon + description + radio: 7 Days:
  Companions' Khatmah; 3 / 5 / 6 / 10 / 14 / 15 / 21 / 29 Days: Special
  Khatmah, each with per-day wird description ("With full Surahs every
  day", "Every 2 days, the reader will complete…") [V f047; VIDEO §7.2
  lists 3/6/10/14/15/21/29 — reconcile from capture §20].
- Selecting returns to create sheet with duration filled; wird splits
  follow the named plan (surah-aligned where the plan says so), not a
  naive pages÷days where that breaks the plan's promise [P].

### 15.3 Khatmah list / Current

- Title "Khatmah", clock/history + `+` top-right. **Current** card:
  name, Active badge, "Completed Wird Number 0 of 3", created date;
  **Wird Number 1** sub-card: Al-Fatihah → Tawbah 129 (from→to surah:
  ayah) (f048).

### 15.4 Khatmah Details

- Back, title "Khatmah Details", `…` menu.
- Progress ring `0%`; name; "Completed Wird Number 0 of 3"; created
  timestamp; Wird Number 1 range (Al-Fatihah 1 → Tawbah 129).
- Buttons: **Continue Reciting** (brown), **Mark this wird done** (tan),
  **Add pages I've read** (tan), **Restart Khatmah** (pale red/tan).
- **Daily Wird** list: Wird Number 1 — Today, Tue 15 Dec; Wird Number 2
  — Wed 16 Dec; each with range, state (done/current/upcoming), today
  marked; current wird opens reader at wird start [T].

### 15.5 Behaviour & edges

- Continue Reciting → reader at wird start; reader shows khatmah bar
  (§6.2); finishing the wird in-reader prompts Mark done [P].
- Mark done advances wird, updates Tools ring (`1/207` pages pattern),
  Dashboard and statistics; Add pages I've read accepts page count/range
  and recomputes honestly; Restart confirms destructively.
- Missed days: plan re-dates remaining wirds or keeps original dates per
  user choice — never shame copy [P]. Continuous: on completion, new
  khatmah starts same plan, history kept.
- Multiple khatmahs: one Active for reader bar; others listed [P].
- Reminder: specific time or prayer-relative (e.g. after Fajr) schedules
  native notification [P]. Tayiba: reminder chips, no picker/scheduling
  — Partial. Duration/special plans: chips, not named plans — Partial.
  Dated wird list + continue/mark/add/restart: built [T].

---

## 16. Qibla & Mosques [V f056–f068 ~3:40–4:28]

### 16.1 Loading & failure

- Push screen: back pill, title "Qibla & Mosques", search pill right;
  tab bar remains visible (Tools selected).
- Loading: centred spinner + "Find your Qibla orientation" (f056–f058,
  held ~12 s in recording).
- Failure (f059): magnifier-pin icon, **"Still looking for your
  location"**, "Your device hasn't reported a position yet. Try again,
  or set a location by hand.", brown **Try Again**, tan **Choose your
  location**.

### 16.2 Location On Map (manual picker)

- Sheet: Cancel left, title "Location On Map"; search field "Search for
  a city"; full map (standard style) with brown pin; dragging/zooming
  moves the chosen point; bottom-left reverse-geocoded label + country
  (Amman/Jordan → Zaghbar/Syria → Abu Dhabi/UAE across f060–f065 as the
  user pans); locate-me button; brown **Save** bottom-right.
- Save stores manual location for Qibla + prayer times, labelled manual;
  "use device location" can replace it later [P].
- Clone map provider must be licensed/attributed (Apple Maps in Golden
  [V]; Tayiba Nearby uses OSM/Overpass ODbL [T]) — never scrape tiles.

### 16.3 Qibla map & compass

- Satellite map full-bleed under chrome; top pill: `↩ 100°` (device
  heading) · **Qibla 260°** · **1527 km** (distance to Kaaba) (f066).
- Compass ring centred: N/E/S markers, Kaaba icon on the qibla bearing
  line from centre dot, ring rotates with device heading.
- Mosque pins (brown, mosque glyph) scattered; selected mosque name pill
  ("Khalid bin Al Waleed… 370 m S" pattern); bottom pill "195 mosques
  nearby"; Apple Maps attribution bottom-left; tab bar floats above map.
- Tap pin → name/distance/direction pill; tap pill → mosque detail/
  directions [P, not observed]. Search pill → city search (same as
  picker). Pinch/pan map; compass stays centred on user [P].

### 16.4 Behaviour & edges

- Bearing/distance computed from device (or manual) location; heading
  from compass with calibration prompt when accuracy low [P]; flat-on-
  table hint [P]. Mosque count/list from real data source with radius
  stated; stale data labelled.
- Permission denied → failure state with manual path, never a dead map.
**Current Tayiba:** city chips (Dubai/Abu Dhabi/Sharjah), drawn
satellite-style preview + compass + sample mosque list, separate real
Nearby (OSM) door; fixed per-city bearing; **no map picker** — Missing/
Partial (VIDEO §8.2–8.4). This is the largest single-screen gap.

---

## 17. Listing-only scope [L] — specified, not observed

These are Golden claims (doc 05) with no recording evidence. Clone
specification follows doc 05; UI details are [P] until captured (§20).
None may be marketed until licensed + proofread + manifest-counted.

### 17.1 Study apparatus

- **Tafsir/translations:** ayah-anchored panels, offline packs, per-work
  licence/source/review badge; counts from manifest (Golden claims
  60+/70 [L]; Tayiba tier targets ~20/~15, doc 05 §5.2).
- **Linguistic panel:** Words (meaning, transliteration scheme labelled,
  root), Morphology (sarf), I'rab (presented as *an* analysis, sources,
  disagreement labelled), Balaghah, Asbab al-nuzul (gated: named
  scholarly owner or no tab), Encyclopedia (narrow, authored/licensed).
  Unreviewed tabs absent, never shells (doc 05 §8).
- **Mutashabihat:** similar-verse graph, comparison sheet with differing
  words underlined + labelled, hifz drills into spaced review, mercy
  copy, no scores (doc 05 §9).
- **Topic colour-coding:** opt-in, off by default, published taxonomy,
  legend one tap away, chips carry meaning (doc 05 §7.3).
- **Share-as-video / playlists / repeat ranges:** §10.2.

### 17.2 Worship & family

- Prayer: methods, adhan, printable monthly timetable [L]; Qibla §16;
  adhkar/dua §14; tasbeeh (Misbaha) with private goals, **streaks
  refused**; hadith, 99 Names, Hijri calendar; khatmah §15; zakat
  calculator; Ramadan missed-fasts tracking; statistics §12 (honest,
  private).
- **Qaida Noorania + children's learning:** letters → joined forms →
  harakat → words → short ayahs; safeguarding gate: no accounts, chat,
  links, ads or analytics; parental gate; no fail states (doc 05 §10).
- **Hajj/Umrah guide:** rite-by-rite, sourced duas, offline, difference
  labels, scholarly gate.
- **Platform:** widgets (prayer/khatmah), Apple Watch, Spotlight ayah
  search, iPad two-page spread, Mac/TV — native-shell scope; Tayiba
  registry placeholders must stay out of production navigation until real.

---

## 18. Gap matrix vs Quran Tayiba current

Preview = `react-native/`; Native = SwiftUI/Compose (structurally checked,
not compile-verified here). "Sample" = labelled placeholder content.

| Area | Golden [V]/[L] | Tayiba current | Status |
|---|---|---|---|
| Tabs | Books·Audio·Alerts·Tools·Quran pill bar | Same + **Dashboard leftmost/landing [M]** | Divergence (kept) |
| Top chrome | Gear+search left, share/switch right | Same; preview share generic | Match/Partial |
| Cover | Navy/gold, Current, edit pencil, language pill, edition line, Continue/Start/Add, carousel | Photoreal cover, 2 editions, Continue/Start/Add in Books; **no edit pencil/language pill on cover** | Partial |
| Reader page | Cream 15-line printed page, band+Basmala | 604 SVG printed leaves + ayah polygons; text fallback labelled; licence to verify | Match / Licence-blocked |
| Reader pills | Bookmark+Juz · grid · surah; foot hizb+page | Same family; **page number alone fixed corner, hizb auto-hides [M]** | Divergence (kept) |
| Page geometry | Full-bleed page, pills over page | **Bands 44/56, sides 14, pages 3–604 full-fit Option C, pages 1–2 large margins [M]** | Divergence (kept) |
| Chrome hide | (not observed) | **Auto-hide opt-in, off by default, 2/4/6/10 s [M]** | Divergence (kept) |
| Chrome move | (not observed) | **Long-press drag all chrome, persisted, reset [M]** | Divergence (kept) |
| Page turn | RTL physical turn, edge tab | Finger-following turn, bend/shadow/spine/edge stack; **no edge scrub thumb** | Partial |
| Zoom | Pinch/pan/double-tap [VIDEO] | Same; turn only at 1× | Match |
| Ayah tap | Menu (play/bookmark/share…) | Menu; tafsir/translation/word depth sample | Partial |
| Reader audio | Page recitation | Sample ayah stream; no licensed full recitation/highlight | Partial/Licence |
| Khatmah bar | % + wird overlay in reader | % + wird + rule, pointer-transparent, transparency pref | Match |
| Vertical scroll / landscape | Reading settings claim | Labelled gaps; visible clock works | Missing (labelled) |
| Search | Chips, books shelf+badges, juz row, suggestions | Modes+chips+30 juz+suggestions+ayah FTS; shelf dismiss/save, **no download badges**; topics sample (10) | Partial |
| Tools hub | Athkar/Khatmah cards, prayer strip `--:--`, Qibla row, Statistics, Explore | Same structure; due set + stats real; **Dubai times default, no `--:--` state**; Ramadan countdown labelled | Partial |
| Settings root | §13.1 structure/values | All rows; live "N on"; Account toggle only | Partial |
| Appearance | Swatches, auto-dark, font slider, tajweed/topic, transparency 60% | Colour+themes, A−/A+, toggles; **no auto-dark, no app-wide font, transparency chips** | Partial |
| Notifications | Full toggle set §13.5 | Full set persisted, fasting off; scheduling iOS-prayer-only/Android planned; preview sends nothing (labelled) | Partial |
| Language | 27 [L], long native list | Few chips, UI not localised | Partial |
| Hijri adjust | Slider | ±day chips | Match |
| Storage | Audio + books management | Offline copy count row only | Partial |
| Contact/Follow/Credits | FB/X, transliteration credit | Honest empty/contact, real credits incl. licence flags | Match (honest) |
| Athkar | Sets+counts, Favourites, 132 Hisn chapters, counter, complete | Search+star+counter+complete; sample items, 16/132 chapters; bell/menu partial | Partial/Licence |
| Khatmah | Create, named special plans, reminder time/prayer, continuous, details, daily wird | Create/continuous/details/dated wird/continue/mark/add/restart; **plans are chips, no reminder picker/scheduling** | Partial |
| Qibla | Loading/failure, map picker, satellite+compass+pins+count | City chips, drawn preview, sample mosques, fixed bearing; **no map picker** | Missing/Partial |
| Alerts | Hadith cards + explanation + dorar link + Share/Open | 5 sample, translation+grade, Share/Open/read; no explanation/links | Partial/Licence |
| Audio | Generations video, playlists, 6 reciter sections, +N more | Sections+search+playlists sample; **video creator missing**; translated = labels | Partial/Missing |
| Books | Copies+Change, downloaded, suggested+download, 9 categories w/ counts | Copies/add; downloaded=copies only; suggested dismiss/save labelled; preview counts/sample shelves | Partial/Licence |
| Editions | Hafs classic/modern, Warsh, Qaloon [L] | Hafs leaf; Warsh/Qaloon unlicensed sample | Licence-blocked |
| Linguistics/mutashabihat/encyclopedia | Claimed [L] | Sample/labelled or registry placeholder | Partial/Missing |
| Kids/Qaida/Hajj/zakat/widgets/Watch | Claimed [L] | Registry placeholders (49 no-screen features), gated | Missing (gated) |
| Registry 144 | — | 95 real screens via Directory, 49 labelled planned; 60/60 preview routes reachable | Internal QA only |

**Reading the matrix:** the book and the five-tab skeleton are close;
content depth (athkar/Hisn, hadith, books, reciters, languages, topics)
is sample everywhere Golden shows a full corpus; the two outright
Missing video features are the **map location picker** and the
**ayah-video creator**; every [M] divergence is Mohammed's direction and
must not be "fixed" back to Golden without his say-so.

---

## 19. Not observed — do not claim

From the recording + listing, the following were **not seen** and must
not be described as Golden behaviour until captured:

1. First-run/onboarding, account sign-in, sync conflict behaviour.
2. Cover edit-pencil sheet; copy carousel swipe/settle; add-copy flow;
   edition/riwayah picker; Warsh/Qaloon pages; Hafs classic vs modern.
3. Reader: surah-name pill tap, book-icon pill tap, bookmark list, ayah
   menu contents, toolbar composition, edge scrub tooltip, vertical
   scroll, landscape/spread, night page, tajweed/topic colouring live,
   line-focus, notes.
4. Search: full chip set, typed results per filter, topics index,
   reciter/book result screens, recent searches.
5. Books: category list, book detail, reader for tafsir/translation,
   download progress, storage management screens.
6. Audio: reciter screen, surah list, player, repeat/speed/sleep,
   playlist creation, generations/video creator flow, downloads.
7. Alerts: hadith detail (Open), mark-read, delivery cadence.
8. Tools: prayer screen/timetable/adhan settings, statistics detail,
   Misbaha, Islamic hub, Ramadan hub, Explore tile destinations.
9. Settings: Account, Appearance, Reading, Progress Levels, Language,
   Storage sub-screens in full (only root + Notifications + Hijri
   captured in gq2; Appearance/Reading detail rests on VIDEO-FEATURES).
10. Athkar: bell/menu actions, audio, counter long-press/reset, Awrad
    interior, full chapter counts.
11. Khatmah: duration list exact set (5 vs 6 days), reminder picker,
    history (clock icon), `…` menu, completion/continuous rollover,
    missed-day handling.
12. Qibla: mosque detail/directions, compass calibration, heading
    accuracy states, radius/count definition.
13. Listing-only: linguistics tabs, mutashabihat, encyclopedia, Qaida,
    kids mode, Hajj/Umrah, zakat, widgets, Watch, Spotlight, iPad/Mac/TV.
14. Accessibility (VoiceOver order/labels), Dynamic Type extremes,
    Arabic-UI mirroring, performance/storage behaviour, error states
    beyond Qibla failure, offline behaviour.

---

## 20. Capture checklist for Mohammed's phone

Ember cannot open the installed Golden Quran on Mohammed's iPhone; these
captures are the only way to convert §19 from [P]/[L] to [V]. Privacy:
no payment, account, email, personal totals or notifications from other
apps in any capture; pause on each screen 2 s; scroll slowly to the end
of every list; tap each icon once and pause on the result.

**Priority 1 — the book (one video, ~3 min):**
1. Quran tab → cover; swipe copies left/right; tap edit pencil (pause on
   sheet); tap language pill (pause); Cancel both.
2. Continue reading; tap each top pill in turn (bookmark/Juz, book icon,
   grid, surah name), pausing on each result; tap foot pill.
3. Tap an ayah (pause on menu); long-press an ayah; pinch zoom in/out;
   double-tap; drag page edge slowly (scrub tab/tooltip); turn to
   p.1, p.2, p.604 and beyond (back cover); rotate to landscape both ways.
4. Play page recitation; pause; show player controls and ayah highlight.

**Priority 2 — settings & search (screenshots, scrolled):**
5. Settings → each row: Account & Sync, Appearance, Reading, Progress
   Levels, Language (full list), Storage & Downloads (both rows),
   Contact, Follow, Credits — top and bottom of each.
6. Search: scroll chips to the end; type a surah, a page number, an
   Arabic word, a reciter; screenshot each result set; open Arabic
   Quran Topics.

**Priority 3 — library & audio:**
7. Books: Change copies; one category list; one book detail; start a
   download (progress + storage); Downloaded Books row actions.
8. Audio: one reciter screen; player with repeat/speed; My Playlists
   create flow; Create your first video flow to export screen.

**Priority 4 — worship:**
9. Tools: tap prayer strip; Statistics cards detail; Misbaha; Islamic;
   Ramadan tile.
10. Athkar: bell and menu on counter; long-press counter; Awrad inside;
    one chapter with audio if present.
11. Khatmah: duration list (all options), reminder time picker,
    prayer-relative options, history icon, Details `…` menu.
12. Qibla: tap a mosque pin and its name pill; search pill; compass
    calibration if shown.
13. Alerts: Open one hadith to detail.

**Priority 5 — listing scope (only if present in his install):**
14. Tafsir/translation panel on one ayah; word meanings/i'rab/morphology
    tabs; mutashabihat; encyclopedia entry; Qaida lesson; kids home;
    Hajj/Umrah page; zakat; widgets/Watch/Spotlight result; Arabic UI
    (switch language, screenshot Tools + reader, switch back).

Naming: `gq-<screen>-<n>.png` / `gq-<flow>.mp4` so frames can be cited
like f### in the next revision of this spec.

---

## 21. Original-assets & licensing boundary

| May replicate | Must be original / licensed |
|---|---|
| Tab structure, screen flow, layout language, pill/card geometry, gesture behaviour, feature scope, generic labels (Books, Audio, Alerts, Tools, Quran, Muslim Tools pattern) | App name "Golden Quran"/المصحف الذهبي, medallion icon/calligraphy, cover ornament artwork, illustrations, marketing copy |
| Printed-page *layout* (15-line Madinah) via Tayiba's own licensed leaf | Golden's page images; KFQC/quran-ws SVG + KFGQPC font only under verified licence terms |
| Athkar/hadith *structure* (sets, counter, source lines) | Hisn/hadith corpus text, explanations, dorar.net content — licensed/sourced editions only, with grading |
| Reciter section taxonomy (Murattal/Mujawwad/Hadr/Learning/Translated) | Reciter audio, portraits, catalogue data — per-reciter rights |
| Book category taxonomy | Tafsir/translation/book texts and covers — per-work rights, manifest-counted |
| Map+compass pattern | Apple Maps tiles/attribution only via Apple frameworks; OSM data under ODbL with attribution |
| Topic/tajweed colour *mechanism* | Topic taxonomy assignments and linguistic datasets — sourced, reviewer-approved |
| Counts as UI pattern | The numbers themselves — derived from Tayiba's manifest, never Golden's (82/160/200+/500+) |

Release gate: no surface ships with copied assets, unlicensed corpus, or
a count the manifest cannot prove. Sample content stays labelled sample
until replaced by licensed, proofread content.

---

## 22. Acceptance checklist (clone definition of done, per surface)

- [ ] Five Golden tabs + Dashboard landing; Quran opens full-screen cover.
- [ ] Cover: Current badge, edit, language, edition line, Continue/Start/
      Add, carousel — original artwork.
- [ ] Reader: printed leaf 1–604, band+Basmala intact pp.1–2, bands
      44/56, sides 14, Option C fit, page number fixed corner, hizb
      auto-hide, auto-hide opt-in off, long-press drag + reset.
- [ ] RTL finger-following turn, cover→title→pages→back cover, zoom/pan,
      ayah tap menu, surah index, khatmah bar, visible clock option.
- [ ] Search overlay: chips, books shelf, juz row, suggestions, grouped
      live results, honest empty.
- [ ] Books/Audio/Alerts/Tools roots match §9–§12 element-for-element;
      every row is a real door or labelled sample/planned.
- [ ] Settings §13 complete with live values; notifications schedule
      natively; Hijri adjust applies everywhere.
- [ ] Athkar hub/search/counter/complete; Khatmah create/special/details/
      daily wird; Qibla loading/failure/picker/satellite compass.
- [ ] No fake downloads, counts, toggles or channels; §19 items absent or
      labelled until captured/licensed.
- [ ] Arabic shaping goldens, RTL mirroring, VoiceOver, 200% text,
      Reduce Motion, offline reader/athkar/downloads — all pass.
- [ ] Licences verified: page SVG, font, translations/tafsir/reciters,
      athkar/hadith corpus, map data. Manifest counts = UI counts.

*End of specification. Companions: `docs/VIDEO-FEATURES.md` (frame audit
+ status), `docs/05-golden-quran-deep-dive.md` (listing study, tickets
GQ-ATH-001…018). Next revision trigger: Mohammed's §20 captures.*
