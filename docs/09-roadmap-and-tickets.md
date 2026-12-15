# ATHAR Golden — Roadmap and Tickets

Programme **958 points**. Design packs: Golden main + pack architecture rescoped in ATH3-001/002/006; all-17-pack launch polish +8 optional (Decision, doc 12).

## 10. Unified roadmap

### 10.1 Capacity honesty

Pre-freeze capacity (15 Dec 2026 – 5 Feb 2027, allowing hardening): **≈65 points one developer / ≈130 points two developers**. Committed base: ATH2 P0 26 points (Legacy passphrase hotfix first, then Arabic shaping, wedge opacity, companion safe zones, hub reachability/Root Galaxy, Mushaf trap) + ATH3 Phase 1 emerald/scroll-filter/azkar core. The first six apps' individual pre-Ramadan swap-ins cumulate to **18 points (one dev) / 43–45+ (two devs)** — 28–33% of all pre-freeze capacity — and must compete under one cap instead of each displacing Phase 1 separately. Ihsan Flow correctly allocated itself **0** pre-Ramadan points inside the cap; that discipline now applies to all seven. Tarteel likewise allocates itself **0** pre-Ramadan points — Ramadan is not the moment to debug a microphone pipeline; its ASR spike is post-Eid and gate-kept (§9). Islambook also allocates **0** pre-Ramadan points (§9A) — events depth does not displace Ramadan correctness work. Muslim App likewise allocates **0** pre-Ramadan points (§9B) — Watch/globe/adhan-library depth is post-Eid; prayer provenance discipline is adopted as practice immediately without a build claim. Quran Majeed likewise allocates **0** pre-Ramadan points (§9C) — catalogue licensing outreach and Tier A capture are non-build work; the 57-point delta is post-Eid. Athkar likewise allocates **0** pre-Ramadan points (§9D) — builder/loved-ones/ruqyah are R+1; only a 1-point White Days/Friday rhythm slice may enter the cap if Mohammed explicitly displaces a named capped item. Golden Quran likewise allocates **0** pre-Ramadan points (§9E) — study depth is post-Eid; catalogue licensing outreach is non-build work. Deen likewise allocates **0** pre-Ramadan points (§9F) — curriculum review and Bangla/e-library licensing are external lead-time work; no build point is spent before the freeze. Dua & Azkar likewise allocates **0** pre-Ramadan points (§9G) — after-salah/Rabbana sets need scholarly sign-off and the authenticity audit is post-Eid content work. Muslim Muna likewise allocates **0** pre-Ramadan points (§9H) — explicitly no Ramadan live-Q&A pilot; scholar vetting, safeguarding operations and streaming audits are post-Eid governance work, and the capped slice is untouched.

### 10.2 Proposed single capped pre-Ramadan slice (UNAPPROVED — Decision 3, §12)

**One developer — cap 10 points** (instead of 18):
- KH-ATH-001 surface year-round khatmah + Home wird card — 3
- KH-ATH-011 Kahf/sunnah reminder catalogue (absorbs AyahDeck/NihAyet reminder needs into one reminder centre) — 2
- NH-ATH-002 slice: daily ayah card from a small **fully scholarly-reviewed** Ramadan seed set (= HZ-ATH daily content, built once) — 3, *only if scholarly review is secured; otherwise cut, never ship unreviewed*
- IM-ATH-010 privacy verification + honest labelling — 2
- Deferred despite source documents: mosques fix, Home tracker shell, Fajr slices.

**Two developers — cap 20 points** (instead of 43–45): the 10 above, plus
- KH-ATH-002 + 003 khatmah engine + wird session/honest credit — 8 (complete Ramadan loop)
- IM-ATH-002 special Fajr adhan (in-app) — 3, trimming 1 point from the slice above if needed.

Everything in the capped slice is **fully displaced** against named ATH3 Phase 2 points at sprint planning, with eyes open — displacement is recorded in the sprint plan, not assumed.

### 10.3 Post-Eid phases

- **R+1 (first post-Eid release):** tracker/qada/fasting ledgers + honest stats (HZ-ATH), khatmah solo completion + group khatmah (KH-ATH), daily-ayah editorial scale + archive + weekly rhythm (NH-ATH), giving trust foundations + suhoor/Fajr reminder slice (IF-ATH), satellite Qibla (IM-ATH), Islamic events layer + mosque detail provenance + dreams go/no-go memo (IB-ATH R+1, 12 pts); prayer provenance, per-prayer adhan settings, azkar learning stack, Jumu'ah eve, imsakiyah delta, refusals QA (MA-ATH R+1); catalogue governance, word marking, toolbar, font packs, engagement/journey redesign, dua detail, manifest QA (QM-ATH R+1); custom athkar builder + copy/edit, loved-ones files, ruqyah, rhythm reminders, blind Qibla (AK-ATH R+1); Mushaf rendering fidelity, linguistic data/meanings, mutashabihat graph, playlists, catalogue ops/pipeline (GQ-ATH R+1, 23 pts); prayer windows/forbidden bands, Foundations curriculum, tasbih notes, daily hadith/dua, hadith grading, privacy verification (DN-ATH R+1, 23 net pts); after-salah set, 40 Rabbana, personal-dua versioning/restore, counter accessibility, error-report/correction log, authenticity audit, reminder delta (DA-ATH R+1); live-scholar governance gate, muezzin library, offline readiness, seerah collections, refusals QA (MM-ATH R+1, 16 pts).
- **R+2:** reader depth — deck mode + Learn pathways (AD-ATH), scroll-to-read + word-follow + notes (HZ-ATH), calm library (HZ-ATH), sounds/feedback/Supporter (NH-ATH), moments duas + Central Asian languages (IF-ATH), localisation tier expansion (IM-ATH), halal finder stack + dream journal/etiquette if gated-approved (IB-ATH R+2, 19 pts); adhan library, 3D globe/offline Qibla, transliteration, numeral styles/guest migration (MA-ATH R+2); Visual Quran, Academy platform, live streams, gift pool, catalogue Wave 2 (QM-ATH R+2); athkar sharing/sync, greeting cards, booklet/timetable exports, Focus/Tadabbur/My Day, audio/storage (AK-ATH R+2); Qaloon/editions, topic layer, i'rab/rhetoric, mutashabihat drills, share video, kids/Qaida, offline search (GQ-ATH R+2, 32 pts); Bangla tier, Nurani edition, e-library, circles safeguarding (DN-ATH R+2, 15 net pts); missed-rakah guide, sadaqah-jariyah sharing, Bangla/Urdu fonts, ruqyah completion, simple mode/tablet (DA-ATH R+2); scholar profiles, session scheduling, safeguarding operations, halal-restaurant and greeting-card deltas (MM-ATH R+2, 15 pts, only if Decision 20 approves live).
- **R+3 (native shell):** Capacitor-style wrapper decision → widgets suite, Live Activities/Dynamic Island, closed-app adhan, true Fajr alarm + challenges, AR Qibla, Apple Watch app/complications + full-adhan alarm mode + Prayer Focus/desk clock (MA-ATH R+3); widget designer, watch faces, TV surfaces, alternate icons (AK-ATH R+3); gated asbab/encyclopedia, Spotlight, Hajj/Umrah, printable timetable (GQ-ATH R+3, 13 pts); widget prayer end-times (DN-ATH-010); live room + moderated Q&A queue + captions/accessibility (MM-ATH R+3, 17 pts, incident drill before public session). Nothing in R+3 may be promised in marketing before the shell ships.
- **R+4:** retrieval-only AI assistant with guardrails, premium/Supporter refinement, catalogue pack expansion (reciters/translations under licence), teacher sharing (TT-ATH-014), community circles + vetted doors (IB-ATH-011), Athar Guide naming/guardrails delta (MA-ATH-009), session archive/transcripts + Bahasa depth tier (MM-ATH R+4, 9 pts). Reviewed dream reference (IB-ATH-003) is R+3, reviewer-throughput-bound.
- **Tarteel/ASR sequencing (spike-gated, §9):** R+1 spike + accuracy harness + privacy engineering + hidden/peeking + goals (30 pts); R+2 ASR engine + mistake detection/correction + log/SR + accessibility/offline/children/monetisation guardrails (42 pts) **only if §9 accuracy gates pass**; R+3 voice search + honest analytics + Indo-Pak (18 pts); R+4 teacher sharing (5 pts). If the spike fails, ship the 31-point non-ASR subset instead (programme 492) and revisit listening later.

Freeze discipline: 5 February 2027 freeze protects Ramadan correctness (prayer, fasting, khatmah, taraweeh, Laylat al-Qadr) over feature count. Any ticket threatening prayer-time, Arabic-shaping, or honest-credit correctness is cut first, regardless of app-part origin.

---

---


## 11. Master ticket register (958 points)

Arithmetic, verified: ATH2 P0 **26** + ATH3 **140** = base **166**; + HZ-ATH **97** = 263; + KH-ATH **53** = 316; + IM-ATH **33** = 349; + AD-ATH **31** = 380; + NH-ATH **37** = 417; + IF-ATH **44** = 461; + TT-ATH **95** = 556; + IB-ATH **42** = 598; + MA-ATH **61** = 659; + QM-ATH **57** = 716; + AK-ATH **44** = 760; + GQ-ATH **68** = 828; + DN-ATH **39** = 867; + DA-ATH **34** = 901; + MM-ATH **57** = **958 points**. Net figures already absorb overlaps with earlier tickets (stated per app part); gross effort is higher. Note: ATH2 non-P0 tickets (102 further points) sit outside the 958 programme total as originally scoped — if Mohammed wants them in-programme, the total becomes 1,060 and sequencing must be re-cut. Per-ticket acceptance criteria live in the app parts / source CSVs; this register is the single index.


### 11.1 ATH2 P0 fixes — 7 tickets, 26 points (Phase 0, pre-Ramadan, first)

| ID | Title | Pts | Priority | Phase |
|---|---|---:|---|---|
| ATH2-001 | Fix translucent-sheet wedge showing island through bottom sheets | 5 | P0 | 0 |
| ATH2-002 | Companion steps aside: never overlays controls, text or bottom nav | 5 | P0 | 0 |
| ATH2-023 | Fix broken Arabic shaping in cards, header and onboarding | 5 | P0 | 0 |
| ATH2-024 | Wedge root-cause fix: opaque sheets and paused 3D under sheets | 3 | P0 | 0 |
| ATH2-025 | Hub reachability: bottom tiles under nav, no scroll, invisible focus | 2 | P0 | 0 |
| ATH2-026 | Mushaf reader mechanics: crop, fullscreen trap, dead Back/Home, blank pages | 5 | P0 | 0 |
| ATH2-032 | Mask Legacy passphrase field (security) | 1 | P0 | 0 |

### 11.2 ATH3 enhancements — 42 tickets, 140 points

| ID | Title | Module | Pts | Priority | Phase |
|---|---|---|---:|---|---|
| ATH3-001 | Emerald v3 colour tokens and semantic theme variables | Design system | 3 | P1 | 1 |
| ATH3-002 | Reduce 20 themes to curated emerald theme set with migration | Design system | 3 | P1 | 1 |
| ATH3-003 | Original simple line-icon system replacing emoji tile icons | Design system | 5 | P1 | 1 |
| ATH3-004 | Icon usage, sizing and empty-state illustration rules | Design system | 2 | P2 | 1 |
| ATH3-005 | Typography scale for UI, Arabic and Quran text | Design system | 3 | P1 | 1 |
| ATH3-006 | Opaque sheet, card and navigation component reskin | Design system | 5 | P1 | 1 |
| ATH3-007 | Counter, hub tile and chip component reskin | Design system | 3 | P1 | 1 |
| ATH3-008 | Motion, reduce-motion and companion safe-zone polish | Design system | 2 | P2 | 1 |
| ATH3-009 | Quran reader scroll modes: continuous, page and ayah focus | Quran scroll/filter | 5 | P1 | 1 |
| ATH3-010 | Virtualised ayah list and reader performance budget | Quran scroll/filter | 5 | P1 | 1 |
| ATH3-011 | Reading position persistence and resume | Quran scroll/filter | 3 | P1 | 1 |
| ATH3-012 | Surah/juz/hizb/page jump picker with progress | Quran scroll/filter | 3 | P1 | 1 |
| ATH3-013 | Quran filter bar: translation, tafseer, tajweed, audio layers | Quran scroll/filter | 5 | P1 | 1 |
| ATH3-014 | Filter by bookmark, highlight, note and memorisation state | Quran scroll/filter | 3 | P2 | 2 |
| ATH3-015 | Instant Quran search with indexed results and highlighting | Quran scroll/filter | 5 | P1 | 1 |
| ATH3-016 | Search filters and recent/saved searches | Quran scroll/filter | 2 | P2 | 2 |
| ATH3-017 | Ayah action sheet consolidation | Quran scroll/filter | 3 | P2 | 1 |
| ATH3-018 | Audio follow-along highlighting and repeat ranges | Quran scroll/filter | 5 | P2 | 2 |
| ATH3-019 | Simplified azkar home: Morning, Evening, After prayer, Sleep, Favourites | Azkar | 3 | P1 | 1 |
| ATH3-020 | Azkar list screen with calm single-column cards | Azkar | 3 | P1 | 1 |
| ATH3-021 | One-tap azkar counting with progress ring and undo | Azkar | 3 | P1 | 1 |
| ATH3-022 | Azkar session completion, resume and daily record | Azkar | 2 | P1 | 1 |
| ATH3-023 | Azkar reminders tied to Fajr and Asr/Maghrib | Azkar | 3 | P1 | 1 |
| ATH3-024 | Azkar data model and migration from 16 sets / 269 tracked items | Azkar | 5 | P1 | 1 |
| ATH3-025 | Hisn al-Muslim simplified chapter browser | Azkar | 3 | P2 | 2 |
| ATH3-026 | Custom dhikr creation in simplified flow | Azkar | 2 | P2 | 2 |
| ATH3-027 | Niyyah-first session start and closing reflection | Features | 3 | P1 | 2 |
| ATH3-028 | Heart check-in replacing streak pressure | Features | 3 | P1 | 2 |
| ATH3-029 | Pause modes: travel, illness, cycle, grief, exams | Features | 3 | P1 | 2 |
| ATH3-030 | Ramadan front door: hub tile, Home line and search entries | Features | 3 | P1 | 1 |
| ATH3-031 | Always-on fasting tracker with qada and sunnah fasts | Features | 5 | P1 | 2 |
| ATH3-032 | Khatmah planner with gentle re-planning | Features | 3 | P2 | 2 |
| ATH3-033 | Dua list builder carried into last ten nights | Features | 3 | P2 | 2 |
| ATH3-034 | Offline pack manager with sizes and storage honesty | Features | 3 | P2 | 2 |
| ATH3-035 | Bookmarks, highlights and notes library | Features | 3 | P2 | 2 |
| ATH3-036 | Word-by-word and root lookup from ayah sheet | Features | 5 | P2 | 2 |
| ATH3-037 | Tajweed colour legend and rule explanations | Features | 3 | P2 | 2 |
| ATH3-038 | Gift-a-session with anonymous count-hidden cards | Features | 3 | P3 | 2 |
| ATH3-039 | Search and content index build pipeline | Platform/QA | 3 | P1 | 1 |
| ATH3-040 | RTL, accessibility and screenshot regression matrix | Platform/QA | 3 | P1 | 3 |
| ATH3-041 | Performance, bundle and Vercel deployment pre-flight | Platform/QA | 2 | P1 | 3 |
| ATH3-042 | Scholarly review badges, source labels and error-report path | Platform/QA | 3 | P1 | 2 |

### 11.3 HZ-ATH (Huzur) — 18 tickets, 97 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase | Notes |
|---|---|---:|---|---|---|
| HZ-ATH-001 | Home integration: prayer hero, due-now card, continue reading, tracker strip, calm row, quick actions, search indexing | 5 | P1 | Pre (shell) / R+1 | ATH2-025; ATH3-006; ATH3-030 |
| HZ-ATH-002 | Worship tracker day model: prayer states, calendar edit, Home/Prayer controls | 5 | P1 | Pre (2-dev) / R+1 | ATH2-005; ATH3-022; ATH3-029 |
| HZ-ATH-003 | Qada prayer ledger: estimate wizard, decrement/undo, history, pace planner | 5 | P1 | R+1 | HZ-ATH-002; scholarly copy review |
| HZ-ATH-004 | Fasting ledger unification (Ramadan qada + sunnah + ATH3-031 states) | 3 | P1 | R+1 | ATH3-031; HZ-ATH-002 |
| HZ-ATH-005 | Stats monthly/yearly: honest denominators, charts + table, export, count-hidden share | 5 | P2 | R+1 | HZ-ATH-002/003/004 |
| HZ-ATH-006 | Scroll-to-read verse mode in unified reader chrome + goal card | 5 | P2 | R+2 | ATH3-009/010/011/013 |
| HZ-ATH-007 | Ayah notes (delta over ATH3-035 library): editor, list/search, export opt-in | 3 | P2 | R+2 | ATH3-017; ATH3-035 |
| HZ-ATH-008 | Word-follow timing depth (delta over ATH3-018): timing packs, Approximate label | 5 | P2 | R+2 | ATH3-018; HZ-ATH-009; timing licences |
| HZ-ATH-009 | Catalogue pack framework: translations/reciters/calm packs, credits, sizes, storage honesty | 5 | P1 | R+2 | ATH3-034; licensing |
| HZ-ATH-010 | Nearby mosques fix + enhance: retry/cache/list fallback, directions, sourced iqamah | 3 | P1 | Pre | Location consent flow |
| HZ-ATH-011 | AR Qibla camera: overlay, alignment states, privacy, capability fallback | 8 | P2 | R+3 | Qibla compass fixes; native shell preferred |
| HZ-ATH-012 | Widgets + Live Activities + Dynamic Island (native shell) | 8 | P1 | R+3 | Native shell decision; ATH2-005 |
| HZ-ATH-013 | Calm library: breathing patterns, meditation, sleep (expands Calm Now) | 8 | P2 | R+2 | HZ-ATH-009; content commission + review |
| HZ-ATH-014 | AI assistant: retrieval corpus, citation validator, guardrails, eval harness | 13 | P2 | R+4 | Corpus licences; scholarly gate; accounts |
| HZ-ATH-015 | Premium paywall + entitlements + restore (free core protected, no ads) | 5 | P2 | R+4 | Accounts/sync real; store setup |
| HZ-ATH-016 | Closed-app adhan + pre-alerts scheduling engine + capability honesty | 5 | P1 | R+3 (engine earlier if shell lands) | ATH2-005; adhan licences; native shell |
| HZ-ATH-017 | Daily verse/hadith/dua/Name offline rotation with sources | 3 | P1 | Pre | ATH3-039; ATH3-042; content review |
| HZ-ATH-018 | Integration QA: RTL/shaping/a11y/performance/native-web parity, iPad | 3 | P1 | Each phase gate | ATH3-040 |

### 11.4 KH-ATH (Khatmah) — 16 tickets, 53 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase | Notes |
|---|---|---:|---|---|---|
| KH-ATH-001 | Surface year-round khatmah: Quran tile above fold, Home wird/invitation card, Ramadan plan type surfaced, migrate Ramadan khatmah data | 3 | P1 | Pre-Ramadan swap-in | ATH2 hub reachability |
| KH-ATH-002 | Khatmah engine core: duration + portion (pages/ayahs/minutes) plans, wird maths golden tests, plan creation sheet S3 | 5 | P1 | Pre-Ramadan (2-dev) / R+1 | Unified position (doc 02) |
| KH-ATH-003 | Wird session: reader wird mode, honest credit (dwell/audio/self-report), mark-done + undo, completion sheet | 5 | P1 | Pre-Ramadan (2-dev) / R+1 | KH-ATH-002; honest-credit fix verified |
| KH-ATH-004 | Mercy rules: missed-day sheet, extend/catch-up choices, excused days, pause/resume | 3 | P1 | R+1 (Ramadan subset in 001) | KH-ATH-002 |
| KH-ATH-005 | Progress ring, calendar heatmap (aligned), honest stats + denominators, lifetime view | 3 | P1 | R+1 | KH-ATH-003; heatmap fix |
| KH-ATH-006 | Wird reminders: fixed + prayer-relative anchors, done-cancels, copy set, scheduler honesty | 3 | P1 | R+1 (in-app); native with HZ-ATH-016 | Prayer engine (exists) |
| KH-ATH-007 | Multiple khatmahs: list, primary switching, archive/history, rename | 3 | P2 | R+1 | KH-ATH-002 |
| KH-ATH-008 | Group/family khatmah: juz slots, QR/link invite + update codes, organiser aggregate, dedication | 5 | P2 | R+2 | KH-ATH-007; majlis QR reuse |
| KH-ATH-009 | Completion screen + dua al-khatm (sourced, reviewed) + start-again | 3 | P1 | R+1 | Scholarly review; KH-ATH-003 |
| KH-ATH-010 | Mushaf wird polish: end-of-wird ribbon, juz-browse wird overlay, skeleton loading, licensing/source statement | 3 | P2 | R+1 | KH-ATH-003; ATH2 Mushaf fixes |
| KH-ATH-011 | Athkar/sunnah reminder catalogue (Kahf Friday etc.), anchors, defaults, reviewed copy | 2 | P1 | Pre-Ramadan swap-in | Scholarly review of catalogue |
| KH-ATH-012 | Native widgets: 5 prayer types + 2 wird types, deep links, privacy defaults | 8 | P2 | R+3 (native shell) | HZ-ATH native shell |
| KH-ATH-013 | Share wird cards: invitation/passage/completion, progress toggle default off | 2 | P2 | R+2 | Arabic shaping P0 fixed |
| KH-ATH-014 | Onboarding khatmah card + pre-fill plan creation | 2 | P2 | R+1 | KH-ATH-002 |
| KH-ATH-015 | Backup/export/delete for khatmah history; migration fixtures | 2 | P2 | R+1 | Legacy passphrase P0 |
| KH-ATH-016 | Khatmah QA: RTL/bidi screenshot suite EN/AR/UR, accessibility, scholarly/content sign-off, acceptance tests §7 | 3 | P1 | Each phase gate | Reviewer named |

### 11.5 IM-ATH (iMuslim360) — 12 tickets, 33 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase |
|---|---|---:|---|---|
| IM-ATH-001 | Satellite-map Qibla + bearing line + privacy disclosure | 8 | P1 | R+1 (MVP swap-in candidate, §7) |
| IM-ATH-002 | Special Fajr adhan: sound model, settings, copy | 3 | P1 | Pre-Ramadan swap-in |
| IM-ATH-003 | Mushaf page fidelity completion (delta over ATH2) | 5 | P1 | With ATH2/Phase 1 |
| IM-ATH-004 | Reciter catalogue integrity to 11+ licensed | 3 | P2 | R+2 |
| IM-ATH-005 | Widgets/Live Activities delta polish (in native shell) | 2 | P2 | R+3 |
| IM-ATH-006 | Localisation framework + tier badges + draft completion pipeline | 8 | P1 | R+1/R+2 |
| IM-ATH-007 | Support/donations screen, capped ethical design | 3 | P2 | R+2 |
| IM-ATH-008 | Dark-mode/night polish delta | 3 | P2 | With emerald Phase 1 |
| IM-ATH-009 | Install-size budget + storage manager (delta over HZ-ATH-009) | 5 | P1 | R+1 |
| IM-ATH-010 | Privacy verification + honest labelling | 2 | P1 | Pre-Ramadan swap-in |
| IM-ATH-011 | 99 Names search/depth polish | 1 | P3 | R+2 |
| IM-ATH-012 | Integration QA (RTL/shaping/offline/reference values) | 2 | P1 | Per phase |

### 11.6 AD-ATH (AyahDeck) — 10 tickets, 31 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase | Notes |
|---|---|---:|---|---|---|
| AD-ATH-001 | Deck mode core: card UI, swipe/tap/keyboard nav, canonical position sync | 8 | P1 | Post-Eid R+1 | Position identical across deck/flowing/Mushaf; shaping QA pass; 60 fps swipe |
| AD-ATH-002 | Deck sources: continue, surah, juz, wird, favourites, search-results decks + picker | 5 | P1 | R+1 | Every source opens correct ayah set; hub scroll/reachability regression pass |
| AD-ATH-003 | Deck audio: per-ayah play, play-from-here, repeat counts, auto-advance listen mode, honest credit | 5 | P1 | R+1 | Listened vs read recorded distinctly; auto-advance off by default |
| AD-ATH-004 | Audio packs + storage manager + ≤60 MB install budget enforcement | 3 | P1 | R+1 | Sizes shown pre-download; delete frees space; budget CI check |
| AD-ATH-005 | Background/lock-screen media session, repeat ranges + gap, sleep timer | 3 | P2 | R+2 (native shell) | Lock-screen controls correct on iOS/Android; adhan ducking setting honoured |
| AD-ATH-006 | Ethical reading reminders in KH-ATH centre (anchors, copy, snooze, cancel-on-open) | 2 | P1 | Pre-Ramadan swap-in candidate | No shame copy; max one per anchor; permission in context |
| AD-ATH-007 | Learn pathways framework: pathway/lesson model, progress, review badges | 5 | P2 | R+2 | No lesson ships without source + review status; place kept |
| AD-ATH-008 | Learn content sequencing: Read Arabic + Tajweed foundations from existing Qaida/18 rules | 4 | P2 | R+2 | Scholarly review sign-off recorded per lesson |
| AD-ATH-009 | Simple home option (3-card elders/new-user home) + all-ages type audit | 2 | P2 | R+2 | Reversible; AA contrast; 180% type no truncation of Arabic |
| AD-ATH-010 | Deck/Learn integration QA: RTL swipe, VoiceOver, offline, long-ayah, regression sweep | 1 | P1 | R+1 | Test matrix §10 passes; no overlay of nav/controls |

### 11.7 NH-ATH (NihAyet) — 13 tickets, 37 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase | Notes |
|---|---|---:|---|---|---|
| NH-ATH-001 | Editorial pipeline: calendar tool, no-repeat/theme rules, provenance store, review workflow states | 6 | P1 | Post-Eid R+1 (seed slice pre-Ramadan, §7) | Repeat within 24 mo hard-blocked; no item schedules without reviewer + sources |
| NH-ATH-002 | Daily Ayah Home card + detail (explanation/story/sources/badge/report) + morning notification + prayer pre-alert presets/privacy copy | 5 | P1 | R+1 (3-pt slice pre-Ramadan) | Identical content Home/notification/archive; shaping QA; offline 7-day cache |
| NH-ATH-003 | Past-days archive: list, month jump, search, filters, correction log | 3 | P1 | R+1 | Archive free/ungated; search by ref/keyword/theme; Hijri+Gregorian dates |
| NH-ATH-004 | Share image cards (3 templates, aspect ratios) + Friday Jumu'ah card/composer | 4 | P1 | R+1 (2-pt slice pre-Ramadan, 2-dev) | No user stats on any card; translator credit present; metadata stripped |
| NH-ATH-005 | Widget suite: daily (S/M/L), Lock Screen, favourite hourly rotation, prayer+ayah | 6 | P1 | R+3 native shell | Stale-date honesty; deep links correct; shaping QA all sizes; no account |
| NH-ATH-006 | Weekly rhythm: Kahf Friday / Mulk Tuesday card, hub row, reader surface, completion | 4 | P1 | R+1 | RTL page turning; honest credit; virtue notes sourced/graded |
| NH-ATH-007 | Adhkar core-set surfacing + Fajr/Asr anchored reminders delta | 3 | P1 | R+1 | Kursi/Quls one tap at due time; references shown; ATH3 counting rules |
| NH-ATH-008 | Ney/oud/chime notification sounds: recording/licensing, per-type toggles, previews | 2 | P2 | R+2 | Sounds ≤4 s, gentle at Fajr, never over adhan, silent/Focus respected |
| NH-ATH-009 | AI drafting guardrails: draft-only pipeline, source-check, review badges, disclaimer, error-report queue | 5 | P1 | R+1 (with 001) | Nothing AI-drafted publishes unreviewed; provenance visible; report loop works |
| NH-ATH-010 | Daily translation licensing integration: named translation, paraphrase labelling, TR/UR edition hooks | 3 | P1 | R+1 | Translator credited everywhere; paraphrase never labelled translation |
| NH-ATH-011 | Write-to-developer / report-error in-app loop, guest-first, consent-based diagnostics | 2 | P2 | R+2 | No account; diagnostics shown before send; content reports carry item ref |
| NH-ATH-012 | One-time Supporter cosmetics + capped honest tips + restore | 3 | P2 | R+2 | Nothing sacred gated; never zakat-labelled; restore works; no countdowns |
| NH-ATH-013 | Integration QA: editorial/widget/archive/privacy/accessibility matrix | 2 | P1 | R+1/R+3 | §10 matrix passes; privacy label matches behaviour; AA contrast, 180% type |

### 11.8 IF-ATH (Ihsan Flow) — 13 tickets, 44 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase |
|---|---|---:|---|---|
| IF-ATH-001 | Fajr alarm core: scheduling modes, sounds, snooze, pre-flight, platform-honest labelling (native-gated) | 8 | P1 | R+3 native (reminder slice earlier only inside cap, §7) |
| IF-ATH-002 | Wake-challenge suite: phrase/motion/maths + dhikr & ayah originals, equivalents, mercy days | 5 | P1 | R+3 |
| IF-ATH-003 | Sleep-side routine + private wake progress (no streak/share) | 3 | P2 | R+2 |
| IF-ATH-004 | Ramadan suhoor mode + last-ten-nights wake option | 3 | P1 | R+1 (ready before next Ramadan) |
| IF-ATH-005 | Sadaqa hub: directory, categories/filters, partner cards, external handoff | 5 | P1 | R+1 |
| IF-ATH-006 | Partner due-diligence workflow, verification log, disclosure & zakat-label governance | 3 | P1 | R+1 (gates 005 launch) |
| IF-ATH-007 | Giving ledger [P]: entries, receipts, multi-currency, export/delete, biometric lock | 5 | P1 | R+1 |
| IF-ATH-008 | Zakat record-payment + hawl reminder + private giving goals | 3 | P2 | R+1 |
| IF-ATH-009 | Moments duas door over Hisn, sourced + review badges | 2 | P2 | R+2 |
| IF-ATH-010 | Dhikr preset alignment + 99 Names paced path in Learn | 1 | P2 | R+2 |
| IF-ATH-011 | Central Asian language tiers (KK/KY/TG/UZ/AZ) in IM-ATH framework | 5 | P2 | R+2 |
| IF-ATH-012 | Privacy verification: no sensitive-info collection, giving/wake data on-device proof | 2 | P1 | R+1 |
| IF-ATH-013 | Acceptance/QA: alarm reliability matrix, challenge accessibility, giving-trust tests | 3 | P1 | With each phase |

### 11.9 TT-ATH (Tarteel) — 20 tickets, 95 net points (full acceptance in app part)

| ID | Title | Pts | Priority | Phase |
|---|---|---:|---|---|
| TT-ATH-001 | ASR spike: engine options, model/data licensing memo, prototype alignment on sample passages, go/no-go report vs §11 thresholds | 5 | P1 | R+1 |
| TT-ATH-002 | Privacy & consent engineering: per-mode consent, ephemeral audio pipeline, deletion/export, privacy centre (§6.9) | 5 | P1 | R+1 |
| TT-ATH-003 | ASR + forced-alignment engine integration (on-device preferred; cloud behind same interface), word states, resync, interruption handling | 12 | P1 | R+2 |
| TT-ATH-004 | Hidden/peeking session modes incl. manual no-mic mode, mask styles, reveal granularity (§6.1–6.2) | 5 | P1 | R+1 |
| TT-ATH-005 | Mistake detection + verdict banding + live/end-of-session correction review UI (§6.3), dispute flow | 8 | P1 | R+2 |
| TT-ATH-006 | Mistake detail sheet: recited-vs-correct, play-correct, focused retry, tajweed links (§6.4) | 3 | P1 | R+2 |
| TT-ATH-007 | Historical mistake log + pattern detectors (repeat words, page-turn, fatigue) (§6.6) | 5 | P2 | R+2 |
| TT-ATH-008 | Spaced-repetition integration: flags/peeks → review queue, weak-ayah set generation, weekly gentle review | 3 | P2 | R+2 |
| TT-ATH-009 | Voice search: push-to-talk, fuzzy ayah matching, candidates UI, text parity (§6.7) | 5 | P2 | R+3 |
| TT-ATH-010 | Smart hifz goals on khatmah planner: types, honest load preview, mercy re-planning, templates (§6.5) | 3 | P2 | R+1 |
| TT-ATH-011 | Honest analytics: heatmap without streaks, strength/weak with evidence labels, definitions sheets (§6.6) | 5 | P2 | R+3 |
| TT-ATH-012 | Indo-Pak script: licensed source, layout, hide-markers, shaping QA, checking compatibility (§6.8) | 8 | P2 | R+3 |
| TT-ATH-013 | Follow-along/listening gap audit + fixes: background playback, word timing, free-tier guarantee | 2 | P2 | R+1 |
| TT-ATH-014 | Teacher sharing (opt-in, expiring, revocable) + safeguarding design; class mode excluded from v1 | 5 | P3 | R+4 |
| TT-ATH-015 | Accessibility & contexts: deaf/HoH parity, speech-difference sensitivity, whisper profile, car safety mode | 5 | P1 | R+2 |
| TT-ATH-016 | Scholarly/tajweed validation workflow: taxonomy + copy review, corpus annotation, dispute adjudication loop | 5 | P1 | R+1 |
| TT-ATH-017 | Offline fallback ladder + optional model download management, size budget enforcement | 3 | P1 | R+2 |
| TT-ATH-018 | Accuracy test harness + consented evaluation corpus across accents/riwayat/whisper/noise; slice reporting | 5 | P1 | R+1 |
| TT-ATH-019 | Children safeguards: age gate, parental consent, on-device-only child profiles, compliance review | 2 | P1 | R+2 |
| TT-ATH-020 | Monetisation guardrails: free core implementation, allowance/tier config if approved, no-paywall regression tests | 1 | P1 | R+2 |

### 11.10 IB-ATH (Islambook) — 12 tickets, 42 net points (full acceptance in app part)

| Ticket | Scope | Pts | Pri | Phase |
|---|---|---:|---|---|
| IB-ATH-001 | Dreams policy + scholarly gate, go/no-go memo | 2 | P1 | R+1 |
| IB-ATH-002 | Dream journal (encrypted, zero-network) + etiquette reader | 4 | P2 | R+2 |
| IB-ATH-003 | Reviewed symbol reference corpus + search + correction log | 6 | P2 | R+3 |
| IB-ATH-004 | Dreams safety: disclaimers, distress routing, minors, no-AI enforcement | 2 | P1 | R+2 |
| IB-ATH-005 | Halal data model, claim levels, sourcing + evidence queue | 4 | P1 | R+2 |
| IB-ATH-006 | Halal finder UI list/map, coverage honesty, location privacy | 6 | P2 | R+2 |
| IB-ATH-007 | Halal detail provenance + report/moderation | 3 | P2 | R+2 |
| IB-ATH-008 | Mosque detail delta: sourced iqamah/Jumu'ah/facilities | 2 | P2 | R+1 |
| IB-ATH-009 | Islamic events layer, difference labels, date honesty | 4 | P2 | R+1 |
| IB-ATH-010 | Events reminders + seasonal Home door | 2 | P2 | R+1 |
| IB-ATH-011 | Community circles + vetted doors, safeguarding | 5 | P3 | R+4 |
| IB-ATH-012 | Refusals/privacy QA: ads/tracking/background-location gates | 2 | P1 | R+1 |

### 11.11 MA-ATH (Muslim App) — 16 tickets, 61 net points (full acceptance in app part)

| Ticket | Scope | Pts | Pri | Phase |
|---|---|---:|---|---|
| MA-ATH-001 | Authority prayer provenance per city/method + travel/tz | 4 | P1 | R+1 |
| MA-ATH-002 | Adhan sound library maqam/country licensing/provenance | 5 | P2 | R+2 |
| MA-ATH-003 | Per-prayer sound/vibration/pre-adhan/sunrise settings | 3 | P1 | R+1 |
| MA-ATH-004 | 30s vs full adhan alarm mode (native honesty) | 4 | P1 | R+3 |
| MA-ATH-005 | Apple Watch app + complications | 8 | P2 | R+3 |
| MA-ATH-006 | Watch sync/offline/haptics/QA | 3 | P2 | R+3 |
| MA-ATH-007 | 3D globe Qibla + compass designs | 5 | P2 | R+2 |
| MA-ATH-008 | Offline Qibla map delta + privacy | 2 | P2 | R+2 |
| MA-ATH-009 | Athar Guide naming/guardrails delta (never AI Imam) | 4 | P1 | R+4 |
| MA-ATH-010 | Quran transliteration (scholarly) | 4 | P2 | R+2 |
| MA-ATH-011 | Azkar virtue/pronunciation/audio depth | 5 | P2 | R+1 |
| MA-ATH-012 | Jumu'ah eve rhythm | 2 | P2 | R+1 |
| MA-ATH-013 | Prayer Focus + desk clock | 4 | P3 | R+3 |
| MA-ATH-014 | Imsakiyah/Ramadan plan delta | 3 | P1 | R+1 |
| MA-ATH-015 | Numeral styles + guest→account migration | 3 | P2 | R+2 |
| MA-ATH-016 | Refusals/privacy QA leaderboard/ads/tracking/bg-location | 2 | P1 | R+1 |

### 11.12 QM-ATH (Quran Majeed) — 16 tickets, 57 net points (full acceptance in app part)

| Ticket | Title | Pts | Priority | Phase |
|---|---|---:|---|---|
| QM-ATH-001 | Catalogue licensing strategy, manifest governance, rights records | 5 | P1 | R+1 |
| QM-ATH-002 | Reciter catalogue scale pipeline + playlist/queue | 4 | P1 | R+1/R+2 |
| QM-ATH-003 | Translation/tafsir/WBW catalogue scale by language | 4 | P1 | R+1/R+2 |
| QM-ATH-004 | Hifz word marking + Progress + SR feed | 5 | P1 | R+1 |
| QM-ATH-005 | Customisable reader toolbar + More overflow | 3 | P2 | R+1 |
| QM-ATH-006 | Visual Quran studio + share-card engine reuse | 5 | P2 | R+2 |
| QM-ATH-007 | Academy curriculum platform over Learn pathways | 5 | P1 | R+2 |
| QM-ATH-008 | QuranTV / live Makkah-Madinah authorised streams | 5 | P2 | R+2 |
| QM-ATH-009 | Engagement time ethical redesign (private, honest) | 2 | P2 | R+1 |
| QM-ATH-010 | Sadqa gift pool + privacy invite via IF giving | 3 | P2 | R+2 |
| QM-ATH-011 | Quran font packs + page-view modes | 3 | P2 | R+1 |
| QM-ATH-012 | Touch Cloth optional reverence aid | 3 | P3 | R+3 |
| QM-ATH-013 | Journey doors redesign (no claim/streak/awards) | 3 | P2 | R+1 |
| QM-ATH-014 | Dua detail + My Duas lists | 2 | P2 | R+1 |
| QM-ATH-015 | Inflight prayer planner [P] | 3 | P3 | R+3 |
| QM-ATH-016 | Content-manifest QA golden suite | 2 | P1 | R+1 |

### 11.13 AK-ATH (Athkar) — 16 tickets, 44 net points (52 gross; full acceptance in app part)

| Ticket | Title | Pts (gross) | Priority | Phase |
|---|---|---:|---|---|
| AK-ATH-001 | Custom athkar data model + builder | 5 | P1 | R+1 |
| AK-ATH-002 | Copy-and-edit canonical sets + diff/badging | 3 | P1 | R+1 |
| AK-ATH-003 | Share/transfer My Athkar | 3 | P2 | R+2 |
| AK-ATH-004 | Opt-in encrypted sync | 5 | P2 | R+2 |
| AK-ATH-005 | Loved-ones dua files + reviewed templates | 5 | P1 | R+1 |
| AK-ATH-006 | Ruqyah library + dua re-shelving | 3 | P1 | R+1 |
| AK-ATH-007 | Greeting cards Eid/Ramadan/Jumu'ah | 2 | P2 | R+2 |
| AK-ATH-008 | Booklet PDF + prayer timetable export | 3 | P2 | R+2 |
| AK-ATH-009 | Alternate icons/backgrounds + Hijri honesty | 2 | P3 | R+3 |
| AK-ATH-010 | Rhythm reminders Duha/last-third/White Days/Friday/rawatib | 3 | P1 | R+1 |
| AK-ATH-011 | Blind Qibla + accessibility audit | 3 | P1 | R+1 |
| AK-ATH-012 | Athkar Focus mode | 2 | P2 | R+2 |
| AK-ATH-013 | Tadabbur merged with daily-ayah pipeline | 3 | P2 | R+2 |
| AK-ATH-014 | My Day over tracker day model | 3 | P2 | R+2 |
| AK-ATH-015 | Widget designer + watch faces + TV | 5 | P2 | R+3 |
| AK-ATH-016 | Athkar audio speed/packs + storage delta | 2 | P2 | R+2 |

Gross 52; 8 absorbed overlap (sync 2, Friday 1, editorial 2, tracker 2, storage 1); **net +44**.

### 11.14 GQ-ATH (Golden Quran) — 18 tickets, 68 net points (92 gross; full acceptance in app part)

| Ticket | Title | Pts (net) | Priority | Phase |
|---|---|---:|---|---|
| GQ-ATH-001 | Edition/riwayah model + Qaloon + difference notes | 8 | P1 | R+2 |
| GQ-ATH-002 | Line-by-line rendering, spread, line focus | 3 | P1 | R+1 |
| GQ-ATH-003 | Topic colour-coding layer + taxonomy | 3 | P2 | R+2 |
| GQ-ATH-004 | Linguistic data model + word meanings/morphology | 4 | P1 | R+1 |
| GQ-ATH-005 | I'rab + rhetoric panel | 5 | P1 | R+2 |
| GQ-ATH-006 | Asbab + encyclopedia (gated) | 4 | P2 | R+3 |
| GQ-ATH-007 | Mutashabihat graph + comparison | 6 | P1 | R+1 |
| GQ-ATH-008 | Mutashabihat drills → spaced review | 2 | P1 | R+2 |
| GQ-ATH-009 | Share ayah video studio | 3 | P2 | R+2 |
| GQ-ATH-010 | Playlists + repeat ranges | 2 | P1 | R+1 |
| GQ-ATH-011 | Spotlight ayah search | 2 | P2 | R+3 |
| GQ-ATH-012 | Kids learning + safeguarding | 5 | P1 | R+2 |
| GQ-ATH-013 | Qaida Noorania pathway | 3 | P1 | R+2 |
| GQ-ATH-014 | Hajj/Umrah guide (gated) | 5 | P2 | R+3 |
| GQ-ATH-015 | Catalogue licensing ops + tiers | 4 | P1 | R+1 |
| GQ-ATH-016 | Ingestion/QA/manifest pipeline | 4 | P1 | R+1 |
| GQ-ATH-017 | Encyclopedia/tafsir offline search | 3 | P2 | R+2 |
| GQ-ATH-018 | Printable timetable + widget/Watch delta | 2 | P2 | R+3 |

Gross 92; 24 absorbed overlap (ATH2/ATH3/HZ/QM/TT/AD/NH/IM/MA); **net +68**. Pre-Ramadan 0.

### 11.15 DN-ATH (Deen) — 12 tickets, 39 net points (53 gross; full acceptance in app part)

| ID | Title | Pts (gross) | Priority | Phase |
|---|---|---:|---|---|
| DN-ATH-001 | Forbidden periods + prayer end-times engine/UI/explainers | 5 | P1 | R+1 |
| DN-ATH-002 | Bangla content tier (transliteration, licensed meanings, shaping QA) | 8 | P1 | R+2 |
| DN-ATH-003 | Nurani edition pack in unified reader | 5 | P2 | R+2 |
| DN-ATH-004 | Foundations curriculum (Pillars/Wudu/How to Pray/Rakats/Kalimas) | 8 | P1 | R+1 |
| DN-ATH-005 | E-library licensed catalogue/reader/progress/ops | 8 | P1 | R+2 |
| DN-ATH-006 | Tasbih intention notes (private, encrypted) | 2 | P2 | R+1 |
| DN-ATH-007 | Daily hadith/dua into editorial calendar | 2 | P2 | R+1 |
| DN-ATH-008 | Circles safeguarding (forum refusal implemented) | 2 | P1 | R+2 |
| DN-ATH-009 | Hadith grading/provenance display | 5 | P1 | R+1 |
| DN-ATH-010 | Widget prayer start/end + Hijri | 3 | P2 | R+3 |
| DN-ATH-011 | 99 virtues + Ayatul Kursi sourced content | 3 | P2 | R+1 |
| DN-ATH-012 | Data-not-collected verification + store-label gate | 2 | P1 | R+1 |

Gross 53; 14 absorbed overlap (IM-ATH/ATH3/AD-ATH/NH-ATH/IB-ATH/HZ-ATH); **net +39**. Pre-Ramadan 0.


### 11.16 DA-ATH (Dua & Azkar) — 12 tickets, 34 net points (41 gross; full acceptance in app part)

| ID | Title | Pts (gross) | Priority | Phase |
|---|---|---:|---|---|
| DA-ATH-001 | After-salah sequenced set, prayer-aware | 3 | P1 | R+1 |
| DA-ATH-002 | 40 Rabbana collection + card mode | 3 | P1 | R+1 |
| DA-ATH-003 | Missed-rakah guide, madhab-labelled | 5 | P1 | R+2 |
| DA-ATH-004 | Personal-dua versioning/snapshot/restore/export | 5 | P1 | R+1 |
| DA-ATH-005 | Counter size/accessibility settings | 2 | P2 | R+1 |
| DA-ATH-006 | Error reporting with evidence + correction log | 5 | P1 | R+1 |
| DA-ATH-007 | Authenticity audit + content-record build gate | 5 | P1 | R+1 |
| DA-ATH-008 | Sadaqah-jariyah sharing model + cards/booklet | 2 | P2 | R+2 |
| DA-ATH-009 | Bangla/Urdu fonts + translation QA | 3 | P2 | R+2 |
| DA-ATH-010 | Ruqyah completion + guardrails | 3 | P2 | R+2 |
| DA-ATH-011 | Reminder delta (bedtime anchor, excused mercy) | 2 | P2 | R+1 |
| DA-ATH-012 | Simple mode + tablet layout | 3 | P2 | R+2 |

Gross 41; 7 absorbed overlap (ATH3/AK-ATH/NH-ATH/IM-ATH/KH-ATH); **net +34**. Pre-Ramadan 0.

### 11.17 MM-ATH (Muslim Muna) — 15 tickets, 57 net points (71 gross; full acceptance in app part)

| ID | Title | Pts (net) | Priority | Phase |
|---|---|---:|---|---|
| MM-ATH-001 | Live-scholar governance gate + go/no-go memo | 3 | P1 | R+1 |
| MM-ATH-002 | Scholar profiles/transparency | 3 | P1 | R+2 |
| MM-ATH-003 | Session scheduling/catalogue | 4 | P1 | R+2 |
| MM-ATH-004 | Live room audio-first streaming | 8 | P1 | R+3 |
| MM-ATH-005 | Moderated Q&A queue | 5 | P1 | R+3 |
| MM-ATH-006 | Safeguarding/moderation operations | 4 | P1 | R+2 |
| MM-ATH-007 | Archive/transcripts/sources/corrections | 5 | P2 | R+4 |
| MM-ATH-008 | Captions/interpretation/live accessibility | 4 | P1 | R+3 |
| MM-ATH-009 | Halal restaurant delta over IB-ATH | 2 | P2 | R+2 |
| MM-ATH-010 | Greeting-card delta over AK-ATH | 2 | P2 | R+2 |
| MM-ATH-011 | Muezzin/adhan library licensing | 4 | P2 | R+1 |
| MM-ATH-012 | Offline-readiness delta over IM-ATH | 3 | P2 | R+1 |
| MM-ATH-013 | Bahasa Indonesia depth tier | 4 | P2 | R+4 |
| MM-ATH-014 | Seerah/knowledge finite collections | 4 | P2 | R+1 |
| MM-ATH-015 | Refusals/maintenance QA gates | 2 | P1 | R+1 |

Gross 71; 14 absorbed overlap (IB-ATH halal 4, AK-ATH cards 3, HZ-ATH catalogue 3, IM-ATH packs 4); **net +57**. Live programme 001…008 = 36 pts, severable at Decision 20 (declining → +21, programme 922). Pre-Ramadan 0; no Ramadan live pilot.

### 11.18 Programme total



| Block | Tickets | Net points | Running total |
|---|---:|---:|---:|
| ATH2 P0 | 7 | 26 | 26 |
| ATH3 | 42 | 140 | 166 |
| HZ-ATH | 18 | 97 | 263 |
| KH-ATH | 16 | 53 | 316 |
| IM-ATH | 12 | 33 | 349 |
| AD-ATH | 10 | 31 | 380 |
| NH-ATH | 13 | 37 | 417 |
| IF-ATH | 13 | 44 | 461 |
| TT-ATH | 20 | 95 | 556 |
| IB-ATH | 12 | 42 | 598 |
| MA-ATH | 16 | 61 | 659 |
| QM-ATH | 16 | 57 | 716 |
| AK-ATH | 16 | 44 | 760 |
| GQ-ATH | 18 | 68 | 828 |
| DN-ATH | 12 | 39 | 867 |
| DA-ATH | 12 | 34 | 901 |
| MM-ATH | 15 | 57 | **958** |


---

**CSV arithmetic note:** `09-tickets.csv` contains 268 tickets whose listed points sum to **1,023 gross**. The programme total is **958 net** after 65 points of absorbed overlaps already counted in earlier tickets (KH 2, IM 12, AD 7, NH 11, IF 4, AK 8, DN 14, DA 7). Do not sum the CSV naively for capacity planning; use 958.

## Dated waves to the 5 February 2027 freeze (2026-12-15)
Full table with owners/dependencies/decisions: master plan **§19**. Spine: Wave 0 P0 trust + batch device-proof **15–21 Dec 2026** → Wave 1a Ramadan core I (prayer/adhan/Qibla/azkar/khatmah/reader) **22 Dec–4 Jan** → Wave 1b Ramadan core II (fasting, taraweeh plan, reviewed daily ayah, tokens/scroll/filter; tafsir/i'rab only if licensed) **5–18 Jan 2027** → Wave 1c hardening, internal feature freeze 19 Jan, **19 Jan–1 Feb** → **freeze 2–5 Feb 2027** (P0 fixes only) → Ramadan ops from ~8 Feb (moon-sighting) → R+1 satellite Qibla/localisation/corpora, R+2 depth, R+3 native shell (closed-app adhan/widgets/Watch), R+4 Guide/community/live Q&A. Capacity ≈65/130 pts (1/2 developers); capped slice 10/20 unapproved; dev count + scholarly reviewer still locking unknowns. iMuslim360 batch logic/status: master §18 (IM-ATH tickets unchanged, no double-count).
