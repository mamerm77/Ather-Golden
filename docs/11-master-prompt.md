# ATHAR Golden — Master Prompt (paste-ready)

Build ATHAR Golden, a new original Islamic app consolidating ATHAR + fifteen reviewed apps. MAIN design Golden (gold #C9A227, cream #FBF3DC, deep emerald #064E3B); other app designs selectable as token-only design packs (see doc 02 catalogue). All features/functions/fits per docs 03-04; Golden deep dive doc 05; data/architecture 06; licensing/scholarly QA 07; refusals 08; tickets/roadmap 09 (958 points, freeze 5 Feb 2027, capped slice unapproved). Original branding/assets only, licensed content, scholarly proofreading, guest/offline/privacy-first, no ads/tracking/streaks/leaderboards/fatwa AI.

## 13. THE master prompt (paste-ready, single)

Copy everything inside the code block to the developer / AI builder. It supersedes all fifteen individual prompts.

```text
You are building ATHAR (أثر), an original Islamic companion app. Implement the
scope below ticket-by-ticket from the master ticket register in
ATHAR-MASTER-merged-all-apps.md (§11), reading the relevant app part (§§3-9H)
and unified foundations (§2) for the ticket in hand. Do not implement
everything at once. Ramadan freeze: 5 February 2027. Pre-Ramadan work is ONLY:
ATH2 P0 fixes, ATH3 Phase 1 (emerald design, Quran scroll/filter, simplified
Azkar), and the approved capped slice (10 pts one developer / 20 pts two
developers) if Mohammed approves it. Everything else is post-Eid (R+1..R+4).

ORIGINALITY: ATHAR is original. Never copy any reviewed app's name, icon,
artwork, calligraphy, copy, verse selections, explanations, stories,
translations, tafsir, audio, partner lists or sounds (Huzur, Khatmah,
iMuslim360, AyahDeck, NihAyet, Ihsan Flow, Tarteel, Islambook, Muslim App, Quran Majeed are pattern
benchmarks only). Quran text from verified licensed sources; translations,
tafsir and reciter audio licensed/public-domain with attribution; all
religious content scholarly-proofread before release. AI output is draft-only
until reviewed; never present AI content as fatwa.

PRINCIPLES: Sincerity (counts/progress/shares hidden by default, no
leaderboards/vanity), Presence (small complete units: daily wird, one verse,
one ayah card, due-now azkar; no engagement bait, auto-advance off), Mercy
(missed days extend plans, never escalate/shame; excused/pause/catch-up by
choice). Guest-first, offline-first, privacy-first: no account for worship
tools, no ads, no tracking, location on-device only. Honest credit and
honest labels (opening != reading, reminder != alarm, draft != reviewed,
paraphrase != translation; all catalogue counts derived from manifest).
Arabic shaping correctness is a release blocker; RTL/bidi QA in EN/AR/UR.

DESIGN: Emerald v3 tokens - header #064E3B, primary #0E7A4A, mint #E6F4EA,
cream Mushaf #FBF3DC, gold #C9A227 (significance only), ink #14201A; dark
variants per spec. One original line-icon family, no emoji UI icons, opaque
bottom sheets, companion safe-zones, 4 curated themes + prayer-time tint,
44dp targets, WCAG >=4.5:1 body text, Arabic font scaling 75-180%.

IA: Home / Quran / Dhikr / Prayer / Me (Giving inside Me). Home hierarchy:
prayer hero -> wird card (Ramadan-promoted) -> due-now azkar -> daily ayah
-> tracker strip -> doors. One prayer engine, one unified Quran reader
(Mushaf/flowing/tajweed/scroll/deck are modes), one reminder centre, one
tracker day-model, canonical surah:ayah position everywhere.

SCOPE BY SOURCE (build original equivalents):
- Huzur: worship tracker, qada ledger+estimate+pace, fasting ledger, honest
  stats, scroll-to-read mode, ayah notes, word-follow timing, AR Qibla
  (native, zero camera egress), nearby mosques fix, calm library, daily
  content, retrieval-only AI assistant with citations/guardrails (post-Eid).
- Khatmah: year-round khatmah engine (7/10/15/30/60/90/custom days or
  pages/ayahs/minutes portion, exact wird maths, missed-day mercy, honest
  credit, multiple + group/family khatmah via juz slots/QR, Kahf/sunnah
  reminders, wird widgets).
- iMuslim360: satellite-map Qibla with bearing line + location-privacy
  engineering, special Fajr adhan, Mushaf page fidelity, localisation tiers
  (never machine-translate sacred content; drafts badged, excluded from
  marketing counts), capped ethical donations, <=60MB install + offline packs.
- AyahDeck: original one-ayah deck mode (wird/favourites/hifz/theme decks,
  RTL swipe, per-card audio), Learn pathways (Read Arabic/Tajweed/Memorise/
  Understand/Daily practice), surah audio packs + lock-screen repeat ranges,
  ethical reading reminders.
- NihAyet: curated daily-ayah editorial system (12-month calendar, 24-month
  no-repeat, licensed named translation, sourced explanation/story with kind
  labels, review badges, Fajr rollover, offline cache), widget suite incl.
  favourite-hourly rotation, past-days archive + correction log, Friday card,
  Kahf/Mulk weekly rhythm, ney/oud/chime sounds (original recordings).
- Ihsan Flow: humane Fajr wake-up system (honest alarm labelling, accessible
  challenges incl. dhikr/ayah, mercy snooze, suhoor mode), trustworthy
  sadaqa hub (published due-diligence, zakat-eligibility scholarly gate, no
  commission, external handoff, ATHAR never custodies funds, no donation
  analytics), private encrypted giving ledger (no balances/cards/crypto).

- Tarteel: spike-gated AI hifz listening (on-device ASR preferred, cloud only
  per-session opt-in; ephemeral audio, no retention/training without explicit
  consent, deletion/export, children on-device-only or age-gated); hidden/
  peeking modes, mistake detection with confidence banding + false-positive
  mercy UX (word-level before tashkeel), live correction, mistake log ->
  spaced repetition, voice search, smart hifz goals, honest analytics (no
  streaks), Indo-Pak script, opt-in teacher sharing. AI checks practice; it
  never certifies, never replaces a teacher/ijazah. No ASR build until spike
  + accuracy harness pass per-slice gates (accents/riwayat/whisper/noise).

- Islambook: gated dreams system (etiquette first, private encrypted
  zero-network journal, reviewed symbol reference with source/attribution/
  review badge per entry; NEVER fortune-telling or AI interpretation;
  exclude if no scholarly owner), trust-first halal finder (claim levels
  Certified/Owner-declared/Community-reported/Disputed on every surface,
  expiry downgrade, no pay-to-rank/commission, foreground location only),
  mosque detail provenance (iqamah/Jumu'ah only when sourced+dated, no
  check-ins), Islamic events layer (calculated vs sighted, scholarly-
  difference labels, per-event reminders), invite-only community circles
  + vetted external doors (no feed/discovery/counts, R+4 safeguarding).

- Muslim App: authority-verified prayer provenance per city/method with
  travel/timezone honesty; licensed/original adhan sound library (maqam +
  country styles, recording provenance) with per-prayer/pre-adhan/sunrise/
  vibration settings and honest 30s-notification vs full-alarm labelling;
  Apple Watch prayer/Qibla/tasbih + complications (R+3 native); 3D globe
  Qibla + compass designs, offline map with location privacy; AI named
  Athar Guide NEVER Imam, retrieval+citations, fatwa refusal; scholarly
  transliteration; azkar virtue/pronunciation/audio with sourcing;
  Jumu'ah-eve dhikr/salawat rhythm; Prayer Focus + desk clock; imsakiyah;
  numeral styles; guest-to-account migration preserving data + privacy.

- Quran Majeed: catalogue licensing strategy + scale waves (licence records,
  manifest-derived counts, pack size/Wi-Fi consent); hifz word marking
  (Known/Needs work/Clear labelled, Progress, SR feed, AI suggestions never
  overwrite student marks); customisable reader toolbar; Visual Quran
  original backgrounds + contrast-gated share cards; Academy platform over
  Learn (no certificates); authorised live Makkah/Madinah/QuranTV only;
  private honest engagement time + aggregate-only sadqa gift pool (no
  recipient surveillance); font packs/page modes; Touch Cloth off-by-default;
  journey doors; dua detail; inflight planner. Tier A [N] screens must not
  be invented.

MONETISATION: sacred core free forever, never ad/subscription-gated. Capped
tips (Settings/Me only, unlock nothing, never labelled zakat) + one-time
Supporter cosmetics post-Eid. No weekly pricing, no ads, no dark patterns.

REFUSE: ads, tracking, streaks/leaderboards/vanity counters, unreviewed
translations/AI religious content, fatwa AI, opaque donation webviews,
catalogue-parity claims without licences, app-update pushes, cloud retention/
training on recitation audio, premium-gating mistake correction,
background location, unattributed/fortune-telling dream content,
certification badges without provenance, invite leaderboards/milestone
races, naming AI an imam or implying religious authority, premium-locking
sacred learning, streak awards/claim mechanics, recipient-engagement
surveillance, catalogue-parity claims, hard-coded counts.

PLATFORM HONESTY: widgets, Live Activities, Dynamic Island, closed-app
adhan, true alarms, AR Qibla, Apple Watch require the R+3 native shell; label web/PWA
limits truthfully until then.

QUALITY: acceptance tests per ticket + consolidated QA (§14): Arabic shaping
regression, prayer golden tests (incl. Dubai Qibla 258.2 deg / 1,631 km),
wird maths golden examples, honest-credit tests, mercy/no-streak tests,
privacy network-absence tests, RTL/accessibility gates. Report per ticket:
what was built, tests passed, anything deferred and why.
```

---

Golden Quran delta (GQ-ATH-001…018, 68 net, 0 pre-Ramadan): edition/riwayah model + Qaloon, line-by-line rendering, sourced topic layer, linguistic panel with review badges, gated asbab/encyclopedia/Hajj, mutashabihat graph+drills, share video, playlists, Spotlight, safeguarded kids/Qaida, catalogue licensing/manifest ops with derived counts, offline search, printable timetable. Refuse 459 MB bulk, streaks/achievements, catalogue-number marketing without manifest proof.

Deen delta (DN-ATH-001…012, 39 net, 0 pre-Ramadan): forbidden prayer-period bands + prayer end-times with sourced explainers; Foundations curriculum (Pillars/Wudu/How to Pray/Rakats/Kalimas, madhhab-aware, reviewer-badged, EN/BN/AR); Bangla content tier with shaping QA and honest metadata; Nurani edition pack; licensed e-library with provenance per book; private tasbih intention notes; graded daily hadith/dua; data-not-collected verification. Refuse global forum/public posting, language-claim mismatch, blanket authenticity claims, 257.8 MB bulk.

Dua & Azkar delta (DA-ATH-001…012, 34 net, 0 pre-Ramadan): after-salah sequenced set (prayer-aware, no default notification); 40 Rabbana collection; missed-rakah guide with madhab-labelled differences; personal-dua versioning/pre-migration snapshot/restore/export (user duas never endangered by an update); counter-size accessibility; per-item error reporting with evidence + public correction log; authenticity audit with content-record build gate (weak/disputed removed from core sets, labelled in library); sadaqah-jariyah sharing of dua texts+citations with source links; Bangla/Urdu fonts; ruqyah guardrails; simple mode + tablet. Refuse AI-composed dua as transmitted text, authenticity labels without citation+reviewer, personal-dua text in analytics.

Muslim Muna delta (MM-ATH-001…015, 57 net, 0 pre-Ramadan): governed live scholar Q&A only behind MM-ATH-001 governance gate + Decision 20 — vetted scholars with credential/madhhab transparency, moderated written question queue (anonymous/redacted, no private DM), audio-first live room with captions/accessibility and rehearsed incident drill, women/children safeguarding with named owner, archive with human-reviewed transcripts/sources/corrections, fatwa boundaries with escalation to local qualified scholars, scholar payment ethics (never per-question sales, no golds/VIP). Plus halal-restaurant delta over IB-ATH, greeting-card delta over AK-ATH, licensed muezzin library, offline-readiness surface, Bahasa depth tier, finite sourced seerah/knowledge collections with no feed mechanics. Refuse ads, virtual currency, VIP tiers, fatwa/news feeds, tracking, stale seasonal copy, unmoderated livestreams.
