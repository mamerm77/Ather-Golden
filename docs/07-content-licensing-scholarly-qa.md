# ATHAR (أثر) — 07. Content, Licensing and Scholarly QA

**Consolidated document set.** ATHAR integrates lessons from 15 reviewed apps
into one programme of 958 points. The recurring lesson is that breadth
without provenance is a liability: listings claiming 33–43 languages, 200 reciters, 60
translations, 70 tafseer, blanket "100% authentic" azkar, or a named scholar's endorsement
are marketing numbers until licences, editions, gradings and reviewers prove them. This
document is the governing assurance system for everything ATHAR puts in front of a Muslim
user as religion. Companion documents: 06 (data model and architecture) implements the
manifest, packs and badges specified here; 08 (monetisation, privacy and refusals) forbids
paywalling, ad-gating or mislabelling the content governed here.

**Stance.** Every item shows its source, its grading where applicable, and its review
status; draft content is visually distinct, never a footnote. Nothing is copied from any
reviewed app's branding, artwork, page images, translations, tafseer, audio or licensed
content; every asset is ATHAR-original or licensed with evidence on file. Where review
capacity lags, content ships draft-labelled or does not ship — the pipeline is never
compressed by skipping steps to meet a date, including Ramadan.

## 1. Inventory and the honesty baseline

Observed ATHAR breadth (live guest audit, 14 December 2026) and the assurance target for
each class. No number in this table is hard-coded in the app: counts derive from the signed
content manifest (doc 06 §5), and when content changes, labels, this inventory and the
changelog change together or the release is blocked.

| Content | Scale observed | Assurance today | Target state |
|---|---|---|---|
| Quran text / Mushaf | 114 surahs; Hafs/Warsh/Fahd page images; blank pages, cropped controls | Riwayah selector exists; page fidelity defective | §2 integrity manifest; faithful page or honest rename |
| Translations | 4 (labels elsewhere said 14) | Toggle works; provenance not surfaced | §3 licence + edition per translation |
| Tafseer | 13 books (card said 9) | Source-labelled tabs | §3 edition/abridgement/translator per book |
| Reciters / adhan voices | 10 reciters (labels said 4/8/10) | Audio not verified in audit | §3 recording rights + per-file integrity |
| Hadith | 36,512 claimed, 9–10 collections (labels disagree), "Book 0" anomaly | Draft notice; grading not surfaced | §4 grading + numbering integrity |
| Hisn al-Muslim | 132 chapters, Arabic vocalised; translation incomplete in English mode | Category counts sum correctly; Count loses translation/reference | §5 six-step translation workflow |
| Adhkar / phrases | 16 sets, 269 tracked; 10 istighfar variants with sources | Sourcing present; reviewer status absent | §5 source/grading/badge per item |
| Daily ayah / editorial | Partial ("Ayah for my heart") | No editorial system | §7 reviewed seed, archive, correction log |
| Ramadan / zakat | Full module buried; zakat nisab 85 g gold / 595 g silver, hawl, 2.5% | Maths verified; seasonal content unexercised | §6 scholarly review + test vectors |
| Guide / mosque facts / Names / roots | Scripted sourced Guide; 21 mosque models draft; 99 Names; 1,642 roots | "Not fatwa" boundary correct; facts draft | §6–§8 badges on 100% of cards |

New scope from the consolidated programme enters through the same gates: edition/riwayah
packs (Qaloon, Indo-Pak, Nurani, Bangla pronunciation), linguistic and encyclopedia data,
asbab al-nuzul, mutashabihat, e-library books and prophets' stories, foundations curriculum
(Wudu, rakats, Kalimas, Pillars), Hajj/Umrah guide, kids' Qaida, seerah collections,
ruqyah library, after-salah and 40 Rabbana collections, events layer, and scholar Q&A
archives. Each is **gated** in the ticket register where a named reviewer or licence is the
long-lead item; gated means omit until the gate clears, not ship and label later.

## 2. Quran text and riwayat

The Quran text is not "content" in the ordinary sense; an error here is the gravest defect
ATHAR can ship, and severity S1 in the error-report system (§8).

- **Canonical source per riwayah.** Hafs, Warsh and any further riwayah (Qaloon) or script
  edition (Indo-Pak, Nurani, Fahd) are separate canonical datasets, each obtained from a
  documented, reputable digital source with licence/terms on file, stored read-only in
  source control, and never hand-edited. Corrections arrive as a new source version with a
  diff review, not as a patch. Riwayah is never mixed silently: the active riwayah is
  labelled in the reader, difference notes are sourced, and switching editions preserves
  the canonical `surah:ayah` position (doc 06 §2.1).
- **Integrity manifest.** Per-surah and per-ayah SHA-256 checksums over a defined
  normalisation, total ayah count under a stated counting convention, bismillah handling
  stated explicitly per riwayah, sajdah markers, juz/hizb/ruku divisions and waqf marks —
  all as data with tests. CI verifies 114 surahs, contiguous ayah sequences with no gaps
  or duplicates, checksum equality, and byte-identity between canonical text and rendered
  text sampled across reader, search results, share cards, daily ayah and exports. Search
  indexes a normalised copy; display never uses it.
- **Mushaf rendering.** A faithful 15-line Madinah-style page requires a licensed Mushaf
  font with correct pagination metrics, ayah medallions and riwayah-correct text, or
  licensed page images with rights for web/PWA distribution and offline caching. Until one
  is secured and verified page-by-page (604-page checklist: no blank, clipped or
  misordered pages; surah titles never clipped; line-by-line rendering, spread and
  line-focus modes checked), the surface is renamed honestly ("Mushaf-style reader") and
  flowing text is primary. Blank pages without skeleton/retry are release-blocking.
- **Markup layers.** Tajweed colour markup is generated from reviewed rule annotations
  with an in-app legend naming each rule in Arabic and English; topic colour-coding is
  sourced, opt-in and never colour-alone; word-marking for hifz ships its legend and
  meanings in-app and is labelled self-assessment — users must never infer what green/red
  means, and no mark is presented as a teacher's or AI's verdict. Memorise mode hides
  Arabic *and* translation/transliteration per recall settings, with progressive reveal.
- **Fonts and shaping.** Arabic/Quran faces need web-embedding and subsetting rights in
  writing. Vocalisation completeness, hamza/alef forms and Hijri month names in full are
  proofread by a native-level Arabic proofreader as a distinct pass from translation;
  rendering QA verifies shaping in situ (no disconnected letters, floating harakat or
  letter-spaced Arabic; bidi isolates around numbers and references) in EN/AR/UR snapshots
  with native-reader sign-off. Broken shaping is a P0 trust defect, not polish.

## 3. Licensing pipeline: translations, tafseer, reciters, adhan

A beautiful unlicensed asset is a takedown risk and, for religious content, an amanah
failure. ATHAR maintains a **rights register** — one row per asset — reviewed before every
release and wired into the manifest so an unlicensed or expired asset cannot activate.

| Field | Requirement |
|---|---|
| Asset | Translation / tafseer book / reciter audio / adhan voice / Quran or UI font / edition / e-library book / course / imagery / kids' illustration / notification sound |
| Rights holder + licence | Named holder, licence type, territory, term/expiry, offline-caching, PWA/native distribution, modification/formatting and subsetting rights explicitly stated |
| Evidence | Signed agreement or licence text on file; "found on the internet", a listing claim, or another app's use is not evidence |
| Attribution | Exact attribution string shown in-app (About + per-item source line) |
| Review status | Scholarly/linguistic review state (§8) recorded beside the licence, not instead of it |
| Expiry alert | 90/30/7-day warnings; expired asset removed or renewed before expiry, never after |

Pipeline per asset: **identify** (exact edition/recording, not just title) → **verify
rights** (holder, scope, territory, term, offline and derivative rights) → **ingest**
(checksums; for audio, per-surah duration and fingerprint checks so no truncated or
mislabelled surah ships) → **review** (translation/tafseer provenance, abridgement status
— e.g. Ibn Kathir abridged by whom — translator credit; reciter identity and recording
source; adhan voice/muezzin and any maqam/country label sourced) → **publish** as a
versioned pack with manifest row, size and tier → **monitor** (expiry, corrections,
takedown contact). Catalogue growth toward reviewed-app scale (dozens of translations,
tafseer and reciters; 30+ adhan voices) proceeds in licence-first waves; outreach is
non-build lead-time work that may start before Ramadan, but no count is marketed before
its wave is licensed, reviewed and in the manifest. Where rights cannot be secured, the
asset is replaced with a licensed or original alternative — breadth never justifies
infringement, and notification sounds (ney/oud/chime class) are original recordings.
QuranTV/live streams require authorised-stream evidence; ATHAR does not re-host or record
streams it does not hold rights to. Academy/e-library content is licensed or original
curriculum with named authors/teachers; kids' content additionally passes safeguarding and
age-appropriateness review.

## 4. Hadith grading and scale honesty

36,512 claimed hadith is a large surface for error; the library earns trust item by item.

- **Per-hadith metadata:** collection, book (real names/numbers — "Book 0" is a data
  defect with a regression test), number in a stated numbering scheme, Arabic text,
  translation with translator credit, narrator-chain display rules applied consistently,
  and **grading** (sahih / hasan / da'if / other) with the grader named where gradings
  differ ("graded sahih by al-Albani; see note") rather than an unattributed verdict.
  Where scholars differ, ATHAR shows the difference respectfully instead of picking
  silently. Blanket claims ("100% authentic", "all sahih") are refused (doc 08).
- **Collection integrity:** per-collection counts derived from data and reconciled against
  the claimed total; the 9-vs-10 collections disagreement is resolved by the manifest, and
  the public total is whatever the data proves — if the verified total is lower than
  36,512, the label changes. Duplicates across collections are cross-referenced.
- **Use rules:** 100% review of hadith surfaced on daily surfaces (daily hadith, phrase
  library, gift cards, feeling→ayah pairings); weak or fabricated narrations are never
  used for virtue claims (fada'il) without explicit grading display; marketing never quotes
  a hadith the library grades weak without saying so; search results carry grading chips,
  grading filters are offered, and a user finds the grading before the share button.
- **Authenticity audit:** an initial audit pass over surfaced collections, with a published
  weak-hadith policy (retain-with-grading vs remove, by context) approved by the hadith
  reviewer; removals are changelogged, never silent.

## 5. Azkar, Hisn, ruqyah, duas and dreams gates

**Hisn al-Muslim workflow (per chapter, no step skippable):** (1) source text fixed from a
documented edition, chapter/du'a numbering mapped to that edition, repetitions and virtue
claims carrying hadith references; (2) translation by a qualified Arabic→target translator
(Urdu/Indonesian/Turkish/Bangla from Arabic, not via English), one published
transliteration scheme; (3) linguistic check by a second linguist (divine names/attributes
consistent; explanations bracketed, never presented as text); (4) scholarly review
(references verified, virtue-claim grading checked, disputed authenticity labelled);
(5) proofread in situ in EN/AR/UR with RTL snapshots — count mode retains translation and
reference and announces the actual phrase; (6) publish as a versioned pack, badge flipping
Draft → Reviewed with reviewer attribution. Throughput: 132 chapters ≈ 270+ adhkar; at
6–10 reviewed adhkar/day, full English Hisn is a 4–7 week pipeline, published
chapter-by-chapter (morning/evening, sleep, prayer, anxiety, travel first) with partial
coverage labelled per chapter. Whether Hisn translation fits before Ramadan depends on
developer count and reviewer availability; if it does not, Arabic-only is labelled honestly
rather than machine-translated — sacred content is never machine-translated.

The same pipeline governs the 16 adhkar sets / 269 tracked adhkar, after-salah sequenced
set, 40 Rabbana collection (reviewer-curated), duas for life moments, loved-ones dua
templates, and the 99 Names (enumeration source stated honestly, meanings and dua examples
reviewed, Quranic occurrences verified). Every item shows Arabic, transliteration,
translation, source, grading/review badge, and prescribed vs suggested counts.
**Ruqyah** is a sourced library with care framing: texts with references and grading,
guidance to seek qualified help and medical care where relevant, no diagnosis, no
guaranteed-cure claims, no paid ruqyah services. **Dreams** are gated: etiquette, a private
journal, and reviewed reference only — never AI interpretation, fortune-telling, or
unattributed dream dictionaries presented as knowledge; if the gate (named reviewer,
safeguarding copy) cannot clear, the feature is excluded. Personal and custom duas are the
user's own words: versioned with snapshot/restore, never presented as transmitted text,
never used in analytics, training or support tooling. AI-composed dua presented as
transmitted text is refused outright (doc 08).

## 6. Fiqh-adjacent content: prayer, fasting, zakat, Guide

- **Prayer explanations:** method angles, Asr schools, high-latitude rules, forbidden
  periods and end-times, iqamah, missed-rakah make-up guidance, witr/qunut/travel/fasting
  adjustments — each sourced, madhab-labelled where positions differ (Hanafi/Maliki/
  Shafi'i/Hanbali/prefer-not-to-say), with a compare view for learning and transparent,
  changeable defaults. Authority-verified timetable claims name the authority; ATHAR
  computation is labelled as computation.
- **Zakat:** arithmetic was verified in audit; remaining assurance is edge cases —
  jewellery positions by madhab, trade goods, debts owed/to you, pensions/shares guidance
  boundaries, nisab price source and date display, rounding rules — with a test-vector
  suite (≥40 worked examples: below-nisab, mixed gold/silver, debt-offset,
  hawl-incomplete) in CI. Every result shows method, nisab basis, prices used and "confirm
  with a scholar": an estimate, never a fatwa. Sadaqa appeals are labelled zakat only after
  a qualified scholarly eligibility process for that appeal (doc 08).
- **Ramadan and fasting:** excused-day/qada copy mercy-checked in EN/AR/UR (excused is
  never failure; cycle/illness/travel fiqh-accurate and gentle), Laylat al-Qadr duas sourced
  with grading, khatmah pacing arithmetic tested (missed days, 29- vs 30-day months),
  crescent ±1-day adjustment explained with moon-sighting transparency, suhoor/iftar tied
  to the named prayer method with fixtures, seasonal copy carrying expiry dates so stale
  Ramadan content cannot ship unexpired. Content is reviewed or draft-labelled before
  Sha'ban, with a freeze checklist and P0-only hotfix rule during the month; the team lives
  in forced-On Ramadan mode for at least two weeks before freeze.
- **Guide / AI assistant:** scripted and retrieval-only over reviewed packs, never
  generative fatwa and never named an imam; every answer carries sources, a "not a fatwa —
  ask a qualified scholar for your situation" boundary where rulings are touched, and a
  per-answer error-report action. Madhab-differing topics present the difference or direct
  to a scholar; personal rulings are refused. AI output is draft-only until scholarly
  review, and unreviewed AI religious content never reaches daily surfaces.
- **Copy theology review:** intention/gift/deceased-recipient wording, billion framing
  (optional, never a condition for forgiveness), aggregate-counter and dua-wall copy, and
  all notifications pass sincerity/presence/mercy tests with scholarly sign-off;
  dedicating-reward wording stays neutral with a respectful madhab-difference note.
  Mosque/halal facts, seerah/kids' stories, Root Galaxy morphology (1,642 roots) and
  feeling→ayah mappings are sourced per claim, draft-labelled where draft, sampled or
  100%-checked per §8.

## 7. Editorial workflow: daily ayah and finite collections

Daily ayah (merged NihAyet/Huzur system, built once), daily hadith/dua, weekly Special
surahs (Kahf Friday, Mulk), Islamic events with difference labels, seerah/knowledge finite
collections and greeting-card wording run as an editorial desk, not an algorithm:

1. **Commission** against a calendar (Hijri year, Ramadan, weekly rhythm) with source
   requirements per slot; a small fully reviewed Ramadan seed set precedes any scale-up —
   if scholarly review is not secured, the card is cut, never shipped unreviewed.
2. **Draft** from licensed meaning/translation plus sourced explanation or story entry;
   paraphrase is labelled paraphrase, never presented as translation.
3. **Review** by the named reviewer for the domain; grading checked for any hadith used;
   feeling→ayah mappings reviewed so comfort never becomes misquotation or a promise the
   text does not make.
4. **Publish** as dated editorial pack items with reviewer, review date and expiry where
   seasonal; past-days archive remains free with a visible correction log.
5. **Correct** through the error-report path (§8); corrections update the archive entry
   and changelog, and share cards already sent are not silently altered — the correction
   is public where the error was public.

Finite, completable collections are preferred over feeds: no fatwa/news feed, no infinite
scroll of religious content, no engagement-ranked ordering of sacred text.

## 8. Review badges, error reporting and sampling QA

**Badges on 100% of content cards**, plain language, identical meaning across languages:
**Reviewed** (source, grading where applicable, reviewer named person/body with
qualification, review date, content version; tapping shows "Why we show this" and full
provenance) · **In review / Draft** (visually distinct ribbon and muted styling stating
what is unverified; excluded from daily surfaces, gift cards and notifications) ·
**Source shown** for factual items (mosque/halal provenance with claim level and date).
Localisation tiers interact with badges: Tier 1 full UI + reviewed sacred content, Tier 2
full UI + licensed translation labelled by source, Tier 3 UI-only/draft badged in-app and
excluded from marketing counts; RTL QA per shipped language is a release gate, and a
language is "supported" only when UI, content, toasts and error states are all in it.

**Report-error** exists on every content card (ayah, hadith, du'a, tafseer excerpt, mosque
fact, Guide answer, zakat/Ramadan screen, scholar archive), capturing content id + pack
version automatically, category (text / translation / grading / reference / rendering /
other) and an optional note — no account required, no personal data demanded, guest
feedback loop included. Triage by a named content owner with scholarly escalation:

| Severity | Definition | Acknowledge | Fix target |
|---|---|---|---|
| S1 Critical | Quran text error; wrong prayer/fasting instruction; fabricated attribution | ≤24 h; banner/disable item if confirmed | Correction pack ≤72 h; changelog + in-app note |
| S2 Major | Mistranslation changing meaning; wrong grading/reference; zakat edge-case error | ≤3 days | Next pack, ≤14 days |
| S3 Minor | Typo, formatting, transliteration inconsistency | ≤7 days | Batched monthly pack |
| S4 Suggestion | Wording preference, feature idea | Logged, themed monthly | Roadmap |

Reporters who leave contact details hear the outcome; repeat S1/S2 in one pack triggers
full re-review of that pack; a public correction log is maintained permanently — silent
correction of religious text destroys trust, visible correction builds it. **Sampling QA**
pre-release: 100% for Quran text (checksum + human page checklist), daily-surface content,
Ramadan/zakat, gift/intention wording; ≥10% random sample (minimum 200 items) for hadith
translations/gradings per collection before its badge flips to Reviewed; ≥10% for tafseer
excerpts and Root Galaxy; mosque facts 100% source-checked or draft-labelled. Any S1 in a
sample means full review; S2 rate above 1% means expanded sample ×3 and a pipeline fix
before publish. Content packs use semantic versions with a user-readable changelog
("Hisn chapters 1–20: English translation reviewed; Bukhari book numbering corrected").

**Reviewer governance.** Reviewers are qualified for their domain (Quran/tafseer, hadith,
fiqh of prayer/fasting/zakat, Arabic language, tajweed teaching for coach tolerances,
child safeguarding for kids/live features), independent enough to say no, credited by name
or body with consent, and recorded per pack version (who, what, when, outcome). Madhab
plurality is handled by transparency: present the relied-upon position, note respected
difference where it affects practice, never disparage a school. Scholar profiles for live
Q&A show verified vs stated credentials and madhab/method transparency; session archives,
transcripts and answers pass human review with sources and corrections before publication.
Reviewer identity and capacity are the programme's long-lead unknowns and are sequenced
first (Ramadan/fasting/gift wording → phrases/adhkar/Hisn → prayer explanations → hadith
grading → tafseer editions → facts/roots/kids); until a reviewer is named for a domain,
that domain's new content remains draft or gated.

## 9. Catalogue-count honesty

Every count a user or store listing sees is derived from the manifest at build/publish
time and asserted in CI: reciters, translations, tafseer books, adhan voices, hadith
collections/books/total, Hisn chapters, adhkar sets/items, languages by tier, e-library
books, courses, places. Rules: (a) draft-tier and unlicensed items are excluded from
marketing counts and shown in-app only with draft badging; (b) "up to", competitor-parity
and catalogue-parity claims (200/60/70 class) are refused until the manifest proves them
for the user's language and tier; (c) a count that drops after audit (e.g. verified hadith
total below claim) is published at the lower number with a changelog entry; (d) store
listing copy, screenshots and in-app labels are generated from the same manifest snapshot
per release, so listing honesty cannot drift from shipped behaviour; (e) user-count,
rating and authenticity figures from reviewed listings are treated as claims, never copied
as ATHAR facts. Arithmetic consistency is a content-trust feature: percentages, averages,
page/verse credits and prayer times follow doc 06 §4, because in a religious app
inconsistent numbers read as unreliable religion.

**Acceptance gate.** Quran checksums green and Mushaf verified or honestly renamed; rights
register complete with no expired licences for shipped translations, tafseer, reciters,
adhan voices, editions and fonts; hadith grading displayed with reconciled counts and no
"Book 0"; Hisn translation progressing chapter-by-chapter through the six-step workflow or
honestly labelled; zakat vectors and Ramadan fixtures green with scholarly sign-off
recorded; badges on every card with draft visually distinct and excluded from daily
surfaces; editorial seed reviewed before daily-ayah scale-up; error-report triage meeting
SLAs in a pre-Ramadan drill; catalogue counts manifest-derived in app and listing. ATHAR
asks users to trust it with their worship; this plan is how that trust is earned, item by
item, in public.

**Sequencing note.** Review and licensing are lead-time work, not freeze-week work: reviewer
recruitment, rights outreach and the Hisn pipeline start immediately and publish
incrementally, while build points before the 5 February 2027 freeze stay inside the capped
slice (master §10). Content that misses its review gate for Ramadan is draft-labelled,
deferred to a post-Eid release train, or cut — the freeze protects correctness, and a
smaller reviewed catalogue is always preferred to a larger unreviewed one.

## iMuslim360 website batch gates (2026-12-15)
Tafsir and i'rab sections ship **labelled licensed-pending** with switchable book selection; commentary/parsing text appears per source only with licence + scholarly review + source/reviewer/date badge — never generated, scraped or copied from iMuslim360 or any app. Muezzin voices and recitation audio: original/licensed only; special Fajr adhan keeps gentle handling. Azkar sets remain sourced samples until the full Hisn set passes review. Adhan times carry source (Aladhan), city, timezone and "confirm with your local masjid"; reminder preferences must not be marketed as closed-app adhan until the R+3 shell sounds it. Catalogue counts (tafsirs/reciters/languages) from licensed manifest only.
