# ATHAR Golden — ATHAR (أثر) — 08. Monetisation, Privacy and Refusals

**Consolidated document set.** The 15 reviewed apps proposed at least four
business models between them — weekly premium subscriptions, tips-only, capped donations,
one-time supporter unlocks — alongside advertising, tracking, virtual currency and
paywalled explanation. This document fixes **one** model for the 958-point
ATHAR programme, lists what ATHAR refuses to import from any reviewed app, and sets the
privacy defaults that docs 06 (architecture) and 07 (content and scholarly QA) implement.
Where a single-app document proposed a different model, this document wins. The model below
is the unified recommendation for Mohammed's approval; price points marked as decisions are
not yet ratified and must not be marketed until they are.

**Tests.** Every monetisation and data decision must pass sincerity (protect ikhlas; never
feed showing off), presence (deepen worship, not taps) and mercy (honour illness, travel,
menses, grief and busy seasons; never punish them). A revenue feature that fails any test
does not ship, however finished it looks. Sacred content is never paywalled, ad-gated, or
labelled zakat unless a qualified scholarly process has determined eligibility (doc 07).

## 1. One model: free sacred core

**Free forever, for guests and account holders alike, online and offline:** Quran text in
every shipped riwayah/edition, all reader modes (Mushaf, flowing, tajweed, scroll, deck),
prayer times, adhan and reminders, Qibla, azkar and Hisn al-Muslim with translations,
duas and ruqyah library, khatmah and wird, daily ayah with its explanation and archive,
weekly Special surahs, tracker, qada and fasting ledgers, Ramadan mode, zakat calculator,
hadith library with grading, translations and tafseer in the catalogue, recitation audio,
hifz tools including mistake correction, custom athkar and loved-ones dua files, bookmarks
and notes, export and delete. No feature in this list may move behind a paywall, an ad, a
rewarded video, a sign-in wall or a "premium" tier in any later release; the entitlement
schema (doc 06 §3.1) has no field capable of gating them, so the promise is structural,
not merely editorial.

This is also the competitive position. Reviewed apps repeatedly charge at the moment of
devotion — explanation behind premium, a daily verse behind a weekly subscription,
correction of one's recitation behind a toll booth. ATHAR's answer is that the moment of
devotion is never the moment of sale: monetisation lives in Settings/Me, is encountered by
choice, and unlocks cosmetics and convenience only.

## 2. Supporter, premium, donations and tips — caps and rules

| Instrument | What it is | Caps and rules |
|---|---|---|
| **Capped tips / donations to ATHAR** | Voluntary contribution toward running costs; unlocks nothing | Suggested tiers AED 9.99 / 24.99 / 49.99 (decision: confirm currency/amounts); hard cap at the top tier — no four-figure tiers, no custom-amount escalation prompts; Settings/Me only, never on worship surfaces, never after a completed act of worship; no countdowns, streaks, matching-gift pressure or guilt copy; never labelled zakat or sadaqa; receipt states plainly that it funds ATHAR's operation |
| **One-time Supporter** (post-Eid) | Single purchase unlocking cosmetics/convenience only: additional themes within the curated set, notification/adhan sound packs beyond the free library, widget styles and designer options, app-icon variants, companion cosmetics | One-time, not a subscription; restore-purchases supported; works offline with grace; price is an open decision; nothing sacred, corrective or accessibility-related is ever a Supporter feature; free tier remains complete and dignified, never nagware |
| **Premium subscription** | **Not adopted.** No weekly, monthly or annual premium tier | Weekly pricing in particular is refused as predatory in a worship context; if a future cost structure ever forces reconsideration, it requires a new decision, must still exclude the sacred core, and must offer a one-time alternative — it cannot be introduced by an app update alone |
| **Sadaqa hub** | Directory of vetted charity partners with external handoff; separate from ATHAR revenue | No commission recommended (any future commission disclosed before handoff, in the same size type as the appeal); ATHAR never custodies funds, holds no wallet or balance, and uses no opaque in-app donation webview; partner vetting evidence and last-vetted date shown; zakat labelling only after scholarly eligibility process per appeal (doc 07 §6); giving ledger records the user's own giving, encrypted on-device |
| **Gift / engagement pool** | Optional aggregate reading-time gift concepts redesigned ethically | Aggregate-only, opt-in, rounded/delayed; no recipient surveillance, no per-person totals, no public counters, no conversion rate presented as religious merit |
| **Scholar access** | Live Q&A and archives (governance-gated, doc 07 §8) | Never sold by the minute or per question; no VIP tier, no priority-question upsell; if sessions need funding, it is through the capped supporter/tip model, disclosed as such |

**Copy and placement rules.** No paywall interstitials, no blurred-text teases of tafsir or
explanation, no "your trial ends" pressure, no price anchoring against crossed-out weekly
rates, no dark-pattern close buttons, no upsell in notifications, widgets, share cards or
Ramadan surfaces. Store listing pricing and in-app pricing are generated from the same
configuration and must match exactly. Refunds and restore follow store policy without
friction or retention scripts. Children's surfaces carry no purchase prompts at all.
Entitlement failure (store outage, expired grace) degrades cosmetics only — never data,
never worship tools, never previously created custom content.

## 2A. Placement, timing and worked examples

The caps above are necessary but not sufficient; *where* and *when* money is mentioned
matters as much as how much is asked. The following placement rules are testable in design
review and in the release checklist.

- **Never interrupt worship.** No purchase, tip, donation or upgrade prompt during counting,
  reading, listening, azkar, prayer countdown, suhoor/iftar, taraweeh entry, a live session,
  or immediately after completing any of them. Completion screens show gratitude and the
  next gentle step, not a price.
- **Never borrow religious urgency.** Ramadan, the last ten nights, Laylat al-Qadr, Jumu'ah,
  white days and moments of grief or illness must not be used as sales windows for ATHAR
  revenue. Sadaqa appeals for vetted partners may be surfaced seasonally in the Giving
  section because giving is itself the worship, but they carry no ATHAR commission, no
  countdown pressure and no implication that giving through ATHAR is superior to giving
  directly.
- **One door, clearly labelled.** Tips and Supporter live behind a single Me/Settings entry
  ("Support ATHAR") whose page explains, in plain language and before any price, what is
  free forever, what a tip does and does not do, that tips are not zakat or sadaqa, and how
  to restore purchases or request a refund. Prices appear only on that page and in store
  metadata.
- **No differential dignity.** Free users see no watermarks, blurred text, reduced Arabic
  quality, slower search, smaller counter, or withheld accessibility. Supporter cosmetics
  are additive decoration; their absence must never look like a penalty, and themes/sounds
  needed for night prayer, low vision or sensory comfort are free.
- **Honest accounting.** ATHAR publishes a simple annual statement of tip/Supporter income
  bands and what they funded (hosting, licences, review, development), without donor names
  or amounts per person. Sadaqa partner handoffs are reported only as "links followed" in
  aggregate, never as amounts ATHAR handled, because ATHAR handled none.

Worked examples. A user finishes morning azkar: the app shows completion quietly and
returns to Home — no tip prompt, however long since they last gave. A user opens daily
ayah explanation: full text, source and reviewer, free — no blur, no "premium" badge. A
user wants a new widget style: Settings → Support ATHAR explains the one-time Supporter
unlock, its price, restore and refund path, and that prayer/wird/ayah widgets themselves
are free. A user gives sadaqa: Giving → vetted partner shows registration evidence,
last-vetted date, commission disclosure (none), and an external handoff; afterwards the
user may record the gift in their encrypted ledger under their own categorisation. A user
asks a scholar a question in live Q&A: the moderated queue is free, anonymous and
unranked by payment; there is no paid priority lane to buy.

## 3. The refusals list — what ATHAR will not import

Consolidated from all 15 app reviews. Each refusal is a QA-checkable rule:
release review searches the build, listing, analytics schema and notification catalogue for
these patterns, and any hit blocks release until removed or explicitly re-decided by
Mohammed with the refusal struck through in this document — never silently.

**Advertising and tracking**
- Ads in any surface or form — banner, interstitial, rewarded, native, sponsored content —
  especially gating tafsir, explanation or daily content.
- Tracking identifiers, advertising IDs, data-linked collection (location, search history,
  sensitive information, purchases), third-party trackers in worship surfaces, and
  privacy-as-amanah marketing contradicted by store privacy labels.
- Background location collection; location history; sale or sharing of user data.

**Gamification and vanity**
- Streaks and streak-loss mechanics in any system (prayer, wird, fasting, hifz, Fajr).
- Leaderboards of any kind — invite leaderboards, milestone races, family/sibling rankings,
  country rankings, public totals, vanity profile or share counters.
- Achievements/milestones that display worship volume publicly; share cards showing the
  user's counts, totals or sender identity.

**Predatory monetisation**
- Weekly premium subscriptions, dark-pattern paywalls, blurred sacred text, trial traps.
- Four-figure donation tiers, escalating custom amounts, countdown/matching pressure.
- Virtual currency ("golds"), VIP tiers, paid priority access to scholars, per-minute or
  per-question scholar billing.
- Opaque in-app donation webviews, undisclosed commissions, ATHAR custody of charity funds.
- Paywalling tafsir/explanation, mistake correction, accessibility features, or export/delete.

**Unreviewed or mislabelled religion**
- Unreviewed "own translations", machine-translated sacred content, paraphrase presented as
  translation, AI-composed dua presented as transmitted text.
- Fatwa AI; naming any AI an imam or implying religious authority; AI-as-teacher or ijazah
  claims; unreviewed AI religious content on daily surfaces.
- Blanket authenticity claims without per-item hadith grading; weak narrations used for
  virtue claims without grading display.
- Unattributed or fortune-telling dream interpretation; generative-AI dream readings.
- Halal certification badges without certifier, date and scope; catalogue-parity or
  language-count marketing contradicted by the manifest and shipped metadata.
- Stale seasonal copy shipped unexpired; fatwa/news feeds; unmoderated livestreams or
  private scholar DMs.

**Community and safety harms**
- Unmoderated global forums and public posting; public dua feeds without moderation;
  children's voice processing without parental-consent and on-device safeguards; child
  profiles, chat or analytics.
- Cloud retention or training on user recitation audio; personal-dua text in analytics,
  training data or support tooling; recipient surveillance in gift features.

**Platform and copy dishonesty**
- App-update push notifications; guilt, streak-loss or countdown-pressure notifications.
- Shake/maths-only alarm dismissal without accessible equivalents.
- Promising closed-app adhan, alarms, widgets or Live Activities on platforms that cannot
  deliver them; reminder copy that implies alarm guarantees.
- Copied names, icons, artwork, page images, translations, tafseer or audio from any
  reviewed app; embedded third-party app surfaces that cannot meet shaping, accessibility,
  offline or licensing standards.
- Bloated install size as a strategy (reviewed apps reached 250–460 MB): core offline set
  ≤25 MB, everything else opt-in packs with sizes shown (doc 06 §5, §9).

## 4. Privacy defaults

Defaults are the product. A user who changes nothing gets the most private ATHAR; every
relaxation is explicit, informed, reversible and remembered.

| Area | Default |
|---|---|
| Account | None required; guest-first forever; sign-in offered only at moments of clear value |
| Analytics | **Off** until the allowlist schema (doc 06 §10) is implemented and published in a plain-language privacy page; then opt-out honoured instantly, no worship content, no identifiers, k-anonymity ≥100 |
| Location | On-device calculation only; permission requested in context with plain-language purpose; precise location never stored server-side or analysed; satellite tiles fetched only while the Qibla view is visible and disclosed; no background location, no history |
| Microphone / ASR | Off; "listen after greeting" off; plain-language explanation before any prompt; visible listening state, instant stop; on-device processing preferred; audio never retained or trained on; any cloud path explicit-consent with zero-retention disclosure |
| Camera (AR Qibla) | On-device only; frames never leave the device; permission in context |
| Counts and totals | Exact counts hidden by default on cards and shares; no public totals anywhere; aggregate counters opt-in, rounded and delayed |
| Intentions, journal, personal duas, loved-ones files | On-device only by default; encrypted sync only by opt-in class; export per-category opt-in; absent from analytics, logs, training and support tooling |
| Cycle / pause / fasting detail | On-device only by default; cycle never synced or analysed without explicit opt-in; excused states never displayed to family/circle members |
| Giving records | Encrypted on-device; ATHAR holds no payment credentials, wallet or balance |
| Notifications | Per-type opt-in with plain-language preview; pause modes quieten to at most one gentle weekly touch; quiet hours respected; no marketing or app-update pushes |
| Sharing | Share cards carry verse/greeting and source links only — no counts, no sender tracking, no recipient identity, no tracking links |
| Children | Parent-managed, no public profile/chat/analytics/purchase prompts; age-appropriate content; child-privacy law as launch gate |
| Data rights | One-tap export (guest, offline) and delete with receipt (primary ≤24 h, backups ≤30 days) without contacting support or explaining why |

Store privacy labels, the in-app privacy page and actual network behaviour must agree, and
agreement is tested: automated payload inspection in CI proves intentions, cycle/pause
data, journal, recordings and dua lists never leave the device by default (doc 06 §6, §10).
If a future feature cannot meet its default, the feature is redesigned or refused — the
default is not quietly weakened.

## 4A. Privacy by surface

Defaults (§4) apply differently per surface; the table below is the review checklist for
design, engineering and store-label accuracy. Any surface that cannot meet its row is
redesigned or refused (§3).

| Surface | What may leave the device | What must never leave / be shown |
|---|---|---|
| Home, counter, tracker, qada, fasting | Nothing by default; encrypted sync only if the user opted into an account | Counts, intentions, cycle/pause detail, public totals, streaks |
| Quran reader, deck, daily ayah, study | Pack/manifest fetches (no identifiers); error reports the user sends | Reading history as analytics, notes, word marks, mistake patterns |
| Azkar, duas, loved-ones files | Nothing by default | Personal dua text in analytics, training, support tools or shares |
| Prayer, Qibla, places | Place search the user typed; satellite tiles while visible, disclosed | Precise/background location, location history, masjid attendance |
| Audio, adhan, calm | Pack downloads with sizes shown | Listening history as a profile; recordings of the user |
| Hifz ASR, voice search, voice counting | Nothing on-device; cloud only with explicit consent, zero retention | Retained/training audio, children's voice without safeguards, correction paywall |
| Giving, zakat, tips, Supporter | Store billing for ATHAR revenue; external charity handoff | ATHAR custody of sadaqa, payment credentials in the ledger, zakat mislabelling |
| Majlis, group khatmah, circles, dua wall | Ephemeral aggregate/slot state; moderated anonymous text | Per-person counts, names by default, journal/cycle/location fields |
| Live Q&A, Guide/AI | Moderated anonymous questions; retrieval over reviewed packs | Private DMs, fatwa AI, "AI Imam" naming, per-question billing |
| Widgets, watch, notifications | On-device scheduling; minimal complication data | Worship totals on lock screen by default, marketing pushes, guilt copy |
| Share cards, exports, PDFs | Only what the user explicitly shares/exports | Counts, sender tracking, recipient identity, broken Arabic shaping |

Two cross-cutting rules follow. First, **consent is per purpose**: agreeing to sync is not
agreeing to analytics; enabling satellite Qibla is not agreeing to location history;
joining a majlis is not agreeing to a public profile. Each consent names what leaves the
device, to whom, for how long, and how to revoke it, in the user's language, before the
permission prompt. Second, **revocation is real**: turning off analytics, sync, a reminder
catalogue, a circle share or a scholar-session recording stops future collection/sharing
immediately, deletes what the retention rules (§5) allow, and is remembered across updates
without re-asking in a nag loop.

## 5. Data minimisation in practice

- **Collect by schema absence first:** fields that do not exist cannot leak. Circle payloads
  have no count/journal/cycle/location field; share payloads have no count field; analytics
  events have no free-text field; the server sync store holds ciphertext plus minimal
  routing metadata for private classes.
- **Purpose test:** every collected field or event names the decision it informs, its
  retention period and its deletion path, reviewed like content (doc 07). Sincerity review
  applies: if a metric would tempt the product toward public counts or streak pressure, the
  metric is refused.
- **Retention:** majlis and group-khatmah ephemera deleted on expiry (≤2 h sessions); dua
  requests expire at 7 days with their abuse-control token; tombstones purged after 90
  days; error reports retained for correction history without personal data; backups purged
  within 30 days of account deletion; ASR audio retention zero.
- **Third parties:** content CDN, store billing, authorised stream providers and vetted
  charity handoffs are the only external recipients, each disclosed; no advertising or
  analytics SDKs in worship surfaces; tile/place providers receive only what the visible
  request requires, disclosed in UI.
- **Security:** TLS 1.2+ and HSTS, encryption at rest, end-to-end encrypted sync for private
  classes, Argon2id-derived Legacy encryption with masked passphrase entry, least-privilege
  service accounts, managed secrets, dependency scanning, and penetration testing before
  Family Circle, dua wall or live Q&A launch (doc 06 §10).

## 5A. Governance, audit and change control

Monetisation and privacy promises decay unless change is governed. (1) **Refusals are
versioned:** removing or weakening any §3 refusal, §1 free-core item, §2 cap or §4 default
requires Mohammed's explicit decision recorded in this document with date and rationale;
an app update, store experiment or growth test cannot do it silently. (2) **Pre-release
audit:** each release searches build, listing, notifications, analytics schema and network
payloads against §3–§4A, verifies store privacy labels against observed traffic, and
records the result in the release checklist (redesign doc 11); Ramadan releases additionally
confirm no seasonal sales pressure and no stale seasonal copy. (3) **Complaint path:**
users can report a monetisation or privacy concern in-app without an account, with the same
severity triage as content errors (doc 07 §8) — a paywall appearing on sacred content or a
payload leaking worship data is S1. (4) **Partner governance:** sadaqa partners, stream
providers, place-data sources and scholar profiles are re-vetted on a stated cycle; lapsed
vetting removes the listing rather than leaving it stale. (5) **Metrics discipline:**
revenue and retention may be measured in aggregate to keep ATHAR sustainable, but no metric
may be defined over an individual's worship, and no experiment may A/B-test pressure copy,
paywall placement on worship surfaces, or privacy-default weakening.

## 6. Decisions and acceptance

Open decisions for Mohammed (master §12): ratify the one-model structure above; confirm tip
tiers/currency and the Supporter price; confirm no-commission sadaqa handoff; confirm
whether Giving is a Me section with a Ramadan Home door (recommended) or a sixth
destination. Until ratified, no price is marketed and no entitlement gates anything.

**Acceptance gate.** Sacred core demonstrably free for a guest in aeroplane mode; tips and
Supporter confined to Settings/Me with caps enforced in configuration; sadaqa handoff
external with vetting and commission disclosure; refusals checklist (§3) searched and clean
in build, listing, notifications and analytics schema; privacy defaults (§4) verified by
payload-inspection tests and store-label agreement; export/delete proven end-to-end. ATHAR
earns money the way it earns trust: openly, modestly, and never at the door of worship.


## Design-pack monetisation
Golden, Emerald Majeed, ATHAR Emerald, Deen Black and Night are free forever. Extra packs may be one-time Supporter cosmetics; never subscriptions for a colour, never sacred-content gating, never pack-exclusive religious features.
