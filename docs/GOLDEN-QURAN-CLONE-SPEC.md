# GOLDEN-QURAN-CLONE-SPEC — exhaustive behaviour & design specification

**Product:** Quran Tayiba (ATHAR Golden codebase) — an original app that
reproduces the *behaviour, layout language and feature scope* Mohammed
directed us to match from his installed Golden Quran, with original
branding/artwork and licensed-or-labelled content only.
**Prepared:** 15 December 2026 (Asia/Dubai), for Mohammed and the
implementing developers. **Updated:** 15 December 2026 with Mohammed's
**Video 1** (197 s) — reader, Explore Mode, bookmark toasts, index,
copies carousel and Add-copy flow, §0.5 — and Mohammed's **Video 2**
(353 s) — Explore two-page spreads, reader view modes, vertical scroll,
zoom/tajweed zoom, Listen/Watch player, reciters, playlists, Books,
Media Library, Notifications hadith actions and Tools, §0.6 — and **Video 3** (561 s)
— Misbaha/competition/statistics/wird, Islamic Calendar, Progress
Levels (75 badges), Names of Allah, Zakat, Ramadan Make-up, Qaida
Nooraniyah and Quran for Kids, §0.7 — and **Video 4** (474.7 s)
— Tools/Athkar/Awrad, Khatmah, Index, Qibla & Mosques, Statistics/
Smart Reminders, Explore and Misbaha, §0.8 — plus a **Video 5 map
addendum** (parent-supplied Qibla & Mosques discovery detail, §0.9;
provenance labelled there) — and the **final Video 6** (722 s)
— Media Library recitation-video creator, search/download depth,
Settings/Appearance/Language/Storage, share sheet, and the Arabic
Books library, §0.10 — plus a **parent-supplied settings scope**
[S-P] to implement (§0.11; explicitly not frame-verified).
**Status:** specification, not a
claim of completion. The gap matrix in §18 states what is actually built.

## 0. Evidence, method and how to read this document

### 0.1 Sources

| Source | What it evidences | Limits |
|---|---|---|
| Mohammed's Golden Quran screen recording, 277 s (4:37), 384×832, frames `/tmp/gq2/f001–f069.jpg` at ≈4 s intervals (f069 ≈4:32 is the screen-recorder app, excluded) | Every screen, element and state tagged **[V]** below, cited as `f### ~m:ss` | A 4 s sampling misses taps, menus that open and close between frames, and any screen never visited. Frame times are approximate (±4 s). |
| **Mohammed's Video 1, 197 s (3:17), 2026-12-15** | Every screen, element and state tagged **[V1]** below, cited by elapsed seconds (`V1 34–78 s`); full timeline in §0.5 | Only what the timeline shows is observed. Labels read uncertainly are kept uncertain (`play?`, `Warsh?`, truncated copy names) and must not be expanded by guesswork. **Privacy: any notifications visible in Video 1 are excluded from this evidence — not transcribed, not described, and not used for any specification point.** |
| **Mohammed's Video 2, 353 s (5:53), 2026-12-15** | Every screen, element and state tagged **[V2]** below; timed segments cited by elapsed seconds (`V2 21–45 s`), later segments cited in observed order where no exact timestamp was supplied; full timeline in §0.6 | Only the named screens/controls are observed. Exact timestamps are known only for 21–45 s, 48–57 s and 75–96 s; do not invent times for the remaining segments. **Privacy: personal/system notifications are excluded from this evidence — not transcribed, not described, and not used for any specification point. The app's own Notifications hadith feed (§11) is product UI and is specified.** |
| **Mohammed's Video 3, 561 s (9:21), 2026-12-15** | Every screen, element and state tagged **[V3]** below; full timeline in §0.7 (frames at 1/5 s + targeted 1 s frames, timestamps ±5 s) | **Privacy: competition participants' names, share-sheet contacts and personal/system notifications are excluded — not transcribed, not described.** Leaderboard/badge/kids-currency mechanics are recorded as observed behaviour and flagged against §0.4, not endorsed for build. |
| **Mohammed's Video 4, 474.7 s (7:55), 2026-12-15** | Every screen, element and state tagged **[V4]** below; full timeline in §0.8 (frames `/tmp/v4/f001–f095.jpg` at 5 s intervals, frame *n* ≈ (*n*−1)×5 s, timestamps ±5 s) | **Privacy: personal contacts/names, share-sheet recipients and personal/system notifications are excluded — not transcribed, not described.** Mosque/street names and the mini-player identity are likewise not transcribed. A 5 s sampling misses taps and sheets that open/close between frames; anything resting only on the parent-supplied observation summary is marked *uncertain (between frames)*. |
| **Video 5 map addendum (parent-supplied)** | Qibla & Mosques discovery detail tagged **[V5-P]** in §0.9: search-this-area/nearby count, place categories, sortable place list, place cards and place detail with Directions/Share | **Provenance limit:** the Video 5 file's sampled-frame timeline appears the same as Video 4's, so these map-discovery details are **parent-supplied, not independently frame-observed or timestamped here**; they close the mosque list/detail/directions specification gap (§16, §18) but must be re-captured before being claimed as frame-verified Golden UI. No place names, addresses or phone numbers are transcribed. |
| **Mohammed's Video 6, 722 s (12:02), final video** | Every screen, element and state tagged **[V6]** below; full timeline in §0.10. Actual frames were inspected for the segments cited there (Media Library/creator/search/downloads ≈0–360 s, Tools ≈370 s, Settings ≈380–470 s and following settings/language/storage/share segments, Arabic Books ≈500–722 s) | Segment boundaries are approximate (`~`) where the frame inspection supplied them approximately; do not invent finer timestamps, exact option lists, sizes or copy beyond §0.10. **Privacy: share-sheet contacts/recipients and any personal names, notifications or account details are excluded — not transcribed, not described.** Catalogue counts (8/82/160/32/2/7/1/1/1) are Golden's displayed counts, never Tayiba manifest counts. |
| **Parent-supplied settings scope [S-P]** | Settings/profile/appearance/reading/audio/notifications/general/about/premium/prayer/location/alerts-share scope supplied by the parent agent for implementation, §0.11 | **Not frame-verified.** [S-P] is a build instruction, not evidence of Golden UI, wording, order or defaults. Where [S-P] overlaps [V6], only the §0.10 part is observed; the rest stays [S-P] until captured. |
| `docs/VIDEO-FEATURES.md` (audit of the same recording at 1 frame/2 s, 139 frames) | Finer timestamps, the ✅/🟡/⛔/❓ status audit of preview + native, the 144-feature registry audit | Statuses were true when written; §18 re-states them against the later Mohammed-directed changes. |
| `docs/05-golden-quran-deep-dive.md` (App Store listing study, id852497554, v17.1.10) | Listing-claimed scope tagged **[L]**: riwayat, catalogue sizes, linguistics, mutashabihat, kids/Qaida, Hajj/Umrah, widgets/Watch | A listing claim evidences that it is *claimed*, not its quality, licensing or exact UI. Nothing [L]-only is described here as observed UI. |
| Current Quran Tayiba code (`react-native/` preview, `native/` SwiftUI + Compose) and Mohammed's directions of 2026-12-15 | Everything tagged **[T]** (Tayiba current) and **[M]** (Mohammed-directed divergence) | Native is structurally checked only on the Linux build machine; neither platform is compile-verified here (iOS needs Mac/Xcode, Android needs Android Studio/JDK 17 + SDK 35). |
| This spec's own design decisions where the recording is silent | Tagged **[P]** (proposed) | [P] is a build instruction, never a description of Golden Quran. |

**We cannot access Mohammed's installed app.** Ember has no way to open,
tap or screenshot apps on his iPhone. Everything not in any recording is
therefore either [L], [P] or listed in §19 (not observed) with a capture
request in §20. No screen in this document is described from imagined
access to his phone.

### 0.2 Tags and status words

- **[V]** observed in the 277 s recording frames · **[V1]** observed in
  Mohammed's Video 1 (197 s, 2026-12-15), cited by elapsed seconds ·
  **[V2]** observed in Mohammed's Video 2 (353 s, 2026-12-15), cited by
  elapsed seconds where supplied, otherwise by observed order · **[V3]** observed in
  Mohammed's Video 3 (561 s, 2026-12-15), cited by elapsed seconds (§0.7) ·
  **[V4]** observed in Mohammed's Video 4 (474.7 s, 2026-12-15), cited by
  elapsed seconds (§0.8) · **[V5-P]** parent-supplied Video 5 map detail,
  not frame-verified (§0.9) · **[V6]** observed in Mohammed's final
  Video 6 (722 s), cited by approximate elapsed seconds (§0.10) ·
  **[S-P]** parent-supplied settings scope to implement, not
  frame-verified (§0.11) ·
  **[L]** listing claim ·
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

### 0.5 Video 1 (197 s, Mohammed, 2026-12-15) — observed timeline [V1]

Privacy note: notifications appearing in Video 1 are **excluded** — they
are not evidence for this spec and are neither transcribed nor described
anywhere below. Everything in this table is observed behaviour; the
right-hand column states what the segment does *not* establish, so gaps
stay gaps.

| Time | Observed [V1] | Not established / gap |
|---|---|---|
| **0–10 s** | Mushaf reader, pages 1–5 on a cream page (`Warsh?` — narration not confirmed from the page alone); top reader pills: bookmark, `Juz'`, a `play?` pill, grid, surah name; foot pill carries Hizb / Quarter information | Whether the pages are the Warsh print; exact function/label of the `play?` pill (page recitation is [P] until tapped on camera); tap result of each pill beyond what later segments show |
| **12–18 s** | **Explore Mode**: gear + search chrome, title, filter control; prayer line showing `Fajr`, an after/countdown element, and `05:37 AM`; the Mushaf page shown faded behind/inside the mode; a **right-edge mini-page scrubber thumb**; bottom bar with surah name, `Page 5`, and an ellipsis (`…`); a reciter row offering **play from this page**; the tab bar visible | Filter options, ellipsis menu contents, reciter identity/licence, what the scrubber tooltip (if any) reads, how Explore Mode is entered/exited |
| **20–28 s** | Bookmark toggle on the page with toast confirmation both ways: **“Page bookmarked”** on add and a corresponding **removed** toast on toggle off | Toast duration/position/accessibility announcement; whether the bookmark anchors page only or page+ayah |
| **34–78 s** | **Index** screen: header shows the current copy/narration (`Warsh`) with a **Change** affordance; segmented tabs **Surah List · Parts · Notes · Bookmarks**; search field. *Surah List:* grouped under **Juz'** section headers; each surah row shows verse count, **Makki/Madani**, and starting page; the current surah is marked with a **circle** indicator. *Parts:* hizb/quarter rows with the **Arabic incipit** (opening words), a **fraction circle** (quarter/half/three-quarter/full), and page number. *Notes* and *Bookmarks:* **sort by date / by page** control; empty states; guidance that a verse is added by **tap-and-hold** | Change destination (presumed copies/edition picker [P]); search scope/results; exact empty-state copy; note editor after tap-and-hold; sort persistence |
| **78–98 s** | Index jumps land in the reader: jumping via the index to **page 22** and to **page 128** | Whether the jump preserves khatmah/wird anchor; animation; back behaviour to the index |
| **98–128 s** | **Copies carousel is vertical**: covers stacked vertically with the adjacent cover **peeking**; **English** language pill; **edit pencil** on the cover; **Current** badge on the active copy; copy names as read — `Warsh`, `Faced`, `Am`, `Hats`, `مصحف التلاوة` (some labels appear truncated; do not expand them by guesswork) — each with a narration/print subtitle; the current copy offers **Continue + Start**, other copies offer **Open**; **Add new** copy affordance; carousel **dots** | Full untruncated copy names; edit-pencil sheet contents; whether scrolling the carousel alone changes Current or only Open/Continue does; Start's exact destination label |
| **130–197 s** | **Add copy** flow: sheet with **Cancel**; segmented control **Hafs Narration Prints · Other Narrations**. *Hafs prints:* 2001 (1422H), 1985 (1405H), 2017 (1439H). *Other Narrations:* Qaloon (King Fahd), Warsh (Madinah, Arabic). Selecting an edition opens a **detail** with a two-page **spread preview**, a title chip, and a **save-name field**; **Add is disabled until a name is entered**. Confirming shows a **download confirmation with size**, then a **progress card** showing **%** and **“Downloading”** | Download sizes per edition (only that a size is shown); completion state, cancel/pause, failure/retry, storage check, whether the new copy becomes Current, name validation rules beyond non-empty |

Consequences for earlier sections: the copies carousel is **vertical**
(§5, correcting any horizontal assumption); the edition picker and
add-copy/download flow are now **[V1] observed**, not [L]/[P] (§5.3);
the surah index is a four-tab Index with Parts/Notes/Bookmarks (§6.7);
bookmarking has toast feedback (§6.2); a mini-page scrubber thumb exists
in Explore Mode (§6.4) — the reader's own edge-scrub tooltip remains
unobserved.

### 0.6 Video 2 (353 s, Mohammed, 2026-12-15) — observed timeline [V2]

Privacy note: personal/system notifications are **excluded** — they are
not evidence for this spec and are neither transcribed nor described
anywhere below. (The in-app **Notifications** tab's hadith feed is
product UI, not personal notification content, and is specified in §11.)
Exact elapsed times were supplied for the first three timed segments;
the remaining segments are listed **in observed order without invented
timestamps**, all within the 353 s recording. The right-hand column
states what each segment does *not* establish, so gaps stay gaps.

| Time / order | Observed [V2] | Not established / gap |
|---|---|---|
| **21–45 s** | **Explore Mode, two-page spreads**: the Mushaf shown as facing two-page spreads (book-spread layout) and scrolled through in Explore (§6.2b) | Spread page pairing at book ends (cover/title/pp.1–2/604/back cover), whether spread scrolling snaps per spread or free-scrolls, zoom in spread, ayah tap in spread, exact entry gesture |
| **48–57 s** | **Reader view menu** with four view modes: **Bookmarks**, **Pages**, **Vertical page scrolling**, **Vertical with translation** (§6.4) | Whether Bookmarks/Pages are destinations or modes in the same menu grammar; selected-state marking; persistence per copy vs. global; translation language/source in Vertical-with-translation |
| After view menu (exact time not supplied) | **Vertical scroll** reading: pages scroll vertically as a continuous column (§6.4) | Page-boundary treatment, chrome behaviour while scrolling, position/bookmark anchoring mid-scroll, whether Vertical-with-translation interleaves translation per ayah or per page |
| **75–96 s** | **Zoom slider with % readout**, including **tajweed zoom** — zooming into the page where tajweed colouring is visible/applied at zoom (§6.6) | Slider range/step and whether % is absolute scale or relative; whether tajweed colours appear only above a zoom threshold or are toggled separately; pan/return-to-100% affordance |
| Later, in order | **Audio — Listen / Watch player**: a player offering **Listen** and **Watch** modes; **repeat range**, **speed**, **download**, **amplifier** (volume boost), **Play on TV**, **Follow**, and **Replay verse** controls (§10.3) | Repeat-range granularity (ayah range/surah/page) and repeat count/delay; speed values; amplifier range and audio-quality effect; Play-on-TV protocol (AirPlay/Chromecast) and TV UI; Follow semantics (follow-along highlight vs. follow reciter); Replay-verse scope |
| Later | **Audio Settings**: **select reciter** and a **continue** toggle (§10.4) | What continue resumes (last surah/ayah/position, across reciters or per reciter); remaining settings rows |
| Later | **Reciter list**: **search**, per-reciter **Visit** and **download** actions, grouped under **Suggested** and **Murattal** (§10.4) | Visit destination (reciter page vs. external); download scope (full Mushaf vs. per-surah) and sizes; full group set beyond Suggested/Murattal in this list |
| Later | **Playlists — 9 preset playlists**: **Short**, **Juz Amma**, **Daily four**, **three Quls**, **Friday Kahf**, **Before sleep**, **Ruqyah**, **Night**, **Friday Reading**; **Apply & Play** and **Save** actions (§10.5) | Exact contents/order of each preset (surahs/ayah ranges, reciter); whether Apply & Play applies a reciter/settings then plays, vs. plays the playlist as-is; Save destination (copy of preset vs. edited playlist); editability of presets |
| Later | **Watch**: verse video playing **Ya-Sin**, an **up next** queue, **Play on TV**, **Video settings**, and **landscape** playback (§10.6) | Video source/licence and whether verses are generated or streamed catalogue; up-next ordering logic; Video-settings rows (quality, subtitles/translation, repeat); landscape entry (rotate vs. button) |
| Later | **Books Library**: **My Quran Copies**, **downloaded** books and **suggested** books (§9) — confirming the [V] structure live | Category interiors, book detail, download progress (unchanged §19 items) |
| Later | **Media Library**: **My generations** with **create first video**, **playlists**, reciter categories **Suggested / Murattal / Mujawwad / Hadr**, a **reciter surah list** with **Download all** and **play** (§10.1–§10.2) | Video-creator flow beyond the create entry; Download-all size/queue behaviour; per-surah row actions beyond play |
| Later | **Notifications** (in-app hadith feed): hadith card sourced to **dorar.net**, **Share** offering **Copy Text** and **Copy Image** (as read: share/copy text/image), and **Open** leading to an **in-app web** view (§11) | Whether Copy Text/Image sit under Share or beside it; in-app web destination (dorar.net hadith page presumed, not confirmed), web chrome/controls, hadith detail beyond the web view |
| Later | **Tools**: **Today's Worship** with **Athkar** and **Khatmah**, the **prayer strip**, and **Qibla & Mosques** shown **LIVE** (§12, §16) | Exact meaning of the LIVE state/label (live location/compass vs. live content); prayer-strip values/location state in this segment; Athkar/Khatmah card states |

Consequences for earlier sections: Explore Mode is not only the faded
single page of Video 1 — it has a **two-page spread** presentation that
scrolls (§6.2b); the reader has an explicit **view menu** (Bookmarks /
Pages / Vertical page scrolling / Vertical with translation), so
vertical scrolling and vertical-with-translation are **[V2] observed**,
not merely Reading-settings claims (§6.4, §13.4); zoom has a **slider
with % readout and tajweed zoom** (§6.6); audio is a full **Listen/Watch
player** with repeat range, speed, download, amplifier, Play on TV,
Follow and Replay verse, plus **Audio Settings** (select reciter,
continue toggle), a searchable **reciter list** (Visit/download,
Suggested/Murattal), **9 preset playlists** with Apply & Play / Save,
and a **Watch** verse-video surface (Ya-Sin, up next, Play on TV, Video
settings, landscape) (§10); Books Library copies/downloaded/suggested,
Media Library generations/playlists/categories/reciter surah list with
Download all, the Notifications hadith card's dorar.net source with
Copy Text / Copy Image and Open-to-in-app-web, and Tools Today's
Worship (Athkar/Khatmah), prayer strip and Qibla & Mosques LIVE are all
confirmed live (§9, §10.1, §11, §12).

### 0.7 Video 3 (561 s, Mohammed, 2026-12-15) — observed timeline [V3]

Privacy note: **personal data in Video 3 is excluded** — competition
participants' names, share-sheet contacts, and any personal/system
notifications are not transcribed or described; the leaderboard is
specified by structure only. Method: frames extracted at 1 frame/5 s
(112 frames, `/tmp/gq3/f_0001–f_0112.jpg`, frame *n* ≈ (*n*−1)×5 s) plus
targeted 1 s frames at transitions; timestamps below are ±5 s unless a
targeted frame pins them. Everything is **[V3] observed** unless marked
*uncertain* (read unclearly or inferred from sequence) or *not observed*.
Original-content rule (§21) applies throughout: behaviour/layout transfer,
artwork, badge names/art, lesson audio, name meanings and copy do not.

| Time | Observed [V3] | Not established / gap |
|---|---|---|
| **0–35 s** | **Misbaha counter** counting one dhikr (Arabic + transliteration + gloss line): bead ring fills brown bead-by-bead clockwise from top, centre count `of 33`, stat pills (Loops / Total count / shine-days / trophy `n/100`), dhikr chips row, three small round controls, “Tap anywhere to count”. At 33 the ring resets to 0 and Loops increments; second loop completes ≈34 s | Exact function of the three small controls (reset / vibrate? / sound? — icons only); whether tap-anywhere includes chips/header; long-press behaviour |
| **35–55 s** | **Completion screen**: large brown circled tick, “Masha'Allah / You completed the tasbih” + dhikr name, stats row (33/33 Completed count · 1 min Time · 1 Days of Shine), **Share progress level** (system share sheet with text summary), **Continue tasbih** (back to counter at 0, Loops 2, Total 66), **Back to list** link. This is *tasbih-target* completion — the daily goal (100) was not yet reached, so a distinct daily-goal completion state is **not observed** | Whether Back to list = Dhikr & Tasbeeh list (not tapped); share image vs text-only (text seen); daily-goal-reached celebration, if any |
| **55–75 s** | Chip switching between dhikrs (each keeps its own count/loops; trophy pill keeps rising toward daily goal); chips scroll horizontally, selected chip brown | Chip order source (list order presumed); whether switching mid-loop preserves partial count — counts seen preserved per dhikr |
| **75–95 s** | **Dhikr & Tasbeeh list** (list icon in Misbaha header): search field “Search for a dhikr…”, **Tasbeeh** section, rows = name + `Target: n` with pencil + brown count badge (current count); five preset dhikrs (targets 33/33/33/100/33); **+ Add New Dhikr** brown button. **Add New Dhikr** form: Dhikr text field (example placeholder), Target stepper (default 33), Daily reminder toggle (on), Reminder time selector “After Fajr prayer”, “Next reminder” time line, Save (top-right, disabled-looking until text entered *uncertain*) | Search filtering behaviour (not typed in); pencil target-edit sheet (not opened — form presumed shared with Add); save validation, duplicate handling, delete/reorder of presets vs customs |
| **95–150 s** | **Misbaha Settings** (gear) top card links: Tasbih Competition · Progress Levels · Tasbih Statistics · Today's Wird · My Custom Tasbehas. **Tasbih Competition** sheet (Close pill): trophy header + tagline, segmented **Individuals · Cities · Countries**; Individuals adds scope chips **My city · My country · Global**; period chips **Today · Week · Month · All time**; podium (2-1-3 blocks, crown on 1st, avatar initial/flag, points), ranked rows from 4 (rank, avatar, name, city/country subline, points), pinned own row (default display name “Reciter”, **Edit**, own rank, own points); Cities rows show participant counts, Countries likewise; brief loading spinner on tab switch. **Edit** opens dialog “Add your name to appear on the board” with name field + Cancel/Save (≈148 s) | Points formula (1 point per count *uncertain* — own points equalled own total); identity/account model, opt-in/out, city detection, anti-abuse; name validation/moderation; **programme conflict: §0.4 refuses leaderboards — build decision for Mohammed, do not silently clone** |
| **150–180 s** | **Progress Levels (Misbaha)**: Tasbih Competition card (reopens competition), “1-day shine / Longest: 1-day shine” card, **Daily goal** stepper (100 → 250 → 300 seen) with progress bar + “87 of n today”, **Badges 0/11** 3-column grid: greyed medallion + lock, name, tier (Bronze/Silver/Gold/Platinum/Diamond), progress `87 / threshold` (100…100,000 count badges; 3-day and 7-day dhikr badges; 2 further badges below fold) | Daily-goal step size (100→250→300 is not a constant step — presets or hold-to-repeat *uncertain*); badge unlock celebration; shine-day definition (goal met? any count?) |
| **180–200 s** | **Tasbih Statistics**: three stat cards (Total tasbih · Days of Shine · Today), **Weekly activity** bar chart (Sat–Fri, “This week”, one tall day), **Top dhikrs** ranked 1–3 with counts, **Recent log** rows with ×counts. **Today's Wird**: Hijri date line, ring % + “You completed n% of today's wird / n dhikrs left”, per-dhikr rows with `count/target` + mini progress bar, footer note “Complete your daily wird to earn a shine reward!”. **My Custom Tasbehas**: “Manage custom tasbehas and limits”, chips (Custom tasbehas 0 · Total 0 tasbehas), empty state icon + “No custom tasbehas yet”, **+ Add new tasbeha** (opens the Add New Dhikr form, incl. reminder-time menu: After Fajr/Dhuhr/Asr/Maghrib/Isha prayer · Custom time, ≈200 s) | Wird % formula (did not reconcile simply from row counts — do not guess); wird composition/editability; statistics ranges beyond week; custom-tasbeha limit value; custom-time picker |
| **200–265 s** | **Misbaha Settings** full scroll — *General*: Vibrate on each tasbih, Tap sound, Keep screen on, Dhikr reminders (toggles; states changed during video). *Counter*: Counter step stepper (1), **Ascending/Descending** segmented, Auto reset on target toggle + caption. *Sound*: Sound type menu (Light tick · Soft tick · Click), Completion sound menu (Strong vibration · Takbeer · Beep · None), Vibrate on completion toggle. *Data*: **Export data** (share sheet; text summary: title, date, per-dhikr counts, total), **Delete all records** (red) | Delete confirmation/undo (not tapped); descending-mode semantics at 0; counter-step range; export format beyond share text (file type not observed); reminder scheduling/permission flow |
| **265–285 s** | Back on Misbaha (count resumes, trophy now `89/300` after goal change), then **Islamic Calendar**: title, “6 Rajab 1448 · Dec 15, 2026”, year `1448`, **NEXT UP** card (White days 13–15 Rajab, Gregorian range, “in 7 days”), **Remind me a day before each event** toggle (on), month sections (Rajab → Sha'ban → Ramadan → Shawwal → Dhu'l-Qi'dah → Dhu'l-Hijjah → Muharram → … → Jumada II, i.e. full Hijri year from current month) each with event rows: icon, name, Hijri + Gregorian dates, right-aligned countdown (“in n days”) or “Ended”. Events seen: White days (13–15) every month, Ramadan begins, Last ten nights · Laylat al-Qadr (21–29, odd-nights caption), Eid al-Fitr, Six days of Shawwal, Ten days of Dhul-Hijjah, Day of Arafah, Eid al-Adha, Day of Ashura (partially). Footer: dates are estimates from Hijri settings; actual observance follows moon sighting | Event-row tap destination (none tapped); per-event reminder vs the single global toggle; notification permission/time-of-day; Hijri adjustment interaction with §13.8 |
| **285–315 s** | **Muslim Tools → Explore** grid (see 0.7.8), then **Progress Levels (global)**: “4 of 75 badges / Your collection”, 5% ring, **Rare** medallion, Day streak + Total reading cards, badge categories in 3-column grids with per-category `earned/total`: **Tilawah Time 0/10** (minute thresholds 10…30,000), **Reading Streak 0/7** (3…100 days), **Daily Wird 0/4**, a dhikr/adhkar category (rememberer/fortress/collector badges; header not captured), **Tasbeeh 0/11** (same 11 as Misbaha badges, incl. Month/Hundred-Days), **Special 0/9** (explorer/marathon/Fajr-light/night/Ramadan badges); earned badges render gold with earned date, locked grey + lock + progress. Scroll ends inside Special — further categories, if any, **not observed** (visible categories sum to <75) | Remaining categories/badge names to reach 75; which 4 badges were earned (2 seen gold); badge detail tap; tier/rarity rules; streak-shame policy vs §0.4 |
| **315–340 s** | **Names of Allah**: 3-column grid of 99 cards (Arabic name, English gloss, number, chevron; ordering/numbering is the app's own — first row is not the conventional opening names, so reproduce only from a licensed/sourced list, never transcribe the grid). Tap expands a full-width card inline under its row: Arabic, gloss, transliteration, one-line meaning, share icon; share sends Arabic + gloss + meaning as text. Source line **dorar.net** visible at list foot | Full 99 ordering/meanings (content — source and licence, §21); collapse behaviour, search (none seen), audio (none seen) |
| **340–385 s** | **Zakat Calculator**: back + trash (reset) header, **Simple · Advanced** segmented, currency AED. *Simple*: Currency & metal prices card (gold/silver per gram, “Live prices, updated 59 minutes ago. Tap a price to enter your own”, Edit expands editable gold-24K and silver price fields + refresh icon); Assets — Cash & bank balances, Gold (grams) with karat chips **24K · 22K · 21K · 18K**; Liabilities — Debts & bills due; Summary — Net zakatable wealth, Nisab value, “Your wealth is below the nisab — no zakat is due” state, scholar disclaimer; sticky footer **Zakat due (2.5%)**. *Advanced*: per-karat gold rows (24/22/21/18K grams, each with derived price-per-gram field; caption: leave a purity's price empty to use 24K price adjusted for purity), Silver grams, Business goods & inventory, Investments & shares, Money owed to you, Liabilities, **Nisab standard** toggle **Gold (85 g) · Silver (595 g)**, Summary (Total assets · Liabilities · Net · Nisab value + below-nisab state + disclaimer) | Non-zero calculation path (all inputs stayed 0 — above-nisab state, rounding, currency switching not observed); price-feed source/refresh cadence; trash reset confirmation; hawl/date tracking (none seen); fiqh positions need scholarly sign-off, not cloning |
| **385–420 s** | **Ramadan Make-up**: year chips **1447 AH · 1446 AH · 1445 AH · 1444…** (horizontal scroll), green banner “No make-up fasts due — well done!”, day rows “Ramadan n” + Gregorian date + green **Fasted** pill (all days, all years scrolled). Tap a day → bottom sheet: “Ramadan n” + date + close ✕, three options with icons/descriptions — **Fasted** (“You fasted this day”, selected tick), **Missed** (“Not fasted; to be made up later”), **Made up** (“Not fasted at the time, since made up”) | Missed/made-up pill colours and banner count state (never set in video); future-Ramadan (1447) days pre-marked Fasted — default-state logic *uncertain*; reminders for make-up fasts (none seen) |
| **420–480 s** | **Qaida Nooraniyah** (Tools → Golden Quran for Kids): hub with % ring, “n of 17 lessons completed”, “Learn to read the Quran step by step”, Current lesson line, three grouped sections (moving letters; sukoon & madd; shaddah & stopping — Arabic group titles), lesson rows 1–17 (Arabic title + English subtitle; completed = brown tick, current = number + **Start** pill, locked = grey + lock). Lesson page: “Lesson n” header, Arabic title + English subtitle, **Listen** pill, **Lesson goal** card, **How to practice** card, **Sheikh's recitation** player (play/pause, progress, elapsed/total — L1 1:30, L2 7:01, waveform icon), card grids (3-col; single letters with names in L1; two-joined then three-joined compounds in L2). Tap a card → modal: large word, speaker button, “Listen, then read it aloud, slowly and clearly”. Bottom **I have completed this lesson** → hub updates (1/17 6% → 2/17 12%, next lesson unlocks) with a **“Lesson complete!”** modal (seal icon, lesson Arabic title, Continue) over the hub ≈449 s | Confetti was **not captured** in sampled frames around either completion — do not claim it; per-card audio source/licence; Listen-pill scope (whole lesson vs first card); completion gating (self-declared button seen — no quiz); lessons 3–17 interiors |
| **480–561 s** | **Quran for Kids**: header (back, title, parents icon), stats row (stars · coins? · flame, all 0), **Level 1** XP bar (0 XP), **10 worlds** as pastel cards in a vertical scroll — Arabic world title + English subtitle + star count (`0/24`, `0/15`, `0/12`…), dotted path of nodes (current node = play button, rest locked with Arabic node labels): letters, letter-shapes, harakat, tanween, sukoon/qalqalah, shaddah, madd, word-city, Quranic words, short surahs (*world names read from cards/parents list; exact English titles partly uncertain*). Lesson flow: top progress bar + `+XP` counter + ✕; intro card (letter title, big letter, example word, **Listen again**); **Continue**; “Listen and choose the correct letter” (Arabic prompt, big speaker button, 2×2 letter choices); wrong → orange banner “Almost! Try again”, correct → green banner “Well done!” + Continue, choice fills green; XP counter rises (+5/+15/+25). Back on map, **parents gate**: people icon → “Grown-ups only! Solve to enter” multiplication + numeric keypad + Enter → **For Parents** sheet: Lessons done `0/51`, First-try accuracy, Day streak, Worlds finished `0/10`, This Week chart, Worlds list with star progress, **Reset all progress**. Ends back on Tools Explore (Qaida “Lesson 3 of 17”, Quran for Kids “Lesson 1 of 51”) | Why parents stats still show 0/51 and map 0 XP after the lesson (exited before final completion? sync lag? — *uncertain*, do not claim persistence behaviour); coins currency vs §0.4 virtual-currency refusal; audio voice/licence; worlds 2–10 interiors; reset confirmation; child-safety/privacy model |

#### 0.7.1 Misbaha counter — elements & states [V3]

Header: back chevron · “Misbaha” · list icon (→ Dhikr & Tasbeeh) · gear
(→ Misbaha Settings). Title block: Arabic dhikr (large, brown),
transliteration, gloss. Stat pills row: `n Loops` · `n Total count` ·
shine icon + days · trophy icon + `today/goal`. Chips row: horizontal
scroll, selected brown/white text, others white. Bead ring: ~33 pearl
beads on cream disc, counted beads turn brown from the top clockwise, a
small marker bead at top; centre: huge count, `of target` pill beneath.
Below: three small round icon controls (*uncertain*: reset / vibration /
sound) and “Tap anywhere to count”. Behaviour: tap anywhere increments
(count, total, trophy numerator together); reaching target resets centre
to 0, Loops +1, ring clears — *except* the completion screen intervened
on the second loop in the video; whether completion fires every loop,
every *n* loops, or once per dhikr per day is **not established** (first
loop at ≈20 s did not show it). Mini-player + tab bar remain visible
throughout Misbaha and all Tools sub-screens in V3 (except Kids lesson
and competition sheet, which are full-screen).

#### 0.7.2 Dhikr list, add/edit, reminders [V3]

List rows show live per-dhikr count badge (0 after a completed/reset
dhikr, partial counts otherwise) and `Target: n ✎`. Add form fields as in
the timeline; reminder menu offers after-each-prayer (Fajr…Isha) plus
Custom time, with computed “Next reminder” clock time under the selector
— so reminders bind to the app's prayer times for the user's location
(location source not shown). Custom dhikrs created here are the same
objects as My Custom Tasbehas (Add-new-tasbeha opens this form);
whether a custom dhikr joins the chips row, Today's Wird and statistics
is **not observed** (none was saved in V3).

#### 0.7.3 Competition, progress, statistics, wird [V3]

Competition is a modal sheet (Close pill, no tab bar) reachable from
Misbaha Settings and from Misbaha Progress Levels. Podium blocks are
tinted gold/silver/bronze with rank numerals; rows below are white cards.
Own row is pinned to the sheet foot across tabs/periods with Edit-name.
Cities/Countries aggregate points + participant counts; Individuals scope
chips (My city/My country/Global) disappear on Cities/Countries.
**Build note:** this is a public leaderboard with display names and
locations — it conflicts with §0.4(2) (no leaderboards) and needs
Mohammed's explicit decision plus a privacy/opt-in design before any
equivalent is built; the spec records behaviour only.
Misbaha Progress Levels and global Progress Levels are **different
screens with the same title**: the former is tasbeeh-scoped (shine, daily
goal, 11 badges), the latter app-wide (75 badges, streak, reading time).
Today's Wird rows mirror the five preset dhikrs with targets; completed
dhikrs showed `0/33` (post-reset count), so wird progress is *not* simply
lifetime-today counts — formula **uncertain**, capture needed (§20).

#### 0.7.4 Misbaha Settings [V3]

Order: link card (Competition/Progress/Statistics/Wird/Custom) →
General → Counter → Sound → Data, as itemised in the timeline. Toggles
are brown when on. Menus are anchored popovers with a tick on the current
value. Export produces a plain-text summary via the system share sheet
(title, date, per-dhikr lines, total). Delete-all-records is red text
with trash icon; its confirmation, scope (counts only vs customs/
reminders/competition identity) and undo are **not observed**.

#### 0.7.5 Islamic Calendar [V3]

Single scrolling list, no month-grid view seen. “Next up” duplicates the
nearest future event; countdowns are whole days; past events in the
Hijri-year cycle remain listed as “Ended” (grey). One global
remind-a-day-before toggle (on in video). Dates carry the moon-sighting
estimate disclaimer. Event set is fasting-centred (white days monthly,
Ramadan arc, Shawwal six, Dhul-Hijjah ten/Arafah/Eids, Ashura); whether
other events (e.g. Isra/Mi'raj, Mawlid) exist lower in months not
scrolled past is **not established**.

#### 0.7.6 Names of Allah, Zakat, Ramadan Make-up [V3]

Names grid is RTL-ordered within rows (*uncertain* — numbers increase
right-to-left in several rows); expanded card inserts inline pushing
rows down; only one expansion seen at a time. Meaning text is one line;
source credited to dorar.net at the foot — Tayiba must source/licence its
own list and meanings (§21), including verifying the 99-name selection
and ordering with a scholarly reviewer.
Zakat: Simple is a subset of Advanced (same prices/liabilities/summary
grammar); karat chips in Simple revalue the single gold weight, Advanced
takes per-karat weights + optional per-karat prices. Nisab value shown
matched the silver standard (595 g × silver price) before the Advanced
toggle was touched, suggesting silver is the default standard
(*uncertain* — confirm on capture). Sticky due-footer is always visible.
Ramadan Make-up: years descend from the upcoming Ramadan; every day
defaults to (or was already) Fasted, including future 1447 days — treat
default-state and banner logic as **uncertain**; day sheet is the only
editor seen; no notes, no make-up date recording, no reminders seen.

#### 0.7.7 Qaida Nooraniyah & Quran for Kids [V3]

Qaida hub groups: 17 lessons under three Arabic group headings
(1–6 moving letters, 7–12 sukoon/madd area, 13–17 shaddah/stopping —
boundaries read from scroll, *partly uncertain*). Lesson interiors are
reference + listen + self-declared completion, not quizzes; card modal
plays the card's audio (speaker button) with a read-aloud prompt.
Sheikh's-recitation audio is per-lesson with seek bar; reciter identity/
licence not shown — original/licensed audio required (§21).
Kids: 51 lessons across 10 worlds (parents sheet + Tools card agree);
world star totals differ per world (24/15/12…). Lesson grammar seen:
intro-listen → choose-the-letter (4 options, retry-until-correct, no
fail state, XP per correct answer, progress bar). Parents area is
math-gated, shows accuracy/streak/worlds/week chart and a destructive
reset. **Build notes:** stars/coins/XP/streak mechanics and any child
data collection need Mohammed's decision against §0.4(2) and a
child-privacy design; behaviour is recorded, not endorsed.

#### 0.7.8 Tools — Explore grid [V3]

Below the Tools header/prayer-and-chart area (partly off-screen in V3),
**Explore** is a 2-column card grid with live subtitles: Misbaha
(count + shine), Islamic Calendar (Hijri day + “Ramadan begins · in n
days”), Progress Levels (“4 of 75”), Names of Allah (“99”), Zakat
(“Zakat Calculator”), Ramadan Make-up (“Missed”), Hajj & Umrah Guides
(“Journey”), Reward by Sharing (“Invite friends”); then **Golden Quran
for Kids** section: Qaida Nooraniyah (“Lesson n of 17”), Quran for Kids
(“Lesson n of 51”). Card subtitles update with state (Misbaha count,
Qaida lesson advanced during V3). Hajj & Umrah Guides and Reward by
Sharing were **not opened** in V3 — interiors remain [L]/not observed.

Consequences for earlier sections: Misbaha/Athkar depth (§14), Tools
(§12), Progress Levels (§13.6) and the listing-only kids/Qaida scope
(§17.2) are now **[V3] observed** for the surfaces above; Islamic
Calendar, Names of Allah, Zakat Calculator, Ramadan Make-up, Qaida
Nooraniyah and Quran for Kids move from [L] to observed-structure with
content/licence gates intact. Competition/leaderboard, badge/streak and
kids-currency mechanics are observed behaviour that **conflicts with
§0.4** and must not be built without Mohammed's explicit ruling.

### 0.8 Video 4 (474.7 s, Mohammed, 2026-12-15) — observed timeline [V4]

Privacy note: **personal data in Video 4 is excluded** — contacts,
personal names, share-sheet/compose recipients and personal/system
notifications are not transcribed or described; mosque and street names
visible on the map and the audio mini-player identity are likewise not
transcribed. Method: frames `/tmp/v4/f001–f095.jpg` at 5 s intervals
(frame *n* ≈ (*n*−1)×5 s); timestamps are ±5 s. Everything is **[V4]
observed** unless marked *uncertain* (read unclearly, inferred from
sequence, or supplied in the parent observation summary but falling
between sampled frames). Original-content rule (§21) applies
throughout: behaviour/layout transfer; athkar/Awrad corpus text,
translations, book cover art and map tiles do not.

| Time | Observed [V4] | Not established / gap |
|---|---|---|
| **0–5 s** | **Muslim Tools** root: gear + search pills, large title, **Today's Worship** with **Athkar** card (“Read evening Athkar” due-set line) and **Khatmah** card (progress ring `n/207`, **Resume**, “Day 1 of 3”), **prayer strip** (next-prayer name/time, Hijri day, “After hh:mm:ss” countdown, six columns Fajr · Sunrise · Dhuhr · Asr · Maghrib · Isha with times, current/next column highlighted), **Qibla & Mosques** card with satellite-map preview and **• LIVE** label; audio mini-player + five-tab bar float above content | Exact LIVE semantics (live location/compass vs live content) still *uncertain*; prayer-strip tap destination not shown in V4; due-set switching rule at prayer boundaries |
| **5–45 s** | **Athkar hub** (search “Search by the name of Dhikr or Dua”; category cards **Morning Athkar 24 · Evening Athkar 22 · Sleep Athkar 15 · After prayer 15 · Awrad 189 duas**; **Favorites** starred list below), then **Morning Remembrances reader**: paged cards (Arabic dhikr, English translation, virtue/source block with collection + number + “Translation: Hisn al-Muslim edition” line), header back/truncated title/bell/star/menu, top progress bar + %, bottom item position `n/24`, large brown circular counter (`count/target`, e.g. targets 3/10/100), share icon; counting advances item-by-item to `24/24` | Bell and menu contents not opened; whether counter tap area is the circle only or whole card; long-press/reset; search not typed in V4; audio per item not shown |
| **45–75 s** | Back to hub → **Evening Remembrances** reader (`n/22`, long Arabic items scroll within card, translation below, counter target 1) → hub → **What to say before sleeping** reader (`n/15`, same grammar, source line per item) | Whether leaving mid-set resumes at item+count (returns to hub seen, resume point *uncertain*); completion state for these sets not reached on camera |
| **75–90 s** | Hub → **What to say after completing the prayer** reader (`n/15`, counter with green progress ring at target 1, source line) → hub | Same uncertainties as above; star/bell state changes not isolated in frames |
| **90–150 s** | **Awrad book cover screen**: 3D book cover art, “DUAS FROM BOOKS” eyebrow, Arabic book title + author line (not transcribed), “7 sections · 189 duas”, explanatory copy that duas are taken from the named book and each ends with its source in the book, brown **Open the duas** button. **Awrad sections list**: 7 Arabic section rows with dua counts (12 · 36 · 25 · 65 · 6 · 30 · 15 = 189) + chevrons. Several sections opened in turn; reader grammar as Athkar but source block names the Awrad book and translation source varies by item (“Machine translation”, a Quran-translation source label, “Translation: Hisn al-Muslim edition” patterns); Qur'anic items carry a **Play the verses** pill; item position `n/<section total>`, counter, share icon, top % progress | Cover art/author attribution are content/licence items, not clone assets; Play-the-verses audio source/reciter and playback UI not shown; why translation source varies per item (mixed corpus *uncertain* — must be labelled per item in clone, never silently machine-translated); section-title English glosses not shown (Arabic only in list, English in reader header) |
| **150–220 s** | Hub again, then **Favorites** list and the **full Hisn al-Muslim chapter list** scrolled at length (~100 categories pass: waking, adhan, funeral, eating, travel, mosque, weather, debt, etc. — English title + Arabic subtitle + chevron per row, starred rows gold-starred). Individual chapters opened (reader as above, e.g. `n/2` with counter target 7). **Daily reminder sheet** (≈190 s): “Daily reminder for your Athkar? / One gentle reminder a day, at your usual time. You can change it any time in Settings.” with **No / Yes** buttons over dimmed reader. A **Wird complete** state on finishing a set is parent-supplied (*uncertain — between sampled frames*, exact copy/layout not frame-verified) | Exact chapter count (list scrolled, not counted end-to-end — “~100” is an estimate, do not hard-code); search behaviour; reminder Yes/No outcome and resulting schedule (sheet dismissed, choice *uncertain*); Wird-complete exact presentation; favourite toggling from list vs reader |
| **220–230 s** | **Tools** with Athkar card in complete state (blue check disc, green wash, “Read 500+ Athkar”, next-set line “Morning Athkar at Fajr”), Khatmah card unchanged, prayer strip counting down, Qibla LIVE preview | “500+” is Golden's corpus claim — clone count must come from its own manifest (§0.4); what tapping the complete Athkar card opens (hub presumed *uncertain*) |
| **230–270 s** | **Khatmah Details**: back + title + `…`; progress ring **0% → 33%**; name “Khatmah – Rajab 1448” pattern, “Completed Wird Number n of 3”, created timestamp, **Pause** control; current wird range (from-surah:verse → to-surah:verse); buttons **Resume** (brown, play icon) · **Mark this wird done** · **Add pages I've read** · **Restart Khatmah** (pale red). Mark-done advances wird and shows **“Progress saved”** toast. **Daily Wird** list: dated wird rows (Today + following days) with done/current/upcoming states and ranges. Tapping an upcoming wird opens a sheet (wird title, “Upcoming wird” + date, range card, **“I reached here, mark previous part as done”**, **“Reset date of this Wird to today”**, ✕). **Restart Khatmah** confirm flow parent-supplied (*uncertain — between frames*; a fresh 0% khatmah with new created timestamp is frame-observed immediately after, then previous part marked done back to 33%). **Add pages I've read → “Read up to” sheet**: instruction “Choose the last page you read in this wird. Its last page marks the wird done.”, vertical page wheel (`Pg n · Surah` rows, centred selection highlighted, ✕), brown **Save**; wheel scrolled across surah boundary, then reader opens at the chosen page. **Index** opened from reader: copy header + **Change**, tabs Surah List · Parts · Notes · Bookmarks, “Search Surah names”, **Juz' section headers** grouping surah rows (name, “No. n · Verses: n · Makkiyah/Madaniyah”, start page; current surah page in brown disc) | `…` menu contents; Pause semantics (reminders? plan dates?); restart-confirm exact copy and whether history is kept; mark-previous-part effect on intermediate wirds/dates; Read-up-to wheel bounds (wird range only vs whole Mushaf) and Save validation; whether Resume lands at wird start or last-read page within wird |
| **270–300 s** | Index scrolled through further Juz' sections; **book cover** (Current badge, English pill, “Continue reading” + “Start from Al-Fatihah” pattern, add-copy line — consistent with §5 [V1]); **Khatmah list**: **Current** card (name, Active badge, completed-wird line, created date, current wird range), history-clock + `+` header icons; back on **Tools** the Khatmah card now shows updated ring fraction, “n left today”, “Day 2 of 3” | History-clock destination not opened; cover Start/Continue distinction already §5; Tools card fraction basis (pages read/total pages *uncertain*) |
| **300–340 s** | **Qibla & Mosques** full-screen **satellite map**: back + title + search pill; top pills device heading `↩ n°` · **Qibla n°** · **distance km**; compass ring with cardinal markers and Kaaba marker on bearing line; many brown **mosque pins**, selected-mosque pill (generic “Mosque · n m” as read — names not transcribed); bottom pill **“200 mosques nearby”**; map attribution; Kaaba button bottom-right. Map **zoomed out** to regional/globe scale (pins cluster/cover a city, then compass ring spans the region, bearing line to Kaaba direction) and **zoomed in** to street/building scale; mosque card + directions action parent-supplied (*uncertain — between sampled frames*; see §0.9 [V5-P] for the supplied list/detail/directions grammar). Return to Tools: Qibla card preview now shows bearing pill, nearest-mosque distance and “5 mosques nearby” | Pin tap vs pill tap destinations frame-unverified in V4 (supplied in §0.9); nearby-count radius/definition (200 on map vs 5 on Tools card — different radii *uncertain*, must be defined and labelled in clone); heading accuracy/calibration states; search-pill destination in this visit |
| **340–375 s** | **Statistics — Reading** (from Tools Statistics cards): back + title + `…`; segmented **Statistics · More Insights**. Statistics tab: stat cards (Pages Read · Days of Shine · Avg / Active Day · Days Active, horizontally clipped row), definition line “Consecutive days on which you read a page for at least 20 seconds.”, **Week · Month · Year** segmented, bar chart card (date range, “Average daily pages: n”, avg dashed line, Sat–Fri bars). **More Insights** tab: insight banner (“You began your day with the Book of Allah: n pages so far.” + “Learning your habits… model coming soon” caption), cards Today's Wird (with % confidence) · Current Shine · Longest Shine · Pages This Month · **Trend** (Stable, +n pages/day) · **Consistency** (n% of days), **Consistent Reader** card (encouragement copy + “Night Reader” chip), **Preferred reading time** row, **Last 14 Days** bar chart. `…` menu: **Reminder settings** · **Clear statistics** (red). **Smart Reminder Settings**: **Enable reminders** toggle (“Local, on-device reminders only — no internet required.”), Timing section, **Adaptive reminders** toggle (“The app picks the best reminder time based on your usual reading times.”), **Motivational messages** toggle, **Silent mode** toggle, privacy footer “All your data stays on your device and is never sent to any server.” | Metric definitions beyond the 20-second line (shine day, confidence %, trend/consistency formulas, preferred-time inference) — *uncertain*, clone must define its own honestly or omit; average rounding (chart average can read 0 beside a non-zero week — rounding/truncation *uncertain*); Month/Year chart shapes not isolated; Clear-statistics confirmation/scope; weekly-report surface parent-supplied (*uncertain — between frames*, exact title/entry not frame-verified); reminder scheduling/notification permission flow |
| **375–395 s** | **Statistics — Athkar**: same Statistics/More Insights grammar (Today's dhikr + confidence · Current Shine · Longest Shine · Dhikr This Month · Trend Rising · Consistency; insight banner “…began your day with dhikr: n so far.”; **Athkar (last 7 days)** per-set rows with progress bars and `n/7 days`). **Tasbih Statistics**: **Weekly activity** bar chart (Sat–Fri, “This week”), **Top dhikrs** ranked 1–3 with counts, **Recent log** rows with ×counts (consistent with §0.7 [V3]). Tools Statistics row shows **Misbaha** card (date range, “n tasbeeh per day”, weekly bars) | Whether Athkar/Tasbih statistics share the Reading `…` menu and Smart Reminder settings (menu seen on both Reading and Athkar *uncertain* in frames); top-dhikr tie-breaking; recent-log depth/retention |
| **395–405 s** | **Tools → Explore** grid (2-column cards with live subtitles, as §0.7.8 [V3]): Misbaha · Islamic Calendar · Progress Levels · Names of Allah · Zakat · Ramadan Make-up · Hajj & Umrah Guides · Reward by Sharing, Kids section below | Hajj & Umrah / Reward interiors still not opened (unchanged §19) |
| **405–475 s** | **Misbaha** counting (grammar as §0.7.1 [V3]): Arabic dhikr + transliteration, stat pills (Loops · Total count · shine-days · trophy `today/goal`), **dhikr chips** row (selected brown), bead ring filling brown clockwise, centre count `of 33`, three small round controls, “Tap anywhere to count”. Target reached → **completion screen** (brown circled tick, “Masha'Allah / You completed the tasbih” + dhikr name, Completed count `33/33` · Time · Days of Shine, **Share progress level** · **Continue tasbih** · **Back to list**); Continue resumes counting, second completion reached; **Share progress level** opens system share/compose with text summary (title, dhikr, completed count, time — recipient excluded); return to completion, Continue again, **chip switch** to next dhikr (own count/loops preserved, ring resets) and counting continues to end of recording (474.7 s) | Three small controls' exact functions (still icon-only); completion firing rule per loop/dhikr/day (V4 shows it on successive loops of same dhikr — reconciles toward every-loop, still *uncertain*); share payload beyond text (image?); Back-to-list destination not tapped |

#### 0.8.1 Tools root — elements & states [V4]

Order top→bottom: chrome pills (gear, search, share/switch) · “Muslim
Tools” · Today's Worship (Athkar + Khatmah cards) · prayer strip ·
Qibla & Mosques LIVE satellite preview card · Statistics paging cards
(Reading · Athkar · Misbaha) · Explore grid · Kids section. Mini-player
and tab bar float above the scroll throughout. Athkar card states:
due (action line names due set), complete (check disc, green wash,
corpus-count line, next-set-at-prayer line). Khatmah card states:
ring fraction + Resume + day-of-plan, updating to pages-left-today
after progress. Prayer strip: next prayer + time left, Hijri date,
“After” countdown ticking per second, six time columns with
highlighted column. Clone rules: counts from manifest only; countdown
targets next obligatory prayer (Sunrise is a boundary); LIVE label
only if its meaning (location/compass freshness) is implemented and
labelled — otherwise omit rather than fake.

#### 0.8.2 Athkar hub, Favorites & full chapter list [V4]

Hub: back, “Athkar” title, search field, five category cards
(Morning 24 · Evening 22 · Sleep 15 · After prayer 15 · Awrad 189)
with coloured disc icons, then Favorites (gold star + English title +
Arabic subtitle + chevron), then the full Hisn chapter list in the
same row grammar, scrollable for ~100 categories (exact total
*uncertain* — derive from licensed manifest, never hard-code).
Behaviour: category/favourite/chapter row → reader at that set;
search scope is dhikr/dua name (placeholder-stated); starred state is
visible in list. Not established: search ranking/empty state,
favourite toggle gesture in list, list sectioning beyond
Favorites/Athkar headers.

#### 0.8.3 Athkar/Awrad reader (counter) [V4]

Header: back · truncated set/chapter title · bell · star · menu.
Top: thin progress bar with % at right. Body card: Arabic text large
RTL (parenthesised in Hisn sets), English translation, optional
virtue/source block (Arabic source line + English narration/grading
with collection and number), translation-source credit line, and —
for Qur'anic items — a **Play the verses** pill. Footer: item
position `n/total` bottom-left, large brown counter circle
bottom-centre showing current count with `/target` beneath, share
icon bottom-right; counter ring fills toward target (green at
completion of target-1 items as read). Behaviour: tap counter
increments; reaching target advances to next item (paging/swipe also
seen in earlier recordings); final item → Wird complete
(parent-supplied, *uncertain* presentation). Clone rules: every item
carries source + grading + translation credit; machine translation,
if ever used, is labelled as such per item and never for Qur'anic
text without licensed translation; bell/menu must be real doors
(reminder sheet §0.8.4 / share-copy-reset-font) or absent.

#### 0.8.4 Awrad book & daily-reminder sheet [V4]

Awrad entry is a book, not a list: cover screen (3D cover, “DUAS
FROM BOOKS”, Arabic title/author, “7 sections · 189 duas”, provenance
copy, **Open the duas**) → sections list (7 Arabic rows, counts
12/36/25/65/6/30/15, chevrons) → section reader (§0.8.3) whose
source block credits the Awrad book per item. Clone: original cover
art; corpus only under licence with per-item source; section counts
from manifest (they must sum to the headline total). Daily-reminder
sheet: centred card over dimmed reader, title + one-line explanation
(“gentle reminder… usual time… change any time in Settings”), No/Yes
pill buttons. Not established: trigger rule (first completion? bell
tap?), Yes outcome/schedule, No persistence. Clone: ask once, honour
No permanently until Settings change, schedule locally only.

#### 0.8.5 Khatmah Details, Daily Wird, Read-up-to & Index [V4]

Details card: ring % (0% → 33% after one of three wirds), name,
completed-wird line, created timestamp, Pause; current-wird range;
Resume (primary) / Mark this wird done / Add pages I've read /
Restart Khatmah (destructive-tinted). Mark-done: advances current
wird, ring + Daily Wird states update, “Progress saved” toast.
Daily Wird: dated rows with state icon (done check / current ring /
upcoming hollow), range, date label (Today + weekday/date), chevron
on tappable rows; upcoming-wird sheet offers mark-previous-part-done
and reset-date-to-today. Restart: confirm then fresh khatmah at 0%
with new created timestamp (confirm copy *uncertain*); clone must
state what happens to history and never restart silently.
Read-up-to sheet: title, instruction line, page wheel
(`Pg n · Surah`, centre-highlighted), Save; saving marks progress to
that page (last page of wird marks wird done, per instruction copy)
and Resume/reader lands accordingly. Index from reader: copy +
Change header, four tabs, surah search, Juz'-sectioned rows
(verses, Makkiyah/Madaniyah, start page, current-page disc) —
confirming §6.7 [V1] live with juz grouping. Not established:
Pause/`…`/history interiors, wheel bounds, missed-day re-dating.

#### 0.8.6 Qibla & Mosques map [V4] (+ §0.9 [V5-P])

Full-bleed satellite map under back/title/search chrome; heading ·
Qibla bearing · Kaaba distance pills; compass ring (cardinals, Kaaba
marker on bearing line) centred on user; brown mosque pins;
selected-mosque pill with distance; “200 mosques nearby” bottom
pill; Kaaba button; provider attribution; mini-player + tab bar
float above. Zoom range is extreme: street/building scale out to
regional scale with pin clustering/blanketing and the compass ring
scaling with the map. Tools preview card mirrors a mini satellite
view with bearing pill, nearest distance, nearby count and LIVE
label. Clone rules: licensed map provider + attribution; bearing/
distance computed from real (or labelled manual) location; nearby
counts state their radius and data source/date; pins must not
blanket the map without clustering at city zoom; no location →
§16.1 failure state with manual path, never a dead map. Mosque
list/detail/directions grammar is specified from parent-supplied
Video 5 detail in §0.9.

#### 0.8.7 Statistics, More Insights & Smart Reminders [V4]

Three statistics surfaces share one grammar — Reading, Athkar,
Tasbih/Misbaha — entered from Tools Statistics cards. Reading/Athkar:
Statistics tab (headline stat cards, definition caption, Week/Month/
Year segmented, bar chart with range + average + avg line) and More
Insights tab (insight banner with “model coming soon” honesty
caption, Today's Wird/dhikr with confidence %, Current/Longest
Shine, month total, Trend, Consistency %, Consistent Reader card
with reader-type chip, Preferred reading time, Last 14 Days chart;
Athkar adds last-7-days per-set bars). Tasbih Statistics: weekly
activity bars, Top dhikrs 1–3, Recent log. Overflow menu: Reminder
settings · Clear statistics. Smart Reminder Settings: Enable /
Adaptive / Motivational / Silent toggles with explanatory captions
and an on-device privacy footer. Clone rules: every metric defined
in words beside its number (20-second page rule pattern); no
confidence/trend/preferred-time claims without a real, describable
model — “model coming soon” honesty is the minimum; shine/streak
language must not shame (§0.4 — encouragement copy only, no loss
framing); statistics and reminders are local-only, clearable, and
Clear states its scope with confirmation; weekly report
(parent-supplied, *uncertain*) must be capturable before claiming.

#### 0.8.8 Explore & Misbaha completion/share [V4]

Explore grid confirms §0.7.8 [V3] with live subtitles. Misbaha
confirms §0.7.1–0.7.3 [V3] and adds: completion screen on
successive loops of the same dhikr (Share progress level / Continue
tasbih / Back to list), share payload as text summary (completion
title, dhikr, `33/33`, time) via system share/compose, and chip
switching preserving per-dhikr counts with ring reset. Clone rules:
share is user-initiated text only by default, no recipient/contact
data in payload, no public leaderboard tie-in without Mohammed's
ruling (§0.7.3); completion celebration is private and skippable.

Consequences for earlier sections: Tools (§12), Athkar (§14),
Khatmah (§15) and Qibla (§16) move from single-recording depth to
full-flow observed [V4] — Awrad book/sections, full Hisn list,
daily-reminder sheet, Khatmah mark-done/Daily Wird sheets/Read-up-to
wheel/restart, Index juz sections, satellite Qibla zoom range and
nearby counts, Statistics/More Insights/Smart Reminders, and Misbaha
completion/share are now specified behaviour, not [P]. Corpus depth
(Hisn/Awrad text and translations), map data and metric formulas
remain licence/definition-gated.

### 0.9 Video 5 map addendum — Qibla & Mosques discovery [V5-P]

**Provenance (read first):** the Video 5 file's sampled-frame
timeline appears the same as Video 4's (§0.8, 300–340 s map segment),
so the discovery detail below is **parent-supplied [V5-P], not
independently frame-observed or timestamped in this revision**. It
is specified here so the mosque list/detail/directions gap closes
as a build specification (§16, §18, §19 item 12); it must not be
claimed as frame-verified Golden UI until a capture shows it.
No place names, addresses or phone numbers are transcribed.

Parent-supplied observed grammar [V5-P]:

- **Map:** Qibla & Mosques satellite map with mosque pins (as §0.8.6
  [V4]); **“Search this area”** affordance after panning/zooming,
  with a **nearby count** for the searched area.
- **Categories:** place-category selector — **Mosques · Islamic
  Schools · Halal · Shops** — filtering pins and list together
  (*uncertain*: exact Halal/Shops label scope, e.g. halal food vs
  general shops).
- **List:** sortable place list with sort options **Closest ·
  Highest rating · Name**; sort applies to the current
  category/area results.
- **Place cards:** photo, name, rating, distance, **Open now**
  state, address line.
- **Place detail:** photo, name, rating, reviews, **Open now**
  state, phone, **Directions** action, **Share** action.

Clone rules [P]: place data from a licensed/attributed source only
(OSM/ODbL pattern already in Tayiba Nearby [T], or platform maps
framework); ratings/reviews/photos/phone/opening-hours only where
the source licence permits display and caching, with source
attribution and data date; Open-now computed from stated hours and
labelled stale when hours are unknown — never guessed; Directions
hands off to the user's maps app (no in-app routing claim); Share
sends name + address + map link only, user-initiated; search-this-
area states its radius/area and result count honestly, including
zero-result and offline states; category filters must not imply
religious certification (Halal) beyond what the data source asserts
— label the source of any halal claim. **Gap status:** with this
addendum the map-picker/mosque-discovery specification gap is
closed; implementation and frame verification remain open (§18).


### 0.10 Video 6 (722 s, final video) — observed timeline [V6]

Privacy note: **personal data in Video 6 is excluded** — share-sheet
contacts/recipients, personal names, account details and personal/system
notifications are not transcribed or described; the share sheet is
specified by structure only. Method/provenance: actual frames were
inspected for the segments below; boundaries marked `~` are approximate
and must not be sharpened by guesswork. Everything is **[V6] observed**
unless marked *uncertain* (exact option set/order/copy/size not
established by the inspected frames) or **[S-P]** (parent-supplied
settings scope, §0.11 — not frame-verified). Original-content rule (§21)
applies throughout: behaviour/layout transfer; backgrounds, book covers,
tafsir/translation/hadith texts, reciter audio/portraits and catalogue
data do not. Displayed catalogue counts are Golden's, never Tayiba's.

| Time | Observed [V6] | Not established / gap |
|---|---|---|
| **0–~360 s** | **Media Library + recitation-video generation**: My generations / generate-recitation-video flow with a design surface offering **portrait/landscape**, **bright/dark backgrounds**, a **brightness range** control, **reciter** choice, **from/to** verse range, **text size**, **verse display**, and **scrolling translation**; a **prepare** step, a **creating** (rendering/progress) state, and the resulting **generations** list. **Playlists**: create flow with **range** and **repeat**. A **reciter page** with **Download all**. **Search** with filters **All · Surah · Quran Text · Topics · notes · reciters · tafsir books** (labels as inspected; capitalisation/order beyond this set *uncertain*). **Tafsir/translation download** affordances | Exact step order/screen titles, background catalogue, brightness range/step/default, text-size range, scrolling-translation speed/sync rule, verse-display variants, render time/format/resolution, export/share destinations, failure/cancel/retry, storage per generation, playlist range/repeat grammar (count/delay), Download-all scope/size/queue, typed search results per filter, download sizes/progress/completion for tafsir/translation. Recitation/background/translation licensing (§21) |
| **~370 s** | **Tools** root revisited (transition into Settings; consistent with §12/§0.8.1) | No new Tools behaviour is claimed from this segment |
| **380–470 s** | **Settings → Appearance**: **colour dots** (scheme swatches), **auto dark** control, **font** control, **tajweed** toggle/control, **topic** (colour-by-topic) control, **player/khatmah transparency** control. Settings rows then seen in sequence: **Account & Sync · Mushaf · Appearance · Reading · Notifications (10 on) · Progress · Language · Hijri · Storage · Support · Contact · Share · Follow · Thanks** (row labels as inspected; grouping/order beyond the sequence *uncertain* — reconcile with §13.1, do not silently overwrite it) | Exact colour-dot set/order/names (the beige/grey/green/turquoise/red/blue/purple set is **[S-P]**, §0.11, not frame-verified here), auto-dark rule (device vs sunset is [S-P]), font family/size range, tajweed/topic option depth, transparency range/default, interiors of Account & Sync/Mushaf/Reading/Progress/Hijri/Support/Contact/Follow/Thanks beyond what other videos show |
| Following Settings (exact times not supplied) | **Language list of ~18 languages**; switching to **Arabic** re-renders the UI **RTL**. **Storage** surface covering **audio** and **books**. System **share sheet** opened from Share (structure only; contacts excluded) | Exact 18-language set/order/native names, per-language completeness, whether switch needs restart, RTL mirroring quality per screen, storage totals/per-item sizes/delete actions, share payload/link. The 18-language target in §0.11 is [S-P]; [V6] establishes only "~18 listed + Arabic switch flips RTL" |
| **500–722 s** | **Books — Arabic library**: category list with displayed counts **Mushaf prints 8 · Tafsir 82 · Translations 160 · Hadith 32 · Asbab (causes of revelation) 2 · Word meanings 7 · I'rab 1 · Sarf 1 · Balagha 1**; category interiors; **download prompts showing sizes**; **reader samples** for downloaded/opened books | Exact Arabic category titles/order, book lists/authors/languages per category, prompt copy/buttons, size per title, progress/cancel/failure, reader chrome (search/bookmarks/font/anchoring to ayah), offline behaviour. Counts must never be copied as Tayiba counts (§0.4.3); every text/cover is licence-gated (§21) |

#### 0.10.1 Recitation-video creator & generations [V6]

The creator is a design-then-render flow, not a single form: choose
orientation (portrait/landscape), background (bright/dark set) and
brightness, reciter, from/to range, text size, verse display and
scrolling translation; **prepare**; **creating** progress; the result
lands in **generations**. Clone rules [P]: live preview at the chosen
aspect ratio before prepare; range validated (from ≤ to, within one
surah or stated cross-surah rule); brightness/text-size changes preview
instantly and never reduce verse legibility below a contrast floor;
scrolling translation stays synchronised to recitation or is labelled
unsynchronised; creating shows determinate progress with cancel, and a
failed render keeps the design for retry; generations list shows
thumbnail, range, reciter, duration, size, date, play/share/delete;
export is a real rendered file (music-free by default) using only
licensed recitation/translation/backgrounds, with surah/ayah source
label burned in or attached. A saved-design-only placeholder must be
labelled sample — it is not a generation (§18/§23).

#### 0.10.2 Playlists, reciter page, search & downloads [V6]

Playlist creation takes a **range** and a **repeat** setting [V6] —
extending §10.5 presets with user range/repeat authoring; repeat
count/delay grammar remains *uncertain*. Reciter page offers
**Download all** [V6] (confirming §10.2 live). Search filter set is now
observed in full as inspected — **All · Surah · Quran Text · Topics ·
notes · reciters · tafsir books** [V6] — closing the §8 "full chip set"
gap at label level; per-filter result grammar remains *uncertain*.
Tafsir/translation entries carry download affordances [V6]; clone:
size before download, queue/pause/resume/delete through the shared
download manager (§9.4), downloaded state visible in search, Books and
Settings → Storage alike, and no download badge without a real pack.

#### 0.10.3 Settings, Appearance, Language, Storage, Share [V6]

Appearance [V6]: colour dots + auto dark + font + tajweed + topic +
player/khatmah transparency on one surface — §13.3 is updated
accordingly; exact values remain *uncertain* and the richer scheme/
dark/icon/font scope is [S-P] (§0.11), not observed. Settings root
sequence [V6] adds **Thanks** and confirms **Notifications (10 on)** as
a live count; §13.1 grouping stands unless a capture proves otherwise.
Language [V6]: ~18 listed, Arabic switch flips the whole UI RTL —
clone ships a language only with proofread UI + religious content for
it (§13.7), preserves reader/khatmah position across switch, and
mirrors chrome without mirroring the Mushaf page itself. Storage [V6]
covers audio + books (confirming §13.9's two rows live); clone shows
per-category totals from real packs, per-item delete, and free-space
honesty. Share [V6] opens the system share sheet; payload/link
*uncertain*, contacts excluded.

#### 0.10.4 Books Arabic library [V6]

Nine categories with counts 8/82/160/32/2/7/1/1/1 (above) — note
Mushaf prints **8** here vs **5** in the earlier recording (§9.1):
counts are catalogue-state, not constants; Tayiba derives every count
from its licensed manifest and shows its own smaller numbers honestly.
Category → titles → download prompt **with size** → reader sample
[V6]. Clone rules [P]: prompt states size, language, source/licence
line and offline scope before confirming; reader anchors tafsir/
translation/word-meaning/i'rab/sarf/balagha to the current ayah where
the work is ayah-indexed, keeps Arabic RTL typography with adjustable
font, and never presents a sample excerpt as the full book. Asbab,
i'rab, sarf and balagha depth is scholarly-review-gated (§21).

Consequences for earlier sections: the ayah-video creator moves from
entry-only [V2] to a specified design/prepare/creating/generations
flow [V6] (§10.2); playlist range/repeat authoring and reciter
Download-all are confirmed (§10.2/§10.5); the search filter set is
closed at label level (§8); Appearance, Language (~18 + Arabic RTL),
Storage (audio/books) and Share are observed surfaces (§13); Books
category interiors, size-bearing download prompts and reader samples
are observed (§9) — while catalogue *content* stays licence-blocked
and exact option values stay *uncertain*.

### 0.11 Parent-supplied settings scope to implement [S-P] — NOT frame-verified

**Provenance (read first):** the scope below was supplied by the parent
agent as implementation scope. It is **[S-P], not frame-verified**:
no row, label, order, default or value here may be claimed as Golden
behaviour. Where it overlaps [V6] (§0.10.3), the observed part is only
what §0.10 states. It is specified so implementation has one checklist;
frame verification remains a §20 capture item.

- **Profile:** guest-first profile surface; profile **search**;
  no sacred content behind account/profile (§0.4).
- **Appearance schemes:** colour schemes **beige · grey · green ·
  turquoise · red · blue · purple**; **dark** mode with **auto**
  following **device** or **sunset**; **app icon** colour choice;
  **font** choice/size. (Colour dots + auto dark + font are [V6];
  this scheme set, sunset rule and icon choice are [S-P].)
- **Reading:** layout options; page colours; tajweed; transparency;
  marks; keep-awake; clock; auto-next. (Tajweed/topic/transparency
  controls are [V6]; layouts/marks/awake/clock/auto-next depth [S-P],
  subject to Mohammed's reader rules §6.3 which always win.)
- **Audio:** offline management; storage; cache controls.
- **Notifications:** master switch + category toggles (the live
  "10 on" count is [V6]; master/category structure [S-P]).
- **General:** language picker targeting **18 languages** (~18 listed
  + Arabic RTL switch are [V6]; the exact 18 and completeness [S-P]).
- **About:** premium entry; version; contact; share; rate; privacy;
  terms; website; socials. (Contact/Share/Follow rows are [V6];
  rate/privacy/terms/website/social set [S-P]; only real published
  channels/links may be listed — never invented.)
- **Premium:** plans surface; **sacred content is never locked**
  behind premium (§0.4.2) — premium may cover convenience/supporter
  value only, stated plainly on the plans surface.
- **Prayer:** calculation method with **angles**; **Asr** rule;
  **timezone**; **Hijri** adjustment; per-prayer **sound** and
  **offset**. (Hijri row is [V6]; method/angles/Asr/timezone/sound/
  offset depth [S-P]; values need named-authority sourcing.)
- **Location:** city picker; map picker.
- **Alerts:** share action. (Alerts feed/share grammar is [V2] §11;
  this settings-scope share entry is [S-P].)

Clone rules [P]: every [S-P] control must be a real door with live
effect or labelled planned — no fake toggles, plans, prices, links or
channels; premium never gates Quran/athkar/prayer content; prayer
method changes recompute times everywhere (strip, notifications,
calendar) with the method named beside the times; location changes
recompute prayer/Qibla/nearby together; sunset-auto uses the chosen
location's sunset, labelled as such.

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
  (f060 ~3:56, Cancel left), ayah menu [P], Add-copy sheet [V1 130–197 s, §5.3].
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

## 5. Quran cover & copies carousel [V f006 ~0:20] [V1 98–128 s]

### 5.1 Elements

- Full-screen warm beige backdrop, soft vignette; **no tab bar, no top
  chrome** except language pill top-right ("🌐 English" capsule)
  [V1 98–128 s: **English** pill confirmed on the copies screen].
- Centred physical book, ~78% screen width, portrait ≈1:1.45, navy field,
  gold arabesque frame, central medallion, drop shadow, slight top light.
  Clone artwork must be original (§21) — same *presence*, different
  ornament.
- "Current" badge: small tan capsule overlapping the cover's top edge,
  centred, on the active copy only [V1 98–128 s confirmed].
- Edit pencil: cream circle overlapping top-right cover corner
  [V1 98–128 s confirmed present; its sheet is still not observed].
- Copy name under the book, Arabic bold (مصحف التلاوة in the recording —
  clone shows the user's copy name), then edition line in grey:
  "Hafs narration second Madinah print 2001 (1422H)" [V exact string
  pattern: `{riwayah} narration {print} {year} ({hijri}H)`].
  [V1 98–128 s] Copy names as read in Video 1: `Warsh`, `Faced`, `Am`,
  `Hats`, `مصحف التلاوة` — several appear truncated at carousel size, so
  the clone must not treat those strings as full names; each copy carries
  a narration/print subtitle under its name.
- Button row depends on state [V1 98–128 s]: the **current** copy offers
  **Continue** (brown capsule, white text) + **Start** (tan capsule,
  brown/black text), equal width; a **non-current** copy offers a single
  **Open** action instead. (Earlier wording "Continue reading" /
  "Start from Al-Fatihah" [V] is the same pair, fuller labels.)
- **Add new** copy affordance (tan capsule, centred, narrower)
  [V1 98–128 s; earlier "+ Add a new Quran Copy" [V]] → §5.3.
- **Vertical carousel** [V1 98–128 s]: copies stack vertically, the
  adjacent cover **peeks** from the edge of the stack, and **dots**
  indicate position. This corrects any horizontal-swipe assumption from
  the 277 s frames (f006 edge peek): cycling copies is a vertical
  scroll/swipe through the stack.

### 5.2 Behaviour

- Tap cover or Continue reading → book opens (§6) at last position of
  that copy. Start from Al-Fatihah → opens at page 1 without erasing the
  saved position [P: confirm only if it would move a khatmah anchor].
- Vertical swipe/scroll cycles copies through the stack, adjacent cover
  peeking, dots updating [V1 98–128 s]. Whether merely settling on a copy
  makes it Current, or only **Open**/**Continue** does, is not
  established [gap §19]; clone rule [P]: Current changes only on
  Open/Continue, so browsing the stack never silently switches the
  reader's edition. Non-current copy → **Open**; current copy →
  **Continue** (last position) or **Start** (from the beginning)
  [V1 98–128 s].
- Edit pencil → copy options sheet [P, not observed]: rename, edition/
  riwayah, page colour, set current, download/remove offline pages,
  delete copy (destructive confirm; deleting the last copy is blocked).
- Language pill → language list (§13.7); changing language re-renders UI
  and edition line, position preserved.
- Add new → Add-copy sheet (§5.3) [V1 130–197 s] → name the copy →
  download confirmation (size shown) → progress card (% + "Downloading")
  → new copy appears in the carousel and in Books → My Quran Copies
  [P for placement/Current-on-add, not shown in Video 1].

### 5.3 Add copy — edition / riwayah picker [V1 130–197 s]

Observed end-to-end in Video 1; this replaces the earlier [L]/[P]-only
description of this flow.

**Sheet:** presented over the copies screen, **Cancel** to dismiss.
Segmented control with two segments:

- **Hafs Narration Prints** — print editions listed by year, Gregorian
  with Hijri alongside: **2001 (1422H)**, **1985 (1405H)**,
  **2017 (1439H)** [V1].
- **Other Narrations** — **Qaloon** (King Fahd print) and **Warsh**
  (Madinah print, Arabic) [V1].

Each row is an edition (narration + print), not merely a riwayah name:
the same narration can appear in several prints, and the print is part
of the copy's identity and subtitle (§5.1).

**Edition detail:** selecting an edition opens its detail: a two-page
**spread preview** of the printed pages, a **title chip** naming the
edition, and a **save-name field** for naming the new copy. **Add is
disabled until a name is entered** [V1] — the clone must reproduce this
gate exactly (empty/whitespace-only name keeps Add disabled [P];
duplicate-name handling is not observed [gap §19]).

**Download:** confirming Add shows a **download confirmation stating the
size**, then a **progress card** with a percentage and **"Downloading"**
label [V1]. Not observed: per-edition sizes, completion state,
cancel/pause/resume, failure/retry, insufficient-storage handling, or
whether reading is available for already-fetched pages during download
[gap §19] — clone behaviour for those follows §9.4 [P] and must not be
described as Golden behaviour.

**Licensing boundary unchanged:** Golden's catalogue (Hafs prints,
Qaloon King Fahd, Warsh Madinah) evidences the *shape* of the picker
only. Tayiba lists an edition only when its page artwork/text is
licensed and proofread; unlicensed editions are **absent**, not greyed
teasers (§21). Switching edition preserves canonical `surah:ayah`,
bookmarks, wird and repeat range [P]. Tayiba today: Hafs SVG leaf +
cover editions in Books [T]; Warsh/Qaloon page content is
licence-blocked sample [T] — the Add-copy sheet, name gate and download
card are therefore a **Partial** gap (§18), not a content claim.

### 5.4 States & edges

- First run: one default copy (Hafs), Continue reading becomes
  "Start reading" or Continue = page 1 [P].
- Copy downloading: progress ring on cover, reading allowed for fetched
  pages, unfetched page shows download state (§6.6).
- Many copies: carousel dots collapse to `n / total` past 7 [P].
- Cover is the Quran tab root: leaving via system back/gesture returns to
  the previous tab, not out of the app [P].

**Current Tayiba:** photoreal cover (2 editions), Continue/Start/Add in
Books; **no edit pencil or language pill on the cover itself, no vertical
copies carousel with peek/dots, no Continue+Start-vs-Open state split, and
no observed-shape Add-copy sheet** (segmented prints/narrations, spread
preview, name gate, download size + progress card) — Partial (§18).

---

## 6. Mushaf reader — the book [V f001, f004–f005, f007–f008, f050–f053] [V1 0–28 s, 78–98 s]

The most important screen in the clone. Mohammed: the Quran layout is
"the most importance" and must be the same exactly; where his later
geometry directions refine it, those win and are marked [M].

### 6.1 The page

- Full-bleed cream printed page, 15-line Madinah layout, ornate surah
  band with surah name in calligraphy, Basmala on its own line, ayah
  medallion markers with numerals, justified lines edge-to-edge
  (f001 Al-Baqarah p.5; f005/f007 Al-Fatihah p.1; f050 p.1 with band).
  [V1 0–10 s] Pages 1–5 turn on the same cream page; the copy in use may
  be Warsh (`Warsh?` — the index header at 34–78 s reads Warsh, but the
  narration of the pages at 0–10 s is not confirmed from the page alone,
  so Warsh page artwork remains unobserved as artwork).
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
| Left | bookmark ribbon icon + `Juz' n` | Bookmark toggle for current page/ayah + juz indicator [V1 0–10 s pills; 20–28 s toggle + toasts, below]; long-press → bookmarks list [P] |
| (Video 1) | `play?` pill among the top pills [V1 0–10 s] | Function not established — page recitation play is [P] until tapped on camera; do not label it definitively in UI copy or marketing |
| Centre-left (appears in khatmah/toolbar state f050) | open-book icon | Reader tools / copy switch [P — not observed tapped] |
| Centre | grid (4 dots) icon | Index — Surah List · Parts · Notes · Bookmarks (§6.7) [V1 34–78 s] |
| Right | `<` + surah name (Al-Baqarah / Al-Fatihah) | Surah picker / back-to-cover affordance [P — verify §20] |

Foot row:

| Element | Content | Notes |
|---|---|---|
| Left/centre pill (khatmah state f050) | book icon + `197` + progress track + `5%` | Khatmah wird progress: pages read in wird + %; pointer-transparent in Tayiba [T] |
| Right pill | `Quarter of Hizb 1` + page number `5` (f001); `Hizb 1 · 1` (f050) | Hizb fraction label + printed page number |

Bookmark feedback [V1 20–28 s]: toggling the bookmark pill confirms with
a toast — **“Page bookmarked”** when added, a corresponding **removed**
toast when toggled off. Clone rule: the toast names the page action,
never blocks reading, and is announced to VoiceOver/TalkBack [P];
duration/position are not established by Video 1 [gap §19].

Tayiba divergence [M]: **only the page number is always shown**, fixed
alone in the extreme bottom corner (right on odd pages, left on even —
book-spread logic); hizb info is a separate pill that follows auto-hide
with all other chrome. This is Mohammed's explicit correction and
supersedes the combined Golden foot pill.

### 6.2b Explore Mode [V1 12–18 s]

A distinct reader-adjacent mode observed in Video 1 (entry/exit gesture
not established):

- Chrome: **gear** + **search** pills, a title, and a **filter** control.
- Prayer line: **`Fajr`**, an **after/countdown** element, and the time
  **`05:37 AM`** together — next-prayer name + countdown + clock time
  (contrast the Tools strip's `--:--` no-location state, §12; here a
  location/time evidently exists). Sunrise-as-boundary rule (§12) still
  applies [P].
- The Mushaf page is shown **faded** (dimmed under/behind the mode's
  surface), keeping page context visible without competing for reading.
- **Right-edge mini-page scrubber thumb**: a small page thumbnail/thumb
  on the right edge for scrubbing through the book [V1]. This is the
  first observed scrubber; its tooltip/label while dragging is not
  established, and it is observed in Explore Mode — the plain reader's
  edge scrub (§6.4) remains partly [P].
- Bottom bar: **surah name**, **`Page 5`**, and an **ellipsis (`…`)**
  menu affordance (menu contents not observed).
- **Reciter row** offering **play from this page** — recitation starts at
  the current page from within Explore Mode [V1]; reciter identity,
  repeat/highlight behaviour and licensing are not established.
- The **tab bar is visible** in Explore Mode (unlike inside the book,
  §6.2), so Explore is a tab-level surface over a faded page, not the
  immersive reader.

Clone gaps: filter options, ellipsis contents, scrubber tooltip,
entry/exit, and reciter depth are §19 items; Tayiba has no Explore Mode
surface yet — **Missing** (§18), to be built to this shape with licensed
recitation only.

**Two-page spreads [V2 21–45 s]:** Explore also presents the Mushaf as
**facing two-page spreads** — left and right printed pages side by side
in book order (RTL: the earlier page on the right) — and the spreads
**scroll** through the book. Clone rules [P where V2 is silent]: spread
pairing follows the printed book (even page left, odd page right in
RTL), the gutter/spine sits between the leaves without covering ink,
scrolling advances spread-by-spread with the current surah/page chrome
(§6.2b bottom bar) tracking the spread, and tapping a page/ayah in a
spread opens the single-page reader at that position. Pairing at the
book ends (cover/title leaf, pp.1–2, p.604/back cover), snap vs.
free-scroll, pinch zoom within a spread, and ayah-tap behaviour in
spread are not established by Video 2 [gap §19]. This spread
presentation is Explore's; it does not by itself establish the plain
reader's landscape spread (§6.4), which remains specified separately.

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
- Edge scrub thumb: Golden shows a side tab while turning [V], and
  Explore Mode shows a **right-edge mini-page scrubber thumb**
  [V1 12–18 s, §6.2b]; the plain reader's scrub tooltip text is still
  unobserved. Tayiba has the edge stack but **no scrub thumb** —
  Partial (VIDEO §2.9).
- **Reader view menu [V2 48–57 s]:** the reader offers a view menu with
  four entries — **Bookmarks**, **Pages**, **Vertical page scrolling**,
  **Vertical with translation**. Bookmarks/Pages read as navigation
  destinations (bookmarks list; page picker/grid) sitting in the same
  menu as the two vertical reading modes; the exact grammar, selected
  marking and persistence are not established [gap §19]. Clone rule
  [P]: the menu is one sheet/popover from reader chrome, the active
  reading mode is marked, Bookmarks opens the Index Bookmarks tab
  (§6.7) and Pages opens page navigation, and choosing a vertical mode
  re-renders the same canonical position without losing place,
  bookmark, khatmah anchor or recitation position.
- **Vertical page scrolling [V2, after 48–57 s]:** observed live —
  pages scroll vertically as a continuous column instead of turning.
  Clone rules [P where V2 is silent]: printed-page leaves keep their
  geometry and order top-to-bottom, page numbers/juz markers remain
  legible at leaf boundaries, chrome follows the same auto-hide rules
  (§6.3.5), position persists as canonical `surah:ayah` + page, and
  switching back to Pages restores the turned-page reader at the same
  place. Boundary treatment and mid-scroll anchoring are §19 items.
- **Vertical with translation [V2 48–57 s]:** the vertical column with
  translation shown alongside the Arabic. Whether translation
  interleaves per ayah or per page, and its language/source, are not
  established [gap §19]; clone translation is licensed, source-labelled
  and follows the reader's chosen translation (§17.1), never sample
  text presented as real.
- Landscape single-large-font vs two-page spread and landscape touch:
  Golden Reading settings claim these [V/VIDEO §2.10]; Video 2 observes
  two-page spreads in **Explore** (§6.2b) and landscape in **Watch**
  (§10.6), not the plain reader rotated. Tayiba keeps translation/
  transliteration/word-by-word/auto-scroll/keep-screen-on and a working
  visible-clock pill, but vertical modes, the view menu and reader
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
| Zoomed | Pinch 1–3×, pan, double-tap toggles 1×/2×; page-turn gesture disabled above 1×; pills stay fixed. **Zoom slider with % readout [V2 75–96 s]:** a slider sets page zoom with the current percentage shown, including **tajweed zoom** — at zoom the tajweed colouring is visible/applied on the page. Slider range/step, %-basis, and whether tajweed colours are threshold-triggered or separately toggled are not established [gap §19]; clone: slider and pinch stay in sync, % is announced to VoiceOver, tajweed hues pass §2.1 contrast on every page colour, and a return-to-100% affordance exists [P] |
| Khatmah active | Khatmah bar (§6.2) below top pills, transparency per Appearance slider; absent with no khatmah |
| Clock visible | Small clock pill ticks each minute (Reading toggle) [T] |
| End of book | Back cover; Continue becomes Restart/Close; khatmah completion flow if wird finished (§15) |
| Rotation | Portrait locked by default [P]; landscape spread is a labelled gap, not a broken rotation |

### 6.7 Index — Surah List · Parts · Notes · Bookmarks [V1 34–98 s]

The grid pill opens the **Index**, observed in full in Video 1. This
replaces the earlier [P]-only surah-grid description.

**Header:** the current copy/narration (reads **`Warsh`** in Video 1)
with a **Change** affordance beside it — presumed door to the copies
carousel / Add-copy picker (§5) [P: destination not shown]; a **search**
field filters the index (scope/results not established [gap §19]).

**Segmented tabs:** **Surah List · Parts · Notes · Bookmarks** [V1].

- **Surah List:** surahs grouped under **Juz' section headers** (the list
  is juz-structured, not a flat 114). Each surah row shows the surah,
  its **verse count**, **Makki/Madani** classification, and its
  **starting page**. The **current surah is marked with a circle**
  indicator on its row. Tap a row → reader at that surah [V1 jumps
  below].
- **Parts:** hizb/quarter navigation. Rows are organised by hizb and its
  quarters; each row shows the **Arabic incipit** (opening words of that
  part), a **fraction circle** indicating the quarter position
  (¼ / ½ / ¾ / full hizb), and the **page number**. Tap → reader at that
  part [P for tap, consistent with Surah List jumps].
- **Notes:** the reader's verse notes, with a **sort control (by date /
  by page)** and an **empty state** when there are none; guidance in the
  empty state indicates a note is added by **tap-and-hold on a verse**
  [V1]. The note editor itself is not observed [gap §19].
- **Bookmarks:** page/verse bookmarks (cf. toast toggle §6.2), same
  **sort by date / by page** control, same **empty state** and
  **tap-and-hold-a-verse** guidance [V1]. Whether page bookmarks and
  verse bookmarks list together or separately is not established.

**Jumps:** selecting from the index lands directly in the reader —
observed jumps to **page 22** and **page 128** [V1 78–98 s]. Back
behaviour (return to Index vs. cover) and khatmah-anchor interaction are
not established [P: back returns to the Index with tab/scroll preserved;
a jump never silently moves a khatmah wird anchor].

**Clone rules:** Makki/Madani and verse counts come from the licensed
metadata manifest, never typed from the video; Arabic incipits are
sourced text with the same proofreading gate as the page; current-surah
circle and fraction circles must have text equivalents for VoiceOver
("current surah", "second quarter of Hizb n") [P]. Tayiba's existing
index [T] lacks the four-tab structure, juz-sectioned rows with
Makki/Madani, Parts incipits/fraction circles, and Notes/Bookmarks
sort + empty states — **Partial** (§18).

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
| Vertical swipe/scroll | Copies carousel [V1 98–128 s] | Cycle copies (adjacent cover peeks, dots update); Current changes on Open/Continue [P] |
| Drag page edge / swipe | Reader | Finger-following RTL page turn (§6.4) |
| Tap left/right third | Reader | Next / previous page (RTL) |
| Tap centre | Reader | Toggle chrome (auto-hide enabled only) |
| Tap ayah | Reader | Ayah menu |
| Tap bookmark pill | Reader [V1 20–28 s] | Toggle page bookmark + toast (“Page bookmarked” / removed) |
| Tap-and-hold verse | Reader [V1 34–78 s guidance] | Add note/bookmark (Index Notes/Bookmarks empty-state guidance; editor unobserved) |
| Drag mini-page thumb | Explore Mode right edge [V1 12–18 s] | Scrub through pages (tooltip unobserved) |
| Scroll spreads | Explore Mode [V2 21–45 s] | Move through facing two-page spreads |
| Tap view menu | Reader chrome [V2 48–57 s] | Bookmarks · Pages · Vertical page scrolling · Vertical with translation |
| Scroll vertically | Reader, vertical modes [V2] | Continuous page column (with translation in that mode) |
| Drag zoom slider | Reader [V2 75–96 s] | Set zoom %; tajweed zoom at zoom |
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
  Topics · notes · reciters · tafsir books** — full set as inspected
  in Video 6 [V6 §0.10.2] (earlier recording read "Arabic Quran
  Topics" [V]; label wording/order beyond the inspected set
  *uncertain*).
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

**Current:** Page/Surah/Ayah/Reciter modes + chips (notes/tafsir-books filters to align with [V6]) + 30 juz + suggestions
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
  come from the manifest, §0.4.3]. **Video 6 Arabic library [V6
  §0.10.4]: Mushaf prints 8 · Tafsir 82 · Translations 160 · Hadith
  32 · Asbab 2 · Word meanings 7 · I'rab 1 · Sarf 1 · Balagha 1** —
  prints 8 vs 5 earlier proves counts are catalogue-state, not
  constants.

### 9.2 Behaviour

- Change → copies carousel / Add-copy picker (§5, §5.3) [V1]; selecting a copy makes
  it Current everywhere (cover, reader, Dashboard).
- Category → book list → **download prompt showing size** → **reader**
  [V6 §0.10.4; interiors/prompts/reader samples observed, exact prompt
  copy and reader chrome *uncertain*]. Book detail (description,
  contents, licence/source line) remains [P]. Reading a tafsir/
  translation opens it anchored to current ayah where applicable [P].
- Suggested dismiss persists; save-to-list persists; neither pretends a
  download happened [T].
- Downloaded row swipe → remove download (keeps licence/entitlement);
  storage line links to Settings → Storage & Downloads.

**Video 2 confirmation [V2]:** Books Library live shows **My Quran
Copies**, **downloaded** books and **suggested** books together — the
§9.1 group structure is observed behaviour, not only frame inference.
**Video 6 [V6]:** Arabic-library category interiors, size-bearing
download prompts and reader samples are observed (§0.10.4); book
detail depth, download progress/cancel/failure and reader chrome
remain §19 items.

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
- **Playlists** entry and the reciter **categories Suggested / Murattal /
  Mujawwad / Hadr** are confirmed live in the Media Library, together
  with My generations / create-first-video [V2].
- Reciter sections, each a white group of rows (avatar, name, chevron)
  ending in a "+N more" row with stacked avatars:
  **Suggested Recitations** (incl. "translated (Arabic – English)"),
  **Murattal Recitations**, **Mujawwad**, **Hadr**, **Learning
  Recitations**, **Translated Recitations** (Arabic–Bosnian, Arabic–
  French, Arabic–Indonesian…) [V].

### 10.2 Behaviour

- In-library search filters reciters/sections live, honest empty [T].
- Reciter row → reciter screen: **surah list with Download all and
  play** observed [V2]; per-surah play starts the Listen/Watch player
  (§10.3). Download-all size/queue and per-surah row actions beyond
  play are not established [gap §19]; clone: Download all states total
  size before downloading, queues through the download manager (§9.4),
  and marks downloaded surahs. Repeat/speed live in the player
  (§10.3); sleep timer remains [P]. Playback: background audio,
  lock-screen controls, ayah highlight in reader, resume position.
- "+N more" → full section list with same row pattern.
- Playlists: **9 preset playlists observed [V2]** (§10.5) plus user
  playlists with **create flow taking range + repeat [V6 §0.10.2]**;
  rename/delete/reorder, add from reader/audio/search, offline
  prefetch with total size, share as references-only link/QR [P].
  Tayiba: create/delete/play sample [T].
- Generations → ayah-video creator: entry observed live [V2]; the
  **creator flow is observed [V6 §0.10.1]**: portrait/landscape,
  bright/dark backgrounds, brightness range, reciter, from/to range,
  text size, verse display, scrolling translation, prepare, creating
  progress, generations list. Clone rules in §0.10.1 (live preview,
  contrast floor, cancel/retry, real rendered export, licensed media,
  music-free by default, source label). Tayiba: shallow saved-design
  surface only — **Sample** until real rendering/export exists; the
  card must not fake a generation.

### 10.3 Listen / Watch player [V2]

The audio player is a first-class surface with two modes, **Listen**
and **Watch**, over the same recitation item. Observed controls [V2]:
**repeat range**, **speed**, **download**, **amplifier** (volume
boost), **Play on TV**, **Follow**, and **Replay verse**, alongside
ordinary play/pause and progress. Clone specification:

- **Listen / Watch switch:** toggling mode keeps item, position,
  reciter and repeat range; Watch shows the verse video surface
  (§10.6), Listen shows the audio player (reciter/surah identity,
  progress, controls). Neither mode restarts playback on switch [P].
- **Repeat range:** repeat a chosen range (granularity — ayah range,
  surah, page — and repeat count/delay not established [gap §19]);
  clone shows the active range in words (e.g. `Al-Kahf 1–8 · repeat`)
  with a clear off state, and repeat never silently loops a whole
  surah when the user set verses [P]. Memorisation repeat (count +
  delay) remains [L] until captured.
- **Speed:** playback-speed control (values not established); clone
  offers a labelled rate list, persists per user, and pitch-corrects
  [P].
- **Download:** downloads the playing item for offline use through the
  download manager (§9.4), size stated first [P]; downloaded state is
  marked in player and surah list.
- **Amplifier:** volume-boost control beyond system volume (range not
  established); clone labels it plainly, warns at high boost, and never
  distorts recitation silently [P — hearing-safety copy required].
- **Play on TV:** casts playback to a TV (protocol — AirPlay/
  Chromecast — and TV UI not established [gap §19]); clone uses
  platform casting only, shows the connected device name, and keeps
  phone controls live [P].
- **Follow:** follow control (semantics not established — follow-along
  ayah highlight in the Mushaf vs. following the reciter are both
  plausible; do not label definitively until captured [gap §19]).
  Clone [P]: if follow-along, the reader highlights the current ayah
  and auto-turns (§6.5); the toggle state is visible in the player.
- **Replay verse:** restarts the current verse from its beginning
  without leaving the player; scope (single ayah vs. current range
  start) not established [gap §19].

**Current Tayiba:** sample-ayah streaming with basic play; no Listen/
Watch player surface, repeat range, speed, amplifier, Play on TV,
Follow or Replay verse — Missing/Partial (§18), licence-blocked for
real recitation depth.

### 10.4 Audio Settings & reciter list [V2]

- **Audio Settings** contains **select reciter** (the default/current
  reciter choice) and a **continue** toggle [V2]. What continue
  resumes — last surah/ayah/position, globally or per reciter — and
  the remaining settings rows are not established [gap §19]. Clone
  [P]: continue ON resumes the last listened position on opening the
  player/library; OFF starts the chosen item from its beginning; the
  selected reciter is the same identity used by Explore play-from-page
  (§6.2b), reader recitation (§6.8) and playlists (§10.5), and
  changing it never loses position.
- **Reciter list:** **search** filters reciters; each reciter offers
  **Visit** and **download** actions; the list groups reciters under
  **Suggested** and **Murattal** (full group set in this list not
  established; Media Library categories also include Mujawwad/Hadr
  [V2]) [V2]. Visit destination (reciter surah list presumed vs.
  external page) and download scope/size are not established
  [gap §19]. Clone: Visit opens the reciter surah list (§10.2),
  download states scope + size first (§9.4), search is honest-empty,
  and reciter identity/portraits are licensed or monogram discs (§2.4).

### 10.5 Preset playlists [V2]

**9 preset playlists** are observed, named as read: **Short**,
**Juz Amma**, **Daily four**, **three Quls**, **Friday Kahf**,
**Before sleep**, **Ruqyah**, **Night**, **Friday Reading**, with
**Apply & Play** and **Save** actions [V2]. Clone specification:

- Each preset is a curated, sourced list (surahs/ayah ranges in a
  stated order) — contents, order and reciter per preset are not
  established by Video 2 [gap §19] and must be authored/licensed, not
  guessed from the names. Names transfer as generic worship labels;
  any descriptive copy is original (§21).
- **Apply & Play** applies the playlist (and, presumed, the selected
  reciter/settings) and starts playback in the Listen/Watch player
  (§10.3); the exact apply semantics are not established [gap §19].
- **Save** saves the playlist (presumed as the user's own copy for
  later editing); destination and editability of presets are not
  established [gap §19]. Clone [P]: Save copies the preset into My
  Playlists without mutating the preset; saved copies are renameable,
  reorderable and deletable; presets themselves are not deletable.
- Preset rows show item count/duration and download state once real
  content exists [P]; no preset may list items the manifest cannot
  play (§0.4.3).

**Current Tayiba:** user playlists sample only; the 9 presets,
Apply & Play and Save are Missing (§18).

### 10.6 Watch — verse video [V2]

**Watch** mode plays **verse video** — observed playing **Ya-Sin** —
with an **up next** queue, **Play on TV**, **Video settings**, and
**landscape** playback [V2]. Clone specification:

- The video surface shows the verse (Arabic text over/with the
  recitation) with surah/ayah identity and source label; whether
  videos are generated from licensed recitation or a streamed
  catalogue, and their licensing, are not established [gap §19] —
  clone ships only licensed/generated-from-licensed media, music-free
  by default (§10.2 generations rules apply to exports).
- **Up next:** the queued next item(s) are visible and tappable;
  ordering logic (next surah, playlist order, suggestions) is not
  established [gap §19]; clone states the queue source in words and
  never autoplays unrelated content silently [P].
- **Play on TV** mirrors §10.3 casting for video; **Video settings**
  rows (quality, translation/subtitles, repeat) are not established
  [gap §19] and must be captured before being specified as Golden
  behaviour.
- **Landscape:** playback rotates/expands to landscape full-screen
  (entry by rotation vs. button not established); controls auto-hide
  and return cleanly to portrait Watch/Listen with position kept [P].

**Current Tayiba:** no Watch surface, verse video, up-next queue, TV
playback or video settings — Missing (§18).

### 10.7 States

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
- **Video 2 confirmation [V2]:** the hadith card's source is
  **dorar.net**; **Share** offers **Copy Text** and **Copy Image**
  (share/copy text/image as read — whether the copy actions sit under
  Share or beside it is not established); **Open** leads to an
  **in-app web** view (destination presumed the dorar.net hadith page,
  not confirmed; web chrome/controls not established) [gap §19].

### 11.2 Behaviour

- Scroll feed (newest first); **Open → in-app web view [V2]** of the
  source (dorar.net pattern); clone labels the external source before
  opening, keeps an obvious return to the feed, and never presents
  third-party web content as Tayiba's own. A native hadith detail
  (full text, translation, grading, explanation, related hadith)
  remains [P] in addition to, not instead of, the observed web Open.
  **Share [V2]** includes **Copy Text** (hadith text + source line to
  clipboard) and **Copy Image** (rendered hadith card image to
  clipboard/share) alongside the system share sheet with source label;
  copied payloads carry the source/grading line and no user data [P].
- Mark read / unread dot; notification settings deep-link from feed
  header [P]. Delivery cadence is governed by Settings → Notifications
  (§13.5); the feed is the in-app record of what was sent.
- Clone corpus must be licensed with explanations + source links;
  dorar.net content is not copied (§21).

**Current:** 5 sample hadith, Arabic + translation + source + grade,
Share/Open/Mark-read; **no Copy Text / Copy Image, no dorar.net-pattern
source line, no in-app web Open**, no explanations — Partial (§18).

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
  "Find your Qibla orientation" + chevron. **Video 2 [V2]** confirms
  Tools live — Today's Worship **Athkar** + **Khatmah**, the **prayer
  strip**, and **Qibla & Mosques** shown **LIVE**; the exact meaning
  of the LIVE state/label (live location/compass vs. live content) is
  not established [gap §19] and must not be marketed until captured.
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

**Video 6 sequence [V6 §0.10.3]:** Account & Sync · Mushaf ·
Appearance · Reading · Notifications (**10 on**) · Progress ·
Language · Hijri · Storage · Support · Contact · Share · Follow ·
**Thanks** — grouping/order beyond this sequence *uncertain*; the
table above stands until a capture proves otherwise. The richer
profile/schemes/reading/audio/notifications/general/about/premium/
prayer/location/alerts scope is **[S-P] parent-supplied, not
frame-verified** (§0.11).

Row pattern: small brown/gold glyph, label, value in grey, chevron.
Values are live (notification count updates as toggles change [T]).

### 13.2 Account & Sync

Golden shows On [V]; account model not observed. Clone [P]: guest-first,
optional account, sync scope listed (bookmarks, copies, khatmah, athkar,
prefs), export-my-data, delete account, privacy line. Tayiba: toggle
only — Partial. No sacred content behind account.

### 13.3 Appearance [V/VIDEO §5.2–5.5] + [V6] + [S-P]

Observed [V6 §0.10.3]: **colour dots, auto dark, font, tajweed,
topic, player/khatmah transparency** on one surface (exact dot set/
values *uncertain*). Parent-supplied scope [S-P §0.11]: schemes
beige/grey/green/turquoise/red/blue/purple, dark auto by device or
sunset, app-icon colour, font choice — implement as real controls,
never claim as Golden UI.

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

Golden toggles: visible clock while reading; vertical page scrolling
(**now observed live via the reader view menu [V2 48–57 s]**, §6.4,
together with Vertical with translation); landscape single-large-font
vs two side-by-side pages; touch in landscape; resume from ayah
beginning; return to Mushaf while listening. Two-page spreads are
observed in Explore [V2 21–45 s] and landscape in Watch [V2], not yet
the plain reader rotated. Tayiba keeps: translation, transliteration,
word-by-word, auto-scroll, keep-screen-on, visible clock (working)
[T]; the view menu, vertical modes + reader landscape are labelled
gaps.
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

### 13.7 Language [V/VIDEO §5.8] + [V6] + [S-P]

Observed [V6]: **~18 languages listed; Arabic switch re-renders the
UI RTL**. Target set of 18 with completeness per language is [S-P
§0.11].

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
§5.10], confirmed live as **audio + books storage [V6 §0.10.3]** →
download manager (§9.4) with per-category totals. Audio offline/
storage/cache depth is [S-P §0.11]. Tayiba: row with offline copy
count only — Partial.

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
| Cover / copies | Navy/gold, Current badge, edit pencil, English pill, edition subtitle, **vertical carousel with cover peek + dots**, current = Continue+Start, others = Open, Add new [V1 98–128 s] | Photoreal cover, 2 editions, Continue/Start/Add in Books; **no edit pencil/language pill on cover, no vertical carousel, no Open-vs-Continue/Start split** | Partial |
| Add copy | Sheet + Cancel; segmented Hafs Narration Prints (2001/1422H, 1985/1405H, 2017/1439H) · Other Narrations (Qaloon King Fahd, Warsh Madinah Arabic); spread preview + title chip + save-name field, **Add disabled until named**; download confirmation with size; progress card % + “Downloading” [V1 130–197 s] | Add-copy in Books only; **no segmented prints/narrations sheet, spread preview, name gate, size confirmation or progress card in this shape**; editions licence-gated | Partial / Licence-blocked |
| Index | Warsh + Change header, search, tabs Surah List (Juz' sections; verses, Makki/Madani, page, current-surah circle) · Parts (hizb/quarter Arabic incipits, fraction circles, page) · Notes · Bookmarks (sort date/page, empty states, tap-and-hold-verse guidance); jumps to pp.22/128 [V1 34–98 s] | Surah index exists [T]; **no four-tab Index, juz-sectioned Makki/Madani rows, Parts incipits/fraction circles, or Notes/Bookmarks sort/empty states** | Partial |
| Explore Mode | Gear/search/title/filter, Fajr + after/countdown + 05:37 AM, faded page, right mini-page scrubber thumb, bottom surah/Page 5/ellipsis, reciter play-from-page, tab bar visible [V1 12–18 s]; **two-page spreads that scroll [V2 21–45 s]** | **No Explore Mode surface, no spread presentation** | Missing |
| Reader view modes | View menu: **Bookmarks · Pages · Vertical page scrolling · Vertical with translation** [V2 48–57 s]; vertical scroll observed live | **No view menu, no vertical modes** | Missing |
| Bookmarking | Pill toggle with “Page bookmarked” / removed toasts [V1 20–28 s]; Bookmarks tab in Index | Bookmark toggle exists [T]; **no toast pair, no Index Bookmarks tab** | Partial |
| Reader page | Cream 15-line printed page, band+Basmala | 604 SVG printed leaves + ayah polygons; text fallback labelled; licence to verify | Match / Licence-blocked |
| Reader pills | Bookmark+Juz · `play?` · grid · surah [V1 0–10 s]; foot Hizb/Quarter | Same family (play pill function unconfirmed in Golden, §19); **page number alone fixed corner, hizb auto-hides [M]** | Divergence (kept) / Partial |
| Page geometry | Full-bleed page, pills over page | **Bands 44/56, sides 14, pages 3–604 full-fit Option C, pages 1–2 large margins [M]** | Divergence (kept) |
| Chrome hide | (not observed) | **Auto-hide opt-in, off by default, 2/4/6/10 s [M]** | Divergence (kept) |
| Chrome move | (not observed) | **Long-press drag all chrome, persisted, reset [M]** | Divergence (kept) |
| Page turn | RTL physical turn, edge tab [V]; Explore mini-page scrubber thumb [V1 12–18 s] | Finger-following turn, bend/shadow/spine/edge stack; **no scrub thumb in reader or Explore** | Partial |
| Zoom | Pinch/pan/double-tap [VIDEO]; **zoom slider with % readout, tajweed zoom [V2 75–96 s]** | Pinch/pan/double-tap, turn only at 1×; **no zoom slider/%, no tajweed zoom** | Partial |
| Ayah tap | Menu (play/bookmark/share…) | Menu; tafsir/translation/word depth sample | Partial |
| Reader audio | Page recitation | Sample ayah stream; no licensed full recitation/highlight | Partial/Licence |
| Listen/Watch player | Listen + Watch modes; repeat range, speed, download, amplifier, Play on TV, Follow, Replay verse [V2]; Audio Settings select reciter + continue toggle; reciter list search + Visit/download, Suggested/Murattal [V2] | **No player surface or Audio Settings in this shape**; sample streaming only | Missing / Licence |
| Preset playlists | 9 presets (Short, Juz Amma, Daily four, three Quls, Friday Kahf, Before sleep, Ruqyah, Night, Friday Reading), Apply & Play + Save [V2] | User playlists sample; **no presets, Apply & Play or Save** | Missing |
| Watch verse video | Ya-Sin verse video, up next, Play on TV, Video settings, landscape [V2] | **No Watch surface** | Missing / Licence |
| Khatmah bar | % + wird overlay in reader | % + wird + rule, pointer-transparent, transparency pref | Match |
| Vertical scroll / landscape | View menu + vertical scroll + Vertical with translation observed [V2 48–57 s]; Explore spreads [V2 21–45 s]; Watch landscape [V2]; reader landscape still settings-claim | Labelled gaps; visible clock works | Missing (labelled) |
| Search | Chips **All·Surah·Quran Text·Topics·notes·reciters·tafsir books [V6]**, books shelf+badges, juz row, suggestions, tafsir/translation download [V6] | Modes+chips+30 juz+suggestions+ayah FTS; shelf dismiss/save, **no download badges**; topics sample (10); notes/tafsir-books filters to align | Partial |
| Tools hub | Athkar/Khatmah cards (due/complete states, Resume, day-of-plan, pages-left), prayer strip with live countdown, Qibla & Mosques **LIVE satellite preview** (bearing/nearest/nearby), Statistics cards, Explore grid [V4 0–5, 220–230, 270–300, 395–405 s] | Same structure; due set + stats real; **Dubai times default, no `--:--` state**; Ramadan countdown labelled; **no LIVE satellite preview card** | Partial |
| Settings root | §13.1 + [V6] sequence incl. **Thanks**, Notifications **10 on**; [S-P] profile/premium/prayer/location scope (§0.11) | All rows; live "N on"; Account toggle only; [S-P] scope not yet built/verified | Partial |
| Appearance | Colour dots, auto dark, font, tajweed, topic, player/khatmah transparency [V6]; schemes beige/grey/green/turquoise/red/blue/purple + sunset-auto + app-icon colour [S-P] | Colour+themes, A−/A+, toggles, auto-dark-by-device; **no [S-P] scheme set/sunset/icon, transparency chips** | Partial |
| Notifications | Full toggle set §13.5 | Full set persisted, fasting off; scheduling iOS-prayer-only/Android planned; preview sends nothing (labelled) | Partial |
| Language | **~18 listed, Arabic switch flips UI RTL [V6]**; 27 [L] listing claim; 18-language target [S-P] | Few chips, UI not localised, no full RTL switch | Partial |
| Hijri adjust | Slider | ±day chips | Match |
| Storage | **Audio + books storage [V6]**; audio offline/cache [S-P] | Offline copy count row only | Partial |
| Contact/Follow/Credits | FB/X, transliteration credit | Honest empty/contact, real credits incl. licence flags | Match (honest) |
| Athkar / Awrad | Hub search + Morning 24 · Evening 22 · Sleep 15 · After prayer 15 · **Awrad book (cover, 7 sections, 189 duas, Open the duas)**, Favorites, **full Hisn list (~100 categories)**, reader (Arabic/translation/source/translation-credit, Play the verses, counter, % progress, share), daily-reminder sheet, Wird complete [V4 5–220 s] | Search+star+counter+complete; sample items, 16/132 chapters; **no Awrad book/sections, full Hisn list, Play-the-verses, reminder sheet**; bell/menu partial | Partial/Licence |
| Khatmah | Create, named special plans, reminder time/prayer, continuous, details (ring %, Pause, Resume/Mark done/Add pages/Restart), **Daily Wird dated rows + upcoming-wird sheet (mark previous part done, reset date to today), Read-up-to page wheel + Save, Progress-saved toast, restart confirm** [V4 230–300 s] | Create/continuous/details/dated wird/continue/mark/add/restart; **plans are chips, no reminder picker/scheduling, no Read-up-to wheel or wird sheet in this shape** | Partial |
| Qibla & Mosques | Loading/failure, map picker, satellite+compass+pins, **street-to-regional zoom, 200-nearby count, Tools LIVE preview** [V4 300–340 s]; **search-this-area + nearby count, categories Mosques/Islamic Schools/Halal/Shops, list sort Closest/Highest rating/Name, cards (photo/rating/distance/Open now/address), detail (photo/rating/reviews/Open now/phone/Directions/Share)** [V5-P §0.9] | City chips, drawn preview, sample mosques, fixed bearing, separate OSM Nearby door; **no satellite map, pins, categories, sortable list, place detail, or LIVE state** | Missing/Partial (spec gap closed [V5-P], build + frame verification open) |
| Alerts | Hadith cards + explanation + **dorar.net source, Share with Copy Text / Copy Image, Open → in-app web** [V2] | 5 sample, translation+grade, Share/Open/read; **no Copy Text/Image, no in-app web Open**, no explanation | Partial/Licence |
| Audio | **Creator design (portrait/landscape, bright/dark backgrounds, brightness, reciter, from/to, text size, verse, scrolling translation) → prepare → creating → generations [V6]**; playlist create range+repeat [V6]; presets, categories, reciter Download all [V2/V6] | Sections+search+playlists/presets sample; creator is shallow saved-design, **no real render/export**; translated = labels | Partial/Sample |
| Books | Copies+Change, downloaded, suggested [V2]; **Arabic library 8/82/160/32/2/7/1/1/1, category interiors, download prompts with sizes, reader samples [V6]** | Copies/add; downloaded=copies only; suggested dismiss/save labelled; preview counts/sample shelves, no size-prompt/reader depth | Partial/Licence |
| Editions | Hafs prints 2001/1985/2017, Qaloon (King Fahd), Warsh (Madinah Arabic) in Add-copy picker [V1 130–197 s]; Hafs classic/modern [L] | Hafs leaf; Warsh/Qaloon unlicensed sample; picker shape missing (Add-copy row above) | Licence-blocked / Partial |
| Linguistics/mutashabihat/encyclopedia | Claimed [L] | Sample/labelled or registry placeholder | Partial/Missing |
| Kids/Qaida/Hajj/zakat/widgets/Watch | Claimed [L] | Registry placeholders (49 no-screen features), gated | Missing (gated) |
| Statistics & Smart Reminders | Reading/Athkar/Tasbih statistics, Week/Month/Year charts, **More Insights** (shine, trend, consistency, Consistent Reader, preferred time, Last 14 Days, last-7-days sets), Top dhikrs + Recent log, overflow Reminder settings/Clear statistics, **Smart Reminder Settings** (Enable/Adaptive/Motivational/Silent, on-device privacy) [V4 340–395 s] | Tools statistics from real local logs; **no detail/insights surfaces, metric definitions, or smart-reminder settings in this shape** | Partial/Missing |
| Misbaha | Bead-ring counter, chips, stat pills, completion screen, Share progress level (text), Continue/Back to list [V3 §0.7, V4 405–475 s] | Video-3 clone surfaces in preview+native (sample-labelled); completion/share parity to verify against V4 | Partial |
| Registry 144 | — | 95 real screens via Directory, 49 labelled planned; 60/60 preview routes reachable | Internal QA only |

**Reading the matrix (Video 6 + [S-P] update):** Video 6 closes the
creator flow, search filter set, Appearance/Language/Storage/Share
surfaces and Books interiors/prompts/reader samples as observed [V6]
(§0.10); Tayiba's creator remains sample (no real render/export),
catalogue content licence-blocked, language/RTL and storage depth
partial. The parent-supplied settings scope [S-P] (§0.11) is build
scope, not evidence, and is audited as such in §23.
**Reading the matrix (Video 4/5 update):** Video 4 moves the full
Athkar/Awrad flow, Khatmah details/Daily Wird/Read-up-to/restart,
Index juz sections, satellite Qibla zoom + nearby counts,
Statistics/More Insights/Smart Reminders and Misbaha
completion/share from partial/[P] to observed [V4] — each is now a
specified-and-partial/missing gap above, while Hisn/Awrad corpus,
translations and map data stay licence-gated and metric formulas
stay definition-gated. The Video 5 addendum [V5-P] closes the
mosque-discovery *specification* gap (search-this-area, categories,
sortable list, place cards/detail, Directions/Share, §0.9); it is
parent-supplied, not frame-verified, and the build gap remains.
**Reading the matrix (Video 2 update):** Video 2 moves Explore spreads,
the reader view menu + vertical modes, zoom slider/% + tajweed zoom,
the Listen/Watch player and its controls, Audio Settings, the reciter
list, the 9 preset playlists, Watch verse video, Media Library
categories/reciter surah list/Download all, Notifications Copy Text /
Copy Image / in-app-web Open, and Tools LIVE from unobserved to
observed [V2] — each is now a specified-and-missing/partial gap above,
while recitation/video/hadith *content* stays licence-blocked.
**Reading the matrix (Video 1 update):** Video 1 moves the Index,
copies carousel and Add-copy/download flow from unobserved to observed
[V1], which makes their Tayiba gaps concrete rather than speculative:
four-tab Index, vertical carousel with Open-vs-Continue/Start, segmented
Add-copy with name gate and download card, bookmark toasts, and the
whole Explore Mode surface are now specified-and-missing/partial, while
edition *content* (Warsh/Qaloon/Hafs prints) stays licence-blocked.
The book and the five-tab skeleton are close;
content depth (athkar/Hisn, hadith, books, reciters, languages, topics)
is sample everywhere Golden shows a full corpus; the outright Missing
video features are now the **map location picker**, the
**ayah-video creator**, **Explore Mode** [V1] and, from Video 2, the
**view menu/vertical modes, Listen/Watch player, preset playlists and
Watch surface** [V2]; every [M] divergence is Mohammed's direction and
must not be "fixed" back to Golden without his say-so.

---

## 19. Not observed — do not claim

From the recordings + listing, the following were **not seen** and must
not be described as Golden behaviour until captured:

1. First-run/onboarding, account sign-in, sync conflict behaviour.
2. Cover edit-pencil sheet contents; whether settling in the vertical
   copies carousel changes Current (vs. Open/Continue only); full
   untruncated copy names (`Faced`/`Am`/`Hats` as read, V1 98–128 s);
   Warsh/Qaloon page artwork as artwork (V1 pages 1–5 are `Warsh?`,
   unconfirmed); Hafs classic vs modern. **Now observed [V1], no longer
   in this list:** vertical carousel + peek + dots, Current badge, edit
   pencil presence, English pill, Continue+Start vs. Open, Add new, and
   the full Add-copy flow (segmented Hafs prints 2001/1985/2017 · Other
   Narrations Qaloon/Warsh, spread preview, title chip, save-name gate,
   download size confirmation, % “Downloading” progress card) — except
   its completion/cancel/failure states and per-edition sizes, which
   remain unobserved.
3. Reader: surah-name pill tap, book-icon pill tap, the `play?` pill's
   function (V1 0–10 s), ayah menu contents, toolbar composition, plain-
   reader edge scrub tooltip (Explore Mode's mini-page thumb is observed
   [V1 12–18 s], its tooltip is not), bookmark toast duration/position
   and page-vs-ayah anchoring, plain-reader landscape/spread (Explore
   spreads and Watch landscape are observed [V2], reader rotation is
   not), night page, topic colouring live, line-focus, note editor
   after tap-and-hold. **Now observed [V1]:** bookmark toggle toasts,
   the four-tab Index (Surah List/Parts/Notes/Bookmarks, sort, empty
   states) and index jumps (pp.22/128), and Explore Mode's surface
   (§6.2b) — except Explore's filter options, ellipsis menu, entry/exit
   and reciter depth, which remain unobserved. **Now observed [V2]:**
   Explore two-page spreads scrolling (21–45 s), the view menu
   (Bookmarks/Pages/Vertical page scrolling/Vertical with translation,
   48–57 s), vertical scroll, and the zoom slider with % + tajweed zoom
   (75–96 s) — except spread pairing/snap at book ends, view-menu
   grammar/persistence, vertical boundary/anchoring and translation
   interleaving/source, and zoom range/step/%-basis/tajweed threshold,
   which remain unobserved.
4. Search: typed results per filter, topics index depth,
   reciter/book result screens, recent searches. **Now observed
   [V6]:** full filter set All·Surah·Quran Text·Topics·notes·
   reciters·tafsir books and tafsir/translation download affordances
   (§0.10.2) — result grammar/sizes/progress remain unobserved.
5. Books: book detail depth, download progress/cancel/failure,
   reader chrome. **Now observed [V2]:** copies/downloaded/suggested
   live (§9). **Now observed [V6]:** Arabic-library categories
   8/82/160/32/2/7/1/1/1, category interiors, download prompts with
   sizes, reader samples (§0.10.4).
6. Audio: sleep timer, playlist editing depth, creator exact option
   values/render/export/failure states, download queue behaviour.
   **Now observed [V6]:** creator design/prepare/creating/generations,
   playlist create range+repeat, reciter Download all (§0.10.1–2).
   **Now observed [V2]:** Listen/Watch player (repeat range, speed,
   download, amplifier, Play on TV, Follow, Replay verse), Audio
   Settings (select reciter, continue toggle), reciter list (search,
   Visit/download, Suggested/Murattal), 9 preset playlists with
   Apply & Play / Save, Watch verse video (Ya-Sin, up next, Play on
   TV, Video settings, landscape), Media Library generations/
   playlists/categories (Suggested/Murattal/Mujawwad/Hadr) and reciter
   surah list with Download all + play — except repeat granularity/
   count/delay, speed values, amplifier range, TV protocol/UI, Follow
   semantics, Replay-verse scope, continue semantics, Visit
   destination, download scopes/sizes, preset contents/order/reciter
   and Apply/Save semantics, video source/licence, up-next logic and
   Video-settings rows, which remain unobserved.
7. Alerts: native hadith detail beyond the web view, mark-read,
   delivery cadence. **Now observed [V2]:** dorar.net source, Share
   with Copy Text / Copy Image, Open → in-app web — except copy-action
   placement, web destination/chrome, which remain unobserved.
8. Tools: prayer screen/timetable/adhan settings, Islamic hub,
   Ramadan hub, Hajj & Umrah / Reward tile interiors. **Now observed
   [V2]:** Today's Worship Athkar/Khatmah, prayer strip and Qibla &
   Mosques LIVE — except the LIVE state's exact meaning. **Now
   observed [V3/V4]:** Misbaha full flow (§0.7, §0.8.8), Explore grid,
   Statistics/More Insights/Smart Reminders (§0.8.7) — except metric
   formulas, weekly-report surface, and Clear-statistics scope.
9. Settings: Account, Reading, Progress Levels interiors in full;
   Appearance exact values; Language exact ~18 set; Storage
   totals/delete depth. **Now observed [V6]:** Appearance colour
   dots/auto dark/font/tajweed/topic/transparency, root sequence
   incl. Thanks + Notifications 10 on, ~18-language list + Arabic
   RTL switch, audio/books Storage, share sheet (§0.10.3). The
   [S-P] profile/schemes/premium/prayer/location scope (§0.11) is
   **not frame-verified** and stays in this list until captured.
10. Athkar: bell/menu contents, counter long-press/reset, exact Hisn
    chapter total, search behaviour, reminder-sheet trigger/outcome,
    Wird-complete exact presentation. **Now observed [V4]:** hub
    counts, Favorites, full chapter list scroll, Awrad cover/7
    sections/189 duas and section readers, Play the verses pill,
    daily-reminder sheet (§0.8.2–0.8.4).
11. Khatmah: duration list exact set (5 vs 6 days), reminder picker,
    history (clock icon), `…` menu, Pause semantics, restart-confirm
    copy/history handling, Read-up-to wheel bounds, completion/
    continuous rollover, missed-day handling. **Now observed [V4]:**
    details ring/mark-done/Progress-saved, Daily Wird dated rows +
    upcoming-wird sheet, Read-up-to wheel, restart to fresh 0%
    (§0.8.5).
12. Qibla: compass calibration, heading accuracy states,
    radius/count definition (200 map vs 5 Tools card [V4]), and the
    exact meaning of the Tools **LIVE** state [V2/V4]. Mosque
    list/detail/directions are **specified from parent-supplied
    Video 5 detail [V5-P] (§0.9) — specification gap closed, frame
    verification still outstanding**; do not claim them as
    frame-observed until captured.
13. Listing-only: mutashabihat, encyclopedia, Hajj/Umrah + Reward
    interiors, widgets, Watch, Spotlight, iPad/Mac/TV. (Qaida, kids,
    zakat observed [V3]; linguistics categories/reader samples
    observed [V6] at surface level.)
14. Accessibility (VoiceOver order/labels), Dynamic Type extremes,
    Arabic-UI mirroring quality per screen (Arabic RTL switch itself
    observed [V6]), performance/storage behaviour, error states
    beyond Qibla failure, offline behaviour, real leaderboard
    backend/identity, premium plans/prices and prayer-method depth
    ([S-P] until captured).

---

## 20. Capture checklist for Mohammed's phone

Ember cannot open the installed Golden Quran on Mohammed's iPhone; these
captures are the only way to convert §19 from [P]/[L] to [V]. Privacy:
no payment, account, email, personal totals or notifications from other
apps in any capture; pause on each screen 2 s; scroll slowly to the end
of every list; tap each icon once and pause on the result.

**Priority 1 — the book (one video, ~3 min):** *(Video 1, 2026-12-15,
already covers: reader pills pp.1–5, Explore Mode surface, bookmark
toasts, four-tab Index + jumps to pp.22/128, vertical copies carousel,
Add-copy flow to the “Downloading” progress card — §0.5. Video 2,
2026-12-15, already covers: Explore two-page spreads scrolling
(21–45 s), view menu + vertical scroll (48–57 s), zoom slider/% +
tajweed zoom (75–96 s), Listen/Watch player controls, Audio Settings,
reciter list, 9 preset playlists, Watch Ya-Sin/up-next/TV/settings/
landscape, Books copies/downloaded/suggested, Media Library
generations/playlists/categories/reciter surah list/Download all,
Notifications dorar.net Copy Text/Image + in-app-web Open, and Tools
Today's Worship/prayer strip/Qibla & Mosques LIVE — §0.6. Do not
re-record those; capture only the gaps below. Privacy: personal/system
notifications are excluded evidence — please silence them before
recording so nothing personal is captured at all.)*
1. Copies: tap edit pencil (pause on sheet); scroll the vertical
   carousel and pause — does Current move on settle, or only on Open?
   Pause on each copy name in full.
2. Continue reading; tap each top pill in turn (bookmark/Juz, the
   `play?` pill, book icon, grid, surah name), pausing on each result;
   tap foot pill. Enter Explore Mode, open its filter and ellipsis,
   drag the mini-page scrubber (pause on any tooltip), tap play-from-page.
   In the Index: tap Change, search for a surah, open a note via
   tap-and-hold on a verse (pause on the editor).
   In Add copy: let a download finish (pause on completion), and if
   possible cancel one mid-download.
3. Tap an ayah (pause on menu); long-press an ayah; pinch zoom in/out;
   double-tap; drag the zoom slider to both ends (pause on % values,
   tajweed on/off); drag page edge slowly (scrub tab/tooltip); turn to
   p.1, p.2, p.604 and beyond (back cover); rotate the plain reader to
   landscape both ways. In Explore spreads, scroll to the first/last
   spread and tap a page. In the view menu, select each entry in turn
   (pause on Bookmarks/Pages destinations and on Vertical-with-
   translation interleaving).
4. Play page recitation; pause; show ayah highlight. In the Listen/
   Watch player: open repeat range (pause on options), speed list,
   amplifier, Play on TV device list, Follow on/off (pause on result),
   Replay verse; Audio Settings full list + continue off/on behaviour;
   reciter Visit + download (pause on scope/size); open each preset
   playlist (pause on contents), Apply & Play and Save results; Watch
   Video settings full list and up-next queue.

**Priority 2 — settings & search (screenshots, scrolled):**
*(Video 6 already covers: Appearance controls, Settings sequence,
~18-language list + Arabic RTL, audio/books Storage, share sheet,
search filter set, creator flow, Books interiors/prompts/reader
samples — §0.10. Capture only the gaps below; in particular frame-
verify or refute the [S-P] scope §0.11.)*
5. Settings → Account & Sync, Reading, Progress Levels interiors;
   Appearance colour-dot set + auto-dark rule + font options;
   Language full list; Storage totals + delete; Thanks/Credits;
   any profile/premium/prayer-method/location surfaces [S-P].
6. Search: type a surah, page number, Arabic word, reciter, note,
   tafsir book; screenshot each filter's result set.

**Priority 3 — library & audio:**
7. Books: one book detail; download progress/cancel/failure; reader
   chrome (search/bookmarks/font); Downloaded Books row actions.
8. Audio: playlist edit flow; Download-all size/queue; creator
   export/share destinations, render failure, generation delete.

**Priority 4 — worship:**
9. Tools: tap prayer strip; Statistics cards detail; Misbaha; Islamic;
   Ramadan tile.
10. Athkar: bell and menu on counter; long-press counter; Awrad inside;
    one chapter with audio if present.
11. Khatmah: duration list (all options), reminder time picker,
    prayer-relative options, history icon, Details `…` menu.
12. Qibla: tap a mosque pin and its name pill; search pill; compass
    calibration if shown.
13. Alerts: Share menu in full (Copy Text/Image placement); Open —
    pause on the in-app web destination and its controls; mark-read.
    Tools: pause on Qibla & Mosques LIVE (what changes when location/
    compass is off?).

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
- [ ] Cover/copies: Current badge, edit pencil, English pill, edition
      subtitle, **vertical carousel with peek + dots**, current =
      Continue+Start, others = Open, Add new — original artwork [V1].
- [ ] Add copy: Cancel sheet, segmented Hafs Narration Prints · Other
      Narrations, spread preview + title chip + save-name field with
      **Add disabled until named**, download confirmation with size,
      progress card (% + “Downloading”) [V1]; licensed editions only.
- [ ] Index: copy/narration + Change header, search, Surah List (Juz'
      sections, verses, Makki/Madani, page, current circle) · Parts
      (Arabic incipits, fraction circles, page) · Notes · Bookmarks
      (sort date/page, empty states, tap-and-hold guidance); jumps land
      in reader [V1].
- [ ] Explore Mode: gear/search/title/filter, next-prayer countdown +
      time, faded page, right mini-page scrubber thumb, bottom
      surah/Page/ellipsis, reciter play-from-page, tab bar visible [V1].
- [ ] Bookmark toggle toasts (“Page bookmarked” / removed) [V1].
- [ ] Explore two-page spreads scroll [V2 21–45 s]; reader view menu
      (Bookmarks · Pages · Vertical page scrolling · Vertical with
      translation) [V2 48–57 s] with vertical scroll live; zoom slider
      with % readout + tajweed zoom [V2 75–96 s].
- [ ] Listen/Watch player: repeat range, speed, download, amplifier,
      Play on TV, Follow, Replay verse; Audio Settings select reciter
      + continue toggle; reciter list search + Visit/download,
      Suggested/Murattal [V2].
- [ ] 9 preset playlists (Short, Juz Amma, Daily four, three Quls,
      Friday Kahf, Before sleep, Ruqyah, Night, Friday Reading) with
      Apply & Play + Save; Watch verse video with up next, Play on TV,
      Video settings, landscape [V2].
- [ ] Media Library generations/create-first-video, playlists,
      categories Suggested/Murattal/Mujawwad/Hadr, reciter surah list
      with Download all + play [V2].
- [ ] Notifications hadith: dorar.net-pattern source, Share with Copy
      Text / Copy Image, Open → labelled in-app web [V2].
- [ ] Tools Today's Worship Athkar/Khatmah, prayer strip, Qibla &
      Mosques LIVE state as captured [V2].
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
- [ ] Athkar/Awrad [V4]: hub counts, Favorites, full Hisn list, Awrad
      book cover + 7 sections + Open the duas, reader source/credit
      lines + Play the verses + counter/%/share, daily-reminder sheet;
      licensed corpus, manifest counts.
- [ ] Khatmah [V4]: ring %, Pause, Resume/Mark done/Add pages/Restart,
      Progress-saved toast, Daily Wird dated rows + upcoming-wird
      sheet, Read-up-to page wheel + Save, restart confirm.
- [ ] Qibla & Mosques [V4]+[V5-P]: satellite pins/compass/bearing/
      distance, street-to-regional zoom, nearby counts with stated
      radius, search-this-area, categories (Mosques/Islamic Schools/
      Halal/Shops), sort Closest/Highest rating/Name, place cards +
      detail (photo/rating/reviews/Open now/phone/Directions/Share);
      licensed/attributed place data.
- [ ] Statistics [V4]: Reading/Athkar/Tasbih, Week/Month/Year, More
      Insights with defined metrics, Top dhikrs/Recent log, Clear
      statistics, Smart Reminder Settings (local-only, privacy footer).
- [ ] Misbaha [V4]: chips/beads/stat pills, completion screen, Share
      progress level text, Continue/Back to list.
- [ ] No fake downloads, counts, toggles or channels; §19 items absent or
      labelled until captured/licensed.
- [ ] Arabic shaping goldens, RTL mirroring, VoiceOver, 200% text,
      Reduce Motion, offline reader/athkar/downloads — all pass.
- [ ] Creator [V6]: portrait/landscape, bright/dark backgrounds,
      brightness, reciter, from/to, text size, verse display,
      scrolling translation, prepare → creating (progress/cancel) →
      generations; real rendered export, licensed media, source label.
- [ ] Search [V6]: filters All·Surah·Quran Text·Topics·notes·
      reciters·tafsir books with honest per-filter results;
      tafsir/translation download with size + queue.
- [ ] Settings [V6]: Appearance dots/auto dark/font/tajweed/topic/
      transparency live; Notifications live count; ~18 languages
      with Arabic RTL switch preserving position; Storage audio+books
      totals/delete; Share sheet. [S-P] scope (§0.11) built as real
      doors or labelled planned — profile/guest+search, schemes,
      sunset-auto, app-icon colour, reading layouts/marks/awake/
      clock/auto-next, audio offline/cache, notifications master+
      categories, about/rate/privacy/terms/website/socials (real
      links only), premium plans with sacred content never locked,
      prayer method/angles/Asr/timezone/Hijri/per-prayer sound+offset,
      location city+map, alerts share.
- [ ] Books [V6]: nine Arabic-library categories with manifest
      counts (never 8/82/160/32/2/7/1/1/1 copied), interiors,
      size-bearing download prompts, ayah-anchored reader.
- [ ] Licences verified: page SVG, font, translations/tafsir/reciters,
      athkar/hadith corpus, map data, creator backgrounds/audio.
      Manifest counts = UI counts.

---

## 23. Final completeness audit — Videos 1–6 (+ [S-P]) [V6 close-out]

**Snapshot & method.** Audited at the Video 6 spec revision against
the current Quran Tayiba preview/native surfaces (native structurally
checked, not compile-verified here) and §§0.5–0.11/§18. Each row is
one auditable surface/flow with exactly one primary status:
**Implemented** (surface/flow works with real local behaviour),
**Sample** (surface exists but content/depth is labelled sample,
simulated or partial), **Licence-blocked** (cannot ship the real
content until rights/scholarly verification), **Missing** (no honest
surface yet). Counts are **audit-row counts, not a completeness
percentage** — rows differ in size, and a Sample row can still block
release. [V5-P] and [S-P] rows are parent-supplied, not
frame-verified, and are counted separately so observed coverage is
never inflated. No personal names/contacts are included.

**Totals: 63 audit rows — Implemented 18 · Sample 32 ·
Licence-blocked 7 · Missing 6.**

| Source | Rows | Implemented | Sample | Licence-blocked | Missing |
|---|---:|---:|---:|---:|---:|
| V1 | 6 | 4 | 1 | 1 | 0 |
| V2 | 10 | 1 | 8 | 1 | 0 |
| V3 | 14 | 8 | 4 | 1 | 1 |
| V4 | 8 | 3 | 3 | 2 | 0 |
| V5-P | 3 | 0 | 3 | 0 | 0 |
| V6 | 11 | 1 | 7 | 2 | 1 |
| S-P | 11 | 1 | 6 | 0 | 4 |
| **All** | **63** | **18** | **32** | **7** | **6** |

| Source | Surface / flow | Status | Remaining gap |
|---|---|---|---|
| V1 | Reader pills + bookmark toasts | Implemented | Toast pair + pills in preview/native; play-pill function still unconfirmed in Golden |
| V1 | Four-tab Index (Surah/Parts/Notes/Bookmarks) | Implemented | Surface + jumps; note-editor depth sample |
| V1 | Vertical copies carousel + Current/Open/Continue | Implemented | Original cover art; edit-pencil sheet depth partial |
| V1 | Add-copy segmented picker + name gate + download card | Sample | Flow surface; downloads simulated, editions licence-gated |
| V1 | Explore Mode surface + mini-page scrubber | Implemented | Filter/ellipsis depth partial |
| V1 | Edition content (Hafs prints/Qaloon/Warsh) | Licence-blocked | No licensed Warsh/Qaloon/print packs verified |
| V2 | Explore spreads + view menu + vertical/translation modes | Implemented | Translation source labelled; spread end-pairing to verify |
| V2 | Zoom slider % + tajweed zoom | Sample | Slider live; tajweed colour layer needs licensed data |
| V2 | Listen/Watch player controls | Sample | Controls surface; recitation depth sample/licence-gated |
| V2 | Audio Settings + reciter list Visit/download | Sample | Sample reciters; download scope simulated |
| V2 | 9 preset playlists Apply & Play/Save | Sample | Names/flow; contents authored sample, reciter depth gated |
| V2 | Watch verse video + up next + TV + landscape | Sample | Sample video surface; catalogue/TV protocol unverified |
| V2 | Books copies/downloaded/suggested | Sample | Downloaded = copies only; suggested sample |
| V2 | Media Library categories + reciter Download all | Sample | Categories surface; catalogue/download depth gated |
| V2 | Notifications hadith Copy Text/Image + in-app web | Licence-blocked | Sample hadith; explanation corpus licence-gated |
| V2 | Tools Today's Worship + prayer strip + Qibla LIVE | Sample | LIVE semantics undefined; location defaults partial |
| V3 | Misbaha counter/chips/completion/share | Implemented | Private completion; small-control functions to verify |
| V3 | Dhikr list add/edit + prayer-relative reminders | Implemented | Reminder scheduling native-dependent |
| V3 | Tasbih Competition leaderboard | Sample | Simulated/sample-labelled; no backend/accounts/identity |
| V3 | Progress Levels 75 badges + shine/daily goal | Sample | Badge surface; earning rules/content original-sample |
| V3 | Tasbih Statistics + Today's Wird + custom tasbehas | Implemented | Wird formula defined locally, not Golden's |
| V3 | Misbaha Settings + export/delete | Implemented | Delete scope/undo to verify |
| V3 | Islamic Calendar events + remind-a-day-before | Implemented | Event set original; notification scheduling native-dependent |
| V3 | Names of Allah 99 grid + expand/share | Licence-blocked | List/meanings need sourced licence + scholarly check |
| V3 | Zakat Simple/Advanced + nisab | Implemented | Manual/sample prices; fiqh sign-off required |
| V3 | Ramadan Make-up years/day states | Implemented | Default-state logic defined locally |
| V3 | Qaida Nooraniyah 17 lessons | Sample | Lesson surface; audio/content licence-gated |
| V3 | Quran for Kids 10 worlds/51 lessons + parents gate | Sample | Sample lessons/XP; child-privacy + audio gated |
| V3 | Tools Explore grid + Kids section | Implemented | Hajj/Reward interiors still missing (below) |
| V3 | Hajj & Umrah Guides + Reward by Sharing interiors | Missing | Tiles only; never opened in any video |
| V4 | Tools root Athkar/Khatmah/prayer/Qibla/Statistics/Explore | Implemented | Counts manifest-honest; LIVE label rule §0.8.1 |
| V4 | Athkar hub/Favorites/full Hisn list | Licence-blocked | List surface; corpus depth licence-blocked |
| V4 | Athkar/Awrad reader counter/source/Play verses | Sample | Sample items; translation credits per item required |
| V4 | Awrad book cover/7 sections/189 + reminder sheet | Licence-blocked | Original cover; corpus licence-blocked |
| V4 | Khatmah details/Daily Wird/Read-up-to/restart | Implemented | Pause/history/… depth partial |
| V4 | Qibla satellite map/compass/pins/zoom/nearby counts | Sample | Drawn/sample data; licensed map + radius definition open |
| V4 | Statistics/More Insights/Smart Reminders | Sample | Surfaces live; metric formulas locally defined |
| V4 | Misbaha completion/share/chip switching | Implemented | Share text only; no leaderboard tie-in |
| V5-P | Search-this-area + nearby count | Sample | Parent-supplied spec; build/frame verification open |
| V5-P | Place categories Mosques/Schools/Halal/Shops | Sample | OSM-pattern door; halal claim sourcing open |
| V5-P | Sortable place list/cards/detail/Directions/Share | Sample | Sample places; ratings/photos/phone licence-gated |
| V6 | Creator design: orientation/backgrounds/brightness/reciter/range/text/verse/scrolling translation | Sample | Shallow saved-design surface; full design parity open |
| V6 | Prepare → creating → generations + export | Missing | No real rendering/export file yet |
| V6 | Playlist create range + repeat | Sample | Create surface; repeat grammar/count/delay open |
| V6 | Reciter page Download all | Sample | Simulated/partial; catalogue licence-gated |
| V6 | Search filters All/Surah/Quran Text/Topics/notes/reciters/tafsir books | Sample | Notes/tafsir-books filters + result depth to align |
| V6 | Tafsir/translation download | Licence-blocked | No real packs/queue; texts licence-blocked |
| V6 | Settings Appearance dots/auto dark/font/tajweed/topic/transparency | Sample | Partial controls; exact scheme/value parity open |
| V6 | Settings root sequence incl. Thanks + Notifications 10 on | Implemented | Live count; Thanks interior partial |
| V6 | Language ~18 + Arabic RTL switch | Sample | Few languages; UI localisation/RTL depth open |
| V6 | Storage audio + books + share sheet | Sample | Copy-count row only; totals/delete open |
| V6 | Books Arabic library 9 categories/interiors/prompts/reader | Licence-blocked | Sample shelves; catalogue licence-blocked |
| S-P | Profile guest + search | Missing | Parent-supplied scope; not frame-verified, not built as specified |
| S-P | Schemes beige/grey/green/turquoise/red/blue/purple + dark auto device/sunset + app-icon colour + font | Missing | Parent-supplied; partial themes/auto-dark only |
| S-P | Reading layouts/page colours/tajweed/transparency/marks/awake/clock/auto-next | Sample | Partial reading prefs; full scope open |
| S-P | Audio offline/storage/cache | Missing | No cache manager surface |
| S-P | Notifications master + categories | Sample | Category toggles persisted; master/scheduling partial |
| S-P | General language 18 | Sample | See V6 language row; completeness open |
| S-P | About premium/version/contact/share/rate/privacy/terms/website/socials | Sample | Contact/share/follow/credits partial; rest open, real links only |
| S-P | Premium plans, sacred content never locked | Missing | Supporter label only; no plans surface |
| S-P | Prayer method/angles/Asr/timezone/Hijri/per-prayer sound+offset | Sample | Times/Hijri partial; method depth open |
| S-P | Location city + map picker | Sample | City chips/drawn preview; real map picker open |
| S-P | Alerts share | Implemented | Share/copy surface [V2]; settings entry to align |

### 23.1 Remaining gaps, in release order

1. **Licences & scholarly review (release-blocking):** Mushaf page
   SVG/font, Warsh/Qaloon/Hafs-print packs, translations/tafsir/
   hadith/Asbab/word-meanings/i'rab/sarf/balagha texts, Hisn/Awrad
   corpus + translations, reciter audio/portraits, creator
   backgrounds, Names meanings, Qaida/Kids audio, map/place data.
   Manifest counts must replace every displayed Golden count.
2. **Real rendering/export** for the [V6] creator (prepare → creating
   → generations file) and real download packs/queues (books, audio,
   tafsir/translation, Download-all) with sizes, pause/resume/delete
   and Storage totals — no simulated downloads at release.
3. **[S-P] settings scope** (§0.11): profile/guest+search, scheme
   set + sunset-auto + app-icon colour, reading depth, audio cache,
   notifications master, about/rate/privacy/terms/website/socials
   (real links only), premium plans (sacred never locked), prayer
   method/angles/Asr/timezone/per-prayer sound+offset, location
   city+map — each a real door or labelled planned, then
   frame-verified against Golden where a capture is supplied (§20).
4. **Language/RTL:** 18 proofread localisations with full Arabic RTL
   mirroring (Mushaf page itself unmirrored), position preserved.
5. **Backend-dependent:** real Tasbih Competition identity/opt-in/
   anti-abuse (sample-labelled until then), account & sync, place
   ratings/reviews/photos, TV casting protocol verification.
6. **Never captured:** Hajj & Umrah / Reward interiors, onboarding/
   sign-in, cover edit-pencil sheet, ayah-menu/toolbar depth,
   plain-reader landscape, metric formulas, LIVE semantics,
   accessibility/performance/offline behaviour (§19/§20).
7. **Native verification:** compile-verify iOS/Android, signed
   builds, notification scheduling, background audio, widgets/Watch
   if pursued — preview parity alone is not release evidence.

**Verdict:** with Video 6 the *observed* Golden surface is fully
specified (§§0.5–0.10) — no further video is awaited. The clone is
**not complete**: 18 of 63 audit rows are
implemented, 32 are sample/partial,
7 licence-blocked and 6
missing, with catalogue content, creator rendering, downloads,
language depth and the [S-P] settings scope as the substantive
remaining work. Do not claim "100% clone" until §22 passes with
licensed content and coverage/fidelity are confirmed on device.

*End of specification. Companions: `docs/VIDEO-FEATURES.md` (frame audit
+ status), `docs/05-golden-quran-deep-dive.md` (listing study, tickets
GQ-ATH-001…018). Evidence: 277 s recording [V] + Mohammed's Video 1,
197 s, 2026-12-15 [V1] (§0.5; personal notifications excluded) +
Mohammed's Video 2, 353 s, 2026-12-15 [V2] (§0.6; personal/system
notifications excluded, in-app Notifications hadith feed specified).
Evidence also: Mohammed's Video 3, 561 s [V3] (§0.7), Video 4,
474.7 s [V4] (§0.8; personal contacts/names/notifications excluded)
and the parent-supplied Video 5 map addendum [V5-P] (§0.9; not
frame-verified), Mohammed's final **Video 6** (722 s, §0.10) and the
parent-supplied settings scope [S-P] (§0.11; not frame-verified).
§23 is the final Videos 1–6 completeness audit. Next revision trigger:
implementation/licence changes or Mohammed's §20 remaining captures.*

**Post-audit Video 6 implementation (2026-12-16):** preview `video6.tsx`/`video6Logic.ts` and native `GoldenVideo6.swift`/`GoldenVideo6.kt` now implement settings search/guest, 7 schemes, dark device/sunset, icon colour, reading layouts/page colours/marks/awake/clock/auto-next, audio storage/cache, notification master/categories, 18-language search, About/Premium (sacred free), prayer methods/angles/Asr/timezone/Hijri/per-prayer sound+offset (preview), and city/map location. Rows above were counted at HEAD 909a1141; recount required, clone still not complete.
