# ALL FEATURES — MASTER PLAN (Quran Tayiba / ATHAR Golden)

> **Single deduplicated register of every feature from every history document and app.** Canonical feature count = the 144-feature registry; ticket rows (§12) are the implementation decomposition of those features (not extra features); screen/video/per-app rows (§§5–11) are evidence surfaces mapped onto the same features. Do not add the row counts together as a feature count.

**Compiled:** 2026-12-15 · **Product name:** Quran Tayiba (formerly ATHAR Golden; repo/folder/internal ids unchanged) · **Ramadan freeze:** 5 February 2027 · **Ramadan expected (UAE, moon-sighting dependent):** ~8 February 2027 · **Native:** Swift/SwiftUI iOS + Kotlin/Compose Android (product); React Native = labelled Vercel preview only. Neither native platform is compile-verified on the Linux build machine (iOS needs Mac/Xcode; Android needs Android Studio/JDK17+SDK35) — every `Live` below means live/reachable in the preview and structurally mirrored natively, **not** device-verified.

## 0. How to read this plan — status, priority, waves

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Live | Registry `working` / VIDEO ✅ | Live | Wave 0–1 (harden) | P0–P1 | Device compile + licence check before release claim |
| Partial | Registry `ui` / VIDEO 🟡 (screen exists, sample/subset content) | Partial | Wave 1–2 / R+1 | P1 | Full sourced/licensed corpus; native parity |
| Planned | Registry `placeholder`, door=null (labelled status screen, nothing faked) | Planned | R+1–R+4 per row | P1–P3 | Per-row dependency |
| Gated | Dreams, Imam Live, AI hifz/guide, ruqyah, Hajj/Umrah, kids, community, giving custody | Gated | Gate decision first, then R+2–R+4 | P2 (gate P1) | Named scholarly reviewer / safeguarding / licence / accuracy spike — absent from production nav until passed |
| Refused | docs/08 refusals; per-app refusal lists | Refused | Never | — | Re-decision by Mohammed with refusal struck through in docs/08; never silently |


**Priority:** P0 = correctness/trust/security blocker, before anything · P1 = Ramadan/core-loop · P2 = depth · P3 = polish/niche. **Waves:** Wave 0 = P0 fixes · Wave 1 = pre-freeze Ramadan cut (to 5 Feb 2027) · Wave 2 = freeze hardening only · R+1/R+2/R+3/R+4 = post-Eid releases (R+3 = native-shell surfaces: widgets/Watch/Live Activities/closed-app adhan/AR/TV; R+4 = AI/community/live/teacher). Points: 1 ≈ focused dev-day incl. tests in the 958-point programme (docs/09); older ATH tickets used 1 pt ≈ half-day — never mix the two scales.

## 1. Verified counts (checked against the registry, 2026-12-15)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Registry features: **144** (ATHAR 42 + 15 apps 102) | react-native/src/data/features.ts; featureDoors.ts; native/shared/feature-registry.csv (per VIDEO §12) | Partial | All waves | P0 | Registry is source of truth; regenerate doors from CSV, never hand-edit counts |
| Status split: **13 working · 66 ui · 65 placeholder** | features.ts (grep-verified) | Live/Partial/Planned | — | P0 | — |
| Directory doors: **95 open the real screen · 49 labelled 'STATUS & PLAN — NO SCREEN YET, NOTHING FAKED'** | docs/VIDEO-FEATURES.md §12; featureDoors.ts (grep-verified 95/49) | Partial | Wave 1 | P1 | 49 must stay out of native production nav until working+licensed+reviewed |
| Placement: Home 33 · Quran 35 · Dhikr 16 · Prayer 18 · Me 18 · Contextual 24 (=144) | Redesign blueprint §6; VIDEO §12 | Partial | Wave 1 | P1 | Exactly 5 tabs Home/Quran/Dhikr/Prayer/Me in blueprint; Golden shell Books/Audio/Alerts/Tools/Quran in video build — see §10 conflict note |
| production_visible: 80 true / 64 false | VIDEO §12 | Gated | — | P1 | 64 hidden = placeholder/gated/native-only honesty |
| Programme: **958 net points, 268 tickets** (ATH2 P0 26 + ATH3 140 + 15 apps 792) | docs/09 §11 arithmetic verified | Planned | Wave 0–R+4 | P0 | ATH2 non-P0 (102 pts) outside 958; in-programme total would be 1,060 |
| Pre-freeze capacity: **≈65 pts (1 dev) / ≈130 pts (2 devs)**, 15 Dec 2026–5 Feb 2027 incl. hardening | docs/09 §10.1 | Planned | Wave 0–2 | P0 | Developer count still unanswered — locks the cut |
| Capped pre-Ramadan swap-in slice: **10 pts (1 dev) / 20 pts (2 devs) — UNAPPROVED** | docs/09 §10.2 | Planned | Wave 1 | P1 | Mohammed approval; displacement recorded against named ATH3 points |
| Mushaf editions: 14 in library; Hafs exact via Tayiba SVG; Warsh/Qaloon licensed-pending | README; MEMORY | Partial | Wave 1 / R+2 | P0 | KFQC/quran-ws licence; never substitute Hafs artwork for other riwayat |
| Design packs: Golden main + 16 others (17 total); 5 launch packs recommended, not approved | docs/01; blueprint | Partial | Wave 1 / R+1 | P2 | All-17 polish +8 pts optional (Decision, docs/12) |
| Quran Majeed evidence: 164 screenshots (161 screens; 1 payment receipt + 2 ads excluded), 4 videos, 38 screens specified, 15 not-observed | ~/memory/topics/athar.md | Partial | R+1–R+2 | P2 | Tier A capture awaited (Prayer, Word By Word, Search, Dua detail, Premium, AI Finds) |
| Huzur evidence: public listings only, 42-feature matrix, 26 screens, no installed-app UI observed | huzur-all-equivalent-full-prompt.md | Planned | R+1–R+4 | P2 | Mohammed screenshots/recording awaited |


### 1.1 Source map (every history source folded in)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| ATHAR prototype + test report + deep audit (36 defects) + redesign docs (36 tickets ATH2, 128 pts) + enhancement set (42 tickets ATH3, 140 pts) + expanded spec + out-of-the-box ideas | athar-app-test-report.md; athar-deep-audit-report.md; athar-expanded-feature-spec.md; athar-out-of-the-box-ideas.md; athar-developer-tickets.md (ATH-001…048, 244 pts) | Partial | Wave 0–R+2 | P0 | PR #1 ATH-01..05 fixes unverified (no preview URL) |
| 15 apps: Huzur, Khatmah, iMuslim360, AyahDeck, NihAyet, Ihsan Flow, Tarteel, Islambook, Muslim App, Quran Majeed, Athkar, Golden Quran, Deen, Dua & Azkar, Muslim Muna | athar-*-integration-and-prompt.md (15 docs); ATHAR-MASTER-merged-all-apps.md (6,748 lines) | Partial | R+1–R+4 | P1 | More apps may follow — update sets, do not treat 15 as final |
| Quran Majeed screenshots spec | quran-app-full-design-report-and-prompt.md; quran-app-build-prompt-screenshots-edition.md; quran-majeed-equivalent-app-build-prompt.md | Partial | R+1–R+2 | P2 | Original equivalent only; licensed content |
| Huzur prompt (3 variants) | huzur-all-equivalent-full-prompt.md (42 features, 26 screens, 29 tickets/296 pts standalone; 97 net in programme) | Planned | R+1–R+4 | P2 | Listings only [O]/[I]/[N] labelling preserved |
| Quran Tayiba export + merge | README Tayiba merge; VIDEO §2.1/§12; merge acceptance checklist 2026-12-15 | Partial | Wave 1 | P0 | Licences §13; native device proof |
| Golden Quran video audit | docs/VIDEO-FEATURES.md (4:38 recording, §§1–11 + registry audit §12) | Partial | Wave 1–R+2 | P0 | Behaviour/layout only; no copied name/artwork/corpus/audio |
| Redesign blueprint (approved 2026-12-15) | docs/13-redesign-blueprint-approved.md; athar-golden-redesign-blueprint.md (31 tickets/270 enablement pts, 8 phases) | Partial | Wave 1 | P0 | Sequences, not replaces, the 958-pt register |
| Consolidated repo docs 00–13 + FONT-LICENCE | docs/*.md | Partial | All waves | P1 | docs/09 = ticket register; docs/07 = licensing; docs/08 = refusals |


## 2. Canonical feature register — all 144, grouped by placement (deduplicated)

Source column = originating app(s); a feature appearing in several apps is listed **once** under its registry origin, with cross-app equivalents noted in §§5–6. `Door` = Directory behaviour (real screen vs labelled status). Status mapping: working→Live, ui→Partial, placeholder→Planned (Gated where named).


### 2.1 Home — 33 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Hadith 9 collections (door: Hadith; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Seerah routes (door: Foundations; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Kids stories (door: Foundations; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Ramadan mode (door: Ramadan; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Zakat calculator (door: Zakat; production_visible=true) | ATHAR | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Guide (scripted) (door: labelled status (no screen); production_visible=true) | ATHAR | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Ethical donations (door: Sadaqa; production_visible=false) | iMuslim360 | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Ayah deck cards (door: Deck; production_visible=true) | AyahDeck | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Learn pathways (door: Foundations; production_visible=true) | AyahDeck | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Daily ayah editorial (door: Home; production_visible=true) | NihAyet | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Past-days archive (door: labelled status (no screen); production_visible=true) | NihAyet | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Friday Jumu'ah card (door: labelled status (no screen); production_visible=false) | NihAyet | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Kahf Friday / Mulk rhythm (door: Reader; production_visible=true) | NihAyet | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Sadaqa hub (door: Sadaqa; production_visible=false) | Ihsan Flow | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Halal food finder (door: Nearby; production_visible=true) | Islambook | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Islamic events (door: Hijri; production_visible=true) | Islambook | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Dreams (gated) (door: labelled status (no screen); production_visible=false) | Islambook | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Community circles (door: labelled status (no screen); production_visible=false) | Islambook | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Jumu'ah eve (door: labelled status (no screen); production_visible=false) | Muslim App | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Academy (door: Foundations; production_visible=true) | Quran Majeed | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Kids & Qaida Noorania (door: Qaida; production_visible=true) | Golden Quran | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Hajj/Umrah guide (door: labelled status (no screen); production_visible=false) | Golden Quran | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Foundations curriculum (door: Foundations; production_visible=true) | Deen | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| E-library (door: Books; production_visible=true) | Deen | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Imam Live scholar Q&A (door: labelled status (no screen); production_visible=false) | Muslim Muna | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Halal restaurants (door: Nearby; production_visible=true) | Muslim Muna | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Seerah collections (door: Foundations; production_visible=true) | Muslim Muna | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| 3D island journey (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Ayah for my heart (door: Deck; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Family Circle (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Schools (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Daily plan (door: Home; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Blessed times (door: Home; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.2 Quran — 35 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Root Galaxy (door: labelled status (no screen); production_visible=false) | ATHAR | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Recitation coach (door: labelled status (no screen); production_visible=false) | ATHAR | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Hifz spaced review (door: Memorise; production_visible=false) | ATHAR | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Mushaf Hafs (door: Cover; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Mushaf Warsh (door: Mushaf; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Mushaf Fahd (door: Mushaf; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Scroll-to-read Quran (door: Reader; production_visible=false) | Huzur | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Khatmah planner by duration (door: KhatmahCreate; production_visible=true) | Khatmah | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Daily wird (door: Khatmah; production_visible=true) | Khatmah | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Group khatmah (door: labelled status (no screen); production_visible=false) | Khatmah | Planned | R+2–R+4 | P2 | Accounts/sync, moderation, safeguarding |
| Surah audio offline (door: Audio; production_visible=false) | AyahDeck | Planned | R+1 | P1 | Per §12 ticket decomposition |
| AI hifz mistake detection (door: labelled status (no screen); production_visible=false) | Tarteel | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Hidden/peeking verses (door: Memorise; production_visible=true) | Tarteel | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Mistake log (door: Memorise; production_visible=false) | Tarteel | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Indo-Pak Mushaf (door: Mushaf; production_visible=true) | Tarteel | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Teacher sharing (door: labelled status (no screen); production_visible=false) | Tarteel | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Transliteration (door: ReadingSettings; production_visible=false) | Muslim App | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Catalogue reciters/translations/tafseer (door: Catalogue; production_visible=true) | Quran Majeed | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Hifz word marking (door: Reader; production_visible=true) | Quran Majeed | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Visual Quran (door: labelled status (no screen); production_visible=false) | Quran Majeed | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| QuranTV / Live (door: labelled status (no screen); production_visible=false) | Quran Majeed | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Word by Word (door: ReadingSettings; production_visible=false) | Quran Majeed | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Playlist (door: Audio; production_visible=true) | Quran Majeed | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Tadabbur (door: Reader; production_visible=false) | Athkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Qaloon riwayah (door: Mushaf; production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Line-by-line Mushaf (door: Cover; production_visible=true) | Golden Quran | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Topic colour-coding (door: Appearance; production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Linguistics i'rab/morphology (door: BookCategory; production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Mutashabihat (door: labelled status (no screen); production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Playlists & repeat ranges (door: Audio; production_visible=true) | Golden Quran | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Nurani edition (door: labelled status (no screen); production_visible=false) | Deen | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Flowing reader (door: Reader; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Tajweed reader (door: Reader; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Tafseer catalogue — 3 streaming; rest licence pending (door: TafsirPicker; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Offline audio (door: Audio; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.3 Dhikr — 16 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Istighfar lifetime journey (door: Tasbih; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Hisn al-Muslim 114 categories — text licence pending (door: Athkar; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Walking tasbih (door: Tasbih; production_visible=true) | ATHAR | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Calm meditation/sleep/breathing (door: Calm; production_visible=true) | Huzur | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Ney/oud sounds (door: labelled status (no screen); production_visible=false) | NihAyet | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Moments duas (door: Athkar; production_visible=false) | Ihsan Flow | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Custom athkar builder (door: Personal; production_visible=true) | Athkar | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Loved-ones dua files (door: Personal; production_visible=true) | Athkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Ruqyah library (door: AzkarSet; production_visible=true) | Athkar | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Focus mode (door: Dhikr; production_visible=true) | Athkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Tasbih notes (door: Misbaha; production_visible=false) | Deen | Planned | R+1 | P1 | Per §12 ticket decomposition |
| After-salah azkar (door: AthkarCounter; production_visible=true) | Dua & Azkar | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| 40 Rabbana duas (door: Rabbana; production_visible=true) | Dua & Azkar | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Personal duas restore (door: Personal; production_visible=true) | Dua & Azkar | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Dua wall (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Pray for someone (door: Personal; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.4 Prayer — 18 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Prayer & qada tracker (door: Tracker; production_visible=true) | Huzur | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| AR Qibla (door: QiblaMosques; production_visible=true) | Huzur | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Nearby mosques (door: Nearby; production_visible=true) | Huzur | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Satellite Qibla map (door: QiblaMosques; production_visible=true) | iMuslim360 | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Special Fajr adhan (door: Fajr; production_visible=false) | iMuslim360 | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Fajr alarm challenges (door: Fajr; production_visible=true) | Ihsan Flow | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Mosque finder (door: Nearby; production_visible=true) | Islambook | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| 3D globe Qibla (door: Qibla; production_visible=true) | Muslim App | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Adhan sound library (door: Fajr; production_visible=true) | Muslim App | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Imsakiyah (door: Ramadan; production_visible=false) | Muslim App | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Prayer timetable PDF (door: labelled status (no screen); production_visible=false) | Athkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Blind Qibla (door: Qibla; production_visible=true) | Athkar | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Forbidden prayer periods (door: Prayer; production_visible=true) | Deen | Live | Wave 1 (harden) | P1 | Native device parity; content licence |
| Prayer end times (door: Prayer; production_visible=false) | Deen | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Missed rakah guide (door: labelled status (no screen); production_visible=false) | Dua & Azkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Muezzin library (door: Fajr; production_visible=true) | Muslim Muna | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Masjid mode (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Mosque guide models (door: Nearby; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.5 Me — 18 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Companion studio (door: Me; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Legacy letters (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Worship stats (door: Stats; production_visible=false) | Huzur | Planned | R+1 | P1 | Per §12 ticket decomposition |
| 33-language framework (door: Settings; production_visible=false) | iMuslim360 | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Offline packs (door: Settings; production_visible=false) | iMuslim360 | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Giving ledger (wallet) (door: Sadaqa; production_visible=true) | Ihsan Flow | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Engagement & gift pool (door: labelled status (no screen); production_visible=false) | Quran Majeed | Planned | R+1 | P1 | Per §12 ticket decomposition |
| 200/60/70 catalogue ops (door: Catalogue; production_visible=false) | Golden Quran | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Bangla depth (door: labelled status (no screen); production_visible=false) | Deen | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Error-report workflow (door: labelled status (no screen); production_visible=false) | Dua & Azkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Simple mode (door: Settings; production_visible=true) | Dua & Azkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Offline-first (door: Settings; production_visible=false) | Muslim Muna | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Bahasa depth (door: labelled status (no screen); production_visible=false) | Muslim Muna | Planned | R+2 | P2 | Licensed edition/language tier + RTL QA |
| Journal (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Reading stats (door: Stats; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Themes 25 / counter styles (door: Designs; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Languages EN AR UR + drafts (door: Settings; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Progress calendar (door: Progress; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.6 Contextual — 24 features

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Car mode (door: labelled status (no screen); production_visible=false) | ATHAR | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Majlis QR gather (door: labelled status (no screen); production_visible=false) | ATHAR | Planned | R+2–R+4 | P2 | Accounts/sync, moderation, safeguarding |
| AI assistant (guardrailed) (door: labelled status (no screen); production_visible=false) | Huzur | Gated | Gated → R+3/R+4 | P2 | Gate: scholarly/safeguarding/accuracy review (§13) |
| Widgets & Live Activities (door: labelled status (no screen); production_visible=false) | Huzur | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Friday Kahf reminder (door: Reader; production_visible=true) | Khatmah | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Share wird card (door: labelled status (no screen); production_visible=false) | Khatmah | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Reading reminders (door: NotificationsSettings; production_visible=false) | AyahDeck | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Favourite widget rotation (door: labelled status (no screen); production_visible=false) | NihAyet | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Voice search (door: Search; production_visible=false) | Tarteel | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Apple Watch (door: labelled status (no screen); production_visible=false) | Muslim App | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Desk clock / Prayer Focus (door: labelled status (no screen); production_visible=false) | Muslim App | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Customisable toolbar (door: ReadingSettings; production_visible=false) | Quran Majeed | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Touch Cloth (door: labelled status (no screen); production_visible=false) | Quran Majeed | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Greeting cards (door: labelled status (no screen); production_visible=true) | Athkar | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Gift booklet PDF (door: labelled status (no screen); production_visible=false) | Athkar | Planned | R+1 | P1 | Per §12 ticket decomposition |
| Widget designer (door: labelled status (no screen); production_visible=false) | Athkar | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| TV app (door: labelled status (no screen); production_visible=false) | Athkar | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Hijri icon (door: labelled status (no screen); production_visible=false) | Athkar | Planned | R+3 (native shell) | P2 | Native shell/widgets entitlement; capability honesty |
| Share ayah video (door: labelled status (no screen); production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Spotlight search (door: Search; production_visible=false) | Golden Quran | Planned | R+2 | P2 | Licensed catalogue/data; scholarly review |
| Widgets (ATHAR) (door: labelled status (no screen); production_visible=false) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Share cards hide counts (door: labelled status (no screen); production_visible=false) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Onboarding (door: labelled status (no screen); production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |
| Universal search (door: Search; production_visible=true) | ATHAR | Partial | Wave 1–R+1 | P1 | Full sourced corpus replaces sample; native parity |


### 2.7 Registry count by originating app (verification)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| ATHAR: 42 features | ATHAR | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Huzur: 8 features | Huzur | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Khatmah: 5 features | Khatmah | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| iMuslim360: 5 features | iMuslim360 | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| AyahDeck: 4 features | AyahDeck | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| NihAyet: 6 features | NihAyet | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Ihsan Flow: 4 features | Ihsan Flow | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Tarteel: 6 features | Tarteel | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Islambook: 5 features | Islambook | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Muslim App: 7 features | Muslim App | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Quran Majeed: 10 features | Quran Majeed | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Athkar: 12 features | Athkar | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Golden Quran: 11 features | Golden Quran | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Deen: 7 features | Deen | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Dua & Azkar: 6 features | Dua & Azkar | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |
| Muslim Muna: 6 features | Muslim Muna | Partial | — | — | See §2 rows + §6 delta spec + §12 tickets |


Total 42+8+5+5+4+6+4+6+5+7+10+12+11+7+6+6 = **144**. ✔


## 3. ATHAR prototype, audit, redesign & enhancement (the 100%-first base)

Direction: 100% of ATHAR prototype first, then all other apps merged, missing no feature/Mushaf/data. Live-verified 2026-12-14: Ramadan mode, zakat calculator and deep prayer methods **exist but buried in Settings** — surfacing, not building, is the work. Top audit P0s below.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Broken Arabic shaping in cards/header/onboarding | Deep audit P0; ATH2-023 | Partial | Wave 0 | P0 | Shaping QA EN/AR/UR screenshots |
| Translucent-sheet black wedge (island through sheets) | Deep audit P0; ATH2-001/024 | Partial | Wave 0 | P0 | Opaque sheets; pause 3D under sheets |
| Companion overlaying controls/text/nav | Deep audit P0; ATH2-002 | Partial | Wave 0 | P0 | Safe zones; companion steps aside |
| Unreachable hub tiles / Root Galaxy | Deep audit P0; ATH2-025 | Partial | Wave 0 | P0 | Scroll + focus visibility |
| Mushaf fullscreen trap, crop, dead Back/Home, blank pages | Deep audit P0; ATH2-026 | Partial | Wave 0 | P0 | Tayiba SVG leaf (§7) |
| Unmasked Legacy passphrase | Deep audit P0; ATH2-032 | Planned | Wave 0 | P0 | Security; first fix |
| Inconsistent numbers across screens; truncated Hijri month; leaked internal labels | ATH-004/005 | Planned | Wave 0 | P0 | Single source of truth for prayer/counts |
| Dead-end Family Circle / Account walls | ATH-003 | Planned | Wave 0 | P1 | Guest-first; no account wall |
| Microphone off by default, plain-language permission | ATH-007 | Planned | Wave 0 | P0 | Privacy; ASR gate §13 |
| Honest reading credit (actual reading only) | ATH-009; PR #1 | Partial | Wave 0–1 | P0 | PR #1 unverified — verify before claiming |
| Language picker (not tap-to-cycle) EN/AR/UR + drafts | ATH-006; registry | Partial | Wave 1 | P1 | Localisation tiers §6 iMuslim360 |
| Accessibility: labels, contrast, tap targets, 180% type | ATH-010; ATH3-040 | Partial | Wave 1 | P1 | RTL/a11y regression matrix |
| Niyyah-first counting (intention sheet, on-device only, closing reflection) | Expanded §1; ATH-011…013; ATH3-027 | Planned | R+1 | P1 | Intentions never leave device |
| Heart check-in replacing streak pressure | Expanded §2; ATH-014; ATH3-028 | Planned | R+1 | P1 | Refusal: streak shame (§14) |
| Pause modes: travel/illness/cycle/grief/new baby/exams | ATH-015; ATH3-029 | Planned | Wave 1–R+1 | P1 | Private; no penalty copy |
| Calm Now breathing istighfar | ATH-016 | Partial | R+1 | P2 | Huzur calm library delta |
| Gift a session, anonymous count-hidden card; deceased wording + message filter | Expanded §3; ATH-017/018; ATH3-038 | Planned | R+1 | P2 | Scholarly wording; recipient surveillance refused |
| Sacred-calendar awareness in Today | Expanded §5; ATH-019 | Planned | Wave 1 | P1 | Crescent ±1 day manual override |
| Prayer methods + custom location + provenance | ATH-020 | Partial | Wave 1 | P0 | Authority sourcing (Muslim App delta) |
| Scholarly review badges + source labels + error-report path | ATH-021/047; ATH3-042 | Planned | Wave 1–R+1 | P1 | Named reviewer — unanswered |
| Hisn al-Muslim translation + transliteration (132 chapters) | ATH-022; ATH3-025 | Partial | R+1 (2-dev: Wave 1) | P1 | Licence + review; Arabic-only if 1 dev |
| Madhab-aware settings with compare view | ATH-023 | Planned | R+1 | P2 | Scholarly copy |
| Ramadan mode shell, suhoor/iftar countdowns, island transformation | Expanded §4; ATH-024; ATH3-030 | Partial | Wave 1 | P0 | Surface from Settings burial |
| Fasting tracker: excused days, qada, sunnah fasts, always-on | ATH-025; ATH3-031 | Planned | Wave 1–R+1 | P1 | Ledger unification HZ-ATH-004 |
| Taraweeh, khatmah planner, Laylat al-Qadr mode | ATH-026 | Partial | Wave 1 | P1 | Khatmah engine KH-ATH |
| Zakat calculator with sources | ATH-027; registry working | Live | Wave 1 (harden) | P1 | Scholarly sources; nisab provenance |
| Letter to next Ramadan; Eid morning | ATH-028 | Planned | R+1 | P3 | — |
| The Grove — milestone trees (private, not public volume) | Expanded §7; ATH-029 | Planned | R+2 | P3 | Refusal: public milestones |
| Anonymous ummah counter + Fajr map | Expanded §8; ATH-030/031 | Gated | R+2 | P3 | Privacy/aggregation design; no vanity totals |
| Dua exchange (anonymous, moderated) + pray-for-someone | Expanded §9; ATH-032/033 | Gated | R+2–R+4 | P2 | Moderation operations |
| Walking / car / watch / widget modes | Expanded §10; ATH-034…037 | Partial | R+1–R+3 | P2 | Native shell; car safety |
| Family island + Legacy mode (athar letter/record) | Expanded §11; ATH-040/042 | Partial | R+2 | P2 | Accounts/sync ATH-039; safeguarding |
| 99 Names journey (daily/weekly) | Expanded §12; ATH-038 | Partial | R+1 | P2 | Tayiba 99 Names merged (§7) |
| Seerah Walk (routes by real steps) | Expanded §13; ATH-043 | Partial | R+2 | P3 | Sourced seerah content |
| Tajweed pronunciation coach (Al-Fatihah/adhkar) | Expanded §14; ATH-044 | Gated | R+2 (ASR spike) | P2 | Tarteel ASR gates |
| Masjid mode (geofenced) + khutbah notes | Expanded §15; ATH-045 | Planned | R+2 | P3 | Background location refused — foreground/manual only |
| Trust layer: badges + madhab settings | Expanded §16 | Planned | Wave 1–R+1 | P1 | Reviewer identity |
| Out-of-the-box: island as inner state; istighfar for others; body/daily-life; learning as play; signature moments; trust as feature | athar-out-of-the-box-ideas.md §§1–9; enhancement 37 ideas | Planned | R+1–R+3 | P3 | Each needs spec + review before build; ideas ≠ commitments |
| Emerald design v3 + simplified Azkar + Quran scroll/filter (enhancement Phase 1) | ATH3-001…026 | Partial | Wave 1 | P1 | Superseded as main design by Golden; emerald = selectable pack |
| 3D island journey + performance budget (low-end Android) | Registry; ATH-048 | Partial | Wave 1 | P1 | Pause under sheets; battery |
| Companion studio; journal; dua wall; daily plan; blessed times; mosque guide models; universal search; themes/counter styles; share cards hide counts; progress calendar | Registry ATHAR (42) | Partial | Wave 1–R+2 | P2 | See §2 rows for door/status |


### 3.1 Original ATH tickets ATH-001…048 (244 pts, 1 pt ≈ half-day — superseded mapping)

Kept for traceability; programme work is tracked as ATH2/ATH3 + per-app tickets (§12). Do not double-count points.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| ATH-001 Fix black wedge rendering bug on bottom sheets | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-002 Companion character steps aside on sheets/settings | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-003 Remove dead-end Family Circle / Account walls | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-004 Reconcile inconsistent numbers across app | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-005 Fix truncated Hijri month and leaked internal labels | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-006 Language picker instead of tap-to-cycle | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-007 Microphone off by default with plain-language permission ask | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-008 Memorise mode hides translation; Mushaf fidelity | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-009 Reading goal credited only for actual reading | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-010 Accessibility pass: labels, contrast, tap targets | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-011 Intention sheet before istighfar session | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-012 Intention shown during session and matched closing reflection | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-013 Intentions stored on-device only | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-014 Weekly heart check-in replacing streak pressure | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-015 Pause modes: travel, illness, cycle, grief, new baby, exams | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-016 Calm Now breathing istighfar mode | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-017 Gift a completed session with anonymous card | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-018 Deceased-recipient wording and custom message filter | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-019 Sacred-time awareness in Today plan | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-020 Prayer calculation methods and custom location | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-021 Scholarly review badges on all content | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-022 Hisn al-Muslim translation and transliteration | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-023 Madhab-aware settings with compare view | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-024 Ramadan mode shell and island transformation | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-025 Fasting tracker with excused days and qada counter | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-026 Taraweeh, khatmah planner, Laylat al-Qadr mode | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-027 Zakat calculator with sources | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-028 Letter to next Ramadan and Eid morning | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-029 Milestone trees on the island | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-030 Anonymous collective istighfar counter | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-031 Fajr world map | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-032 Anonymous dua request submission and moderation | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-033 Pray-for-someone flow in Today plan | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-034 Walking tasbih | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-035 Car mode voice-only counting | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-036 Watch app and complications | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-037 Home/lock-screen widgets | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-038 99 Names weekly/daily journey | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-039 Accounts, backup and sync (foundation) | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-040 Shared family island | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-041 Kids' story mode | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-042 Legacy mode: athar letter and record | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-043 Seerah routes by real steps | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-044 On-device pronunciation coach for Al-Fatihah and adhkar | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-045 Geofenced masjid mode and khutbah notes | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-046 Analytics with sincerity guardrails | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-047 Content review pipeline | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |
| ATH-048 Performance budget for 3D island | athar-developer-tickets.md | Planned | Wave 0–R+2 (see §3/§12) | P1 | Mapped to ATH2/ATH3/per-app ticket in §12 |


## 4. Design system, packs & redesign blueprint (approved)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Golden main design: gold/cream/deep-emerald, Mushaf-first, cream #FBF3DC scripture only, sand #F3EAD3 daily, gold for significance only | Blueprint §2; docs/01/02 | Partial | Wave 1 | P0 | Original interpretation; no copied artwork |
| Mihrab arch rationed (prayer, reader heading, completion); gold frame; 3 ornament levels; Arabic-first type | Blueprint §2.1–2.5 | Partial | Wave 1 | P1 | Visual QA vs Golden (§10) |
| Exactly 5 tabs Home/Quran/Dhikr/Prayer/Me; Designs under Me → Look & Feel; Feature Index internal QA/search only | Blueprint §3 (approved) | Partial | Wave 1 | P0 | Conflicts with Golden-video shell Books/Audio/Alerts/Tools/Quran — Mohammed to confirm canonical shell; both documented, neither silently dropped |
| Hub pattern, 4-band hubs, one primary action/screen, daily ≤2 taps, everything ≤3 taps | Blueprint §§3–5 | Partial | Wave 1 | P1 | — |
| Sequences: 7-step onboarding (no account wall, explainer before permission); Fajr→azkar→wird→ayah→istighfar spine; Quran library→edition→reader→ayah panel→study/audio/khatmah/hifz | Blueprint §4 | Partial | Wave 1 | P1 | — |
| Native-first SwiftUI/Compose; React Native demoted to labelled preview | Blueprint §7; README | Partial | Wave 1 | P0 | Mac/Xcode + Android Studio compile |
| Blueprint rebuild: 31 tickets / 270 enablement pts / 8 phases (Phases 0–2 + narrow Ramadan cut = pre-freeze candidate) | Blueprint §8 | Planned | Wave 0–R+1 | P1 | Developer count unknown — do not promise all pre-freeze |
| Pack architecture: tokens only, never move nav/hide features/alter Mushaf/tajweed/shaping; WCAG AA per pack; picker with live preview; core packs free forever | docs/01 pack rules | Partial | Wave 1–R+1 | P2 | Sacred content never gated by pack |


### 4.1 Selectable design packs (17; launch-5 recommendation unapproved)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Pack: Golden (default) (original interpretation, pattern benchmark only) | docs/01; inspired by Golden Quran | Partial | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Emerald Majeed (original interpretation, pattern benchmark only) | docs/01; inspired by Quran Majeed | Partial | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: ATHAR Emerald (original interpretation, pattern benchmark only) | docs/01; inspired by ATHAR v3 | Partial | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Athkar Blue (original interpretation, pattern benchmark only) | docs/01; inspired by Athkar | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Deen Black (original interpretation, pattern benchmark only) | docs/01; inspired by Deen | Partial | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: NihAyet Night (original interpretation, pattern benchmark only) | docs/01; inspired by NihAyet | Partial | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Huzur Calm (original interpretation, pattern benchmark only) | docs/01; inspired by Huzur | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Tarteel Flow (original interpretation, pattern benchmark only) | docs/01; inspired by Tarteel | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Khatmah Noir (original interpretation, pattern benchmark only) | docs/01; inspired by Khatmah | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: iMuslim Teal (original interpretation, pattern benchmark only) | docs/01; inspired by iMuslim360 | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: AyahDeck Medallion (original interpretation, pattern benchmark only) | docs/01; inspired by AyahDeck | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Ihsan Navy (original interpretation, pattern benchmark only) | docs/01; inspired by Ihsan Flow | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Islambook Colour (original interpretation, pattern benchmark only) | docs/01; inspired by Islambook | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Muslim Green (original interpretation, pattern benchmark only) | docs/01; inspired by Muslim App | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Dua Gold (original interpretation, pattern benchmark only) | docs/01; inspired by Dua & Azkar | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Muna Green (original interpretation, pattern benchmark only) | docs/01; inspired by Muslim Muna | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |
| Pack: Night / Tahajjud (original interpretation, pattern benchmark only) | docs/01; inspired by ATHAR + dark modes | Planned | Wave 1 (launch 5) / R+1 (rest) | P2 | Token + contrast QA; +8 pts all-17 polish optional |


Recommended launch five (Ember recommendation 2026-12-14, **not approved**): Golden, Emerald Majeed, ATHAR Emerald, Deen Black, NihAyet Night. Tayiba adds 25 themes (§7) — reconcile theme vs pack naming before release.


## 5. Fifteen apps — lesson, delta, refusals (summary; detail §6 + §12)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Huzur (3 variants) — Breadth with calm; tracker/qada/calm/widgets/AI table stakes. Delta: Tracker+qada+fasting+stats, scroll-to-read, notes, word-follow, AR Qibla, calm library, guardrailed AI, Live Activities (97 net pts) | Huzur (3 variants) integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Streaks/leaderboards, fatwa AI, dark paywall, unlicensed catalogue claims |
| Khatmah — One promise: your daily wird. Delta: Year-round khatmah engine, mercy rules, honest credit, group by juz+QR, Kahf reminders, wird widgets (53 net pts) | Khatmah integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Tracking, share-progress by default, bulk |
| iMuslim360 — All-in-one calm, Mushaf fidelity, Fajr adhan, satellite Qibla, 33 languages. Delta: Satellite Qibla, special Fajr adhan, fidelity, localisation tiers, capped donations, ≤60MB (33 net pts) | iMuslim360 integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Tracking incl. search/location, huge install, donation tiers, unverified claims |
| AyahDeck — Deck simplicity + Learn pathway. Delta: One-ayah deck, Learn curriculum, audio packs/lock-screen repeat, ethical reminders (31 net pts) | AyahDeck integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Ads, tracking, weekly premium, update pushes, bulk |
| NihAyet — One verse a day ritual. Delta: Daily-ayah editorial (reviewed), widgets, archive, Friday card, Kahf/Mulk rhythm, ney/oud (37 net pts) | NihAyet integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Ads gating tafsir, tracking, unreviewed translation/AI stories, vanity card |
| Ihsan Flow — Fajr as habit; sadaqa first-class; guest-first. Delta: Humane Fajr wake-up, sadaqa hub (no custody/commission), giving ledger, moments duas (44 net pts) | Ihsan Flow integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Sensitive data linked, no Arabic, opaque donation webview, shake/maths-only |
| Tarteel — Hifz verified by listening. Delta: Spike-gated ASR: hidden/peeking, mistake detection+log+SR, voice search, Indo-Pak, teacher sharing (95 net pts) | Tarteel integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Cloud mic retention, premium-gated correction, streaks, ijazah claims |
| Islambook — Breadth/endurance; where to pray/eat, events, dreams, belonging. Delta: Gated dreams, trust-first halal, mosque provenance, events, invite-only circles (42 net pts) | Islambook integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Ads, tracking, background location, fortune-telling, unprovenanced badges, feed |
| Muslim App — Precision as trust; Watch depth. Delta: Prayer provenance, adhan library, Watch, 3D globe Qibla, Guide naming, transliteration, Jumu'ah eve, imsakiyah (61 net pts) | Muslim App integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Leaderboard, ads/tracking, 'AI Imam', tier confusion, bulk |
| Quran Majeed — Catalogue/reader benchmark; emerald origin. Delta: Catalogue licensing waves, word marking, toolbar, Visual Quran, Academy, authorised live, ethical engagement/gift pool, Touch Cloth, inflight (57 net pts) | Quran Majeed integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Ads/upsells, premium-locked sacred learning, streak awards, surveillance |
| Athkar — User as author of own wird; loved-ones duas; ruqyah; rhythm reminders. Delta: Custom builder, loved-ones files (free), ruqyah, rhythm reminders, blind Qibla, cards/PDFs, Focus/Tadabbur, widget designer/TV (44 net pts) | Athkar integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Subscription-gated sacred content, background location, bulk, vanity |
| Golden Quran — Depth with dignity; study desk Mushaf. Delta: Riwayat/Qaloon, line-by-line, topic colours, linguistics, mutashabihat, share video, playlists, Spotlight, kids/Qaida, gated Hajj/Umrah, catalogue ops (68 net pts) | Golden Quran integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Bulk, streaks/milestones, catalogue marketing, unsourced claims, child mechanics |
| Deen — Basics + boundaries; best privacy label. Delta: Forbidden periods/end-times, Foundations curriculum, Bangla, Nurani, e-library, tasbih notes, grading display (39 net pts) | Deen integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Unmoderated forum, bulk, blanket authenticity, unreviewed basics |
| Dua & Azkar — Trust through visible correction. Delta: After-salah set, 40 Rabbana, missed-rakah guide, personal-dua restore, counter a11y, error-report/correction log, authenticity audit, simple mode (34 net pts) | Dua & Azkar integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: AI dua as transmitted, authenticity without citation, streaks on duas |
| Muslim Muna — Access to scholars is unmet need. Delta: Governed live scholar Q&A (severable), halal delta, muezzin library, offline-first, Bahasa, finite seerah collections (57 net pts) | Muslim Muna integration doc; docs/01 | Partial | R+1–R+4 (0 pre-Ramadan except capped slice) | P1 | Refused: Ads, golds virtual currency/VIP, fatwa/news feed, tracking, unmoderated live/DM |


15-app delta total: 97+53+33+31+37+44+95+42+61+57+44+68+39+34+57 = **792 net pts**; + base 166 = **958**. ✔ Almost everything is post-Eid; pre-Ramadan only the capped slice (§15).


## 6. Per-app delta specifications (every §3 delta heading, deduplicated against §2/§12)

Each row is a specified delta surface; canonical feature/status lives in §2, build ticket/points in §12. [O]=observed in listing/screenshots, [I]=inferred, [N]=not observed — never spec [N] as fact.


### 6.1 Huzur — athar-huzur-integration-plan.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Worship tracker — the day model (HZ-ATH-002, 5 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Qada ledger + fasting ledger unification + stats depth (HZ-ATH-003 5 pts, HZ-ATH-004 3 pts, HZ-ATH-005 5 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Scroll-to-read verse mode (HZ-ATH-006, 5 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Ayah notes + word-follow depth (HZ-ATH-007 3 pts, HZ-ATH-008 5 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 AR Qibla (HZ-ATH-011, 8 pts) and nearby mosques fix (HZ-ATH-010, 3 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Calm library — breathing, meditation, sleep (HZ-ATH-013, 8 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Home integration + daily content (HZ-ATH-001 5 pts, HZ-ATH-017 3 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 AI assistant with guardrails (HZ-ATH-014, 13 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Premium paywall (HZ-ATH-015, 5 pts) and closed-app adhan (HZ-ATH-016, 5 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Catalogue pack framework (HZ-ATH-009, 5 pts) and integration QA (HZ-ATH-018, 3 pts) | Huzur | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.2 Khatmah — athar-khatmah-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.2 Plan creation — two entry points [O pattern] | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Wird maths — exact rules | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 The daily wird experience | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Missed days, catch-up, and Mercy rules | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Honest credit | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Multiple, group, and family khatmahs | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Reminders — smart timing | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Sharing the wird — privacy-first | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Progress, calendar, stats | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 Ramadan khatmah | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.12 Completion and dua al-khatm | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.1 Athkar | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.2 Sunnah and athkar reminders | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.3 Prayer, adhan, Qibla, widgets | Khatmah | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.3 iMuslim360 — athar-imuslim360-integration-and-prompt.md

> **Website-batch update 2026-12-15:** detailed logic + Android mirror status for one-touch font zoom, follow-along highlight, tafsir+i'rab same ayah page, prayer adhan by city + Qibla, morning/evening azkar, hifz+khatmah daily progress — see **§18**; dated waves/owners/decisions to the 5 Feb 2027 freeze — see **§19**. Rows below keep their programme status; §18 does not double-count points.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Satellite-map Qibla with bearing line (IM-ATH-001) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Special Fajr adhan handling (IM-ATH-002) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Page-by-page Mushaf fidelity (IM-ATH-003) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Reciter catalogue: 11+ done properly (IM-ATH-004) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Widgets and Live Activities — delta only (IM-ATH-005) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Localisation framework toward 33 languages — safely (IM-ATH-006) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Donations / support screen — ethical design (IM-ATH-007) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Dark mode polish (IM-ATH-008) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Offline packs and install-size budget (IM-ATH-009) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Privacy verification and honest labelling (IM-ATH-010) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 99 Names search polish (IM-ATH-011) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.12 Integration QA (IM-ATH-012) | iMuslim360 | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.4 AyahDeck — athar-ayahdeck-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Ayah Deck mode [P] — one ayah at a time | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Learn mode [P] — structured pathways, honestly labelled | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Surah audio: offline packs, background, lock screen, repeat | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Reading reminders — ethical by design | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 All-ages and accessibility | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Size, language, and platform honesty | AyahDeck | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.5 NihAyet — athar-nihayet-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Daily-ayah editorial system [P] — the core build | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Widget suite [P] — native shell dependent | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Past-days archive [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Friday Jumu'ah card and share image cards [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Special tab — weekly surah rhythm [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Adhkar Fajr/Asr reminders [P — mostly exists] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Notification sounds — ney and oud [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Prayer pre-alerts and on-device honesty [P — exists, surface it] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Ethical monetisation — one-time supporter, honest tips [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Write to the developer / report an error [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 Profile without vanity [P] | NihAyet | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.6 Ihsan Flow — athar-ihsan-flow-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Fajr wake-up system [P, built on O pattern] | Ihsan Flow | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Sadaqa giving hub [P, built on O pattern] | Ihsan Flow | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 “Islamic wallet” — interpreted as a giving ledger [P] | Ihsan Flow | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Small deltas: duas, dhikr, 99 Names | Ihsan Flow | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Languages: Central Asian tiers | Ihsan Flow | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.7 Tarteel — athar-tarteel-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 ASR architecture — the decision everything hangs on | Tarteel | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Hidden and peeking modes | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Mistake detection and live correction UI | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Historical mistake patterns → spaced repetition | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Voice search | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Smart hifz goals | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Honest analytics (no streak shame) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Indo-Pak script and Mushaf settings | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Teacher and class sharing (opt-in) [P] | Tarteel | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Privacy engineering | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 Scholarly and tajweed validation workflow | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.12 Accessibility, whisper and car safety | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.1 Hifz session setup (Quran tab → "Hifz Listening" door; also Home wird card) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.2 Hidden-verse recitation session (core screen) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.3 Live correction review (end of ayah/session, or live-mode tap) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.4 Mistake detail (bottom sheet, opaque) | Tarteel | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.5 Smart hifz goals (Quran → Goals; Home card) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.6 Analytics and mistake history (Me → Hifz progress; Quran entry) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.7 Voice search (Quran/Home search) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.8 Mushaf settings (Quran → settings) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.9 Privacy and consent (first mic use; Me → Privacy centre) | Tarteel | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.10 Teacher sharing (Me → Sharing; session summary entry) | Tarteel | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.8 Islambook — athar-islambook-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Dreams interpretation — gated, guarded, and honestly optional | Islambook | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Halal food finder — trust-first directory | Islambook | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Mosque finder — fix what ATHAR has, then deepen | Islambook | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Islamic events calendar — small build, scholarly honesty | Islambook | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Community — belonging without a feed | Islambook | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Confirmations (no delta, keep ATHAR's deeper versions) | Islambook | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.9 Muslim App — athar-muslim-app-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 6.1 Authority-verified prayer sourcing, provenance, travel, and time zones — MA-ATH-001 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.2 Adhan sound library: maqam, country sounds, licensing, provenance — MA-ATH-002 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.3 Per-prayer sound, vibration, pre-adhan, and sunrise — MA-ATH-003; 30-second versus full alarm adhan — MA-ATH-004 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.4 Apple Watch: app, complications, tasbih haptics, offline sync — MA-ATH-005, MA-ATH-006 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.5 3D globe Qibla, compass designs, offline map privacy — MA-ATH-007, MA-ATH-008 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.6 AI assistant naming and guardrails: Athar Guide — MA-ATH-009 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.7 Quran transliteration; azkar virtue, pronunciation, audio — MA-ATH-010, MA-ATH-011 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.8 Jumu'ah eve rhythm; Prayer Focus and desk clock — MA-ATH-012, MA-ATH-013 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.9 Imsakiyah and Ramadan plan delta — MA-ATH-014 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.10 Numeral styles; guest-to-account migration — MA-ATH-015 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 6.11 Refusals and privacy QA — MA-ATH-016 | Muslim App | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.10 Quran Majeed — athar-quran-majeed-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Catalogue-scale licensing strategy (reciters / translations / tafsir) — QM-ATH-001…003 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Hifz word marking — QM-ATH-004 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Customisable reader toolbar — QM-ATH-005 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Visual Quran — QM-ATH-006 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Academy curriculum platform — QM-ATH-007 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 QuranTV / live Makkah & Madinah — QM-ATH-008 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Engagement time — ethical redesign — QM-ATH-009 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Sadqa Jaria Gift Pool via IF-ATH giving — QM-ATH-010 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Themes and font packs — QM-ATH-011 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Touch Cloth — QM-ATH-012 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 Journey/awards ethical redesign — QM-ATH-013 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.12 Dua detail / My Duas depth — QM-ATH-014 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.13 Inflight prayer times — QM-ATH-015 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.14 Content-manifest QA — QM-ATH-016 | Quran Majeed | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.11 Athkar — athar-athkar-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Custom athkar builder (AK-ATH-001…004) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Athkar for loved ones (AK-ATH-005) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Ruqyah library (AK-ATH-006) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Greeting cards, booklet PDF, prayer timetable (AK-ATH-007, AK-ATH-008) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Hijri icon, alternate icons, backgrounds (AK-ATH-009) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Rhythm reminders (AK-ATH-010) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Qibla for the blind and accessibility depth (AK-ATH-011) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Focus mode, Tadabbur, My Day (AK-ATH-012…014) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Widget designer, watch faces, TV (AK-ATH-015) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Audio, storage, settings polish (AK-ATH-016) | Athkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.12 Golden Quran — athar-golden-quran-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Edition and riwayah management (GQ-ATH-001) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Line-by-line Mushaf rendering (GQ-ATH-002) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Topic colour-coding (GQ-ATH-003) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Linguistic ayah panel — meanings, i'rab, morphology, rhetoric, asbab (GQ-ATH-004…006) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Mutashabihat — similar verses for huffaz (GQ-ATH-007…008) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Share ayah as image, text and video (GQ-ATH-009) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Playlists and reading lists (GQ-ATH-010) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Kids learning and Qaida Noorania (GQ-ATH-012…013) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Catalogue operations — 200 reciters, 60 tafsir, 70 translations, honestly (GQ-ATH-015…017) | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Remaining deltas | Golden Quran | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.13 Deen — athar-deen-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Forbidden periods and prayer end-times (DN-ATH-001, DN-ATH-010) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Bangla depth (DN-ATH-002) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Nurani edition (DN-ATH-003) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Basics curriculum — Foundations pathway (DN-ATH-004, DN-ATH-011) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 E-library (DN-ATH-005) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Tasbih notes (DN-ATH-006) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Daily home consolidation (DN-ATH-007) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Forum refusal and circles (DN-ATH-008) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Hadith provenance audit (DN-ATH-009) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Privacy verification (DN-ATH-012) | Deen | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.14 Dua & Azkar — athar-dua-azkar-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Azkar after salah — sequenced set (DA-ATH-001) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 The 40 Rabbana duas — named collection (DA-ATH-002) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 How to make up a missed rak'ah — guide with madhab honesty (DA-ATH-003) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Personal duas — versioning, restore, migration (DA-ATH-004) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Counter size and counting accessibility (DA-ATH-005) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Authenticity editorial process — the visible correction culture (DA-ATH-006, DA-ATH-007) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Sadaqah-jariyah content-sharing model (DA-ATH-008) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Bangla and Urdu fonts and translation QA (DA-ATH-009) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.9 Simple mode — new Muslim and child presentation; tablet (DA-ATH-012) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.10 Ruqyah set completion and guardrails (DA-ATH-010) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.11 Reminders delta (DA-ATH-011) | Dua & Azkar | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


### 6.15 Muslim Muna — athar-muslim-muna-integration-and-prompt.md

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 3.1 Live scholar Q&A — a governed majlis, not a livestream | Muslim Muna | Gated | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.2 Halal restaurants — delta over IB-ATH only | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.3 Greeting cards — delta over AK-ATH only | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.4 Muezzin and adhan library — licensing, provenance, reliability | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.5 Offline packs — delta over IM-ATH only | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.6 Bahasa localisation tier — depth over count | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.7 Seerah and knowledge editorial — collections that end, not a feed | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |
| 3.8 Confirmations — no delta, keep ATHAR's deeper versions | Muslim Muna | Planned | R+1–R+4 per §12 | P1 | See §12 ticket + §13 gates; original equivalent, licensed content |


## 7. Quran Tayiba export & merge (exact Mushaf + merged tools)

Verified fact: Tayiba exactness is **not a font** (no font files; Amiri/Scheherazade for text layouts) — it is the real printed Madinah page as vector SVG artwork, 604 pages, with embedded ayah hit polygons. This removes the earlier auto-fitted line-break limit **if** the SVG leaf is used inside the Golden book. Merge acceptance (10 checks) must all pass before calling it merged; Mohammed's side-by-side judgement awaited.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 604 vector SVG Madinah pages (KFQC Hafs) as the book leaf; cover→title→1–604→end→back cover | Tayiba export; README; VIDEO 2.1 | Live | Wave 1 | P0 | quran-ws/KFQC licence terms verify before release; sanitised SVG |
| Ayah tap polygons (surah/ayah): select, highlight, translation/tafsir sheet, deep-link target | Tayiba merge checklist 3 | Live | Wave 1 | P0 | Native polygon hit-testing on device |
| Gesture arbitration: finger-following RTL page turn at zoom 1; pinch 1–5×/pan when zoomed; no turn while panning | Checklist 2; VIDEO 2.3/2.4 | Live | Wave 1 | P0 | Native pinch vs page-curl proof |
| Pages 1–2 ornate spread cropped to ink; page 8 reference match | Checklist 4 | Partial | Wave 1 | P1 | Side-by-side judgement set |
| Offline cache after first view + adjacent prefetch; honest retry offline, never silent text substitute | Checklist 6 | Partial | Wave 1 | P1 | Cache invalidation/versioning |
| Fallback KFGQPC Uthmanic Hafs V22 text, labelled not-the-printed-page; customisation kept as option | README; FONT-LICENCE.md | Partial | Wave 1 | P1 | KFGQPC EULA verify |
| Product name Quran Tayiba user-facing everywhere; ATHAR Golden history/internal only | Checklist 7; README | Partial | Wave 1 | P1 | Store metadata, cover, native display names |
| Attribution/acknowledgements: Mushaf artwork + text sources; do not claim artwork CC-licensed | Checklist 8 | Planned | Wave 1 | P0 | Exact KFQC terms |
| Other riwayat (Warsh/Qaloon) honestly labelled; Tayiba = Hafs only; quran.ws 5-riwayat SVG = separate verification | Checklist 9 | Gated | R+2 | P2 | Licensed Warsh/Qaloon source; never Hafs substitute |
| 25 themes | Tayiba themes.json (25, verified) | Partial | Wave 1–R+1 | P2 | Reconcile with 17 design packs (§4.1) |
| Memorise spaced review | Tayiba merge (Tools/Books) | Partial | R+1 | P1 | Hifz SR (ATHAR/Tarteel overlap — build once) |
| Qaida 9 lessons | Tayiba merge | Partial | R+1 | P2 | Kids safeguarding; scholarly review |
| 99 Names (full) | Tayiba names.json (99, verified) | Partial | Wave 1 | P2 | Sourced meanings/review |
| 33 Quranic duas | Tayiba duas.json (33, verified) | Partial | Wave 1 | P2 | Citation/grading per dua |
| Hijri calendar | Tayiba merge | Partial | Wave 1 | P1 | ±day adjustment; crescent override |
| Nearby mosques / halal (OSM) | Tayiba merge; VIDEO 8.3 | Partial | R+1 | P2 | OSM ODbL attribution; provenance/claim levels |
| Progress / khatm | Tayiba merge | Partial | Wave 1–R+1 | P1 | Khatmah engine KH-ATH (build once) |
| Bookmarks | Tayiba merge | Partial | Wave 1 | P1 | Bookmark library ATH3-035 |
| Ayah full-text search (Arabic/English) | Tayiba merge; VIDEO 3.5 | Live | Wave 1 | P1 | Offline index in native |
| Translation catalogue (14 in export data) | Tayiba translations.json (14, verified) | Partial | R+1 | P1 | Per-translation licence; count = manifest only |
| Tafsir catalogue (3 in export data) | Tayiba tafsirs.json (3, verified) | Partial | R+1 | P1 | Per-tafsir licence/review |
| Reciter catalogue (8 in export data) + Reciters screen/doors | Tayiba reciters.json (8, verified); VIDEO §12 | Partial | R+1 | P1 | Reciter audio licences; downloads |
| Directory Tayiba section: 16 doors | VIDEO §12 | Live | Wave 1 | P2 | Route-graph regression test |
| Native proof: iOS/Android SVG, polygons, pinch/curl, cache on device | Checklist 10 | Planned | Wave 1 | P0 | Xcode/Android Studio builds |


## 8. Quran Majeed screenshots specification (164 screenshots + 4 videos)

38 screens specified element-by-element; word-marking colour meanings (green tick/red oval) are **inference**, engagement time-tracking rules/week definition/Approx-Quran conversion **unverified**. Original equivalent only.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| S01 Quran home tab | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S02 Features hub | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S03 Mushaf reader | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S04 Reader More panel | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S05 Customize Toolbar | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S06 Go to | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S07 Audio Options | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S08 Tajweed Rules | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S09 Visual Quran | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S10 Learn Tajweed lesson list | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S11 Lesson player | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S12 Dua categories | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S13 Tasbeeh | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S14 Dialogs and system states | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S15 Translation picker | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S16 Reciters list | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S17 Tafsir picker | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S18 Content Update | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S19 Settings | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S20 Select Theme | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S21 Quran Font – Themes | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S22 Prayer Times Settings (with adjustment sheet) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S23 Locations | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S24 Invite Friends | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S25 Tips (and help-video screen) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S26 Blog (in-app webview) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S27 Hijri | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S28 Allah Names (99 Names) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S29 Makkah Live / Madinah Live | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S30 Zakat Dashboard and entry flow start | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S31 Recite & Sync listening state (in reader) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S32 Your Journey | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S33 Your Awards | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S34 Quran tab selector cards and promo carousel (extends S01) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S35 Hifz mode and Word Marking (in reader) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S36 Qibla Direction | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S37 Audio player bar (from video) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |
| S51 Bookmarks list and Add bookmark dialog (observed — bookmarks video) | Quran Majeed screenshots spec | Partial | R+1–R+2 | P2 | Licensed catalogue/content; QM-ATH tickets §12 |


### 8.1 Not-observed (15) — capture before specifying as fact

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Onboarding | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Sign-in / profile | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Prayer tab (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Word By Word (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Playlist | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Academy (depth) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| QuranTV | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Masjid / Halal maps | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Inflight prayer | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Language picker | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Premium pricing (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| AI Finds (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Dua detail (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Search results (Tier A) | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |
| Night mode / tablet / widgets | Quran Majeed [N]; Tier A awaited from Mohammed | Planned | R+1–R+2 | P2 | Screenshot capture checklist; do not invent |

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Word Marking for Hifz & Tajweed (video) | Quran Majeed video | Live | R+1 | P1 | Colour-meaning inference labelled |
| Quran engagement time + Sadqa Jaria Gift Pool sequence (video) | Quran Majeed video | Gated | R+2 | P2 | Ethical redesign; no recipient surveillance; rules unverified |
| Set & manage bookmarks (video) | Quran Majeed video | Partial | Wave 1 | P1 | — |
| Customise audio settings (video) | Quran Majeed video | Partial | R+1 | P2 | Licensed audio |
| Catalogue scale: ~63 reciters observed, GB packs; counts source-dependent | QM integration §1.5 | Partial | R+1–R+2 | P1 | Manifest honesty; never marketing counts |


## 9. Huzur prompt — combined 3-variant equivalent (listings only)

42-feature matrix, 26 screens, 29 tickets/296 pts standalone → 97 net pts in programme. No installed-app UI observed; screenshots/recording awaited to replace [I]/[N].

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 5.1 Onboarding [N — no listing describes it; spec is original] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.2 Paywall / Premium [O: tiers exist; exact UI N] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.3 Home | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.4 Prayer times | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.5 Qibla compass [O all] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.6 AR Qibla camera [O V1 "Next-Gen AR Qibla Finder"] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.7 Quran index (Surah / Juz / Page) | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.8 Quran reader — page & flowing modes [O all] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.9 Audio player & word-follow highlighting [O V1/V2 reciters; V3 word-follow] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.10 Scroll-to-read mode [O V3 "Finish the Qur'an by scrolling. Every scroll brings the next verse."] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.11 Bookmarks, notes, saved ayahs [O V1 bookmarks; V3 save+notes] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.12 Translations picker [O V2 100+; V1 TR/EN offline] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.13 Reciters picker [O V1 various; V2 Alafasy/Sudais named] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.14 Tasbih / smart dhikr [O all] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.15 Azkar (morning/evening & situational) [O V2 daily adhkar; V3 morning/evening] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.16 Duas [O V1 daily dua; V3 duas for life moments] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.17 99 Names of Allah [O V1; V3 daily Name] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.18 Worship / qada / fasting tracker [O V1; V3 habits] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.19 Stats [O V1 monthly/yearly] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.20 Ramadan & Hijri calendar [O V1] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.21 Calm space — meditation, sleep, breathing [O V2] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.22 Nearby mosques [O V3] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.23 AI Islamic assistant [O V3 "answers with references to Quran, hadith and Islamic sources"] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.24 Widgets, Live Activities, Dynamic Island [O all] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.25 Settings | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |
| 5.26 Profile / account / sync [I/N] | Huzur prompt (3 variants) | Planned | R+1–R+4 | P2 | HZ-ATH tickets §12; evidence upgrade from Mohammed captures |

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Prayer engine, Qibla, Quran/audio, azkar/tasbih, tracker/stats, Ramadan/Hijri, calm, AI guardrails, mosques, notifications catalogue, error/edge catalogue | Huzur prompt §6 | Planned | R+1–R+4 | P1 | Guardrails release-blocking for AI |
| Widgets/Live Activities/Dynamic Island implementation notes | Huzur prompt §9 | Planned | R+3 | P2 | Native shell |
| Offline & sync, privacy/security, a11y/RTL/localisation, monetisation, licensing/scholarly QA | Huzur prompt §§10–14 | Planned | All waves | P1 | Free sacred core (§14) |


## 10. Golden Quran video audit — every observed behaviour (docs/VIDEO-FEATURES.md)

Preview ✅→Live, 🟡→Partial, ⛔→Planned, ❓→Planned (not observed, not claimed). Native column in source; neither platform compile-verified here.

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 1.1 Floating pill tab bar: Books · Audio · Alerts · Tools · Quran (Quran rightmost), white capsule, selected tab highlighted (0:06, throughout) — preview: ✅ | Golden video §1. Shell and chrome | Live | Wave 1–R+2 | P2 | — |
| 1.2 Top chrome: gear + search pill (left), share + switch-copy pill (right) on tab roots; back pill on sub-screens (0:06, 1:04) — preview: ✅ | Golden video §1. Shell and chrome | Live | Wave 1–R+2 | P2 | Share sends a generic preview message in preview; native shares the current item |
| 1.3 Light grey ground, white rounded cards, black bold titles, brown/bronze primary, cream only for the Mushaf page — preview: ✅ | Golden video §1. Shell and chrome | Live | Wave 1–R+2 | P2 | — |
| 1.4 Selecting Quran presents the physical book (cover full-screen, no tab bar) — preview: ✅ | Golden video §1. Shell and chrome | Live | Wave 1–R+2 | P2 | — |
| 2.1 Full-bleed cream printed page, 15-line Madinah layout, ornate surah band + Basmala on its own line (0:14–0:18, 3:18) — preview: ✅ 604 vector SVG pages (Tayiba/KFQC Hafs) with ayah tap polygons; text fallback labelled not-the-printed-page | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | SVG/KFQC licence terms still to verify before release |
| 2.2 Top pills: bookmark + Juz' n · grid (index) · surah name; foot pill: hizb fraction (Quarter/Half of Hizb), page number (0:00, 0:12, 3:26) — preview: ✅ | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | — |
| 2.3 RTL page turn like a physical book: finger-following turn, next page peeking at the edge, cover → title leaf → pages → back cover (0:26–0:30, 3:20–3:26) — preview: ✅ | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | — |
| 2.4 Pinch zoom / pan / double-tap on the page; turn gesture only at zoom 1 — preview: ✅ | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | — |
| 2.5 Ayah tap → ayah menu (play, bookmark, share…) — preview: ✅ | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | Menu depth (tafsir/translation/word tools) is 🟡 sample |
| 2.6 Page recitation play/pause from the reader toolbar — preview: 🟡 sample ayah audio stream | Golden video §2. Mushaf reader and cover | Partial | Wave 1–R+2 | P1 | Licensed full-Mushaf reciter audio + ayah highlighting |
| 2.7 Cover screen: navy/gold cover, "Current" badge, edit pencil, language pill, edition name (Hafs, second Madinah print 2001/1422H), Continue reading, Start from Al-Fatihah, + Add a new Quran Copy, copy carousel dots (0:20–0:22) — preview: 🟡 photoreal cover (2 editions), Continue/Start/Add copy in Books; no edit-pencil or language pill on the cover itself | Golden video §2. Mushaf reader and cover | Partial | Wave 1–R+2 | P1 | Cover edit (rename/copy options) and on-cover language switch |
| 2.8 Khatmah bar overlay in reader (progress % + wird) while reciting a khatmah (3:18) — preview: ✅ progress % + wird number/range + rule, pointer-transparent below top pills, Appearance transparency applied, absent with no khatmah | Golden video §2. Mushaf reader and cover | Live | Wave 1–R+2 | P2 | — |
| 2.9 Side thumb/index tab on the page edge while turning (3:22–3:26) — preview: 🟡 page-edge stack exists; no scrub thumb | Golden video §2. Mushaf reader and cover | Partial | Wave 1–R+2 | P1 | Edge scrub thumb with page/juz tooltip |
| 2.10 Visible clock while reading; vertical page scrolling option; landscape single-large-font vs two side-by-side pages; touch in landscape; resume-from-ayah-beginning and return-to-Mushaf while listening (1:18) — preview: 🟡 visible-clock toggle works (clock pill in reader, ticks); existing translation/transliteration/word-by-word/auto-scroll/keep-screen-on kept | Golden video §2. Mushaf reader and cover | Partial | Wave 1–R+2 | P1 | Vertical scrolling + landscape spread/touch + listening resume remain labelled gaps — no fake toggles |
| 3.1 Search overlay: "Search: Page, Surah, Reciter, etc." with filter chips All · Surah · Quran Text · Arabic Quran Topics · … — preview: ✅ Page/Surah/Ayah/Reciter modes + chips | Golden video §3. Search (0:02, 1:54) | Live | Wave 1–R+2 | P2 | — |
| 3.2 Books shelf inside search with download badges — preview: 🟡 suggested shelf with dismiss + save-to-list (labelled not downloaded); no download badges | Golden video §3. Search (0:02, 1:54) | Partial | Wave 1–R+2 | P1 | Real download state per licensed book |
| 3.3 Juz' chip row (Juz' 16–19…) jumping into the Mushaf — preview: ✅ all 30 | Golden video §3. Search (0:02, 1:54) | Live | Wave 1–R+2 | P2 | — |
| 3.4 Suggestions: surah cards (Al-Baqarah, As-Sajdah, Ad-Dukhan, Al-Muzzammil, An-Naba') + Ayat Al-Kursi card — preview: ✅ surah list + Ayat Al-Kursi | Golden video §3. Search (0:02, 1:54) | Live | Wave 1–R+2 | P2 | Suggestion ranking is static |
| 3.5 Ayah full-text search (Arabic or English) — preview: ✅ (Tayiba merge, beyond the video) | Golden video §3. Search (0:02, 1:54) | Live | Wave 1–R+2 | P2 | Offline index in native |
| 3.6 Arabic Quran Topics index — preview: 🟡 10 sample topics | Golden video §3. Search (0:02, 1:54) | Partial | Wave 1–R+2 | P1 | Sourced, review-badged topic index |
| 4.1 "Muslim Tools" — Today's Worship: Athkar card (due set, progress ring) + Khatmah card (Start one / Resume, day + page progress) — preview: ✅ due set computed from prayer times; khatmah page progress | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Live | Wave 1–R+2 | P2 | — |
| 4.2 Hijri date + prayer strip Fajr · Sunrise · Dhuhr · Asr · Maghrib · Isha, "After …" countdown; times show `--:--` until location is set — preview: 🟡 Dubai live times (saved times labelled after fetch failure), Sunrise marked boundary, next prayer shown; no `--:--` no-location state | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Partial | Wave 1–R+2 | P1 | Real location permission flow + honest no-location state |
| 4.3 Qibla & Mosques row ("Find your Qibla orientation") — preview: ✅ | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Live | Wave 1–R+2 | P2 | See §8 |
| 4.4 Statistics cards: Reading (average daily pages), Athkar (dhikr/day), Misbaha (tasbeeh/day), weekly bar chart, "Nothing recorded this week" (3:34–3:38) — preview: ✅ weekly pages bars + totals + daily averages (pages/athkar/misbaha) from local reading log + daily counts; honest "Nothing recorded this week" | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Live | Wave 1–R+2 | P2 | — (descriptive only, no streaks/leaderboards) |
| 4.5 Explore tiles: Misbaha, Islamic (Names·Rabbana·Hadith), Ramadan countdown ("Ramadan begins in 55 days") — preview: ✅ countdown computed to expected 8 Feb 2027, labelled moon-sighting dependent | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Live | Wave 1–R+2 | P2 | — |
| 4.6 Athkar card state after completion: check + "Read 500+ Athkar / Evening Athkar at Asr" (2:58) — preview: 🟡 due set + progress bar; no 500+ count claim (content is a sample) | Golden video §4. Tools tab (0:06, 2:58, 3:32–3:48) | Partial | Wave 1–R+2 | P1 | Full sourced athkar corpus |
| 5.1 Settings sheet sections: Account & Sync (On) · Mushaf (Appearance, Reading) · Reminders & Progress (Notifications "10 on", Progress Levels "As it changes") · General (Language, Hijri Date, Storage & Downloads) · Support (Contact Us, Share the app, Follow Us, Credits) — preview: 🟡 all rows exist incl. Progress Levels (descriptive, from local record), Contact/Follow honest screens, Credits, working Share; Notifications row shows live "N on"; Account & Sync is a toggle only | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Real account sync; published contact/follow channels |
| 5.2 Appearance: page colour swatches (cream/green/blue/pink/black), dark mode auto-by-device toggle — preview: 🟡 colour + themes; no auto-dark toggle | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Auto dark mode |
| 5.3 Font Size slider applying to Notifications/Tafsir/Translations/info cards — preview: 🟡 Mushaf font size A−/A+ | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | App-wide text size |
| 5.4 Tajweed colours toggle; Colour verses by topic — preview: ✅ toggles (topic markers) | Golden video §5. Settings (1:12–1:52) | Live | Wave 1–R+2 | P2 | Real tajweed/topic colouring of the page |
| 5.5 Player & Khatmah bar transparency / auto-hide slider (60%) — preview: 🟡 transparency chips now apply to the reader khatmah bar/clock (2.8); no auto-hide | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Auto-hide behaviour |
| 5.6 Reading toggles (see 2.10) — preview: 🟡 visible clock added to existing working toggles | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Vertical scroll / landscape (see 2.10) |
| 5.7 Notifications toggles: long-time-since-recited, weekly reading summary, daily khatmah reminder, prayer times, athkar & dhikr, dhikr, Islamic events, Mon/Thu fasting (off), White Days fasting (off) (1:22) — preview: ✅ full toggle set persisted (fasting pair off by default) + existing hadith/Ramadan kept; settings row count updates; labelled: real scheduling is native, preview sends nothing | Golden video §5. Settings (1:12–1:52) | Live | Wave 1–R+2 | P2 | Native scheduling for each kind |
| 5.8 Language list: العربية, English, Indonesia, हिन्दी, اردو, Türkçe, Shqip, Français, Deutsch, Azərbaycanca, বাংলা, کوردی, 简体中文, Pulaar… (1:30) — preview: 🟡 few language chips, UI not localised | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Localisation framework + RTL QA per language |
| 5.9 Hijri Date manual adjustment slider (1:34) — preview: ✅ ±day chips | Golden video §5. Settings (1:12–1:52) | Live | Wave 1–R+2 | P2 | — |
| 5.10 Storage & Downloads: Manage downloaded audio files, Books storage management (1:36) — preview: 🟡 row with offline copy count only | Golden video §5. Settings (1:12–1:52) | Partial | Wave 1–R+2 | P1 | Download manager (audio + books) |
| 5.11 Credits: "Transliteration: Quran.com (Quran Foundation)"; Follow Us: Facebook, X (1:44–1:46) — preview: ✅ Credits screen with real attributions (KFQC/quran-ws SVG, KFGQPC font, Quran.com QPC Hafs text fallback — not transliteration, AlQuran Cloud, islamic.network sample audio, Aladhan, OSM/Overpass ODbL; licence-verify flags kept); Follow honest empty state, no invented accounts | Golden video §5. Settings (1:12–1:52) | Live | Wave 1–R+2 | P2 | Licence verification; published channels |
| 6.1 Athkar hub: search by name of Dhikr or Dua; Morning (24), Evening, Sleep, After prayer, Awrad (189 duas) cards — preview: 🟡 name search across sets (Arabic diacritic-insensitive, translation, source; result opens counter at phrase); sample items (Morning 4, Evening 3, Sleep 3, After Salah 4, Awrad 3) | Golden video §6. Athkar (2:04–2:58) | Partial | Wave 1–R+2 | P1 | Full sourced corpus with counts |
| 6.2 Favourites (starred chapters, Arabic and English titles) — preview: ✅ user starring persisted (hub search + counter), Favourites derived from stars, honest empty state | Golden video §6. Athkar (2:04–2:58) | Live | Wave 1–R+2 | P2 | — |
| 6.3 Long Hisn al-Muslim chapter list (waking, leaving home, adhan, funeral, visiting sick, Day of Arafat…) — preview: 🟡 16 chapter titles listed (of 132) | Golden video §6. Athkar (2:04–2:58) | Partial | Wave 1–R+2 | P1 | Licensed full 132 chapters |
| 6.4 Counter screen: Arabic + English translation + source/grading, item progress (1/24), big count button with per-item target, bell/star/menu, share — preview: ✅ counter, progress, translation, source, working star; 🟡 bell/menu | Golden video §6. Athkar (2:04–2:58) | Live | Wave 1–R+2 | P2 | Reminder/menu actions |
| 6.5 "Wird complete" green check + Done (2:54) — preview: ✅ | Golden video §6. Athkar (2:04–2:58) | Live | Wave 1–R+2 | P2 | — |
| 7.1 Add New Khatmah: name (Khatmah – Rajab 1448), duration select — preview: ✅ | Golden video §7. Khatmah (3:00–3:32) | Live | Wave 1–R+2 | P2 | — |
| 7.2 Special Khatmah durations: no set days, 7 Days Companions', 3/6/10/14/15/21/29 Days Special with per-day descriptions — preview: 🟡 duration + special-intention chips, not the video's named plans | Golden video §7. Khatmah (3:00–3:32) | Partial | Wave 1–R+2 | P1 | Named special plans with wird splits |
| 7.3 Preferred reminder time: Specific time / Related to prayer, 4:00 PM picker — preview: 🟡 reminder chips; no time picker/scheduling | Golden video §7. Khatmah (3:00–3:32) | Partial | Wave 1–R+2 | P1 | Time picker + native reminder |
| 7.4 Continuous Khatmah toggle with explanation — preview: ✅ | Golden video §7. Khatmah (3:00–3:32) | Live | Wave 1–R+2 | P2 | — |
| 7.5 Current khatmah card + Details: % ring, Wird Number 1 (Al-Fatihah–Tawbah 1–129), Continue Reciting, Mark this wird done, Add pages I've read, Restart Khatmah — preview: ✅ continue/mark/add pages/restart; 🟡 wird range label | Golden video §7. Khatmah (3:00–3:32) | Live | Wave 1–R+2 | P2 | — |
| 7.6 Daily Wird list with dates (Wird 1 today, Wird 2 Wed 18 Dec…) — preview: ✅ dated list in Khatmah details (date, page range, done/current/upcoming from real plan, today marked; current opens reader at wird start) | Golden video §7. Khatmah (3:00–3:32) | Live | Wave 1–R+2 | P2 | — |
| 7.7 Continue Reciting opens reader at the wird start — preview: ✅ opens at khatmah page | Golden video §7. Khatmah (3:00–3:32) | Live | Wave 1–R+2 | P2 | — |
| 8.1 Loading state "Find your Qibla orientation"; failure state "Still looking for your location" with Try Again / Choose your location — preview: 🟡 city chips (Dubai/Abu Dhabi/Sharjah); location permission labelled native-only | Golden video §8. Qibla & Mosques (3:40–4:30) | Partial | Wave 1–R+2 | P1 | Real geolocation + failure states |
| 8.2 Location On Map: search a city, draggable map pin, reverse-geocoded place label + coordinates, Save — preview: ⛔ | Golden video §8. Qibla & Mosques (3:40–4:30) | Planned | Wave 1–R+2 | P1 | Map location picker |
| 8.3 Satellite map with compass ring (heading 100°, Qibla 260°, 1527 km), mosque pins + name label, "195 mosques nearby", Apple Maps attribution — preview: 🟡 drawn satellite-style preview map + compass + sample mosque list; Nearby (OSM) is a separate real door | Golden video §8. Qibla & Mosques (3:40–4:30) | Partial | Wave 1–R+2 | P1 | Real map tiles/satellite, live heading, mosque count from OSM |
| 8.4 Qibla bearing/distance from current location — preview: 🟡 fixed per-city bearing | Golden video §8. Qibla & Mosques (3:40–4:30) | Partial | Wave 1–R+2 | P1 | Computed from device location |
| 9.1 Notifications feed: long Arabic hadith cards with narrator chain, explanation, source link (dorar.net), date, Share / Open — preview: 🟡 5 sample hadith, Arabic + translation + source + grade, Share/Open/Mark read; no explanation text or source links | Golden video §9. Alerts (0:36–0:50, 4:30) | Partial | Wave 1–R+2 | P1 | Licensed hadith corpus with explanations + source links; daily delivery |
| 10.1 Search the audio library — preview: ✅ in-Audio search filters reciters/sections, honest empty state | Golden video §10. Audio — My Media Library (0:50–1:02) | Live | Wave 1–R+2 | P2 | — |
| 10.2 My generations: "Turn verses and their recitation into a video to share" + Create your first video — preview: ⛔ (registry: Share ayah video, placeholder) | Golden video §10. Audio — My Media Library (0:50–1:02) | Planned | Wave 1–R+2 | P1 | Ayah-video creator (licensed audio/artwork) |
| 10.3 My Playlists — preview: ✅ create/delete/play sample | Golden video §10. Audio — My Media Library (0:50–1:02) | Live | Wave 1–R+2 | P2 | Add-from-reader, repeat ranges |
| 10.4 Suggested / Murattal / Mujawwad / Hadr / Learning / Translated recitation sections with reciter rows, avatars, "+N more" — preview: 🟡 same sections, sample reciters, sample-ayah streaming; translated rows are labels, not translated audio | Golden video §10. Audio — My Media Library (0:50–1:02) | Partial | Wave 1–R+2 | P1 | Licensed reciter catalogue (200+ claim needs manifest), translated recitation, downloads |
| 11.1 My Quran Copies + Change; current copy marked — preview: ✅ copies shelf, add copy, cover editions | Golden video §11. Books Library (1:04–1:10) | Live | Wave 1–R+2 | P2 | — |
| 11.2 Downloaded Books (English Translations; البلاغة) — preview: 🟡 downloaded Mushaf copies only | Golden video §11. Books Library (1:04–1:10) | Partial | Wave 1–R+2 | P1 | Downloaded books management (5.10) |
| 11.3 Suggested for you with download + dismiss (×) — preview: 🟡 dismiss (×) persisted + save-to-list persisted, labelled "not downloaded" — no fake downloads | Golden video §11. Books Library (1:04–1:10) | Partial | Wave 1–R+2 | P1 | Real downloads with licensed books |
| 11.4 Book categories with counts: Quran prints (5), Arabic Tafsir (82), Translations (160), Hadith, Causes of Revelation, Meanings of Words, Grammar (I'rab), Morphology (Sarf), Balaghah — preview: 🟡 same 9 categories, preview counts (12/18/42/24/6/9/7/5/4), sample shelf per category | Golden video §11. Books Library (1:04–1:10) | Partial | Wave 1–R+2 | P1 | Licensed catalogue; counts must come from the licensed manifest, never marketing numbers |

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| All Features Directory: Tayiba 16 doors + 144 grouped/searchable/status-filterable; 95 real / 49 labelled | VIDEO §12 | Live | Wave 1 | P1 | featureDoors regression test 16/16; 60/60 routes reachable |
| Me door in Tools→More (LookFeel reachable); Reciters screen doors in Audio/Books/Directory; Misbaha canonical tab fix | VIDEO §12 | Live | Wave 1 | P2 | — |
| 49 no-screen features stay absent from native production nav until working/licensed/reviewed | VIDEO §12 remaining gaps | Gated | R+1–R+4 | P1 | List in §2 door=labelled rows |
| Content depth gaps: athkar/Hisn, hadith explanations, books, reciters, languages, topics (preview counts labelled) | VIDEO §12 | Partial | R+1–R+2 | P1 | Licensed corpora §13 |


## 11. Consolidated functional & screen surfaces (docs/03 + docs/04)


### 11.1 docs/04 functional — 22 surfaces

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 1. Quran reading, scroll, filter, search | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 2. Audio, reciters, playlists | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3. Tafseer, translations, linguistics, mutashabihat | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4. Hifz, AI ASR, word marking | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5. Khatmah and wird | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6. Azkar, tasbih, custom, ruqyah, duas, loved ones | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7. Prayer, adhan, Fajr alarm, Qibla | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8. Tracker, qada, fasting, stats | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 9. Ramadan, Hijri, events | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 10. Daily ayah, editorial, widgets, watch | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 11. Calm | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 12. Learn, kids, Qaida | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 13. Hadith, 99 Names, seerah, library | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 14. Places: mosques and halal | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 15. Giving, zakat, sadaqa, ledger | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 16. AI guide and live scholar Q&A | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 17. Community circles | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 18. Share, cards, PDF | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 19. Offline, sync, accounts | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 20. Notifications and reminders centre | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 21. Localisation | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 22. Accessibility | docs/04 functional | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |


### 11.2 docs/03 screen — 56 surfaces

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| 0. Global chrome and rules (all screens) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 1. Onboarding and first run | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 1.1 Onboarding (slides + setup) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 1.2 Simple mode entry (new Muslim / child / elder presentation layer) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 2. Home | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 2.1 Home hierarchy (the first screen, seasonal) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 2.2 Today sheet | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3. Quran hub, index, readers | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.1 Quran hub | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.2 Index and edition picker | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.3 Unified reader — shared chrome (all modes) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.4 Mushaf page mode (line-by-line, spread, line focus) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.5 Flowing reader (translation, transliteration, tajweed) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.6 Scroll-to-read mode | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.7 Deck mode (one ayah at a time) [P] | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.8 Tadabbur mode | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.9 Ayah panel — actions, translation/tafseer, linguistics | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.10 Audio player, reciters, playlists | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 3.11 Share studio (image / text / video, visual Quran) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4. Hifz, AI recitation, khatmah/wird | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4.1 Memorise mode + word marking | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4.2 Hifz review queue, goals, analytics | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4.3 AI recitation coach + voice search | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 4.4 Khatmah engine + daily wird + group khatmah | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5. Dhikr, azkar, tasbih, duas | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.1 Dhikr hub | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.2 Istighfar/tasbih counter + Focus + walking/car modes | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.3 Phrase library + custom athkar builder | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.4 Adhkar sets (due-now, morning/evening, after salah, simplified counting) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.5 Hisn al-Muslim (132 chapters) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 5.6 Duas for moments, 40 Rabbana, ruqyah, loved-ones files | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6. Prayer, Qibla, tracker, Ramadan | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.1 Prayer hub + times/methods/provenance | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.2 Adhan, reminders, Fajr alarm, reminder centre | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.3 Qibla — compass / satellite map / globe / AR / blind | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.4 Tracker, qada, fasting, stats, forbidden periods | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.5 Ramadan mode | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 6.6 Hijri calendar, events, mosque mode | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7. Calm, Learn, kids, library | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7.1 Calm library | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7.2 Learn pathways + Academy + foundations | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7.3 Kids learning + Qaida Noorania (safeguarding-gated) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 7.4 99 Names, hadith, dreams (gated) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8. Places, giving, daily surfaces | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8.1 Mosques + halal places | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8.2 Giving — sadaqa hub, ledger, zakat | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8.3 Daily ayah, archive, widgets/watch/desk clock | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 8.4 Hajj/Umrah guide (gated), QuranTV (authorised only) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 9. AI guide, live Q&A, community | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 9.1 Athar Guide (AI assistant, retrieval-only) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 9.2 Live scholar Q&A (**gated**), circles, majlis | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 10. Me, settings, profile, premium, search | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 10.1 Me hub, profile, progress, family, legacy, journal | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 10.2 Settings (grouped, searchable) + Look & feel | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 10.3 Search everything (+ voice, Spotlight) | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |
| 11. Cross-screen verification | docs/03 screen | Partial | Wave 1–R+2 | P1 | Canonical status §2; ticket §12 |


## 12. Implementation ticket register — 268 tickets, 958 net points (docs/09 §11)

Decomposition of §§2–11, **not** additional features. Status = Planned unless the feature is already Live/Partial in §2 (ticket then = hardening/completion). Phase/points/priority copied from docs/09; acceptance criteria live in per-app docs.


### 12.1 11.1 ATH2 P0 fixes — 7 tickets, 26 points (Phase 0, pre-Ramadan, first) — 7 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| ATH2-001 Fix translucent-sheet wedge showing island through bottom sheets (5 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-002 Companion steps aside: never overlays controls, text or bottom nav (5 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-023 Fix broken Arabic shaping in cards, header and onboarding (5 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-024 Wedge root-cause fix: opaque sheets and paused 3D under sheets (3 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-025 Hub reachability: bottom tiles under nav, no scroll, invisible focus (2 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-026 Mushaf reader mechanics: crop, fullscreen trap, dead Back/Home, blank pages (5 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |
| ATH2-032 Mask Legacy passphrase field (security) (1 pts) | 11.1 ATH2 P0 fixes | Partial | 0 | P0 | Per-app doc acceptance |


### 12.2 11.2 ATH3 enhancements — 42 tickets, 140 points — 42 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| ATH3-001 Emerald v3 colour tokens and semantic theme variables (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-002 Reduce 20 themes to curated emerald theme set with migration (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-003 Original simple line-icon system replacing emoji tile icons (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-004 Icon usage, sizing and empty-state illustration rules (2 pts) | 11.2 ATH3 enhancements | Planned | 1 | P2 | Per-app doc acceptance |
| ATH3-005 Typography scale for UI, Arabic and Quran text (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-006 Opaque sheet, card and navigation component reskin (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-007 Counter, hub tile and chip component reskin (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-008 Motion, reduce-motion and companion safe-zone polish (2 pts) | 11.2 ATH3 enhancements | Planned | 1 | P2 | Per-app doc acceptance |
| ATH3-009 Quran reader scroll modes: continuous, page and ayah focus (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-010 Virtualised ayah list and reader performance budget (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-011 Reading position persistence and resume (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-012 Surah/juz/hizb/page jump picker with progress (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-013 Quran filter bar: translation, tafseer, tajweed, audio layers (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-014 Filter by bookmark, highlight, note and memorisation state (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-015 Instant Quran search with indexed results and highlighting (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-016 Search filters and recent/saved searches (2 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-017 Ayah action sheet consolidation (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P2 | Per-app doc acceptance |
| ATH3-018 Audio follow-along highlighting and repeat ranges (5 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-019 Simplified azkar home: Morning, Evening, After prayer, Sleep, Favourites (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-020 Azkar list screen with calm single-column cards (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-021 One-tap azkar counting with progress ring and undo (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-022 Azkar session completion, resume and daily record (2 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-023 Azkar reminders tied to Fajr and Asr/Maghrib (3 pts) | 11.2 ATH3 enhancements | Gated | 1 | P1 | Per-app doc acceptance |
| ATH3-024 Azkar data model and migration from 16 sets / 269 tracked items (5 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-025 Hisn al-Muslim simplified chapter browser (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-026 Custom dhikr creation in simplified flow (2 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-027 Niyyah-first session start and closing reflection (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P1 | Per-app doc acceptance |
| ATH3-028 Heart check-in replacing streak pressure (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P1 | Per-app doc acceptance |
| ATH3-029 Pause modes: travel, illness, cycle, grief, exams (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P1 | Per-app doc acceptance |
| ATH3-030 Ramadan front door: hub tile, Home line and search entries (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-031 Always-on fasting tracker with qada and sunnah fasts (5 pts) | 11.2 ATH3 enhancements | Planned | 2 | P1 | Per-app doc acceptance |
| ATH3-032 Khatmah planner with gentle re-planning (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-033 Dua list builder carried into last ten nights (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-034 Offline pack manager with sizes and storage honesty (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-035 Bookmarks, highlights and notes library (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-036 Word-by-word and root lookup from ayah sheet (5 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-037 Tajweed colour legend and rule explanations (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P2 | Per-app doc acceptance |
| ATH3-038 Gift-a-session with anonymous count-hidden cards (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P3 | Per-app doc acceptance |
| ATH3-039 Search and content index build pipeline (3 pts) | 11.2 ATH3 enhancements | Planned | 1 | P1 | Per-app doc acceptance |
| ATH3-040 RTL, accessibility and screenshot regression matrix (3 pts) | 11.2 ATH3 enhancements | Planned | 3 | P1 | Per-app doc acceptance |
| ATH3-041 Performance, bundle and Vercel deployment pre-flight (2 pts) | 11.2 ATH3 enhancements | Planned | 3 | P1 | Per-app doc acceptance |
| ATH3-042 Scholarly review badges, source labels and error-report path (3 pts) | 11.2 ATH3 enhancements | Planned | 2 | P1 | Per-app doc acceptance |


### 12.3 11.3 HZ-ATH (Huzur) — 18 tickets, 97 net points (full acceptance in app part) — 18 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| HZ-ATH-001 Home integration: prayer hero, due-now card, continue reading, tracker strip, calm row, quick actions, search indexing (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | Pre (shell) / R+1 | P1 | ATH2-025; ATH3-006; ATH3-030 |
| HZ-ATH-002 Worship tracker day model: prayer states, calendar edit, Home/Prayer controls (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | Pre (2-dev) / R+1 | P1 | ATH2-005; ATH3-022; ATH3-029 |
| HZ-ATH-003 Qada prayer ledger: estimate wizard, decrement/undo, history, pace planner (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+1 | P1 | HZ-ATH-002; scholarly copy review |
| HZ-ATH-004 Fasting ledger unification (Ramadan qada + sunnah + ATH3-031 states) (3 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+1 | P1 | ATH3-031; HZ-ATH-002 |
| HZ-ATH-005 Stats monthly/yearly: honest denominators, charts + table, export, count-hidden share (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+1 | P2 | HZ-ATH-002/003/004 |
| HZ-ATH-006 Scroll-to-read verse mode in unified reader chrome + goal card (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+2 | P2 | ATH3-009/010/011/013 |
| HZ-ATH-007 Ayah notes (delta over ATH3-035 library): editor, list/search, export opt-in (3 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+2 | P2 | ATH3-017; ATH3-035 |
| HZ-ATH-008 Word-follow timing depth (delta over ATH3-018): timing packs, Approximate label (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+2 | P2 | ATH3-018; HZ-ATH-009; timing licences |
| HZ-ATH-009 Catalogue pack framework: translations/reciters/calm packs, credits, sizes, storage honesty (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+2 | P1 | ATH3-034; licensing |
| HZ-ATH-010 Nearby mosques fix + enhance: retry/cache/list fallback, directions, sourced iqamah (3 pts) | 11.3 HZ-ATH (Huzur) | Planned | Pre | P1 | Location consent flow |
| HZ-ATH-011 AR Qibla camera: overlay, alignment states, privacy, capability fallback (8 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+3 | P2 | Qibla compass fixes; native shell preferred |
| HZ-ATH-012 Widgets + Live Activities + Dynamic Island (native shell) (8 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+3 | P1 | Native shell decision; ATH2-005 |
| HZ-ATH-013 Calm library: breathing patterns, meditation, sleep (expands Calm Now) (8 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+2 | P2 | HZ-ATH-009; content commission + review |
| HZ-ATH-014 AI assistant: retrieval corpus, citation validator, guardrails, eval harness (13 pts) | 11.3 HZ-ATH (Huzur) | Gated | R+4 | P2 | Corpus licences; scholarly gate; accounts |
| HZ-ATH-015 Premium paywall + entitlements + restore (free core protected, no ads) (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+4 | P2 | Accounts/sync real; store setup |
| HZ-ATH-016 Closed-app adhan + pre-alerts scheduling engine + capability honesty (5 pts) | 11.3 HZ-ATH (Huzur) | Planned | R+3 (engine earlier if shell lands) | P1 | ATH2-005; adhan licences; native shell |
| HZ-ATH-017 Daily verse/hadith/dua/Name offline rotation with sources (3 pts) | 11.3 HZ-ATH (Huzur) | Planned | Pre | P1 | ATH3-039; ATH3-042; content review |
| HZ-ATH-018 Integration QA: RTL/shaping/a11y/performance/native-web parity, iPad (3 pts) | 11.3 HZ-ATH (Huzur) | Planned | Each phase gate | P1 | ATH3-040 |


### 12.4 11.4 KH-ATH (Khatmah) — 16 tickets, 53 net points (full acceptance in app part) — 16 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| KH-ATH-001 Surface year-round khatmah: Quran tile above fold, Home wird/invitation card, Ramadan plan type surfaced, migrate Ramadan khatmah data (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | Pre-Ramadan swap-in | P1 | ATH2 hub reachability |
| KH-ATH-002 Khatmah engine core: duration + portion (pages/ayahs/minutes) plans, wird maths golden tests, plan creation sheet S3 (5 pts) | 11.4 KH-ATH (Khatmah) | Planned | Pre-Ramadan (2-dev) / R+1 | P1 | Unified position (doc 02) |
| KH-ATH-003 Wird session: reader wird mode, honest credit (dwell/audio/self-report), mark-done + undo, completion sheet (5 pts) | 11.4 KH-ATH (Khatmah) | Planned | Pre-Ramadan (2-dev) / R+1 | P1 | KH-ATH-002; honest-credit fix verified |
| KH-ATH-004 Mercy rules: missed-day sheet, extend/catch-up choices, excused days, pause/resume (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 (Ramadan subset in 001) | P1 | KH-ATH-002 |
| KH-ATH-005 Progress ring, calendar heatmap (aligned), honest stats + denominators, lifetime view (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P1 | KH-ATH-003; heatmap fix |
| KH-ATH-006 Wird reminders: fixed + prayer-relative anchors, done-cancels, copy set, scheduler honesty (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 (in-app); native with HZ-ATH-016 | P1 | Prayer engine (exists) |
| KH-ATH-007 Multiple khatmahs: list, primary switching, archive/history, rename (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P2 | KH-ATH-002 |
| KH-ATH-008 Group/family khatmah: juz slots, QR/link invite + update codes, organiser aggregate, dedication (5 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+2 | P2 | KH-ATH-007; majlis QR reuse |
| KH-ATH-009 Completion screen + dua al-khatm (sourced, reviewed) + start-again (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P1 | Scholarly review; KH-ATH-003 |
| KH-ATH-010 Mushaf wird polish: end-of-wird ribbon, juz-browse wird overlay, skeleton loading, licensing/source statement (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P2 | KH-ATH-003; ATH2 Mushaf fixes |
| KH-ATH-011 Athkar/sunnah reminder catalogue (Kahf Friday etc.), anchors, defaults, reviewed copy (2 pts) | 11.4 KH-ATH (Khatmah) | Planned | Pre-Ramadan swap-in | P1 | Scholarly review of catalogue |
| KH-ATH-012 Native widgets: 5 prayer types + 2 wird types, deep links, privacy defaults (8 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+3 (native shell) | P2 | HZ-ATH native shell |
| KH-ATH-013 Share wird cards: invitation/passage/completion, progress toggle default off (2 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+2 | P2 | Arabic shaping P0 fixed |
| KH-ATH-014 Onboarding khatmah card + pre-fill plan creation (2 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P2 | KH-ATH-002 |
| KH-ATH-015 Backup/export/delete for khatmah history; migration fixtures (2 pts) | 11.4 KH-ATH (Khatmah) | Planned | R+1 | P2 | Legacy passphrase P0 |
| KH-ATH-016 Khatmah QA: RTL/bidi screenshot suite EN/AR/UR, accessibility, scholarly/content sign-off, acceptance tests §7 (3 pts) | 11.4 KH-ATH (Khatmah) | Planned | Each phase gate | P1 | Reviewer named |


### 12.5 11.5 IM-ATH (iMuslim360) — 12 tickets, 33 net points (full acceptance in app part) — 12 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| IM-ATH-001 Satellite-map Qibla + bearing line + privacy disclosure (8 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+1 (MVP swap-in candidate, §7) | P1 | Per-app doc acceptance |
| IM-ATH-002 Special Fajr adhan: sound model, settings, copy (3 pts) | 11.5 IM-ATH (iMuslim360) | Planned | Pre-Ramadan swap-in | P1 | Per-app doc acceptance |
| IM-ATH-003 Mushaf page fidelity completion (delta over ATH2) (5 pts) | 11.5 IM-ATH (iMuslim360) | Planned | With ATH2/Phase 1 | P1 | Per-app doc acceptance |
| IM-ATH-004 Reciter catalogue integrity to 11+ licensed (3 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+2 | P2 | Per-app doc acceptance |
| IM-ATH-005 Widgets/Live Activities delta polish (in native shell) (2 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+3 | P2 | Per-app doc acceptance |
| IM-ATH-006 Localisation framework + tier badges + draft completion pipeline (8 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+1/R+2 | P1 | Per-app doc acceptance |
| IM-ATH-007 Support/donations screen, capped ethical design (3 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+2 | P2 | Per-app doc acceptance |
| IM-ATH-008 Dark-mode/night polish delta (3 pts) | 11.5 IM-ATH (iMuslim360) | Planned | With emerald Phase 1 | P2 | Per-app doc acceptance |
| IM-ATH-009 Install-size budget + storage manager (delta over HZ-ATH-009) (5 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+1 | P1 | Per-app doc acceptance |
| IM-ATH-010 Privacy verification + honest labelling (2 pts) | 11.5 IM-ATH (iMuslim360) | Planned | Pre-Ramadan swap-in | P1 | Per-app doc acceptance |
| IM-ATH-011 99 Names search/depth polish (1 pts) | 11.5 IM-ATH (iMuslim360) | Planned | R+2 | P3 | Per-app doc acceptance |
| IM-ATH-012 Integration QA (RTL/shaping/offline/reference values) (2 pts) | 11.5 IM-ATH (iMuslim360) | Planned | Per phase | P1 | Per-app doc acceptance |


### 12.6 11.6 AD-ATH (AyahDeck) — 10 tickets, 31 net points (full acceptance in app part) — 10 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| AD-ATH-001 Deck mode core: card UI, swipe/tap/keyboard nav, canonical position sync (8 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Position identical across deck/flowing/Mushaf; shaping QA pass; 60 fps swipe | P1 | Per-app doc acceptance |
| AD-ATH-002 Deck sources: continue, surah, juz, wird, favourites, search-results decks + picker (5 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Every source opens correct ayah set; hub scroll/reachability regression pass | P1 | Per-app doc acceptance |
| AD-ATH-003 Deck audio: per-ayah play, play-from-here, repeat counts, auto-advance listen mode, honest credit (5 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Listened vs read recorded distinctly; auto-advance off by default | P1 | Per-app doc acceptance |
| AD-ATH-004 Audio packs + storage manager + ≤60 MB install budget enforcement (3 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Sizes shown pre-download; delete frees space; budget CI check | P1 | Per-app doc acceptance |
| AD-ATH-005 Background/lock-screen media session, repeat ranges + gap, sleep timer (3 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Lock-screen controls correct on iOS/Android; adhan ducking setting honoured | P2 | Per-app doc acceptance |
| AD-ATH-006 Ethical reading reminders in KH-ATH centre (anchors, copy, snooze, cancel-on-open) (2 pts) | 11.6 AD-ATH (AyahDeck) | Planned | Pre-Ramadan swap-in candidate | P1 | No shame copy; max one per anchor; permission in context |
| AD-ATH-007 Learn pathways framework: pathway/lesson model, progress, review badges (5 pts) | 11.6 AD-ATH (AyahDeck) | Planned | R+2 | P2 | No lesson ships without source + review status; place kept |
| AD-ATH-008 Learn content sequencing: Read Arabic + Tajweed foundations from existing Qaida/18 rules (4 pts) | 11.6 AD-ATH (AyahDeck) | Planned | R+2 | P2 | Scholarly review sign-off recorded per lesson |
| AD-ATH-009 Simple home option (3-card elders/new-user home) + all-ages type audit (2 pts) | 11.6 AD-ATH (AyahDeck) | Planned | R+2 | P2 | Reversible; AA contrast; 180% type no truncation of Arabic |
| AD-ATH-010 Deck/Learn integration QA: RTL swipe, VoiceOver, offline, long-ayah, regression sweep (1 pts) | 11.6 AD-ATH (AyahDeck) | Planned | R+1 | P1 | Test matrix §10 passes; no overlay of nav/controls |


### 12.7 11.7 NH-ATH (NihAyet) — 13 tickets, 37 net points (full acceptance in app part) — 13 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| NH-ATH-001 Editorial pipeline: calendar tool, no-repeat/theme rules, provenance store, review workflow states (6 pts) | 11.7 NH-ATH (NihAyet) | Planned | Repeat within 24 mo hard-blocked; no item schedules without reviewer + sources | P1 | Per-app doc acceptance |
| NH-ATH-002 Daily Ayah Home card + detail (explanation/story/sources/badge/report) + morning notification + prayer pre-alert presets/privacy copy (5 pts) | 11.7 NH-ATH (NihAyet) | Planned | Identical content Home/notification/archive; shaping QA; offline 7-day cache | P1 | Per-app doc acceptance |
| NH-ATH-003 Past-days archive: list, month jump, search, filters, correction log (3 pts) | 11.7 NH-ATH (NihAyet) | Planned | Archive free/ungated; search by ref/keyword/theme; Hijri+Gregorian dates | P1 | Per-app doc acceptance |
| NH-ATH-004 Share image cards (3 templates, aspect ratios) + Friday Jumu'ah card/composer (4 pts) | 11.7 NH-ATH (NihAyet) | Planned | No user stats on any card; translator credit present; metadata stripped | P1 | Per-app doc acceptance |
| NH-ATH-005 Widget suite: daily (S/M/L), Lock Screen, favourite hourly rotation, prayer+ayah (6 pts) | 11.7 NH-ATH (NihAyet) | Planned | Stale-date honesty; deep links correct; shaping QA all sizes; no account | P1 | Per-app doc acceptance |
| NH-ATH-006 Weekly rhythm: Kahf Friday / Mulk Tuesday card, hub row, reader surface, completion (4 pts) | 11.7 NH-ATH (NihAyet) | Planned | RTL page turning; honest credit; virtue notes sourced/graded | P1 | Per-app doc acceptance |
| NH-ATH-007 Adhkar core-set surfacing + Fajr/Asr anchored reminders delta (3 pts) | 11.7 NH-ATH (NihAyet) | Gated | Kursi/Quls one tap at due time; references shown; ATH3 counting rules | P1 | Per-app doc acceptance |
| NH-ATH-008 Ney/oud/chime notification sounds: recording/licensing, per-type toggles, previews (2 pts) | 11.7 NH-ATH (NihAyet) | Planned | Sounds ≤4 s, gentle at Fajr, never over adhan, silent/Focus respected | P2 | Per-app doc acceptance |
| NH-ATH-009 AI drafting guardrails: draft-only pipeline, source-check, review badges, disclaimer, error-report queue (5 pts) | 11.7 NH-ATH (NihAyet) | Planned | Nothing AI-drafted publishes unreviewed; provenance visible; report loop works | P1 | Per-app doc acceptance |
| NH-ATH-010 Daily translation licensing integration: named translation, paraphrase labelling, TR/UR edition hooks (3 pts) | 11.7 NH-ATH (NihAyet) | Planned | Translator credited everywhere; paraphrase never labelled translation | P1 | Per-app doc acceptance |
| NH-ATH-011 Write-to-developer / report-error in-app loop, guest-first, consent-based diagnostics (2 pts) | 11.7 NH-ATH (NihAyet) | Planned | No account; diagnostics shown before send; content reports carry item ref | P2 | Per-app doc acceptance |
| NH-ATH-012 One-time Supporter cosmetics + capped honest tips + restore (3 pts) | 11.7 NH-ATH (NihAyet) | Planned | Nothing sacred gated; never zakat-labelled; restore works; no countdowns | P2 | Per-app doc acceptance |
| NH-ATH-013 Integration QA: editorial/widget/archive/privacy/accessibility matrix (2 pts) | 11.7 NH-ATH (NihAyet) | Planned | §10 matrix passes; privacy label matches behaviour; AA contrast, 180% type | P1 | Per-app doc acceptance |


### 12.8 11.8 IF-ATH (Ihsan Flow) — 13 tickets, 44 net points (full acceptance in app part) — 13 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| IF-ATH-001 Fajr alarm core: scheduling modes, sounds, snooze, pre-flight, platform-honest labelling (native-gated) (8 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+3 native (reminder slice earlier only inside cap, §7) | P1 | Per-app doc acceptance |
| IF-ATH-002 Wake-challenge suite: phrase/motion/maths + dhikr & ayah originals, equivalents, mercy days (5 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+3 | P1 | Per-app doc acceptance |
| IF-ATH-003 Sleep-side routine + private wake progress (no streak/share) (3 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+2 | P2 | Per-app doc acceptance |
| IF-ATH-004 Ramadan suhoor mode + last-ten-nights wake option (3 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 (ready before next Ramadan) | P1 | Per-app doc acceptance |
| IF-ATH-005 Sadaqa hub: directory, categories/filters, partner cards, external handoff (5 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 | P1 | Per-app doc acceptance |
| IF-ATH-006 Partner due-diligence workflow, verification log, disclosure & zakat-label governance (3 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 (gates 005 launch) | P1 | Per-app doc acceptance |
| IF-ATH-007 Giving ledger [P]: entries, receipts, multi-currency, export/delete, biometric lock (5 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 | P1 | Per-app doc acceptance |
| IF-ATH-008 Zakat record-payment + hawl reminder + private giving goals (3 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 | P2 | Per-app doc acceptance |
| IF-ATH-009 Moments duas door over Hisn, sourced + review badges (2 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+2 | P2 | Per-app doc acceptance |
| IF-ATH-010 Dhikr preset alignment + 99 Names paced path in Learn (1 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+2 | P2 | Per-app doc acceptance |
| IF-ATH-011 Central Asian language tiers (KK/KY/TG/UZ/AZ) in IM-ATH framework (5 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+2 | P2 | Per-app doc acceptance |
| IF-ATH-012 Privacy verification: no sensitive-info collection, giving/wake data on-device proof (2 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | R+1 | P1 | Per-app doc acceptance |
| IF-ATH-013 Acceptance/QA: alarm reliability matrix, challenge accessibility, giving-trust tests (3 pts) | 11.8 IF-ATH (Ihsan Flow) | Planned | With each phase | P1 | Per-app doc acceptance |


### 12.9 11.9 TT-ATH (Tarteel) — 20 tickets, 95 net points (full acceptance in app part) — 20 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| TT-ATH-001 ASR spike: engine options, model/data licensing memo, prototype alignment on sample passages, go/no-go report vs §11 thresholds (5 pts) | 11.9 TT-ATH (Tarteel) | Gated | R+1 | P1 | Per-app doc acceptance |
| TT-ATH-002 Privacy & consent engineering: per-mode consent, ephemeral audio pipeline, deletion/export, privacy centre (§6.9) (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P1 | Per-app doc acceptance |
| TT-ATH-003 ASR + forced-alignment engine integration (on-device preferred; cloud behind same interface), word states, resync, interruption handling (12 pts) | 11.9 TT-ATH (Tarteel) | Gated | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-004 Hidden/peeking session modes incl. manual no-mic mode, mask styles, reveal granularity (§6.1–6.2) (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P1 | Per-app doc acceptance |
| TT-ATH-005 Mistake detection + verdict banding + live/end-of-session correction review UI (§6.3), dispute flow (8 pts) | 11.9 TT-ATH (Tarteel) | Gated | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-006 Mistake detail sheet: recited-vs-correct, play-correct, focused retry, tajweed links (§6.4) (3 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-007 Historical mistake log + pattern detectors (repeat words, page-turn, fatigue) (§6.6) (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P2 | Per-app doc acceptance |
| TT-ATH-008 Spaced-repetition integration: flags/peeks → review queue, weak-ayah set generation, weekly gentle review (3 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P2 | Per-app doc acceptance |
| TT-ATH-009 Voice search: push-to-talk, fuzzy ayah matching, candidates UI, text parity (§6.7) (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+3 | P2 | Per-app doc acceptance |
| TT-ATH-010 Smart hifz goals on khatmah planner: types, honest load preview, mercy re-planning, templates (§6.5) (3 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P2 | Per-app doc acceptance |
| TT-ATH-011 Honest analytics: heatmap without streaks, strength/weak with evidence labels, definitions sheets (§6.6) (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+3 | P2 | Per-app doc acceptance |
| TT-ATH-012 Indo-Pak script: licensed source, layout, hide-markers, shaping QA, checking compatibility (§6.8) (8 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+3 | P2 | Per-app doc acceptance |
| TT-ATH-013 Follow-along/listening gap audit + fixes: background playback, word timing, free-tier guarantee (2 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P2 | Per-app doc acceptance |
| TT-ATH-014 Teacher sharing (opt-in, expiring, revocable) + safeguarding design; class mode excluded from v1 (5 pts) | 11.9 TT-ATH (Tarteel) | Gated | R+4 | P3 | Per-app doc acceptance |
| TT-ATH-015 Accessibility & contexts: deaf/HoH parity, speech-difference sensitivity, whisper profile, car safety mode (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-016 Scholarly/tajweed validation workflow: taxonomy + copy review, corpus annotation, dispute adjudication loop (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P1 | Per-app doc acceptance |
| TT-ATH-017 Offline fallback ladder + optional model download management, size budget enforcement (3 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-018 Accuracy test harness + consented evaluation corpus across accents/riwayat/whisper/noise; slice reporting (5 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+1 | P1 | Per-app doc acceptance |
| TT-ATH-019 Children safeguards: age gate, parental consent, on-device-only child profiles, compliance review (2 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P1 | Per-app doc acceptance |
| TT-ATH-020 Monetisation guardrails: free core implementation, allowance/tier config if approved, no-paywall regression tests (1 pts) | 11.9 TT-ATH (Tarteel) | Planned | R+2 | P1 | Per-app doc acceptance |


### 12.10 11.10 IB-ATH (Islambook) — 12 tickets, 42 net points (full acceptance in app part) — 12 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| IB-ATH-001 Dreams policy + scholarly gate, go/no-go memo (2 pts) | 11.10 IB-ATH (Islambook) | Gated | R+1 | P1 | Per-app doc acceptance |
| IB-ATH-002 Dream journal (encrypted, zero-network) + etiquette reader (4 pts) | 11.10 IB-ATH (Islambook) | Planned | R+2 | P2 | Per-app doc acceptance |
| IB-ATH-003 Reviewed symbol reference corpus + search + correction log (6 pts) | 11.10 IB-ATH (Islambook) | Planned | R+3 | P2 | Per-app doc acceptance |
| IB-ATH-004 Dreams safety: disclaimers, distress routing, minors, no-AI enforcement (2 pts) | 11.10 IB-ATH (Islambook) | Gated | R+2 | P1 | Per-app doc acceptance |
| IB-ATH-005 Halal data model, claim levels, sourcing + evidence queue (4 pts) | 11.10 IB-ATH (Islambook) | Planned | R+2 | P1 | Per-app doc acceptance |
| IB-ATH-006 Halal finder UI list/map, coverage honesty, location privacy (6 pts) | 11.10 IB-ATH (Islambook) | Planned | R+2 | P2 | Per-app doc acceptance |
| IB-ATH-007 Halal detail provenance + report/moderation (3 pts) | 11.10 IB-ATH (Islambook) | Planned | R+2 | P2 | Per-app doc acceptance |
| IB-ATH-008 Mosque detail delta: sourced iqamah/Jumu'ah/facilities (2 pts) | 11.10 IB-ATH (Islambook) | Planned | R+1 | P2 | Per-app doc acceptance |
| IB-ATH-009 Islamic events layer, difference labels, date honesty (4 pts) | 11.10 IB-ATH (Islambook) | Planned | R+1 | P2 | Per-app doc acceptance |
| IB-ATH-010 Events reminders + seasonal Home door (2 pts) | 11.10 IB-ATH (Islambook) | Planned | R+1 | P2 | Per-app doc acceptance |
| IB-ATH-011 Community circles + vetted doors, safeguarding (5 pts) | 11.10 IB-ATH (Islambook) | Gated | R+4 | P3 | Per-app doc acceptance |
| IB-ATH-012 Refusals/privacy QA: ads/tracking/background-location gates (2 pts) | 11.10 IB-ATH (Islambook) | Planned | R+1 | P1 | Per-app doc acceptance |


### 12.11 11.11 MA-ATH (Muslim App) — 16 tickets, 61 net points (full acceptance in app part) — 16 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| MA-ATH-001 Authority prayer provenance per city/method + travel/tz (4 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P1 | Per-app doc acceptance |
| MA-ATH-002 Adhan sound library maqam/country licensing/provenance (5 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+2 | P2 | Per-app doc acceptance |
| MA-ATH-003 Per-prayer sound/vibration/pre-adhan/sunrise settings (3 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P1 | Per-app doc acceptance |
| MA-ATH-004 30s vs full adhan alarm mode (native honesty) (4 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+3 | P1 | Per-app doc acceptance |
| MA-ATH-005 Apple Watch app + complications (8 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+3 | P2 | Per-app doc acceptance |
| MA-ATH-006 Watch sync/offline/haptics/QA (3 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+3 | P2 | Per-app doc acceptance |
| MA-ATH-007 3D globe Qibla + compass designs (5 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+2 | P2 | Per-app doc acceptance |
| MA-ATH-008 Offline Qibla map delta + privacy (2 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+2 | P2 | Per-app doc acceptance |
| MA-ATH-009 Athar Guide naming/guardrails delta (never AI Imam) (4 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+4 | P1 | Per-app doc acceptance |
| MA-ATH-010 Quran transliteration (scholarly) (4 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+2 | P2 | Per-app doc acceptance |
| MA-ATH-011 Azkar virtue/pronunciation/audio depth (5 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P2 | Per-app doc acceptance |
| MA-ATH-012 Jumu'ah eve rhythm (2 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P2 | Per-app doc acceptance |
| MA-ATH-013 Prayer Focus + desk clock (4 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+3 | P3 | Per-app doc acceptance |
| MA-ATH-014 Imsakiyah/Ramadan plan delta (3 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P1 | Per-app doc acceptance |
| MA-ATH-015 Numeral styles + guest→account migration (3 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+2 | P2 | Per-app doc acceptance |
| MA-ATH-016 Refusals/privacy QA leaderboard/ads/tracking/bg-location (2 pts) | 11.11 MA-ATH (Muslim App) | Planned | R+1 | P1 | Per-app doc acceptance |


### 12.12 11.12 QM-ATH (Quran Majeed) — 16 tickets, 57 net points (full acceptance in app part) — 16 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| QM-ATH-001 Catalogue licensing strategy, manifest governance, rights records (5 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P1 | Per-app doc acceptance |
| QM-ATH-002 Reciter catalogue scale pipeline + playlist/queue (4 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1/R+2 | P1 | Per-app doc acceptance |
| QM-ATH-003 Translation/tafsir/WBW catalogue scale by language (4 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1/R+2 | P1 | Per-app doc acceptance |
| QM-ATH-004 Hifz word marking + Progress + SR feed (5 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P1 | Per-app doc acceptance |
| QM-ATH-005 Customisable reader toolbar + More overflow (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P2 | Per-app doc acceptance |
| QM-ATH-006 Visual Quran studio + share-card engine reuse (5 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+2 | P2 | Per-app doc acceptance |
| QM-ATH-007 Academy curriculum platform over Learn pathways (5 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+2 | P1 | Per-app doc acceptance |
| QM-ATH-008 QuranTV / live Makkah-Madinah authorised streams (5 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+2 | P2 | Per-app doc acceptance |
| QM-ATH-009 Engagement time ethical redesign (private, honest) (2 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P2 | Per-app doc acceptance |
| QM-ATH-010 Sadqa gift pool + privacy invite via IF giving (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+2 | P2 | Per-app doc acceptance |
| QM-ATH-011 Quran font packs + page-view modes (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P2 | Per-app doc acceptance |
| QM-ATH-012 Touch Cloth optional reverence aid (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+3 | P3 | Per-app doc acceptance |
| QM-ATH-013 Journey doors redesign (no claim/streak/awards) (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P2 | Per-app doc acceptance |
| QM-ATH-014 Dua detail + My Duas lists (2 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P2 | Per-app doc acceptance |
| QM-ATH-015 Inflight prayer planner [P] (3 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+3 | P3 | Per-app doc acceptance |
| QM-ATH-016 Content-manifest QA golden suite (2 pts) | 11.12 QM-ATH (Quran Majeed) | Planned | R+1 | P1 | Per-app doc acceptance |


### 12.13 11.13 AK-ATH (Athkar) — 16 tickets, 44 net points (52 gross; full acceptance in app part) — 16 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| AK-ATH-001 Custom athkar data model + builder (5 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-002 Copy-and-edit canonical sets + diff/badging (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-003 Share/transfer My Athkar (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-004 Opt-in encrypted sync (5 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-005 Loved-ones dua files + reviewed templates (5 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-006 Ruqyah library + dua re-shelving (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-007 Greeting cards Eid/Ramadan/Jumu'ah (2 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-008 Booklet PDF + prayer timetable export (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-009 Alternate icons/backgrounds + Hijri honesty (2 pts) | 11.13 AK-ATH (Athkar) | Planned | R+3 | P3 | Per-app doc acceptance |
| AK-ATH-010 Rhythm reminders Duha/last-third/White Days/Friday/rawatib (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-011 Blind Qibla + accessibility audit (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| AK-ATH-012 Athkar Focus mode (2 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-013 Tadabbur merged with daily-ayah pipeline (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-014 My Day over tracker day model (3 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| AK-ATH-015 Widget designer + watch faces + TV (5 pts) | 11.13 AK-ATH (Athkar) | Planned | R+3 | P2 | Per-app doc acceptance |
| AK-ATH-016 Athkar audio speed/packs + storage delta (2 pts) | 11.13 AK-ATH (Athkar) | Planned | R+2 | P2 | Per-app doc acceptance |


### 12.14 11.14 GQ-ATH (Golden Quran) — 18 tickets, 68 net points (92 gross; full acceptance in app part) — 18 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| GQ-ATH-001 Edition/riwayah model + Qaloon + difference notes (8 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P1 | Per-app doc acceptance |
| GQ-ATH-002 Line-by-line rendering, spread, line focus (3 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-003 Topic colour-coding layer + taxonomy (3 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P2 | Per-app doc acceptance |
| GQ-ATH-004 Linguistic data model + word meanings/morphology (4 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-005 I'rab + rhetoric panel (5 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P1 | Per-app doc acceptance |
| GQ-ATH-006 Asbab + encyclopedia (gated) (4 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+3 | P2 | Per-app doc acceptance |
| GQ-ATH-007 Mutashabihat graph + comparison (6 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-008 Mutashabihat drills → spaced review (2 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P1 | Per-app doc acceptance |
| GQ-ATH-009 Share ayah video studio (3 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P2 | Per-app doc acceptance |
| GQ-ATH-010 Playlists + repeat ranges (2 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-011 Spotlight ayah search (2 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+3 | P2 | Per-app doc acceptance |
| GQ-ATH-012 Kids learning + safeguarding (5 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P1 | Per-app doc acceptance |
| GQ-ATH-013 Qaida Noorania pathway (3 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P1 | Per-app doc acceptance |
| GQ-ATH-014 Hajj/Umrah guide (gated) (5 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+3 | P2 | Per-app doc acceptance |
| GQ-ATH-015 Catalogue licensing ops + tiers (4 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-016 Ingestion/QA/manifest pipeline (4 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+1 | P1 | Per-app doc acceptance |
| GQ-ATH-017 Encyclopedia/tafsir offline search (3 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+2 | P2 | Per-app doc acceptance |
| GQ-ATH-018 Printable timetable + widget/Watch delta (2 pts) | 11.14 GQ-ATH (Golden Quran) | Planned | R+3 | P2 | Per-app doc acceptance |


### 12.15 11.15 DN-ATH (Deen) — 12 tickets, 39 net points (53 gross; full acceptance in app part) — 12 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| DN-ATH-001 Forbidden periods + prayer end-times engine/UI/explainers (5 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P1 | Per-app doc acceptance |
| DN-ATH-002 Bangla content tier (transliteration, licensed meanings, shaping QA) (8 pts) | 11.15 DN-ATH (Deen) | Planned | R+2 | P1 | Per-app doc acceptance |
| DN-ATH-003 Nurani edition pack in unified reader (5 pts) | 11.15 DN-ATH (Deen) | Planned | R+2 | P2 | Per-app doc acceptance |
| DN-ATH-004 Foundations curriculum (Pillars/Wudu/How to Pray/Rakats/Kalimas) (8 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P1 | Per-app doc acceptance |
| DN-ATH-005 E-library licensed catalogue/reader/progress/ops (8 pts) | 11.15 DN-ATH (Deen) | Planned | R+2 | P1 | Per-app doc acceptance |
| DN-ATH-006 Tasbih intention notes (private, encrypted) (2 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P2 | Per-app doc acceptance |
| DN-ATH-007 Daily hadith/dua into editorial calendar (2 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P2 | Per-app doc acceptance |
| DN-ATH-008 Circles safeguarding (forum refusal implemented) (2 pts) | 11.15 DN-ATH (Deen) | Planned | R+2 | P1 | Per-app doc acceptance |
| DN-ATH-009 Hadith grading/provenance display (5 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P1 | Per-app doc acceptance |
| DN-ATH-010 Widget prayer start/end + Hijri (3 pts) | 11.15 DN-ATH (Deen) | Planned | R+3 | P2 | Per-app doc acceptance |
| DN-ATH-011 99 virtues + Ayatul Kursi sourced content (3 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P2 | Per-app doc acceptance |
| DN-ATH-012 Data-not-collected verification + store-label gate (2 pts) | 11.15 DN-ATH (Deen) | Planned | R+1 | P1 | Per-app doc acceptance |


### 12.16 11.16 DA-ATH (Dua & Azkar) — 12 tickets, 34 net points (41 gross; full acceptance in app part) — 12 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| DA-ATH-001 After-salah sequenced set, prayer-aware (3 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| DA-ATH-002 40 Rabbana collection + card mode (3 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| DA-ATH-003 Missed-rakah guide, madhab-labelled (5 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+2 | P1 | Per-app doc acceptance |
| DA-ATH-004 Personal-dua versioning/snapshot/restore/export (5 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| DA-ATH-005 Counter size/accessibility settings (2 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P2 | Per-app doc acceptance |
| DA-ATH-006 Error reporting with evidence + correction log (5 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| DA-ATH-007 Authenticity audit + content-record build gate (5 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P1 | Per-app doc acceptance |
| DA-ATH-008 Sadaqah-jariyah sharing model + cards/booklet (2 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| DA-ATH-009 Bangla/Urdu fonts + translation QA (3 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| DA-ATH-010 Ruqyah completion + guardrails (3 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+2 | P2 | Per-app doc acceptance |
| DA-ATH-011 Reminder delta (bedtime anchor, excused mercy) (2 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+1 | P2 | Per-app doc acceptance |
| DA-ATH-012 Simple mode + tablet layout (3 pts) | 11.16 DA-ATH (Dua & Azkar) | Planned | R+2 | P2 | Per-app doc acceptance |


### 12.17 11.17 MM-ATH (Muslim Muna) — 15 tickets, 57 net points (71 gross; full acceptance in app part) — 15 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| MM-ATH-001 Live-scholar governance gate + go/no-go memo (3 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+1 | P1 | Per-app doc acceptance |
| MM-ATH-002 Scholar profiles/transparency (3 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+2 | P1 | Per-app doc acceptance |
| MM-ATH-003 Session scheduling/catalogue (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+2 | P1 | Per-app doc acceptance |
| MM-ATH-004 Live room audio-first streaming (8 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+3 | P1 | Per-app doc acceptance |
| MM-ATH-005 Moderated Q&A queue (5 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+3 | P1 | Per-app doc acceptance |
| MM-ATH-006 Safeguarding/moderation operations (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+2 | P1 | Per-app doc acceptance |
| MM-ATH-007 Archive/transcripts/sources/corrections (5 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+4 | P2 | Per-app doc acceptance |
| MM-ATH-008 Captions/interpretation/live accessibility (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+3 | P1 | Per-app doc acceptance |
| MM-ATH-009 Halal restaurant delta over IB-ATH (2 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+2 | P2 | Per-app doc acceptance |
| MM-ATH-010 Greeting-card delta over AK-ATH (2 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+2 | P2 | Per-app doc acceptance |
| MM-ATH-011 Muezzin/adhan library licensing (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+1 | P2 | Per-app doc acceptance |
| MM-ATH-012 Offline-readiness delta over IM-ATH (3 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+1 | P2 | Per-app doc acceptance |
| MM-ATH-013 Bahasa Indonesia depth tier (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+4 | P2 | Per-app doc acceptance |
| MM-ATH-014 Seerah/knowledge finite collections (4 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+1 | P2 | Per-app doc acceptance |
| MM-ATH-015 Refusals/maintenance QA gates (2 pts) | 11.17 MM-ATH (Muslim Muna) | Planned | R+1 | P1 | Per-app doc acceptance |


### 12.18 11.18 Programme total — 0 tickets

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|


**Ticket rows parsed: 268; points summed from table cells: 1,023 gross → 958 net** (65 pts of overlap absorbed per app part: KH 55→53, IM 45→33, AD 38→31, NH 48→37, IF 48→44, AK 52→44, DN 53→39, DA 41→34; docs/09 §11 arithmetic governs).


## 13. Licence & scholarly gates (release-blocking)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| KFQC/quran-ws SVG Mushaf artwork terms (604 pp.) | Tayiba checklist 8; VIDEO §12 | Gated | Wave 1 gate | P0 | Verify exact terms; attribution; not CC-claimed |
| KFGQPC Uthmanic Hafs font EULA | FONT-LICENCE.md; README | Gated | Wave 1 gate | P0 | Licence before release |
| Warsh/Qaloon/Nurani/Indo-Pak edition text & page images | Registry; docs/07 §2 | Gated | R+2 | P1 | Licensed sources; absent from production until licensed |
| Translations / tafsir / reciters / adhan / muezzin / calm audio catalogues | docs/07 §3; QM/GQ/MM deltas | Gated | R+1–R+2 waves | P1 | Per-item licence + manifest; counts from manifest only |
| Hadith grading per item; no blanket authenticity | docs/07 §4; Deen/Dua deltas | Gated | R+1 | P1 | Grader + source display |
| Azkar/Hisn/ruqyah/duas/dreams content gates | docs/07 §5 | Gated | R+1–R+3 | P1 | Named reviewer; dreams go/no-go memo |
| Fiqh-adjacent: prayer/fasting/zakat/Guide/missed-rakah/qada copy | docs/07 §6 | Gated | Wave 1–R+1 | P0 | Scholarly sign-off; madhab labelling |
| Daily-ayah editorial: licensed translation, sourced explanation/story, no-repeat calendar | NihAyet delta; docs/07 §7 | Gated | Wave 1 seed / R+1 scale | P1 | Review capacity; cut seed if unreviewed |
| Review badges, error-report + public correction log, sampling QA | docs/07 §8; Dua delta | Planned | Wave 1–R+1 | P1 | Reviewer identity — unanswered |
| Catalogue-count honesty (200/60/70 etc. never marketing) | docs/07 §9; Golden delta | Planned | All waves | P1 | Manifest QA ticket |
| OSM ODbL attribution (mosques/halal); map tiles/satellite terms | VIDEO 8.3; Tayiba | Gated | R+1 | P2 | Attribution in-app |
| ASR accuracy spike: accent/riwayah/whisper/children, confidence banding, false-positive mercy | Tarteel §3/§10 | Gated | R+1 spike → R+2 only if gates pass | P1 | Fail → 31-pt non-ASR subset; mic privacy engineering |
| AI Guide: retrieval-only, citation validator, eval harness, never fatwa/'AI Imam' | Huzur/Muslim App deltas | Gated | R+4 | P2 | Corpus licences + scholarly gate + accounts |
| Imam Live: scholar vetting, moderated queue, no DM, safeguarding, archive/corrections, incident drill | Muslim Muna delta | Gated | R+2–R+3, severable 36 pts | P2 | Decision 20; no Ramadan pilot |
| Kids/Qaida/Academy safeguarding; no child profiles/chat/analytics/voice without consent+on-device | Golden/QM deltas; docs/08 | Gated | R+2 | P1 | Safeguarding review |
| Giving: due diligence, zakat-eligibility gate, no commission/custody, external handoff | Ihsan Flow delta | Gated | R+1 | P1 | Partner vetting operations |
| Halal claim levels: certifier/date/scope provenance | Islambook/Muna deltas | Gated | R+2 | P2 | Data operations cost |
| Community circles: invite-only, vetted doors, moderation, no feed | Islambook/Deen deltas | Gated | R+4 | P3 | Moderation operations |
| Accounts/sync/backup/export/delete; guest→account migration | ATH-039; docs/06 | Planned | R+1–R+2 | P1 | Privacy defaults §14; Legacy passphrase P0 first |
| Store/platform: closed-app adhan/alarm/widgets capability honesty per OS | docs/08; Huzur §9 | Gated | R+3 | P1 | Entitlements proof; never promise undeliverable |


## 14. Refusals — will not build (QA-checkable, docs/08 §3)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Ads any form (banner/interstitial/rewarded/native/sponsored), esp. gating tafsir/daily content | All 15 apps | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Tracking identifiers/ad IDs/data-linked location/search/sensitive/purchases; third-party trackers in worship | Khatmah/iMuslim/AyahDeck/NihAyet/Ihsan/Islambook/Muslim App/Muna | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Background location; location history; sale/sharing of user data | Islambook/Athkar/Muslim App | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Streaks / streak-loss mechanics (prayer/wird/fasting/hifz/Fajr); streak shame copy | Golden/QM/Tarteel/Dua | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Leaderboards any kind (invite/milestone/family/country/public totals/vanity counters) | Muslim App/Golden | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Public worship-volume achievements; share cards showing counts/totals/sender identity | NihAyet/Athkar | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Weekly premium, dark paywalls, blurred sacred text, trial traps | AyahDeck/Huzur | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Premium-locking sacred content: tafsir/explanation, mistake correction, accessibility, export/delete, loved-ones duas, Ramadan/Friday sections | QM/Tarteel/Athkar/Muna | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Virtual currency ('golds'), VIP tiers, paid scholar priority/per-minute billing | Muslim Muna | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Four-figure donation tiers, pressure countdowns, opaque donation webviews, undisclosed commission, custody of charity funds | iMuslim/Ihsan | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Unreviewed own/machine translation of sacred content; AI dua as transmitted text | NihAyet/Dua | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Fatwa AI; 'AI Imam' naming/authority; AI-as-teacher/ijazah claims; unreviewed AI daily content | Muslim App/Tarteel/Huzur | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Blanket authenticity without per-hadith grading; weak narrations for virtue without grading | Deen/Dua | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Fortune-telling/unattributed/AI dream interpretation | Islambook | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Halal badges without certifier/date/scope; catalogue/language marketing vs manifest | Islambook/Golden/iMuslim | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Stale seasonal copy; fatwa/news feeds; unmoderated livestreams; private scholar DMs | Muslim Muna | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Unmoderated forums/public posting/public dua feeds; child profiles/chat/analytics; child voice without safeguards | Deen/Islambook/Tarteel | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Cloud retention/training on recitation audio; personal-dua text in analytics/training; gift recipient surveillance | Tarteel/Dua/QM | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| App-update pushes; guilt/countdown-pressure notifications | AyahDeck | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Shake/maths-only alarm dismissal without accessible equivalents | Ihsan Flow | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Promising adhan/alarm/widgets/Live Activities where platform cannot deliver | Athkar/Huzur | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Copied names/icons/artwork/page images/translations/tafseer/audio from any reviewed app | All | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |
| Bloated install as strategy (250–460MB reviewed); core ≤25MB, opt-in packs with sizes | All | Refused | Never | — | Release review searches build/listing/analytics/notifications; hit blocks release |


Monetisation that **is** allowed: free sacred core forever; Supporter/premium cosmetics + convenience only, capped ethical donations/tips, no ads (docs/08 §§1–2). Privacy defaults: data-not-collected ambition verified, on-device intentions/duas, permission-late, guest-first.


## 15. Implementation waves to Ramadan freeze & beyond (capacity-honest)

Freeze **5 Feb 2027** protects Ramadan correctness (prayer, fasting, khatmah, taraweeh, Laylat al-Qadr) over feature count. Any ticket threatening prayer-time/Arabic-shaping/honest-credit correctness is cut first. Ramadan ~8 Feb 2027 UAE, crescent-dependent (±1 day override prominent). **Neither 1 nor 2 developers can deliver all 166 base points, let alone 958, before Ramadan.**

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Wave 0 — P0 trust (first, both capacities) | ATH2 P0 7 tickets/26 pts: Legacy passphrase, Arabic shaping, wedge, companion, hub reachability, Mushaf trap | Partial | Wave 0 | P0 | Verify PR #1; shaping screenshot matrix |
| Wave 1 — 1 developer (≈65 pts total pre-freeze) | P0 26 + narrow Ramadan cut: ATH3 Phase-1 core subset (emerald/Golden tokens, scroll/filter core, simplified azkar core, Ramadan front door) + capped slice 10 pts IF approved (KH-001 3, KH-011 2, NH-002 seed 3 only if reviewed, IM-010 2) | Planned | Wave 1 → 5 Feb freeze | P0–P1 | Hisn translation + review badges likely post-Ramadan; keep draft labels visible |
| Wave 1 — 2 developers (≈130 pts total pre-freeze) | P0 + all ATH3 Phase 1 (emerald/Golden design, Quran scroll/filter, simplified Azkar) + capped slice 20 pts IF approved (10 above + KH-002/003 engine/wird 8 + IM-002 Fajr adhan 3, trim 1) | Planned | Wave 1 → 5 Feb freeze | P0–P1 | Hisn translation + badges can fit; displacement recorded |
| Capped slice discipline | 15 apps' individual swap-ins cumulate 18 pts (1 dev)/43–45+ (2 devs) = 28–33% of capacity — compete under ONE cap 10/20, fully displaced vs named ATH3 points | Planned | Wave 1 | P1 | UNAPPROVED — Mohammed decision; Ihsan/Tarteel/Islambook/Muslim App/QM/Athkar/Golden/Deen/Dua/Muna each allocated 0 pre-Ramadan |
| Wave 2 — freeze hardening (late Jan–5 Feb) | RTL regression, prayer reference values, crescent handling, offline, store/review fixes, licence verification, no new features | Planned | Wave 2 | P0 | Only P0 fixes after freeze |
| Ramadan live (Feb–Mar 2027) | Operate: prayer/fasting/khatmah/taraweeh correctness, content expiry, support; no ASR/live-Q&A pilots | Planned | Ramadan | P0 | Scholarly review parallel from Sprint 1 (long-lead) |
| R+1 post-Eid | Tracker/qada/fasting+stats, khatmah solo+group, daily-ayah scale+archive, giving trust, satellite Qibla, events, catalogue governance+word marking+toolbar, custom athkar+loved-ones+ruqyah+blind Qibla, Mushaf fidelity+linguistics+mutashabihat+playlists, forbidden bands+Foundations, after-salah+Rabbana+restore+correction log, muezzin+offline+seerah, ASR spike (30 pts) | Planned | R+1 | P1 | Per-app R+1 pts in docs/09 §10.3 |
| R+2 | Deck+Learn, scroll-to-read+word-follow+notes, calm library, moments duas+Central Asian/Bangla/Bahasa tiers, halal stack, adhan library+globe+transliteration, Visual Quran+Academy+live+gift pool, athkar sharing/cards/PDF/Focus/Tadabbur, Qaloon+topic+i'rab+share video+kids/Qaida, e-library, missed-rakah+simple mode, scholar profiles/scheduling (if approved), ASR engine only if spike passes (42 pts) | Planned/Gated | R+2 | P2 | Licences + review throughput |
| R+3 native shell | Widgets suite, Live Activities/Dynamic Island, closed-app adhan, true Fajr alarm+challenges, AR Qibla, Watch+complications+Prayer Focus/desk clock, widget designer/watch faces/TV/alternate icons, Spotlight, Hajj/Umrah, printable timetable, live room+moderated queue+captions, prayer end-time widgets | Planned/Gated | R+3 | P2 | Shell decision; nothing marketed before shell ships; incident drill before live |
| R+4 | Retrieval-only AI Guide, Supporter refinement, catalogue pack expansion, teacher sharing, community circles+vetted doors, session archive/transcripts+ Bahasa depth, reviewed dream reference (reviewer-bound) | Gated | R+4 | P3 | All §13 gates |
| Tarteel fail path | If ASR spike fails: ship 31-pt non-ASR subset (hidden/peeking/goals/analytics/Indo-Pak), revisit listening later | Gated | R+1 decision | P1 | Accuracy harness evidence |
| ATH2 non-P0 (102 pts) | Outside 958 as scoped; in-programme total 1,060 if Mohammed includes — re-cut sequencing | Planned | R+1–R+2 | P2 | Decision docs/12 |
| Blueprint enablement (270 pts, 8 phases) | Sequences the 958; Phases 0–2 + narrow Ramadan cut = pre-freeze candidate | Planned | Wave 0–R+1 | P1 | Not additive to 958 without re-baselining |


### 15.1 Sprint sketch (1-dev Ramadan-ready reorder, from sprint plan; 2-dev pulls forward Hisn/badges/heart-check-in/Calm/gift wording)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| Sprint 1 Trustworthy | Wedge, companion, dead-ends, number reconciliation, Hijri/labels, mic default; start scholarly review | Planned | Wave 0 | P0 | Reviewer named Sprint 1 or content ships labelled draft |
| Sprint 2 Prayer + soul of counting | Prayer methods/custom location, intention sheet on-device, language picker | Planned | Wave 1 | P0 | Dubai times match named method |
| Sprint 3 Ramadan core | Sacred-time Today, Ramadan shell/countdowns, fasting+excused+qada, pause modes | Planned | Wave 1 | P0 | 1 Ramadan simulation walkthrough |
| Sprint 4 Depth + hardening | Taraweeh/khatmah/Laylat al-Qadr, gift session, a11y, honest credit, buffer; freeze 5 Feb | Planned | Wave 1–2 | P0 | Full Ramadan day in Arabic RTL |


## 16. Open decisions & evidence gaps (locking unknowns)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| One developer or two? | docs/09/12; MEMORY | Planned | Before Wave 1 planning | P0 | Locks 65 vs 130 pts, Hisn/badges fit |
| Scholarly reviewer identity + editorial capacity | docs/07/12 | Gated | Sprint 1 | P0 | Locks daily-ayah/Hisn/badges/ruqyah/dreams |
| Approve capped slice 10/20 pts + named displacements? | docs/09 §10.2 | Planned | Wave 1 | P1 | Unapproved |
| Canonical shell: blueprint 5 tabs vs Golden-video Books/Audio/Alerts/Tools/Quran | Blueprint vs VIDEO §1 | Partial | Wave 1 | P0 | Mohammed confirm; Directory bridges both meanwhile |
| Launch design packs (5 recommended) + all-17 polish +8 pts? | docs/01/12 | Planned | Wave 1 | P2 | Unapproved recommendation |
| Stack: native Swift/Kotlin (directed) vs Expo recommendation (not approved) | MEMORY | Partial | Wave 1 | P1 | Native compile proof |
| Tier A Quran Majeed captures; Huzur screenshots/recording; other apps' captures | Capture checklists | Planned | R+1 | P2 | Replace [I]/[N] with observed |
| PR #1 ATH-01..05 verification + merge status | GitHub/Vercel notice | Partial | Wave 0 | P0 | No preview URL in notice |
| Live scholar Q&A go/no-go (Decision 20); dreams go/no-go; ASR spike verdict | MM/IB/TT deltas | Gated | R+1–R+2 | P2 | Governance memos |
| More apps coming — update master/registry/tickets per new app | Mohammed direction | Planned | Ongoing | P2 | Never claim final completeness |
| Vercel deployment storage / deploy pipeline health | MEMORY open item | Partial | Wave 1 | P2 | Owner action if blocked |


## 17. Acceptance & honesty rules (apply to every row)

| Feature | Source | Status in app | Phase/Wave | Priority | Dependencies |
|---|---|---|---|---|---|
| No 'all included / nothing missing' without coverage matrix + labelled placeholders/unlicensed/unverified | Alignment repair; VIDEO §12 | Planned | Every release | P0 | This plan + Directory status are the matrix |
| Counts (reciters/translations/tafsir/languages/athkar) from licensed manifest only | docs/07 §9 | Planned | Every release | P1 | Preview counts labelled preview |
| Verify live before declaring feature absent (Ramadan/zakat/prayer-methods lesson) | Deep audit correction | Planned | Every audit | P1 | Settings-burial check |
| Original equivalents: own branding/artwork/licensed content; behaviour+scope only from reviewed apps | All integration docs | Planned | Every release | P0 | §14 refusals QA |
| Muslim-user lens: Arabic/RTL, sourced content, modesty, Ramadan readiness, privacy, sincerity over numbers | Mohammed direction | Planned | Every release | P0 | Heart/pause/mercy rules in stats/tracker/khatmah |
| QA: RTL/shaping/a11y/offline/prayer-reference/native-web parity per phase gate | docs/10; per-app QA tickets | Planned | Each wave gate | P1 | Screenshot regression EN/AR/UR |



## 18. iMuslim360 website batch — detailed logic + mirror status (2026-12-15)

Scope directed by Mohammed from the iMuslim360 website feature set, mirrored as **original equivalents** (behaviour/scope only; no copied name-as-brand, artwork, translations, tafsir, i'rab, muezzin or recitation audio). This section is the detailed logic for the batch; §6.3/§12.5 keep the programme tickets (IM-ATH-001…012, 33 pts) and §2 the canonical 144 — **nothing here adds features or points**. Android status below = native Kotlin/Compose in `native/android/`, structurally verified 2026-12-15 (brace/route/symbol checks), **not compile- or device-verified** (no JDK/Android SDK on the build machine). iOS/RN mirrors are separate workstreams — verify before claiming parity.

### 18.1 All apps Mohammed shared — consolidated register (pointer + status)

| App / source | Lesson adopted | Delta in this product | Refused | Status / detail |
|---|---|---|---|---|
| ATHAR (Mohammed's app) | Prototype at 100% first; buried depth surfaced | Prayer methods, Mushaf readers, azkar, Ramadan, zakat — doors, not Settings burial | — | §2, §5; PR #1 fixes unverified |
| Huzur | Calm breadth, tracker/qada, widgets/AI table stakes | Tracker+qada+fasting ledgers, scroll-read, word-follow, AR Qibla (R+3) | Streaks/leaderboards, fatwa AI | §6.1; listings only, screenshots awaited |
| Khatmah | One promise: today's wird | Khatmah engine, wird maths, mercy missed-day rules, group juz slots | Tracking, public wird display default | §6.2; daily progress §18.7 |
| **iMuslim360** | All-in-one calm, Mushaf fidelity, Fajr adhan, satellite Qibla, 33 languages | **This batch §18.2–18.7** + satellite Qibla, localisation tiers, offline packs | Tracking, 310 MB bulk, donation tiers, unverified claims | §6.3, §12.5, **§18** |
| AyahDeck | One ayah at a time; Learn pathway | Deck mode, Learn layer, surah audio packs | Ads, weekly premium, tracking | §6.4 |
| NihAyet | One verse a day with sourced explanation | Daily-ayah editorial system, widgets, archive | Ads gating tafsir, unreviewed stories | §6.5 |
| Ihsan Flow | Fajr as habit; sadaqa door; guest-first | Fajr wake system, ethical sadaqa hub, giving ledger | Sensitive-data linkage, opaque donation webview | §6.6 |
| Tarteel | Verified hifz (ASR word-checking) | Spike-gated on-device ASR, hide/peek, mistake log → spaced review | Cloud mic by default, premium-gated correction, streaks | §6.7; gated |
| Islambook | Breadth/endurance, events, halal, belonging | Events layer, trust-first halal, invite circles; dreams gated | Ads/tracking/background location, AI dream interpretation | §6.8 |
| Muslim App | Precision/provenance, adhan library, Watch | Authority prayer provenance, licensed adhan library, Watch R+3 | Leaderboards, ads, "AI Imam" | §6.9 |
| Quran Majeed | Catalogue breadth, reader power, word marking | Catalogue waves, toolbar, Visual Quran, Academy, gift pool | Ads/upsells, premium-locked sacred learning | §6.10, §8; Tier A captures awaited |
| Athkar | User-authored wird, loved-ones duas, ruqyah shelved | Custom athkar, loved-ones files, rhythm reminders, blind Qibla | Paywalling sacred content, background location | §6.11 |
| Golden Quran | Mushaf as study desk; **main design** | Riwayat editions, linguistics/i'rab panel, mutashabihat, catalogues | 459 MB, streaks, catalogue-number marketing | §6.12, §5; book behaviour §10 |
| Deen | Basics + boundaries, best privacy label | Forbidden bands, end-times, Foundations, Bangla tier, e-library | Unmoderated forum, unreviewed basics | §6.13 |
| Dua & Azkar | Visible correction culture | After-salah set, Rabbana, correction log, simple mode | Unreviewed dua as transmitted text | §6.14 |
| Muslim Muna | Scholar access; offline breadth; muezzins | Governed live Q&A (gated), muezzin licensing, Bahasa tier | Ads, virtual currency, fatwa/news feed | §6.15; gated |
| Quran Tayiba export (Mohammed, 2026-12-15) | Exact printed Madinah page (SVG leaf) in Golden book | 604 SVG pages + ayah hit polygons + offline cache; product name Quran Tayiba | Substituting Hafs artwork for other riwayat | §7; licence verification open |

### 18.2 Reader one-touch font zoom — logic

| Aspect | Rule |
|---|---|
| Behaviour | A− / A+ in the reader itself (Mushaf toolbar; study-reader zoom row), **one tap = one step of 2sp**, applied immediately, no Settings trip, no slider drag required. Tapping the size label resets to the 28sp reference. Slider in Reader settings remains as the fine control. |
| Range / persistence | Clamped 18–44sp in `AppStore.setArabicFontSize`; persisted (`arabicFont`) and shared by Mushaf text leaf, study reader (all modes) and Memorise words, so zoom survives mode/edition switches and relaunch. |
| Printed-page honesty | The Madinah SVG leaf keeps exact printed proportions — font zoom does **not** reflow it; pinch/pan zooms that leaf. Caption in the study reader and toolbar semantics say so; never claim the printed page re-typesets. |
| States / edge | At clamp bounds further taps are no-ops (size label shows the bound); auto-fit on the text leaf may still shrink an overflowing page below the chosen size (existing rule) — chosen size is a scale around the reference, not a guarantee per page. RTL/justification unchanged at every step. |
| Acceptance | Tap A+ once → Arabic visibly steps up in study reader + text leaf, label % updates (size/28), relaunch keeps it, reset returns 28sp/100%; SVG leaf proportions unchanged, pinch still zooms. |
| Status | **Android: Partial→implemented (structural)** — `FontZoomRow` + Mushaf toolbar A−/A+ (`IMuslim360Mirror.kt`, `MushafReaderScreen.kt`, `QuranScreens.kt`). Device proof pending. |

### 18.3 Recitation follow-along ayah highlight — controls + logic

| Aspect | Rule |
|---|---|
| Controls | Prev ayah · Play/Pause (shows sounding ref) · Next ayah · Highlight: following/off · Repeat ayah: on/off — one bar in both readers, visible with the Mushaf bars / above the study-reader text. Toggles persist (`followAlongHighlight` default **on**, `repeatAyah` default off). |
| Playback logic | Play starts at the tapped/anchored ayah and queues to the end of the page (Mushaf) or surah (study reader). On each ayah completion: repeat-on → replay same ayah; else follow-on → advance to next ayah; else stop. Highlight = sounding ayah while follow is on (SVG leaf via `setHighlight`, text leaf span, study card gold wash + "▶ reciting"). |
| Page/surah boundary | Mushaf: last ayah of page → book turns itself (physical turn) and recitation resumes at the next leaf's first ayah once loaded (`pendingPagePlay`); page 604 end stops. Study reader: surah end stops (next-surah door stays manual — no silent surah hopping). |
| Interruptions | Tapping the sounding ayah pauses and clears the queue; Prev/Next jump and re-queue from there; manual page turn during playback does not cancel audio, and completion still follows from the sounding ref; sheet open does not stop recitation; leaving the reader releases the player. Audio fetch failure clears playing state — no stuck "playing" label. |
| Honesty | Highlight is ayah-level from per-ayah audio files, **not** word-level timing/ASR — never marketed as word-follow (that is the Tarteel spike, §6.7). Reciter = selected licensed edition; no copied audio. |
| Acceptance | Play page → highlight steps ayah-by-ayah in sync with completion, turns leaf at page end and continues; repeat loops one ayah; follow-off plays one ayah and stops; pause/prev/next behave; offline failure shows no false playing state. |
| Status | **Android: implemented (structural)** — queue in `MushafReaderScreen.playQueued`, surah advance in `QuranScreens.ReaderScreen`, shared `FollowAlongBar`. Sync/device proof pending. |

### 18.4 Ayah sheet — tafsir + i'rab on the same page — logic

| Aspect | Rule |
|---|---|
| Layout | One scrollable ayah sheet in both readers: Arabic + live translation first, actions (Listen/Bookmark/Copy/Share/Study/Playlist), then **Tafsir** section, then **I'rab — grammar & morphology** section, then Close. Same ayah, no navigation away to read commentary. |
| Tafsir section | Shows selected book (`tafsirName`, same catalogue as Study/Reader settings: Ibn Kathir abridged, as-Sa'di, al-Jalalayn, Ma'arif, al-Baghawi, Tadabbur reflections) with switcher chips persisted immediately; badge **"Licensed text pending"** and copy stating commentary opens with licensed text + source + review badge. **No generated/copied commentary meanwhile.** |
| I'rab section | Badge **"Licensed source pending"**; explains word-by-word parsing (case endings, roots, verb forms) joins from a licensed reviewed source, never machine-invented; door to Study desk; word marking (mastered/needs-work) is live today in Memorise for the exact ayah. |
| Licensing gate | Text appears per book/source only when licence + scholarly review land (§13); badge flips to source+reviewer+date. Catalogue counts from manifest only. |
| Acceptance | Tap any ayah (SVG polygon or text) → sheet shows translation + both labelled sections for that ref; switching tafsir book persists and reflects in Study/settings; no placeholder commentary text anywhere. |
| Status | **Android: implemented (structural)** — shared `AyahStudySections` in both sheets. Content itself **Planned** (licensed corpora). |

### 18.5 Prayer adhan by city + Qibla — doors + logic

| Aspect | Rule |
|---|---|
| Doors | Dashboard tiles (Prayer · Adhan · Qibla) and Tools rows (Prayer times card · Adhan by city · Qibla & Mosques), each subtitle naming the saved city; Prayer screen tiles unchanged. No door buried in Settings. |
| Adhan screen | Hero "Adhan · {city}"; today's Fajr/Sunrise/Dhuhr/Asr/Maghrib/Isha for saved city+method (Aladhan via `PrayerService.fetchDay`, place timezone, next prayer marked, Sunrise never "next"); per-prayer reminder switches persisted (`adhanReminder:<prayer>`, default on; Sunrise has none); muezzin voice list persisted (`adhanVoice`); special Fajr handling + Fajr alarm switch/challenges door; doors to change city/calculation and to Qibla from that city. |
| Honesty | Reminder switches save **preference**; closed-app adhan sounding is the R+3 native notification shell — copy says so, nothing claimed live before then. Offline: labelled unavailable + Retry, saved city/method/voice kept, no fallback times dressed as live. Voices original/licensed only. |
| Qibla | Existing compass/map/globe/blind screen (bearing+distance live with local fallback, labelled); doors now carry the city. Satellite-map bearing line remains IM-ATH-001 (R+1). |
| Acceptance | Change city → Dashboard/Tools subtitles, adhan times, next-prayer and Qibla all follow the same saved place; toggles/voice persist relaunch; offline state honest. |
| Status | **Android: implemented (structural)** — `PrayerScreens.AdhanScreen` rebuilt, Dashboard/Tools doors. Closed-app scheduling **Planned R+3**. |

### 18.6 Morning/evening azkar — doors + logic

| Aspect | Rule |
|---|---|
| Doors | Dashboard: due-now card (anchored to the place's prayer boundaries, Dubai-clock fallback only until times load and labelled by absence of "due now") **plus** explicit Morning azkar and Evening azkar tiles; Tools: both rows with counts/completion. Athkar hub and Dhikr doors unchanged. |
| Completion logic | Finishing a counted set records per-set completion (`azkarDone:<yyyy-MM-dd>-<set>` flag + legacy `azkarDoneKey`), so morning **and** evening can both show "Complete today ✓" the same day; completion is descriptive/mercy-framed, resets by date, no streak. |
| Content | Existing sourced Hisn sample sets with references + counters + exact resume; full verified set after scholarly review (labelled in-screen). Length choice 2/5/10 min respected on due card. |
| Acceptance | Complete morning set → morning tile/row ✓, evening still open; complete evening → both ✓; next day both reset; due card follows prayer boundaries of saved city. |
| Status | **Android: implemented (structural)** — doors + per-set flags (`AppStore.setAzkarDone`, `azkarDoneToday`). Full corpus **Partial** pending review. |

### 18.7 Hifz + khatmah daily progress — logic

| Aspect | Rule |
|---|---|
| Card | "Hifz & khatmah today" on Dashboard (Memorisation section) and Tools, shared component; doors: Hifz · Memorise/Review N due · Khatmah plan. Existing Khatmah ring card and Tools khatmah card remain. |
| Maths (real logs only) | Pages today = `readingLog[today]` distinct pages; wird target = ceil(604 / khatmahDays); wird bar = pages/target (full when wird marked done); khatmah % = khatmahPage/604; memorise due = passages whose spaced-review time (1/3/14-day) ≤ now; word marks mastered/needs-work counts. No invented progress, no streak/score/leaderboard. |
| States | No passages → invitation copy, not zero-shame; none due → "none due today"; wird complete → acceptance copy. Listening does not inflate pages (Decision 11 pending — recorded distinctly). |
| Acceptance | Open pages → pages-today and bar move; add passage → totals move, due after review interval; mark words → counts move; plan-length change re-targets wird. |
| Status | **Android: implemented (structural)** — `dailyWorshipProgress` + `HifzKhatmahDailyCard`. ASR-verified hifz remains Tarteel-gated. |

### 18.8 Batch files (Android) + verification

New `screens/IMuslim360Mirror.kt` (shared zoom/follow/study-sections/daily-progress); edited `MushafReaderScreen.kt`, `QuranScreens.kt`, `DashboardScreen.kt`, `GoldenScreens.kt` (Tools), `PrayerScreens.kt` (Adhan), `data/AppStore.kt` (per-set azkar flags), `service/Services.kt` (`fetchSurah` now stamps `surahNumber`). Verified structurally only: brace/paren balance, route keys exist in `AppRoot`, shared symbols defined once. **Not committed** (parent integrates), not compile/device-verified.

## 19. Dated schedule — waves to the 5 February 2027 freeze, owners, dependencies, decisions

Capacity truth unchanged: ≈65 pts (1 developer) / ≈130 pts (2 developers) from 15 Dec 2026 to freeze against the 958-pt programme; capped swap-in slice 10/20 pts **unapproved**. Dates below sequence the **pre-freeze cut only**; everything else is R+1…R+4 (§15). Owners are roles until Mohammed names people — "Developer(s)" count and "Scholarly reviewer" are the two locking unknowns (§16).

| Wave / dates (Asia/Dubai) | Scope (exit criteria) | Owner | Dependencies | Decision needed |
|---|---|---|---|---|
| **Wave 0 — 15–21 Dec 2026** | P0 trust fixes (ATH2 26 pts): Arabic shaping matrix, Mushaf trap, hub reachability; verify PR #1 ATH-01…05; iMuslim360 batch (§18) device-proof on Android+iOS; licence checks started (KFGQPC/QPC, SVG pages, reciters) | Developer(s); Ember (docs/preview); Mohammed (PR/device) | GitHub/Vercel access healthy; test devices; licence replies | **Dev count (1 or 2)**; reviewer named |
| **Wave 1a — 22 Dec 2026–4 Jan 2027** | Ramadan core I: prayer correctness per method/city (reference values), adhan-by-city + Qibla doors hardened, morning/evening azkar sets reviewed, khatmah wird engine + daily progress, reader zoom/follow-along hardened | Developer(s); Scholarly reviewer (azkar) | Wave 0 exit; prayer reference tables; reviewer capacity | Capped slice 10/20 approve + displacements |
| **Wave 1b — 5–18 Jan 2027** | Ramadan core II: fasting/Ramadan mode surfaced, taraweeh/khatmah Ramadan plan, daily ayah seed (reviewed), emerald/Golden tokens, Quran scroll/filter, simplified azkar listing; tafsir/i'rab **only if** a licensed book lands (else labelled pending ships) | Developer(s); Reviewer (daily ayah/Hisn); Licensing owner | Content licences; editorial capacity; design-pack launch set | Launch packs (5 recommended); shell/tabs confirm |
| **Wave 1c — 19 Jan–1 Feb 2027** | Hardening: RTL/shaping/a11y/offline QA (§10), prayer/Qibla reference re-check, store listing honesty (counts from manifest), crash/perf budgets, crescent ±1-day override prominent | Developer(s); Ember (QA matrix) | Feature-complete cut frozen internally 19 Jan; no new features after | Go/no-go scope trims if behind |
| **Freeze — 2–5 Feb 2027** | **5 Feb freeze:** only P0 correctness fixes (prayer, fasting, Arabic, honest credit); release candidate; Ramadan ops rota | Mohammed (go/no-go); Developer(s) | Wave 1c exit; store review submitted in time | Release go/no-go |
| Ramadan ops — ~8 Feb–Mar 2027 (moon-sighting) | Operate: prayer/fasting/khatmah/taraweeh correctness, content expiry, support; no pilots (no ASR/live-Q&A launch) | Developer(s) on call; Reviewer | Freeze build live | — |
| R+1 post-Eid | Tracker/qada/stats, group khatmah, satellite Qibla (IM-ATH-001), localisation tiers, catalogue governance, tafsir/i'rab corpora as licensed | Developer(s); Licensing; Reviewer | Licences + review throughput | Giving/donations model |
| R+2 | Deck/Learn, word-follow timing, adhan library depth, Qaloon, topic/i'rab depth, e-library, simple mode | Developer(s) | R+1; licences | ASR spike verdict (Tarteel) |
| R+3 native shell | Widgets/Live Activities, **closed-app adhan + true Fajr alarm**, AR Qibla, Watch, TV | Developer(s) | Shell decision; entitlements | Native shell direction (Decision 5) |
| R+4 | Retrieval-only Guide, community circles, governed live Q&A, teacher sharing | Developer(s); Safeguarding owner | Governance gates §13 | Live Q&A go/no-go (Decision 20) |

**Decision log for this batch:** (a) font-zoom step/range and printed-leaf honesty — implemented as §18.2, Mohammed to confirm feel on device; (b) follow-along default on, repeat default off — confirm; (c) tafsir/i'rab ship labelled-pending until licensed — needs licensing owner + reviewer; (d) adhan reminder preferences now, sounding R+3 — needs shell decision; (e) listening counts toward wird — Decision 11 still open, default no. None of these block Wave 0; (c)/(d) block marketing claims, not the labelled UI.


---
*End of master plan. Companion docs: docs/09 (tickets), docs/07 (licensing), docs/08 (refusals), docs/13 (blueprint), docs/VIDEO-FEATURES.md (video audit + Directory), react-native/src/data/features.ts + featureDoors.ts (registry truth).*
