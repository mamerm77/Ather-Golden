# VIDEO-FEATURES — Golden Quran screen-recording audit

**Source video:** Mohammed's Golden Quran screen recording, 2026-12-15
(`cc758a15…c26.mp4`, 4:38, 384×832, 30fps). Frames extracted at 1 frame / 2s
(139 frames, `/tmp/gq/f0001–f0139.jpg` during the audit; timestamps below are
mm:ss from the recording start). The last ~6s (4:32–4:38) are the screen
recorder app, not Golden Quran, and are excluded.

**Originality boundary:** behaviour, layout language and feature scope only.
No Golden Quran name, artwork, text corpus, reciter audio or catalogue data
is copied; everything below is implemented with original/licensed content or
labelled as a gap.

**Status legend**

| Mark | Meaning |
|---|---|
| ✅ | Implemented and reachable in that surface |
| 🟡 | Partial: screen/flow exists, content is a labelled sample or a subset |
| ⛔ | Missing / placeholder — no honest screen yet |
| ❓ | Not observed in the video; not claimed either way |

Preview = `react-native/` web preview. Native = SwiftUI iOS + Compose
Android (structurally verified on the Linux build machine; neither platform
is compile-verified here — iOS needs Mac/Xcode, Android needs Android
Studio/JDK17+SDK35).

---

## 1. Shell and chrome

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 1.1 | Floating pill tab bar: Books · Audio · Alerts · Tools · Quran (Quran rightmost), white capsule, selected tab highlighted (0:06, throughout) | ✅ | ✅ | — |
| 1.2 | Top chrome: gear + search pill (left), share + switch-copy pill (right) on tab roots; back pill on sub-screens (0:06, 1:04) | ✅ | ✅ | Share sends a generic preview message in preview; native shares the current item |
| 1.3 | Light grey ground, white rounded cards, black bold titles, brown/bronze primary, cream only for the Mushaf page | ✅ | ✅ | — |
| 1.4 | Selecting Quran presents the physical book (cover full-screen, no tab bar) | ✅ | ✅ | — |

## 2. Mushaf reader and cover

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 2.1 | Full-bleed cream printed page, 15-line Madinah layout, ornate surah band + Basmala on its own line (0:14–0:18, 3:18) | ✅ 604 vector SVG pages (Tayiba/KFQC Hafs) with ayah tap polygons; text fallback labelled not-the-printed-page | ✅ same SVG leaf | SVG/KFQC licence terms still to verify before release |
| 2.2 | Top pills: bookmark + Juz' n · grid (index) · surah name; foot pill: hizb fraction (Quarter/Half of Hizb), page number (0:00, 0:12, 3:26) | ✅ | ✅ | — |
| 2.3 | RTL page turn like a physical book: finger-following turn, next page peeking at the edge, cover → title leaf → pages → back cover (0:26–0:30, 3:20–3:26) | ✅ | ✅ | — |
| 2.4 | Pinch zoom / pan / double-tap on the page; turn gesture only at zoom 1 | ✅ | ✅ | — |
| 2.5 | Ayah tap → ayah menu (play, bookmark, share…) | ✅ | ✅ | Menu depth (tafsir/translation/word tools) is 🟡 sample |
| 2.6 | Page recitation play/pause from the reader toolbar | 🟡 sample ayah audio stream | 🟡 | Licensed full-Mushaf reciter audio + ayah highlighting |
| 2.7 | Cover screen: navy/gold cover, "Current" badge, edit pencil, language pill, edition name (Hafs, second Madinah print 2001/1422H), Continue reading, Start from Al-Fatihah, + Add a new Quran Copy, copy carousel dots (0:20–0:22) | 🟡 photoreal cover (2 editions), Continue/Start/Add copy in Books; no edit-pencil or language pill on the cover itself | 🟡 | Cover edit (rename/copy options) and on-cover language switch |
| 2.8 | Khatmah bar overlay in reader (progress % + wird) while reciting a khatmah (3:18) | ✅ progress % + wird number/range + rule, pointer-transparent below top pills, Appearance transparency applied, absent with no khatmah | ✅ both (pointer-transparent, transparency pref applied; Android uses its existing khatmahActive flag) | — |
| 2.9 | Side thumb/index tab on the page edge while turning (3:22–3:26) | 🟡 page-edge stack exists; no scrub thumb | 🟡 | Edge scrub thumb with page/juz tooltip |
| 2.10 | Visible clock while reading; vertical page scrolling option; landscape single-large-font vs two side-by-side pages; touch in landscape; resume-from-ayah-beginning and return-to-Mushaf while listening (1:18) | 🟡 visible-clock toggle works (clock pill in reader, ticks); existing translation/transliteration/word-by-word/auto-scroll/keep-screen-on kept | 🟡 visible clock both | Vertical scrolling + landscape spread/touch + listening resume remain labelled gaps — no fake toggles |

## 3. Search (0:02, 1:54)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 3.1 | Search overlay: "Search: Page, Surah, Reciter, etc." with filter chips All · Surah · Quran Text · Arabic Quran Topics · … | ✅ Page/Surah/Ayah/Reciter modes + chips | ✅ | — |
| 3.2 | Books shelf inside search with download badges | 🟡 suggested shelf with dismiss + save-to-list (labelled not downloaded); no download badges | 🟡 dismiss + save-to-list both, labelled not downloaded | Real download state per licensed book |
| 3.3 | Juz' chip row (Juz' 16–19…) jumping into the Mushaf | ✅ all 30 | ✅ | — |
| 3.4 | Suggestions: surah cards (Al-Baqarah, As-Sajdah, Ad-Dukhan, Al-Muzzammil, An-Naba') + Ayat Al-Kursi card | ✅ surah list + Ayat Al-Kursi | ✅ | Suggestion ranking is static |
| 3.5 | Ayah full-text search (Arabic or English) | ✅ (Tayiba merge, beyond the video) | ✅ | Offline index in native |
| 3.6 | Arabic Quran Topics index | 🟡 10 sample topics | 🟡 | Sourced, review-badged topic index |

## 4. Tools tab (0:06, 2:58, 3:32–3:48)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 4.1 | "Muslim Tools" — Today's Worship: Athkar card (due set, progress ring) + Khatmah card (Start one / Resume, day + page progress) | ✅ due set computed from prayer times; khatmah page progress | ✅ | — |
| 4.2 | Hijri date + prayer strip Fajr · Sunrise · Dhuhr · Asr · Maghrib · Isha, "After …" countdown; times show `--:--` until location is set | 🟡 Dubai live times (saved times labelled after fetch failure), Sunrise marked boundary, next prayer shown; no `--:--` no-location state | 🟡 | Real location permission flow + honest no-location state |
| 4.3 | Qibla & Mosques row ("Find your Qibla orientation") | ✅ | ✅ | See §8 |
| 4.4 | Statistics cards: Reading (average daily pages), Athkar (dhikr/day), Misbaha (tasbeeh/day), weekly bar chart, "Nothing recorded this week" (3:34–3:38) | ✅ weekly pages bars + totals + daily averages (pages/athkar/misbaha) from local reading log + daily counts; honest "Nothing recorded this week" | ✅ both (daily athkar/misbaha recording starts with this build) | — (descriptive only, no streaks/leaderboards) |
| 4.5 | Explore tiles: Misbaha, Islamic (Names·Rabbana·Hadith), Ramadan countdown ("Ramadan begins in 55 days") | ✅ countdown computed to expected 8 Feb 2027, labelled moon-sighting dependent | ✅ | — |
| 4.6 | Athkar card state after completion: check + "Read 500+ Athkar / Evening Athkar at Asr" (2:58) | 🟡 due set + progress bar; no 500+ count claim (content is a sample) | 🟡 | Full sourced athkar corpus |

## 5. Settings (1:12–1:52)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 5.1 | Settings sheet sections: Account & Sync (On) · Mushaf (Appearance, Reading) · Reminders & Progress (Notifications "10 on", Progress Levels "As it changes") · General (Language, Hijri Date, Storage & Downloads) · Support (Contact Us, Share the app, Follow Us, Credits) | 🟡 all rows exist incl. Progress Levels (descriptive, from local record), Contact/Follow honest screens, Credits, working Share; Notifications row shows live "N on"; Account & Sync is a toggle only | 🟡 all rows/screens both; account sync still guest-first | Real account sync; published contact/follow channels |
| 5.2 | Appearance: page colour swatches (cream/green/blue/pink/black), dark mode auto-by-device toggle | 🟡 colour + themes; no auto-dark toggle | 🟡 | Auto dark mode |
| 5.3 | Font Size slider applying to Notifications/Tafsir/Translations/info cards | 🟡 Mushaf font size A−/A+ | 🟡 | App-wide text size |
| 5.4 | Tajweed colours toggle; Colour verses by topic | ✅ toggles (topic markers) | 🟡 | Real tajweed/topic colouring of the page |
| 5.5 | Player & Khatmah bar transparency / auto-hide slider (60%) | 🟡 transparency chips now apply to the reader khatmah bar/clock (2.8); no auto-hide | 🟡 transparency applies to khatmah bar/clock both; no auto-hide | Auto-hide behaviour |
| 5.6 | Reading toggles (see 2.10) | 🟡 visible clock added to existing working toggles | 🟡 visible clock both | Vertical scroll / landscape (see 2.10) |
| 5.7 | Notifications toggles: long-time-since-recited, weekly reading summary, daily khatmah reminder, prayer times, athkar & dhikr, dhikr, Islamic events, Mon/Thu fasting (off), White Days fasting (off) (1:22) | ✅ full toggle set persisted (fasting pair off by default) + existing hadith/Ramadan kept; settings row count updates; labelled: real scheduling is native, preview sends nothing | 🟡 full set + "N on" both, fasting pair off; scheduling labelled (iOS prayer alerts only, Android scheduling planned) | Native scheduling for each kind |
| 5.8 | Language list: العربية, English, Indonesia, हिन्दी, اردو, Türkçe, Shqip, Français, Deutsch, Azərbaycanca, বাংলা, کوردی, 简体中文, Pulaar… (1:30) | 🟡 few language chips, UI not localised | 🟡 | Localisation framework + RTL QA per language |
| 5.9 | Hijri Date manual adjustment slider (1:34) | ✅ ±day chips | ✅ | — |
| 5.10 | Storage & Downloads: Manage downloaded audio files, Books storage management (1:36) | 🟡 row with offline copy count only | 🟡 | Download manager (audio + books) |
| 5.11 | Credits: "Transliteration: Quran.com (Quran Foundation)"; Follow Us: Facebook, X (1:44–1:46) | ✅ Credits screen with real attributions (KFQC/quran-ws SVG, KFGQPC font, Quran.com QPC Hafs text fallback — not transliteration, AlQuran Cloud, islamic.network sample audio, Aladhan, OSM/Overpass ODbL; licence-verify flags kept); Follow honest empty state, no invented accounts | ✅ Credits + honest Follow both | Licence verification; published channels |

## 6. Athkar (2:04–2:58)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 6.1 | Athkar hub: search by name of Dhikr or Dua; Morning (24), Evening, Sleep, After prayer, Awrad (189 duas) cards | 🟡 name search across sets (Arabic diacritic-insensitive, translation, source; result opens counter at phrase); sample items (Morning 4, Evening 3, Sleep 3, After Salah 4, Awrad 3) | 🟡 name search both; sample corpus | Full sourced corpus with counts |
| 6.2 | Favourites (starred chapters, Arabic and English titles) | ✅ user starring persisted (hub search + counter), Favourites derived from stars, honest empty state | ✅ starring persisted both, derived Favourites, honest empty state | — |
| 6.3 | Long Hisn al-Muslim chapter list (waking, leaving home, adhan, funeral, visiting sick, Day of Arafat…) | 🟡 16 chapter titles listed (of 132) | 🟡 | Licensed full 132 chapters |
| 6.4 | Counter screen: Arabic + English translation + source/grading, item progress (1/24), big count button with per-item target, bell/star/menu, share | ✅ counter, progress, translation, source, working star; 🟡 bell/menu | ✅ star both | Reminder/menu actions |
| 6.5 | "Wird complete" green check + Done (2:54) | ✅ | ✅ | — |

## 7. Khatmah (3:00–3:32)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 7.1 | Add New Khatmah: name (Khatmah – Rajab 1448), duration select | ✅ | ✅ | — |
| 7.2 | Special Khatmah durations: no set days, 7 Days Companions', 3/6/10/14/15/21/29 Days Special with per-day descriptions | 🟡 duration + special-intention chips, not the video's named plans | 🟡 | Named special plans with wird splits |
| 7.3 | Preferred reminder time: Specific time / Related to prayer, 4:00 PM picker | 🟡 reminder chips; no time picker/scheduling | 🟡 | Time picker + native reminder |
| 7.4 | Continuous Khatmah toggle with explanation | ✅ | ✅ | — |
| 7.5 | Current khatmah card + Details: % ring, Wird Number 1 (Al-Fatihah–Tawbah 1–129), Continue Reciting, Mark this wird done, Add pages I've read, Restart Khatmah | ✅ continue/mark/add pages/restart; 🟡 wird range label | ✅ | — |
| 7.6 | Daily Wird list with dates (Wird 1 today, Wird 2 Wed 18 Dec…) | ✅ dated list in Khatmah details (date, page range, done/current/upcoming from real plan, today marked; current opens reader at wird start) | ✅ both (current wird opens reader at wird start) | — |
| 7.7 | Continue Reciting opens reader at the wird start | ✅ opens at khatmah page | ✅ | — |

## 8. Qibla & Mosques (3:40–4:30)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 8.1 | Loading state "Find your Qibla orientation"; failure state "Still looking for your location" with Try Again / Choose your location | 🟡 city chips (Dubai/Abu Dhabi/Sharjah); location permission labelled native-only | 🟡 | Real geolocation + failure states |
| 8.2 | Location On Map: search a city, draggable map pin, reverse-geocoded place label + coordinates, Save | ⛔ | ❓ | Map location picker |
| 8.3 | Satellite map with compass ring (heading 100°, Qibla 260°, 1527 km), mosque pins + name label, "195 mosques nearby", Apple Maps attribution | 🟡 drawn satellite-style preview map + compass + sample mosque list; Nearby (OSM) is a separate real door | 🟡 | Real map tiles/satellite, live heading, mosque count from OSM |
| 8.4 | Qibla bearing/distance from current location | 🟡 fixed per-city bearing | 🟡 | Computed from device location |

## 9. Alerts (0:36–0:50, 4:30)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 9.1 | Notifications feed: long Arabic hadith cards with narrator chain, explanation, source link (dorar.net), date, Share / Open | 🟡 5 sample hadith, Arabic + translation + source + grade, Share/Open/Mark read; no explanation text or source links | 🟡 | Licensed hadith corpus with explanations + source links; daily delivery |

## 10. Audio — My Media Library (0:50–1:02)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 10.1 | Search the audio library | ✅ in-Audio search filters reciters/sections, honest empty state | ✅ both | — |
| 10.2 | My generations: "Turn verses and their recitation into a video to share" + Create your first video | ⛔ (registry: Share ayah video, placeholder) | ⛔ | Ayah-video creator (licensed audio/artwork) |
| 10.3 | My Playlists | ✅ create/delete/play sample | ✅ | Add-from-reader, repeat ranges |
| 10.4 | Suggested / Murattal / Mujawwad / Hadr / Learning / Translated recitation sections with reciter rows, avatars, "+N more" | 🟡 same sections, sample reciters, sample-ayah streaming; translated rows are labels, not translated audio | 🟡 | Licensed reciter catalogue (200+ claim needs manifest), translated recitation, downloads |

## 11. Books Library (1:04–1:10)

| # | Video feature / behaviour | Preview | Native | Gap / next |
|---|---|---|---|---|
| 11.1 | My Quran Copies + Change; current copy marked | ✅ copies shelf, add copy, cover editions | ✅ | — |
| 11.2 | Downloaded Books (English Translations; البلاغة) | 🟡 downloaded Mushaf copies only | 🟡 | Downloaded books management (5.10) |
| 11.3 | Suggested for you with download + dismiss (×) | 🟡 dismiss (×) persisted + save-to-list persisted, labelled "not downloaded" — no fake downloads | 🟡 dismiss + save both, no fake downloads | Real downloads with licensed books |
| 11.4 | Book categories with counts: Quran prints (5), Arabic Tafsir (82), Translations (160), Hadith, Causes of Revelation, Meanings of Words, Grammar (I'rab), Morphology (Sarf), Balaghah | 🟡 same 9 categories, preview counts (12/18/42/24/6/9/7/5/4), sample shelf per category | 🟡 | Licensed catalogue; counts must come from the licensed manifest, never marketing numbers |

---

## 12. Registry (144) + Tayiba reachability audit — 2026-12-15

Registry: `native/shared/feature-registry.csv` — 144 features, 16 source
apps (ATHAR + 15), status 13 working · 66 ui · 65 placeholder, placement
Home 33 · Quran 35 · Dhikr 16 · Prayer 18 · Me 18 · Contextual 24,
`production_visible` 80 true / 64 false. Placement is not completion.

### Found

- Preview: 58 routes in `App.tsx`, **56 reachable** from the five tab roots.
  Orphaned: `Me` (and with it the `LookFeel` alias, whose only door was in
  Me). `ReciterList` (Tayiba reciters) was dead code — exported, commented
  "used by Books/Audio doors", used by none. `Misbaha` route had no
  `CANONICAL_TAB` entry (fell back to the current tab). The Quran hub
  component in `Quran.tsx` is unrouted by design (route `Quran` is the
  Mushaf reader; its doors are duplicated in Books/Search) — left as is.
- Most of the 144 were reachable only through the internal-QA Feature
  Index, not product navigation.
- Native iOS: Golden shell (5 tabs) → Tools/Books hubs → ATHAR hubs
  (Home/Prayer/Dhikr/Me/Quran) + `TayibaToolsSection` in Tools and Books;
  144 in the internal QA index behind Me. No orphaned Tayiba view found.
- Native Android: 80 destination keys, all with doors except two aliases
  (`dailyAyah`, `readerSettings`) whose screens are reachable as
  `dailyArchive` / `studyReader`. `MoreToolsScreen` + search + internal QA
  (debug) cover the registry. Android files were being edited concurrently
  during this audit and were not touched.

### Implemented in this audit (preview; Golden flow unchanged)

- **All Features directory** (`Directory` route, doors in Tools → More and
  Books): Tayiba section (16 doors) + all 144 registry features grouped by
  placement, searchable, status-filterable. 95 open the real screen where
  the feature lives; 49 with no honest screen open a labelled
  "STATUS & PLAN — NO SCREEN YET, NOTHING FAKED" screen. Data:
  `react-native/src/data/featureDoors.ts` (generated from the registry CSV).
- **Me door** in Tools → More (also makes `LookFeel` reachable).
- **Reciters screen** (`Reciters` route wrapping `ReciterList`), doors in
  Audio, Books and the Directory.
- **`Misbaha` canonical tab** fixed to Tools.
- Regression test `react-native/src/data/featureDoors.test.mjs`:
  144/unique/status-counts, CSV parity, every door resolves to a routed
  canonical-tab screen, Directory/Me/Reciters doors exist.
  `node --test src/data/featureDoors.test.mjs src/components/zoomMath.test.mjs`
  → 16/16 pass. Route-graph audit after the change: **60/60 routes
  reachable, 0 doors to unknown routes.**

### Remaining gaps (honest list)

- 49 registry features have no screen yet (status-only in the Directory):
  Legacy letters, Car mode, Majlis QR gather, Root Galaxy, Recitation
  coach, Guide (scripted), AI assistant (guardrailed), Widgets & Live
  Activities, Share wird card, Group khatmah, Past-days archive, Friday
  Jumu'ah card, Favourite widget rotation, Ney/oud sounds, AI hifz mistake
  detection, Teacher sharing, Dreams (gated), Community circles, Apple
  Watch, Jumu'ah eve, Visual Quran, QuranTV / Live, Engagement & gift
  pool, Touch Cloth, Greeting cards, Widget designer, Mutashabihat, Share
  ayah video, Hajj/Umrah guide, Bangla depth, Nurani edition, Missed rakah
  guide, Imam Live scholar Q&A, Bahasa depth, 3D island journey, Journal,
  Dua wall, Family Circle, Schools, Widgets (ATHAR), Share cards hide
  counts, Masjid mode, Onboarding. Several are deliberately gated
  (Dreams, Imam Live, AI hifz) or native-only (Widgets, Watch, Car mode)
  and must stay absent from native production navigation until working,
  licensed and reviewed.
- Video gaps ⛔ above: map location picker (8.2), ayah-video creator
  (10.2). Partial 🟡: vertical-scroll/landscape Reading behaviour
  (2.10/5.6), notification scheduling beyond iOS prayer alerts (5.7),
  real book/audio downloads (3.2/11.3/5.10), published contact/follow
  channels and account sync (5.1/5.11).
- Content depth 🟡 everywhere the video shows a full corpus: athkar/Hisn,
  hadith explanations, books catalogue, reciters, languages, topics.
  Counts in the preview are preview sizes and are labelled as such.
- Licences to verify before release: quran-ws/KFQC SVG artwork, KFGQPC
  font EULA, OSM ODbL attribution, translation/tafsir/reciter rights.

---

## 13. Enhancement batch — 2026-12-15 (this commit)

Built locally (not pushed) from the named gaps above, all three
surfaces: reader khatmah bar (2.8), dated daily-wird list (7.6),
Progress Levels / Credits / Share / honest Contact+Follow and the
full notification toggle set with live "N on" (5.1/5.7/5.11), athkar
name search + persisted starring + derived Favourites
(6.1/6.2/6.4), in-library audio search (10.1), suggested-books
dismiss/save honestly labelled not-downloaded (11.3/3.2), weekly
statistics bars + daily averages from real local records with an
honest empty state (4.4), and the visible-clock Reading toggle
(2.10/5.6). Pure logic + tests: `react-native/src/data/batchLogic.ts`
/ `batchLogic.test.mjs` (wird dates/states, notification
defaults/count, athkar search/favourites, audio filter, weekly
stats, progress levels). Preview verified: `tsc --noEmit`, node
tests, `expo export --platform web`. Native Swift/Kotlin are
structurally checked only — not compile-verified on this machine.
Credits note: Quran.com is used for QPC Hafs page **text** fallback,
not transliteration (verified in `mushafPage.ts`); the recording's
transliteration credit is not claimed.
