# Handoff: Athar أثر — Islamic & Quran Companion App

## Overview
Athar (أثر) is a mobile Islamic companion app. It brings together:
- the user's **Athar** app (a lifetime journey of one billion istighfar)
- their **Quran Tayiba** app (a dashboard plus the Mushaf)
- style references from **Five Skies** (a night-sky prayer companion, provided as a screen recording)
- style references from **Golden Quran / المصحف الذهبي** (a classic gold Mushaf reader)

It covers:
- prayer times and a prayer tracker
- the printed and text Mushaf, with a library of tafsir and hadith books
- the istighfar counter, adhkar, tasbih and Qibla
- audio reciters, reminders, a Hijri calendar and Ramadan mode
- zakat and charity, community, a Mosques & Art gallery, and a share studio

It ships with **13 themes**. Five of them are glass/gradient themes. Layouts and navigation can also be swapped.

## About the Design Files
The files in this bundle are **design references created in HTML/React (in-browser Babel)**. They are prototypes that show the intended look and behaviour. They are **not production code**. Recreate them in the target environment:
- **Recommended:** React Native / Expo, or Flutter, for iOS and Android. SwiftUI is fine if the app is iOS-only.
- **Web PWA:** Next.js + Tailwind.

Use the target codebase's own patterns for routing, state, theming and storage. Do not ship the HTML.

To view the prototype, open `Athar App v2.html` from a local static server, e.g. `npx serve .`. It must be served, not opened as `file://`, because the JSX files are loaded over XHR. When the browser is wider than 1120px, the left rail shows presets and themes and the right rail jumps between screens. The Tweaks panel is the in-page design control panel; it is a design tool only and is not part of the product.

## Fidelity
**High-fidelity.** Colours, type, radii, spacing, copy and interactions are final-intent. Recreate them pixel-closely. Two exceptions:
- **Placeholder data:** prayer times, hadith/tafsir text, community posts and stats are sample data.
- **Hero illustrations:** the SVG scenes are stand-ins. Replace them with commissioned vector art at production time.

## Global Structure
- **Phone canvas:** 390×844pt. The status bar zone is 50pt; screen content starts at `paddingTop: 54`.
- **Screen padding:** 16pt horizontal for content and 20pt for titles. Bottom padding is 112pt when the tab bar is visible, so content clears the floating dock.
- **Background:** a `GlassBackdrop` sits behind every non-fullscreen screen.
  - Glass themes: the theme `mesh` gradient, three blurred drifting "orbs" (260px, `blur(70px)`, opacity .35, 18–26s alternate drift), and a geometric pattern overlay at 5–8% opacity.
  - Other themes: `linear-gradient(180deg, bgTop, bg 320px)`.
- **Full-screen routes (no tab bar):** `printed`, `reader`, `tasbih`, `qibla`.

### Navigation variants (`nav`)
| id | Description |
|---|---|
| `skies` (Glass dock) | Floating, `left/right 12`, `bottom 22`, height 66, radius 26, `tabBg` + `backdrop-filter: blur(24px) saturate(1.6)`, 1px `line` border. Each tab shows icon (22) + label (600 10.5px). The active tab sits on a rounded rect (radius 21): `rgba(255,255,255,.12)` on dark themes, `.75` on light. |
| `floating` (Pill) | `left/right 14`, `bottom 24`, height 64, fully rounded. The active tab grows to `flex 1.6`, fills with `soft` and shows its label. |
| `classic` | Edge-to-edge bar with a top border, 22pt bottom safe area, icon 23 + label. |
| `drawer` (Mushaf-first, Golden Quran) | No tab bar. A floating Menu circle and a "Mushaf" CTA pill sit at the bottom-right. The app opens on the Mushaf and everything else lives in the Menu. |

### Tab sets (`tabSet`)
- **athar:** Today · Quran · Athar · Library · More
- **skies:** Today · Prayers · Community · Quran · Charity
- **tayiba:** Home · Books · Audio · Alerts · Tools · Quran

### Presets
A preset is a one-tap combination of settings that reproduces one of the reference apps.

| Preset | theme | home | nav | tabs | art | read |
|---|---|---|---|---|---|---|
| Athar | oasis | hero | floating | athar | svg | printed |
| Five Skies | fiveskies | skies | skies | skies | svg | text |
| Golden Quran | golden | hero | drawer | athar | palace | printed (cream, classic frame) |
| Quran Tayiba | tayiba | dashboard | classic | tayiba | svg | printed (white) |
| Illuminated | illuminated | hero | floating | athar | manuscript | printed |
| Aurora Glass | aurora | skies | skies | athar | svg | printed |

## Screens / Views
Source file names are given in parentheses.

### 1. Today — three layouts (`homeLayout`)
**a) Five Skies (`HomeSkies`, hero.jsx)**
- **Hero:** full-bleed `HeroArt`, 560pt tall.
- **Header row:** "{Current} now" (display font, 22px) on the left. On the right, two 44pt glass circles: a mosque button (with an 8pt gold dot, opens the Mosques & Art gallery) and a menu button.
- **Countdown:** "{Next} in" (display font, 22px). Below it the countdown `H:MM:SS` in display font, weight 300, 76px/1, tabular numerals, with a soft text shadow.
- **Below the countdown:** "Begins at HH:MM" (600 15px), then "Dubai · 8 Rajab 1448" (13px, 80% opacity).
- **Weather pill:** glass, `rgba(255,255,255,.14)`, blur 14, radius 999.
- **Location label:** the mosque/artwork name.
- **Prayer table:** a glass card that overlaps the hero by −70pt. Grid `54px repeat(6,1fr)` with rows Prayer / Time / divider / Sunnah / Fard. The current prayer's column is highlighted with `soft` and rounded ends.
- **Buttons:** two 48pt primary pills, "Find the Qibla" and "Share & Support".
- **Then:** Continue Reading card, Athar mini card, Ayah of the Day card.

**b) Hero (`HomeHero`)**
- 420pt `HeroArt` with the countdown in body font, weight 300, 58px.
- Below it: a 6-column prayer row, a pair of buttons ("Find Qibla" secondary, "Open Mushaf" primary), and the same cards as above.

**c) Dashboard (`HomeDashboard`, Tayiba refined)**
- Header: "السلام عليكم" (Amiri 26, accent), then "Assalamu alaikum" (display 30), then the greeting and date line.
- Next-prayer card: eyebrow, then "{Prayer} {time}" at 40px with the time in accent, plus a compact prayer row.
- Continue Reading card.
- 4-up quick tiles: Qibla, Tasbih, Adhkar, Athar.
- Athar mini card, then Daily Ayah.

### 2. Quran index (`QuranIndex`, screens-home.jsx)
- Title "Quran" with subtitle "Mushaf Madinah · Hafs ʿan ʿAsim".
- Continue card, then a search field (46pt pill, placeholder "Search surah, 2:255 or words").
- 3-way segmented control (Surah / Juz / Bookmarks): 36pt segments, active segment `cardSolid` with a shadow.
- **Surah tab:** rows show a rotated-square number badge (38pt, two overlapping 22pt squares, the second rotated 45°), English name (600 15.5), "{meaning} · {n} ayahs · Meccan/Medinan" (12.5) and the Arabic name (Amiri 700 22, accent).
- **Juz tab:** 5-column grid of square tiles with Arabic-Indic numerals.
- **Bookmarks tab:** list, with an empty state.

### 3. Printed Mushaf — full screen (`PrintedReader`, library.jsx)
- **Page:** a scanned page image (`assets/mushaf/{edition}/{NNN}.png`, 1024×1656 transparent PNG), `object-fit: contain`, over the page-colour background.
- **Frame (`frame`):**
  - `ornate`: 2px gold border, an inner 1px gold line, and a band of the geometric pattern between them (CSS mask, XOR), plus corner ornaments (28pt).
  - `classic`: border and corners, no pattern band.
  - `minimal`: none.
- **Night and Dusk page colours:** the image filter is `invert(1) sepia(.25) brightness(.95)`. Sepia uses `sepia(.6) contrast(1.05)`.
- **Top bar (glass):** paddingTop 50; back button; centre "{Surah} · الجزء {n}" (Amiri 700 18) over "{Edition} · page N of 604" (11px); "Aa" display-settings button.
- **Bottom bar:** floating glass pill, 58pt, left/right 12, bottom 22. Buttons in RTL order: next page, two-page spread toggle, gold "Listen" pill, switch-to-text-mode, previous page.
- **Page scrubber:** RTL, sits above the bottom bar.
- **Gestures:** tapping the page toggles the chrome (bars slide out over .3s). Swiping horizontally more than 50px turns the page: swipe right = next page, as in an RTL book. The turn animation is translateX ±40% + fade over 220ms.
- **Display sheet:** glass bottom sheet with 6 page-colour swatches (42pt circles) and the edition info.

### 4. Text Mushaf + Tafsir (`MushafReader`, reader.jsx)
- **Page layout:**
  - framed page; `Cartouche` surah header (SVG banner, Amiri 700); Basmala
  - Quran text in `'Amiri Quran'` at 25px (adjustable 20–34) / line-height 2.15, justified, RTL
  - rosette `AyahMarker` with Arabic-Indic numerals
- **Mode toggle** at the top: Mushaf / Translation.
  - Translation mode lists each ayah: reference, Arabic, then English.
- **Tapping an ayah:**
  - highlights it (`rgba(176,131,47,.17)`; .22 on dark pages)
  - opens a glass action sheet: Play · Bookmark · Tafsir · Copy · Share
  - bookmarked ayahs show a 2px gold underline
- **Tafsir sheet:** the ayah in a tinted box, the tafsir text, and source chips (Al-Muyassar, Ibn Kathir, Al-Jalalayn, Al-Saʿdi).
- **Listen:**
  - highlights ayahs one after another, 3.2s each
  - mini player shows the ayah number tile, "{Surah} · Ayah n", the reciter and a progress bar
- **Display sheet:** 6 page colours and a text-size slider.

### 5. Library (`LibraryScreen`, library.jsx)
Segmented control: Mushaf / Tafsir / Hadith.
- **Mushaf:**
  - "Reading edition" card: book cover (84pt), name, sub-line, "✓ Verified page images · 604 pages", and a "Read full screen" button.
  - Below it, a 3-column shelf of `BookCover`s, generated with CSS:
    - spine shading, inset gold border, pattern overlay at 30%
    - a central rotated square with the Arabic title
  - Editions: Madinah, Warsh, Qaloon, Tajweed, Indo-Pak and Shamarly. The last three show a download badge and a "Download" state.
- **Tafsir:** 8 books (see data2.jsx `TAFSIR_BOOKS`). Each row has a small cover, Arabic title (Amiri 700 16), English title · author, and either a chevron (downloaded) or a size pill (download). Tapping a downloaded book opens `TafsirBook`: cartouche, then ayah cards with tafsir text.
- **Hadith:**
  - search pill ("Words, or e.g. Bukhari 1"), then a list of 12 collections: English name, count · grade, Arabic name in accent.
  - Tapping a collection opens `HadithBook`:
    - chapter chips
    - hadith cards: "#n · chapter" pill, green "✓ Sahih" grade, Arabic (Amiri 22/1.9), English
    - footer: narrator · reference, bookmark toggle, share

### 6. Athar · Istighfar (`AtharScreen`, screens-tools.jsx)
- Title "Athar" with the accent Arabic "أثر" and a share button (opens Share Studio).
- **Tap ring:** 268pt. An SVG ring with r 112 and stroke 10 shows progress from the previous milestone to the next. The inner disc is `cardSolid` with a pattern. It shows the selected phrase (Amiri 22, accent), the total count (700 44, tabular) and "Tap anywhere on the ring".
- **On each tap:** the count goes up by 1 and a pulse ring animates (scale 1→1.16 and fade, 600ms).
- **Below the ring:** "{n} to the {milestone} milestone".
- **Phrase chips** (nowrap, scrollbar hidden): Astaghfirullah · Astaghfirullah wa atubu ilayh · Rabbi ighfir li.
- Today and Streak cards.
- "Last 7 days" bar chart; today's bar in accent.
- **Milestones rail:** 100, 1K, 10K, 100K, 1M, 10M, 100M, 1B, shown as diamond nodes joined by lines. Completed nodes are filled.

### 7. Prayer Tracker (`PrayersScreen`, features.jsx)
- 7-day strip. Each day shows the weekday letter, the date and a small progress ring (r 8).
- "Today · 8 Rajab 1448" on the left and "n of 5 prayed" on the right.
- Five rows: name + Arabic, time · rakʿah, and a 30pt check circle that fills with accent when checked.
- Stats card: Streak · This week · On time.

### 8. Adhkar (`AdhkarScreen`) and Tasbih (`TasbihScreen`)
**Adhkar**
- Hero ayah 13:28, then a 3×3 grid of category tiles with a pattern background and Arabic glyph + English label.
- Inside a category: dhikr cards. Tapping a card counts up; at the target the card shows "✓ n/n" and dims to 60%.

**Tasbih (full screen)**
- Gradient sky with stars.
- Header: back · "Tasbih" · reset.
- Arabic dhikr (Amiri 44), transliteration (accent), translation.
- 33-bead arc (SVG). Filled beads follow the count.
- Count at 300 88px with a pop animation, and "of 33".
- Tapping anywhere counts. When the target is reached it moves to the next dhikr in the cycle: SubhanAllah 33 → Alhamdulillah 33 → Allahu Akbar 34.
- Page dots, then a skyline at the bottom.

### 9. Qibla (`QiblaScreen`)
- Close button; "Qibla"; "Dubai · toward Makkah, 258° W · 1,174 km".
- **Horizontal compass tape:** 4px per degree, edges fade out with a mask, a gold diamond marks the Qibla bearing.
- **Dial (290pt):** ticks, N/E/S/W letters (N in red #C0392B), and a Kaaba marker on a gold pointer. The centre disc shows the heading in degrees and turns accent-filled when aligned (±3°).
- **Status pill** (nowrap): "Turn left/right · N°" or "You are facing the Qibla".
- **Production:** use the device magnetometer (Expo `Location.watchHeadingAsync` / CoreLocation). The prototype animates a damped spring instead.

### 10. Other screens (features.jsx)
- **Audio:**
  - now-playing card: 150pt disc with a dashed ring that spins while playing, surah name, reciter
  - 32-bar equaliser
  - controls: repeat, prev, play (64pt), next, speed
  - reciters list (7)
- **Reminders:**
  - "Today" card with "+ New Reminder"
  - suggestion chips (dashed accent border)
  - prayer alert toggles (50×30, accent when on)
  - extra toggles: Adhan sound, Jumuʿah, Al-Kahf on Friday, Islamic days, Ayah of the day
- **Calendar:**
  - moon-phase hero (70pt) with the Hijri date
  - month grid with small Hijri numerals; today filled with accent
  - Ramadan Mode toggle
  - "Coming up" events list
- **Zakat & Charity:**
  - country selector
  - 2×2 grid: Zakat, Sadaqah, Zakat al-Fitr, Fidya
  - each opens a list of organisations with "Give ↗" pills and a privacy note
  - Zakat Calculator row (8 steps → result: 2.5% if total ≥ nisab ≈ AED 25,000)
  - full-width "Support Athar" CTA card
- **Community:** filter chips, post cards (avatar initial, handle · time, language tag, title, snippet, replies), and a floating "+ Ask" pill. Arabic posts render RTL in Amiri.
- **Mosques & Art gallery:**
  - horizontal pager of 318×430 cards (radius 28): image, gradient scrim, name in display font 26 and the source/credit line
  - "New" badge; lock badge on premium cards
  - page dots
  - CTA states: "Use on Today" / "Unlock · AED 7.99" / "✓ Showing on Today"
- **Share Studio:**
  - 4:5 card preview: artwork, scrim, inset white frame, Arabic text (Amiri Quran 30) and translation, "أثر · ATHAR" watermark
  - artwork thumbnail strip
  - segmented control: Ayah / Dhikr / Milestone
  - "Share card" button
- **Tools hub (Tayiba):** 3-column grid of 12 tool tiles (48pt rounded icon well in `soft`).
- **Menu / Settings (`MoreScreen`):**
  - Hijri + countdown card
  - groups: Quran services, Prayer, The year · Community, Appearance
  - Appearance includes a theme picker grid and a page-colour picker

## Interactions & Behaviour
- **Press feedback:** `transform: scale(.97)`, 120ms, on all tappables.
- **Screen enter:** opacity 0→1 and translateY 6→0, 300ms ease-out.
- **Sheets:** translateY 30→0 and fade, 280ms `cubic-bezier(.2,.8,.2,1)`. The scrim is `rgba(0,0,0,.3–.35)`.
- **Twinkling stars:** opacity .25↔.95, 3.4s, with random delays.
- **Countdown:** updates every 1s and uses Asia/Dubai time (UTC+4) in the prototype. In production, compute times on device (e.g. the `adhan` library) from the user's location, calculation method and madhab.
- **"Sky by prayer time" (`skyMode: prayer`):** the hero gradient follows the current prayer, with a 1s background transition:

  | Prayer | sky1 | sky2 |
  |---|---|---|
  | fajr | #283070 | #E8928A |
  | dhuhr | #4E9BEA | #CDE6FF |
  | asr | #E2AE5E | #FBE6BC |
  | maghrib | #3D2A6E | #F28B5E |
  | isha | #0A1330 | #2B3B7C |

- **Opening the Mushaf from anywhere:** if `readMode = printed`, it opens the printed reader at the last page; otherwise the text reader.
- **RTL:** all Quran and Arabic blocks use `dir="rtl"`. Page turning is RTL. The UI shell is LTR English for now; a full Arabic RTL UI is a planned next step.
- **Persisted state (localStorage in the prototype → AsyncStorage/MMKV in production):** route, last read page, istighfar count, today's count, bookmarks (format `surah:ayah:page`), and theme settings.

## State Management
- **Settings:** `theme`, `homeLayout` (skies|hero|dashboard), `nav` (skies|floating|classic|drawer), `tabSet` (athar|skies|tayiba), `heroArt` (svg|silhouette|palace|city|dusk|manuscript|pattern), `skyMode` (theme|prayer), `readMode` (printed|text), `edition` (madani|warsh|qaloon|…), `frame` (ornate|classic|minimal), `pageColor` (auto|cream|white|sepia|mint|dusk|night).
- **User data:** `lastRead {page}`, `istighfar {total, today, streak, history[7]}`, `bookmarks[]`, `prayerLog {date: prayerId[]}`, `adhkarCounts`, `reminders`, `unlockedArt[]`.
- **Data sources to wire in:**
  - **Mushaf page images:** Quran.com Android data CDN or the KFGQPC page set (604 pages per riwayah, downloaded per edition).
  - **Text:** Uthmani text via the KFGQPC Uthmanic Hafs font (as the Tayiba app already uses).
  - **Tafsir/translations:** quran.com API v4 or a bundled SQLite.
  - **Hadith:** sunnah.com API or a bundled DB.
  - **Audio:** everyayah.com / quranicaudio (per-ayah MP3 timing).
  - **Prayer times:** the `adhan` library.

## Design Tokens
### Theme token schema
Every theme defines these tokens:
- **Surfaces:** `bg`, `bgTop`, `card`, `cardSolid`, `line`
- **Text:** `ink`, `ink2`
- **Accent:** `accent`, `accentInk`, `soft`
- **Buttons:** `cta`, `ctaInk`, `cta2`, `cta2Ink`
- **Hero:** `title`, `sky1`, `sky2`, `silhouette`, `glow`
- **Fonts:** `display`, `displayWeight`, `body`
- **Shape:** `radius`, `tabBg`
- **Flags and extras:** `dark`, `stars`, `glass`, `mesh`, `pattern`, `pageAuto`

### Themes (key values)
| Theme | bg | card | ink / ink2 | accent | cta | display font | radius |
|---|---|---|---|---|---|---|---|
| Night Sky | #0A1122 | rgba(24,34,62,.78) | #F3EFE6 / #95A1B9 | #E2B24A | #E2B24A | Newsreader 500 | 20 |
| Five Skies | #1A2150 | rgba(52,62,120,.55) | #F5F3EE / #A6ACD0 | #EFC873 | #EFC873 (ink #1A1A2E) | Newsreader 400 | 22 |
| Golden Mushaf | #F7F1E4 | #FFFCF5 | #241C0F / #7D6E53 | #A8772A | #A8772A | Amiri 700 | 14 |
| Athar Oasis | #F2E9D2 | #FBF6E8 | #1F2A1E / #6F6A55 | #1E8B53 | #3A2806 (ink #FFF6E0) | Sora 700 | 22 |
| Tayiba Refined | #F3F2EE | #FFFFFF | #141311 / #6F6A60 | #8B5A14 | #8B5A14 | DM Sans 700 | 26 |
| Illuminated | #0E1A3A | rgba(22,40,86,.82) | #F4EAD2 / #B5A985 | #D9B25F | #D9B25F | Amiri 700 | 16 |
| Andalus | #F4EFE5 | #FFFDF8 | #14231E / #5F6B64 | #0F6B57 | #0F6B57 | Newsreader 600 | 18 |
| ✦ Aurora Glass | #0A1630 | rgba(255,255,255,.09) | #F2F6FF / #AAB7D8 | #7EE6CF | gradient #8DF2DA→#9DB4FF→#C59BFF | Newsreader 400 | 24 |
| ✦ Rose Dusk Glass | #F6E9EE | rgba(255,255,255,.5) | #2B1A2A / #7A6175 | #B24D7E | gradient #D0627F→#8E5BC9 | Newsreader 500 | 24 |
| ✦ Emerald Glass | #06221D | rgba(255,255,255,.08) | #F3EEDD / #9FB8AC | #E6C36A | gradient #F5DD92→#C9963B | Amiri 700 | 22 |
| ✦ Sapphire Glass | #E8F0FB | rgba(255,255,255,.52) | #0F1B33 / #5B6A88 | #2A5BD7 | gradient #3A7BF2→#5B4BD8 | DM Sans 700 | 24 |
| ✦ Fajr Glow | #FDF1E4 | rgba(255,255,255,.5) | #2A1A10 / #80634F | #C2611F | gradient #F2A34E→#D9546A | Newsreader 500 | 24 |

Full values, including each glass theme's `mesh` radial-gradient stack, are in `app/data.jsx` (the first 4 themes) and `app/data2.jsx` (the rest).

### Glass card recipe
- background `linear-gradient(145deg, rgba(255,255,255,.13 dark | .72 light), card)`
- `backdrop-filter: blur(22px) saturate(1.6)`
- border 1px `line`
- shadow `inset 0 1px 0 rgba(255,255,255,.18 dark | .9 light), 0 12px 32px -18px rgba(0,0,0,.6 dark) | rgba(80,40,90,.28 light)`
- **Primary glass button:** gradient `cta`, shadow `0 10px 24px -12px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.35)`.
- **Non-glass card shadow (light themes):** `0 1px 2px rgba(60,40,0,.04), 0 8px 24px -14px rgba(60,40,0,.18)`.

### Mushaf page colours
| Name | bg | ink | frame |
|---|---|---|---|
| Cream | #FBF5E6 | #1B160E | #B0832F |
| White | #FFFFFF | #111111 | #9A6A1E |
| Sepia | #F0E2C2 | #3A2A12 | #8E6420 |
| Mint | #E8F0E3 | #17251A | #3F7F52 |
| Dusk | #1D2433 | #E9E4D8 | #C9A55A |
| Night | #060606 | #E4DFD3 | #B89650 |

### Typography
- **Body:** Manrope or DM Sans, depending on theme.
- **Display:** Newsreader / Amiri / Sora / DM Sans.
- **Arabic UI:** Amiri 400/700.
- **Quran text:** Amiri Quran in the prototype. Production must use **KFGQPC Uthmanic Script Hafs** (and the matching fonts per riwayah).
- **Scale:**

  | Use | Size |
  |---|---|
  | Screen title | display 32/1.1 |
  | Hero countdown | 76 (skies) / 58 |
  | Large counters | 44–88, weight 300–700, tabular numerals |
  | Card title | 15–20 |
  | Body | 14–15/1.5 |
  | Meta | 12–13 |
  | Eyebrow | 600 11px, letter-spacing .12em, uppercase |

### Spacing and radii
- **Spacing:** 4-pt base. Common values: 6, 8, 10, 12, 14, 16, 18, 20, 22.
- **Radii:**
  - cards: theme radius (14–26)
  - pills: 999
  - tiles: radius × .8
  - book covers: 4/8 (spine side / page side)
  - sheets: 26–28
- **Hit targets:** ≥ 40pt; 44–48pt for primary actions.

### Icons
A custom 24-grid stroke set (1.7 stroke, round caps and joins); path data is in `ICON_PATHS` in `app/data.jsx` and `app/data2.jsx`. It can be swapped for Phosphor or Lucide equivalents.

### Geometric patterns
SVG data-URI tiles generated by `patternURI(color, opacity, kind)` in `app/ui.jsx`:
- `star8`: eight-point star with overlapping squares, 56px tile
- `hex`: six-point girih, 60×52 tile
- `arabesque`: interlocking circles, 48px tile
- `zellige`: four-point star with corner squares, 40px tile

## Assets
| Path | What | Source / licence |
|---|---|---|
| `assets/mushaf/madani/{001,002,003,004,050,077,106,293,294,440,562,604}.png` | Madinah Mushaf page scans (Hafs), 1024w | android.quran.com data CDN (King Fahd Complex pages). For production, download the full 604-page set per edition and confirm licence terms with KFGQPC / Quran.com. |
| `assets/mushaf/warsh/001.png`, `assets/mushaf/qaloon/001.png` | Warsh and Qaloon page 1 | same CDN |
| `assets/art/mosque-silhouette.jpg` | Crescent-night flat illustration | Pixabay (free licence) |
| `assets/art/mosque-city-night.jpg` | Night city, crescent and mosques (AI illustration) | Pixabay |
| `assets/art/ramadan-moon.jpg` | Full-moon dome silhouettes | PxHere (CC0) |
| `assets/art/mosque-starry.jpg` | Lantern-lit mosque painting (AI) | Easy-Peasy.AI gallery. **Verify the licence before release.** |
| `assets/art/met-quran-manuscript.jpg` | Illuminated Qur'an folio | The Metropolitan Museum of Art (Open Access, CC0) |
| Hero scenes `SceneFS` / `Skyline` | Inline SVG illustration | Drawn in the prototype; replace with commissioned vector art |
| Fonts | Amiri, Amiri Quran, Manrope, DM Sans, Newsreader, Sora | Google Fonts (OFL) |

## Files
- `Athar App v2.html`: entry point. Holds the app shell, routing, phone frame, side rails, Tweaks panel and presets.
- `app/data.jsx`: base themes, page colours, prayer data, surahs, sample text pages, adhkar, tasbih, icons.
- `app/data2.jsx`: additional themes (including glass), prayer-time skies, artwork registry, printed editions, tafsir/hadith books, reciters, tab sets, presets.
- `app/ui.jsx`: primitives: `Card`, `Btn`, `IconBtn`, `Eyebrow`, `ScreenTitle`, `Stars`, `Skyline`, `AyahMarker`, `Cartouche`, `Corner`, `patternURI`.
- `app/hero.jsx`: `HeroArt`, `SceneFS`, `HomeSkies`, `PrayerTableFS`, `GlassBackdrop`, `TabBar2`, `GlassCircle`.
- `app/screens-home.jsx`: `HomeHero`, `HomeDashboard`, `QuranIndex`, `AdhkarScreen`, `MoreScreen`, `ContinueCard`, `DailyAyah`.
- `app/reader.jsx`: `MushafReader` (text Mushaf, tafsir, audio highlight, display sheet).
- `app/library.jsx`: `LibraryScreen`, `BookCover`, `HadithBook`, `TafsirBook`, `PrintedReader`.
- `app/screens-tools.jsx`: `AtharScreen`, `TasbihScreen`, `QiblaScreen`.
- `app/features.jsx`: `PrayersScreen`, `CommunityScreen`, `CharityScreen` + `ZakatCalc`, `GalleryScreen`, `AudioScreen`, `RemindersScreen`, `CalendarScreen`, `ShareStudio`, `ToolsScreen`.
- `tweaks_panel.jsx`: prototype-only design control panel. **Do not port.**

## Known Gaps / Next Steps
- A full Arabic RTL UI shell, with a language toggle.
- Ayah-level hit-testing on printed pages, using Quran.com's ayah coordinate data, so tafsir and bookmarks work from the scanned page as well.
- A full-screen audio player with per-ayah sync and repeat ranges.
- Commissioned original Islamic artwork to replace the stock and AI images.
- Downloads for the Tajweed, Indo-Pak and Shamarly editions.
