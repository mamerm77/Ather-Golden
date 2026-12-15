# ATHAR Golden — ATHAR (أثر) — 06. Data Model and Architecture

**Consolidated document set.** This document consolidates the data, sync, platform and
engineering architecture for the 15-app ATHAR programme (958
points in total; see the master ticket register). It is the governing reference where any
single-app integration document proposed its own variant: one prayer engine, one Quran
reader with modes, one reminder centre, one tracker day-model, one canonical Quran
position, one content manifest.

**Evidence and status.** ATHAR today is a web/PWA prototype audited live as a guest
(build `dev-c394b40b`, 14 December 2026): sign-in is not switched on, data is on-device,
Ramadan/zakat/prayer depth exist but were buried, Arabic shaping is broken in cards,
header and onboarding, sheets are translucent over a live 3D scene (the "wedge"), the
companion overlays controls, Mushaf fullscreen can trap the user, and the Legacy
passphrase field was unmasked.

---

## 1. Architectural principles

1. **On-device is the source of truth; the server is a servant.** Counting, downloaded reading, saved-place prayer, journal, intentions, fasting and legacy letters work with the server unreachable, in aeroplane mode and on a plane. Sync replicates; it never owns. Every failure degrades to worship, never an error wall.
2. **Guest-first forever.** No account gates any worship tool; the guest model *is* the account model, so sign-in is a merge, not a reset (§6).
3. **Sincerity and mercy by schema.** Public counts, leaderboards, follower graphs and streak-break events do not exist in the model. Pause, excused, travel, illness, menses, grief and catch-up-by-choice are first-class states; missed days extend plans, never escalate debt.
4. **Privacy by construction.** Worship content is excluded from analytics/logs by allowlist, encrypted in sync, deletable verifiably; location is computed on-device and never egressed except disclosed, user-visible tile/place requests (§10).
5. **One source of truth per domain.** One canonical `surah:ayah`, one prayer engine/cache, one derived-state store, one signed content manifest deriving every catalogue count — never hard-coded (audit: tafseer "9" vs 13, reciters 4/8/10, Fajr 05:32 vs 05:33).
6. **Honest credit and labels.** Opening a surah is not reading it; a reminder is not an alarm; a draft is not reviewed.
7. **Arabic shaping is a release blocker** — real text via the platform shaping engine, never letter-spans, canvas text or `letter-spacing` on Arabic, in app, cards, exports, widgets and PDFs; EN/AR/UR snapshots gate release.
8. **Content is packs, not bundle** (§5, doc 07), and **exit readiness**: static frontend plus API contracts, hosting movable in a day; deployment-storage exhaustion must never block a Ramadan hotfix (§12).

## 2. Canonical identifiers and conventions

### 2.1 The canonical Quran position

Every Quran reference in ATHAR — reader position, bookmark, note, wird portion, deck
card, daily ayah, hifz item, mistake log, audio range, share card, deep link, widget,
search result — resolves to one canonical position:

```
QuranPosition = {
  surah: 1..114,          // integer, required
  ayah:  1..n,            // integer within the stated counting convention, required
  riwayah: "hafs" | "warsh" | "qaloon" | ...,   // edition context, default hafs
  wordIndex?: integer,    // 0-based within the ayah, for word-follow/marking
  charRange?: [start, end] // only for study annotations, never for display text
}
```

Rules: (a) `surah:ayah` is the identity; Mushaf page, juz, hizb, ruku, line and pixel
offset are *derived views* computed from edition data, never stored as identity, so
switching riwayah, font, translation or reader mode preserves place.

### 2.2 Other identifiers and time

- **Record IDs:** UUIDv7 (time-ordered) generated on-device; every user record carries
  `id, createdAt, updatedAt, schemaVersion, originDeviceId, deletedAt?` (tombstone).
- **Content IDs:** stable, human-meaningful and versioned, e.g.
  `hadith:bukhari:1:1`, `hisn:chapter:27:item:3`, `adhkar:set:morning:item:12`,
  `translation:<slug>`, `reciter:<slug>`. Error reports, badges and corrections name
  `contentId + packVersion` so exactly what the user saw is reproducible.
- **Time:** instants stored as UTC epoch milliseconds plus the IANA timezone and Hijri
  offset in force when the record was created. Worship days are *local* days: a
  `DayKey = {gregorianDate, timezone, hijriDate, hijriOffset}` is stored on tracker,
  fasting and wird records so travel or an offset change never rewrites history.
- **Money:** integer minor units plus ISO currency code; never floats. Giving records
  additionally store the user's own categorisation; ATHAR never infers zakat eligibility.
- **Language:** BCP-47 tags (`en`, `ar`, `ur`, `tr`, `id`, …) with a localisation tier
  (master §2.6) on every content item; draft-tier content is badged and excluded from
  marketing counts (doc 07 §9).
- **Enums over free text** for status fields, so mercy states, grading, review status and
  provenance cannot drift into synonyms across surfaces.

## 3. Entity catalogue

Sync classes used below: **Local-only** (never leaves the device by default),
**Private-encrypted** (end-to-end encrypted sync, server holds ciphertext),
**Content pack** (read-only, server-published, doc 07), **Server-ephemeral** (short-lived,
deleted on expiry), **Server-public-moderated** (published only after moderation).
Derived values (totals, percentages, catalogue counts, streak-free progress) are computed
by selectors from events/manifest and are never stored redundantly.

### 3.1 Identity, profile and preferences

| Entity | Key fields | Relations / sync |
|---|---|---|
| `GuestProfile` | `guestId` (device-generated), created date; no name, email or identifier required | 1 per device; becomes the seed of `UserAccount` on sign-in |
| `UserAccount` | `accountId`, email (for passwordless link/passkey), auth method, created date, deletion state | Optional; 1—n devices; server holds auth metadata only |
| `Device` | `deviceId`, platform, app version, last sync, push token (native, optional), revoked flag | Belongs to account or guest; remote sign-out supported |
| `UserProfile` | display name (optional), language + tier, saved place label, madhab (optional, "prefer not to say" default), accessibility settings (text scale 75–180%, reduce motion, counter size, blind-Qibla audio/haptics), companion config, theme (4 curated + system/prayer auto-tint) | Private-encrypted; field-level merge |
| `Place` | label, latitude/longitude, timezone, source (`manual`/`city-search`/`device`), isPrimary | Private-encrypted; coordinates never sent to analytics or prayer service |
| `Entitlement` | plan (`free`/`supporter`/`tip`), source store, purchase date, expiry/grace, restore token reference | Server-verified; cached on-device with grace so cosmetics work offline; never gates sacred core (doc 08) |

No phone number is required (exclusion and SIM-swap risk), no social login is required,
and sign-in is offered only at moments of clear value — backup before changing phones,
family invite, legacy designee — never as an onboarding wall. Until accounts ship, account
and Family Circle surfaces say plainly that they are coming later and offer the offline
majlis QR as the present-tense alternative; enabled-looking dead walls are a defect.

### 3.2 Prayer, Qibla and calendar

| Entity | Key fields | Relations / sync |
|---|---|---|
| `PrayerSettings` | method id + angles (Fajr/Isha), Asr school, per-prayer minute adjustments, high-latitude rule, Hijri offset (−2…+2), iqamah offsets per prayer/mosque, forbidden-period display toggle | Private-encrypted; one settings object per place, primary place drives Home |
| `PrayerDay` (derived cache) | `DayKey`, place, method snapshot, six times + sunrise, imsak/suhoor and iftar derivations, forbidden bands (after Fajr, zawal, after Asr), end-times where shown | Computed on-device; cache key `(date, coordinates, method, Asr, adjustments, Hijri offset)`; all surfaces read this one result |
| `AdhanPreference` | per prayer: mode (`silent`/`notification`/`adhan`/`alarm` native-gated), sound id, pre-alert minutes, sunrise alert, vibration, masjid-mode suppression, volume/fade | Private-encrypted; capability label derived from platform, never promised beyond it |
| `ReminderRule` | catalogue (`wird`, `kahf`, `mulk`, `azkar-morning/evening`, `after-salah`, `duha`, `last-third`, `white-days`, `rawatib`, `jumuah-eve`, `reading`, `fajr-wake`), schedule anchor (prayer-relative or clock), days, sound, enabled | One reminder centre for all catalogues; private-encrypted; native local scheduling (§8) |
| `QiblaReading` (transient) | bearing degrees, distance km, sensor accuracy, calibration state | Computed on-device; not stored as history; satellite/AR views fetch tiles only while visible (§10) |
| `HijriEvent` | name, Hijri date, difference label where schools/regions differ, source, review status | Content pack; ±adjustment honesty shown beside every date |

Prayer computation is on-device from coordinates and method parameters with a tested
solar engine (UAE, MWL 18/17, ISNA 15/15, Egyptian 19.5/17.5, Umm al-Qura, Karachi,
Tehran, Jafari, Kuwait, Qatar, Singapore, Diyanet, custom angles; Asr schools; high-
latitude rules).

### 3.3 Tracker, qada and fasting (one day-model)

| Entity | Key fields | Relations / sync |
|---|---|---|
| `TrackerDay` | `DayKey`, per-prayer state (`prayed-on-time`/`prayed-late`/`missed`/`excused`/`not-yet-due`), congregation flag (optional, private), pages read (derived from reading events), notes (private) | Private-encrypted; denominators exclude excused and not-yet-due |
| `QadaLedger` | prayer type, estimated owed (with estimate basis and date range), repaid count, pace preference, excused periods excluded | Private-encrypted; estimate is revisable, never presented as a ruling |
| `FastingRecord` | `DayKey`, type (`ramadan`/`qada`/`monday-thursday`/`white-days`/`ashura`/`arafah`/`voluntary`), status (`fasted`/`excused`/`owed`/`made-up`), private note | Private-encrypted; excused is a status, never a failure |
| `PauseMode` | type (`travel`/`illness`/`cycle`/`grief`/`new-baby`/`exams`/`other`), start/end, discreet label option | **Local-only by default**; cycle data never synced or analysed without explicit opt-in |
| `CounterEvent` / `CounterSession` | phrase id, count delta, started/ended, source (`tap`/`voice`/`widget`/`watch`/`majlis`), goal snapshot | Append-only events; private-encrypted; intention link stays local |
| `Intention` | text/category, optional person label, created date | **Local-only by default**; export only on explicit per-export opt-in |
| `Goal` / `DailyPlan` | daily goal, plan items, completion derivation rule | Private-encrypted; completion derived, not stored |

Statistics (monthly/yearly, heatmap, pace) are selectors over these records with honest
denominators: excused days are neither numerator nor denominator, percentages use one
precision rule per context, pluralisation uses ICU MessageFormat, and no surface may show
a public total, rank or streak flame.

### 3.4 Quran reading, khatmah, hifz and study

| Entity | Key fields | Relations / sync |
|---|---|---|
| `ReadingPosition` | `QuranPosition`, reader mode (`mushaf`/`flowing`/`tajweed`/`scroll`/`deck`), edition/riwayah, translation and reciter preferences, updated-at | Private-encrypted; one position per mode-context, canonical position shared |
| `ReadingEvent` | position range, dwell seconds or audio completion, source surface | Append-only; honest-credit derivation (e.g. ≥2 s dwell per verse or audio completion), never mere opening |
| `Bookmark` | `QuranPosition`, label (optional), colour/tag, created date | Private-encrypted; folders/collections optional |
| `AyahNote` | `QuranPosition` or range, text, tags, created/updated, version history | Private-encrypted; personal-dua-style never-endanger rule (§6) |
| `WordMark` | `QuranPosition + wordIndex`, mark type with in-app legend meaning, self-assessed flag | Private-encrypted; labelled self-assessment, never an AI verdict |
| `KhatmahPlan` | scope (whole Quran / juz range), start date, target days or daily portion, pace rule, pause/excused handling, riwayah | Private-encrypted; missed days extend the plan |
| `WirdAssignment` | plan id, date, start/end `QuranPosition`, state (`pending`/`in-progress`/`complete`/`excused`/`deferred`), honest-credit evidence | Derived from plan + reading events; one tap from Home into wird reader |
| `GroupKhatmah` | invite code/QR, juz slots (30), slot claim state (anonymous display name optional), completion per slot | Account-free join; server-ephemeral coordination, no per-person reading totals shown |
| `HifzItem` | ayah range, spaced-repetition schedule (ease, interval, due date), last review, source (manual/word-mark/mistake-pattern) | Private-encrypted |
| `MistakePattern` | `QuranPosition`, category (`word`/`skipped`/`tashkeel`/`order`), count, last seen, confidence band | Derived from ASR sessions (§3.8); pattern only — no audio retained |
| `LearnProgress` | pathway id (Qaida/tajweed/hifz/foundations), lesson id, state, assessment result | Private-encrypted; curriculum content is a reviewed pack |
| `Playlist` | name, ordered ranges/reciter, repeat rule (range × n, ayah × n) | Private-encrypted; unified list model for audio and reading |

The reader is one reader with modes — Mushaf page (line-by-line rendering, spread on wide
screens, line focus), flowing text, tajweed-coloured, scroll-to-read with anti-dopamine
rules (no infinite auto-advance by default), and one-ayah deck — sharing one bookmark
model, one audio bar, one settings sheet and one canonical position.

### 3.5 Azkar, duas and custom content

| Entity | Key fields | Relations / sync |
|---|---|---|
| `AzkarSet` / `AzkarItem` | Arabic, transliteration, translation, source reference, grading, prescribed vs suggested count, virtue claim with reference, review status, audio id | Content pack (Hisn 132 chapters, morning/evening, after-salah sequenced set, 40 Rabbana, ruqyah library, moments catalogue, 99 Names) |
| `AzkarSession` | set id, item progress, counts, started/completed, sized variant (2/5/10 min) | Private-encrypted; due-now derivation from prayer anchors |
| `CustomAzkarList` | name, ordered items (copied-from content id or user-authored text), counts, reminder link | Private-encrypted; copy/edit/share as data, shaping-proofed export |
| `PersonalDua` | text, category, loved-ones file link, version snapshots | Private-encrypted with versioning; text excluded from analytics, training and support tooling |
| `LovedOnesFile` | person label, dua items (reviewed templates + personal), occasions | Encrypted; free forever; never shareable by default |
| `TasbihPreset` | phrase id or custom text, target, intention note (private), counter-size setting | Private-encrypted; one counter-size/accessibility setting everywhere |

Simplified listing and counting (enhancement doc 03) is a presentation contract over this
model: five calm doors (due-now, morning, evening, after-salah, moments), one-tap count
with translation and reference retained in count mode, correct accessible names, and
prescribed counts distinguished from ATHAR suggestions ("said 100 times [source]" vs
"Suggested: 33").

### 3.6 Audio, catalogue and editorial content

| Entity | Key fields | Relations / sync |
|---|---|---|
| `CatalogueItem` | kind (`translation`/`tafseer`/`reciter`/`adhan-voice`/`edition`/`font`/`book`/`course`), slug, language, author/translator/reciter, edition, abridgement status, licence id, review status, pack id, byte size | Content pack manifest; every count label derived from these rows |
| `AudioPack` | reciter id, per-surah files with duration + fingerprint, timing data (ayah/word follow), download state, storage bytes | Opt-in download; resumable; lock-screen/background playback native-gated |
| `AdhanSound` | voice/muezzin, maqam/country label where sourced, licence id, duration, preview | Content pack; original/licensed recordings only |
| `DailyAyah` | date, `QuranPosition`, licensed meaning, sourced explanation/story entry, reviewer, review date, correction log link | Editorial system built once (NihAyet/Huzur merged); archive free; draft never on Home |
| `EditorialItem` | kind (`daily-ayah`/`daily-hadith`/`daily-dua`/`weekly-surah`/`event`/`seerah`/`kids-story`), source, grading where applicable, reviewer, status, publish/expiry dates | Content pack; seasonal copy expires — stale Ramadan copy cannot ship unexpired |
| `ContentPack` / `ContentManifest` | pack id, semantic version, SHA-256 checksums, licence id, review status, minimum app version, size, delta base | Server-published, signed; client verifies before atomic activation (§5) |
| `ReviewRecord` | content id + version, reviewer (named person/body, qualification), outcome, date, notes | Stored with pack; drives badges (doc 07 §10) |
| `ErrorReport` | content id + pack version, category, optional note/contact, severity, status | Server; no account required; triage SLAs in doc 07 §9 |

Catalogue scale (reciters, translations, tafseer, adhan voices, e-library books, Academy
courses) grows by licensing waves, not by marketing claims: an item exists in the UI only
when its manifest row, licence evidence and review status exist, and tiers (full /
licensed-labelled / draft) are visible before download with sizes shown, because data is
expensive for many users.

### 3.7 Giving, zakat and engagement credit

| Entity | Key fields | Relations / sync |
|---|---|---|
| `ZakatCalculation` | asset categories, nisab basis (85 g gold / 595 g silver), prices used + source/date, hawl state, result, method notes | Private-encrypted; estimate, never a fatwa; test-vector suite in CI |
| `GivingRecord` | date, amount + currency, recipient label (user-entered or partner id), category (`sadaqa`/`zakat-as-categorised-by-user`/`other`), hawl year link, receipt reference (user-held) | **Encrypted on-device; ATHAR never custodies funds** and holds no payment credentials |
| `SadaqaPartner` | name, registration/vetting evidence, causes, external handoff URL, commission disclosure (recommended: none), last vetted date | Server-published trust directory; handoff external by default, no opaque in-app donation webview |
| `EngagementCredit` (derived) | reading/listening time buckets, wird completion | Aggregate-only if ever shared to a gift pool; no recipient surveillance, no public totals |

The giving ledger records what the user gave elsewhere; it is not a wallet, holds no
balance, and cannot move money.

### 3.8 AI, ASR and live Q&A (ephemeral by design)

| Entity | Key fields | Relations / sync |
|---|---|---|
| `AsrSession` (ephemeral) | target range, started/ended, processing location (`on-device` preferred / disclosed cloud), consent state | Audio exists only in memory/stream for the session; **never retained, never trained on** |
| `RecitationFeedback` | per-word outcome with confidence band, correction shown, mercy-UX state | Session-local; only `MistakePattern` aggregates may persist, opt-in |
| `GuideAnswer` | question category, retrieved sources with references, draft/reviewed status, boundary copy | Retrieval-only over reviewed packs; never fatwa, never "AI Imam" |
| `ScholarProfile` | name, credentials (verified vs stated labels), madhab/method transparency, languages, vetting status | Server-published only after governance gate (below) |
| `LiveSession` | scholar id, scheduled time, topic, capacity, recording/transcript status, moderation state | Audio-first, captioned; no private DMs; no per-minute sale of access |
| `QaQuestion` | anonymous/redacted text, moderation state, answer link, correction log | Moderated queue; asker identity not shown; safeguarding rules apply |

AI hifz listening (hidden verses, word reveal, mistake detection for word/skipped/
tashkeel errors, voice search by recited phrase) is spike-gated and post-Eid: on-device
processing is preferred, any cloud path needs explicit consent, disclosed retention of
zero, confidence banding so uncertain recognition never accuses the reciter, and
children's voice processing only with parental consent and on-device safeguards. Mistake correction is never premium-gated.

### 3.9 Places, community and sharing

| Entity | Key fields | Relations / sync |
|---|---|---|
| `PlaceRecord` (mosque/halal) | name, coordinates, provenance (`official`/`community`/`imported` + date), iqamah times + source/date, facilities, halal claim level (`certified` certifier+date+scope / `owner-stated` / `community-reported`) | Server-published with provenance; no pay-to-rank; stale data labelled |
| `MajlisSession` | ephemeral code (≥40-bit entropy), expiry ≤2 h, participant count, aggregate total | Server-ephemeral; no names required, no per-person counts, nothing retained after expiry |
| `Circle` / `CircleMember` | role (`organiser`/`adult`/`child-managed`), invite state, per-item share grants | Ships only when accounts, moderation and child-safety are proven; counts/journal/cycle/location have no field in circle payloads |
| `DuaRequest` | category, moderated text, status, 7-day expiry, rounded prayed-for count | Server-public-moderated; anonymous rotating token for abuse control, deleted with request |
| `ShareCard` | template id, `QuranPosition`/greeting, design; **no count, no sender tracking, no recipient identity** | Local render; shared via OS sheet; sadaqah-jariyah sharing carries source links and permission |
| `AggregateCounter` | bucketed increment, time bucket | Anonymous, rounded/delayed, opt-in; no device/user id, no country ranking |

Teacher sharing of hifz progress, if built, is opt-in, expiring and revocable, with
safeguarding review; community is invite-only circles with vetted doors, never an
unmoderated global forum or public feed. Halal and mosque data carry claim levels and
provenance dates in the schema so the UI cannot render a certification badge the data
does not support.


## 4. Derived state and consistency rules

One typed store; every surface reads through selectors.

## 5. Content packs and delivery

Packs: `quran-text-<riwayah>`, each translation/tafseer, each reciter's audio (per-surah files + timing), hadith per collection, Hisn + translations, adhkar/duas/Names, study data (roots, morphology, mutashabihat), place data, editorial, fonts, search indexes.

Search: prebuilt inverted index pack (token → `surah:ayah`/hadith ids; tashkeel-stripped matching, alef/ya/ta-marbuta unification, labelled root expansion), Web Worker, 120 ms debounce, cancellation, streamed results. First results ≤300 ms p95 (audit: ~8 s for "mercy", 143 verses — a fixed fixture); index ≤6 MB Quran+translations, hadith index optional ≤25 MB. Results show source, reference, grading, badge; search must find Ramadan, zakat and settings.

## 6. Offline, sync and conflict resolution

**Offline contract.** All writes succeed locally first. Counting, downloaded reading,
saved-place prayer, journal, legacy letters and tracker work fully offline with no error
banners; a quiet connectivity indicator appears only where it affects the surface (nearby
places, majlis, sync, live sessions).

**Sync model.** Per-record replication with hybrid logical timestamps. Append-only event
logs (counter events, reading events, tracker entries) merge by union using
`originDeviceId + sequence`, so phone, watch and widget cannot double-count.

**Guest → account merge** is previewed and confirmed ("This device: 128,400 lifetime ·
Account: 96,200 · After merge: 128,400 — counts are never added twice"), uploads local
records with original IDs and timestamps, and is idempotent under retry.

**Export and delete.** One-tap complete export (JSON, human-readable, documented schema,
plain-language header) works as guest, offline, without an account, with per-category
opt-ins for intentions/journal; target ≤30 s for a ten-year heavy user via daily-aggregate
compaction plus session records.

## 7. APIs and service boundaries

The server is deliberately small; most "API" surface is static, signed content.

| Boundary | Contract | Notes |
|---|---|---|
| Content manifest + packs | `GET /manifest.json` (signed, cacheable), `GET /packs/<id>/<version>/…` on CDN | No auth, no identifiers; resumable range requests |
| Auth | Passwordless link / passkey; access token ≤1 h, rotating refresh, device list, remote sign-out, new-device notice, rate limits, breached-password screening if passwords exist | Support can reset access, never read content |
| Sync | `POST /sync/push` (ciphertext records + tombstones), `GET /sync/pull?since=<cursor>` | Idempotent by record id; size/rate limits; conflict metadata only |
| Places | Place search/geocoding, mosque/halal lookup by coarse area | Degrades to cached results + manual entry; precise location never stored server-side |
| Tiles (satellite Qibla) | Third-party tile fetch only while the view is visible, disclosed in UI | No tile prefetch, no location history; offline globe/compass fallback |
| Majlis / group khatmah | Ephemeral session create/join/aggregate over WebSocket or polling | Rate limits, host end/remove, abuse reporting, expiry deletion |
| Moderation | Dua wall, Q&A queue, error reports, place corrections | Human review before publication; SLA per doc 07; crisis-content protocol |
| Entitlements | Store receipt verification, restore purchases | Server-verified, cached with grace; no sacred-core gating (doc 08) |
| Live Q&A | Scheduling, moderated queue, audio room, captions, archive | Governance-gated (§3.8); no DMs, no per-minute billing |
| Push (native) | Token registration for the few server-sent notices (e.g. session starting, correction) | Prayer/reminders are scheduled locally on-device, never server-sent |

All endpoints: TLS 1.2+ with HSTS, least-privilege service accounts, secrets in a managed
vault, dependency/container scanning, structured logs with a worship-content allowlist
(§10), and versioned contracts so old app versions keep working through Ramadan.

## 8. Native shell, widgets, watch and platform surfaces

Widgets, Live Activities/Dynamic Island, closed-app adhan, true Fajr alarms, AR Qibla, background audio and watch require a native shell (post-Eid R+3).

Routing is real URLs with static-host history fallback (`/quran/:surah/:ayah`, `/mushaf/:page`, `/hadith/:collection/:book/:number`, `/hisn/:chapter`, `/ramadan`, `/zakat`, `/majlis/:code`, `/settings/…`); place-like sheets push history so Back closes them; fullscreen Mushaf/focus counter show a visible exit; shared links carry no personal data.

## 9. Performance budgets (hard gates)

Budgets are enforced in CI and a weekly on-device pass on a low-end Android reference
(2–3 GB RAM class) plus a physical iPhone; a missed P0 budget blocks release.

| Budget | Target |
|---|---|
| Cold start to tappable counter | ≤1.2 s low-end, ≤0.8 s mid-range (median of 10, aeroplane mode) |
| First contentful paint (shell) | ≤0.9 s low-end, ≤0.6 s mid-range |
| Interaction to next paint (tap count, tab, sheet) | ≤100 ms p75, ≤200 ms p95; haptic/visual confirmation within one frame |
| Sheet/tab transitions | 60 fps, no frame >32 ms; sheets opaque, 3D paused beneath |
| Island frame rate | High 60 fps / Standard ≥30 fps floor / Low ≥24 fps / 2D fallback; auto-tier with manual override |
| Search first results | ≤300 ms p95, full count ≤600 ms (worker + prebuilt index) |
| Long-list scroll | 60 fps, ≤60 DOM nodes for rows in viewport + overscan |
| Initial JS | Shell + Home + counter ≤220 KB gzip; each hub chunk ≤120 KB; 3D engine lazy ≤350 KB, never initial |
| CSS + first-paint fonts | CSS ≤45 KB gzip; Arabic/Quran subsets ≤120 KB first paint, full faces lazy |
| Images/models | Home island ≤1.5 MB standard tier; single model ≤400 KB; textures ≤1024² compressed |
| Memory / battery | ≤180 MB resident low-end (reader, island paused); island 10 min ≤2% battery mid-range |
| Core offline bundle | ≤25 MB; everything else opt-in with size shown |

The 3D island is a budgeted, pausable layer: rendering pauses whenever a sheet, settings,
reader, counter focus mode or modal is open; the companion lives in a reserved safe zone,
never over tiles, controls, values or navigation; no auto-zoom over content; celebrations
never cover Arabic text; each scene addition declares triangle/texture/draw-call budgets
(standard ceiling ≤150k triangles, ≤60 draw calls) with generated levels of detail.

## 10. Security and privacy engineering

- **Encryption.** Private sync classes are end-to-end encrypted with on-device keys. Legacy letters: Argon2id (≥64 MB, ~0.5–1 s mid-range) + XChaCha20-Poly1305/AES-256-GCM; server holds ciphertext only. Passphrase masked by default with deliberate show toggle (regression test), correct `autocomplete`, honest unrecoverability copy, optional designee recovery share; release conditions designed with legal/scholarly input.
- **Permissions.** Location/microphone/camera/notifications in context, plain-language purpose, defaults off ("Listen after greeting" off), visible listening state, instant stop. ASR on-device where possible, never retained (§3.8); masjid geofences on-device, no location history, no background location.
- **Analytics/logs.** Off until the allowlist schema is published in a plain-language privacy page: coarse buckets only, never intentions/dua/journal/cycle/counts/fasting/location/recordings/free text; k-anonymity ≥100, no advertising identifiers or trackers, instant opt-out, guest = account. Every event names its decision or is not collected.
- **Abuse/moderation.** Rate limits; single-use expiring revocable invites; child accounts parent-managed (no profile/chat/dua-wall/analytics, parent PIN, child-privacy law as launch gate); annual penetration test before Family Circle/dua-wall/live-Q&A and after major auth changes. Doc 08 §4–5 defaults are implemented here as schema absences, allowlists and CI payload-inspection tests.

## 11. Migrations and compatibility

- **Local schema migrations** are versioned, transactional and forward-compatible: a
  rollback must never lose counts, fast records, journal or legacy letters, so new fields
  are additive, old app versions ignore unknown fields, and destructive transforms ship
  only after the previous version is beyond the support window. Migration tests run over
  seeded stores spanning every released schema version, including azkar-list migration
  with a ship-beside fallback if proof fails before Ramadan.
- **Content migrations** are pack versions (§5): atomic swap, checksum verification,
  rollback to previous pack, and a permanent user-readable changelog; superseded versions
  remain identifiable for error reports. Catalogue additions never renumber existing
  content IDs.
- **Sync protocol** versions negotiate by capability flags; the server accepts the
  previous two protocol versions so a Ramadan freeze never forces an upgrade mid-month.
- **Prayer/Hijri changes** ship behind fixture gates (§3.2); crescent offset changes never
  rewrite historical `DayKey` records.
- **Entitlement changes** preserve restore-purchases and offline grace; removing a
  cosmetic never removes user data created with it (custom lists, notes, exports remain).

## 12. Operations, sequencing and acceptance

**Operations.** Stateless APIs, managed Postgres with replica when sync launches, queue for majlis/moderation, CDN/object storage for packs. Backups with point-in-time recovery (RPO ≤1 h, RTO ≤4 h), quarterly restore drills, deployment retention with 70% storage alert, separated credentials, packs only via review pipeline, monitoring with no worship content, incident runbooks, staged rollout and rehearsed rollback; 5 February 2027 freeze with P0-only hotfixes. Capacity: ~65 pre-freeze points (one developer) / ~130 (two) against 958 programme points — build in dependency order (trust fixes → manifest/packs/fixtures → reminder centre/wird → tracker/qada/giving → accounts/sync → native shell → gated AI/ASR/live Q&A), app integrations competing inside one capped pre-Ramadan slice.

**Acceptance gate.** Guest mode fully functional server-unreachable; merge never double-counts; intentions/cycle/journal/recordings absent from payloads in automated tests; export complete; deletion receipt honoured; prayer fixtures green and identical across surfaces; Quran checksums green, Mushaf verified or honestly renamed; search/DOM/bundle/frame budgets met on low-end reference; Back/deep-link restoration correct; shaping/RTL green with native-reader sign-off; Ramadan load test passed; storage alerting proven.

## Design-pack data model
`DesignPack(id, name, version, tokensJson, iconStyle, shapeScale, headerStyle, isCoreFree, contrastReportRef)`; `UserDesignPreference(userOrGuestId, packId, readerOverridePackId, updatedAt, syncVersion)`. Tokens validated against schema + contrast gate in CI; unknown/removed pack falls back to Golden without data loss.

## iMuslim360 website batch state (2026-12-15)
No new store: existing on-device `AppStore` (SharedPreferences) keys reused — `arabicFont` (zoom, 18–44sp), `tafsir` (selected book), `azkarDoneKey` (legacy) — plus flag/choice map entries: `followAlongHighlight` (bool, default true), `repeatAyah` (bool, default false), `adhanVoice` (choice), `adhanReminder:<Fajr|Dhuhr|Asr|Maghrib|Isha>` (bool, default true), `azkarDone:<yyyy-MM-dd>-<morning|evening|after-salah>` (bool per set/day). Daily progress derives from `readingLog`, `khatmahDays/Page`, `memoPassages` (surah|from|to|status|nextReviewMillis), `wordMarks` — no new tables, no account, no tracking. Playback queue/highlight are ephemeral reader state; `fetchSurah` now stamps `surahNumber` on ayahs so refs are exact in the study reader. Shared Android component: `screens/IMuslim360Mirror.kt`.
