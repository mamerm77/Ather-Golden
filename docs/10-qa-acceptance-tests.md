# ATHAR Golden — QA and Acceptance Tests

## 14. Consolidated acceptance and QA

Per-ticket acceptance lives in the app parts and register; these cross-cutting gates apply to **every** release:

1. **Arabic/RTL gate:** shaping regression screenshots EN/AR/UR (header, onboarding, cards, reader, sheets); bidi numerals/fractions; reader locked RTL; directional icons mirror correctly.
2. **Prayer golden tests:** named methods with angles, Asr schools, high-latitude rules, Hijri adjustment, Dubai regression (Qibla 258.2°, 1,631 km), Ramadan suhoor/iftar derivation, crescent ±1 handling.
3. **Honest-credit tests:** opening ≠ reading; dwell/audio/self-report recorded distinctly; wird maths golden examples (e.g. 30-day khatmah = 4×21 + 26×20 pages of 604); tracker denominators honest.
4. **Mercy tests:** missed day → extend default, no escalation, no streak breakage anywhere; excused/pause states; alarm snooze without shame copy.
5. **Privacy network-absence tests:** no tracking endpoints; location never egresses (satellite tiles only while Qibla map visible + disclosure); giving ledger and counts produce zero network calls; analytics/exact-count defaults off.
6. **Content gates:** every translation/tafsir/explanation/story carries source + review badge state; AI drafts cannot publish; correction log works; report-error reaches a human queue.
7. **Accessibility:** 44dp targets, visible focus, screen-reader labels on icon-only controls, font scaling 75–180%, reduce-motion, challenge alternatives for alarm dismissal.
8. **Performance budgets:** cold start ≤1.2 s target, search ≤300 ms p95, 60 fps reader virtualisation, ≤60 MB install with offline packs on demand, 3D suspended under sheets/reader.
9. **Refusals audit:** grep/CI gates for ads SDKs, tracking identifiers, hard-coded catalogue counts, weekly-price product IDs, vanity counters.
10. **ASR/hifz gate (Tarteel scope):** per-slice accuracy (accent/riwayah/whisper/noise/car) with false-positive ceilings, tashkeel separately gated, dispute flow, ephemeral-audio network-absence audit, children safeguards; no slice ships on aggregate accuracy alone.
11. **Places/dreams gate (Islambook scope):** claim-level rendering + expiry downgrade fixtures, foreground-location manifest audit, journal zero-network audit, no-AI-interpretation gate, events difference-label fixtures (AT-IB-01…10, §9A).
12. **Precision/Watch gate (Muslim App scope):** prayer provenance fixtures per authority/method, travel/timezone regression (incl. Morocco/Canada-class rules), adhan licensing/provenance manifest, Watch offline sync + complication freshness, globe Qibla bearing golden tests, no-leaderboard/no-AI-Imam naming grep gates (AT-001.1–AT-016.1, §9B).
12b. **Catalogue/hifz gate (Quran Majeed scope):** licence-record coverage 100%, manifest counts = UI counts, pack checksum/resume/rollback, word-mark persistence/Progress reconciliation, toolbar order, Visual contrast/shaping, live authorisation/truthful state, engagement zero-credit + totals-unshareable + recipient-data-absence schema audit (§9C).
12c. **Personalisation gate (Athkar scope):** copy-edit diff/badging, import-preview + user-content labelling, loved-ones encryption/network-absence + template provenance, ruqyah source/care-framing grep gates, booklet shaping proof, rhythm computation golden tests, blind-Qibla eyes-closed + VoiceOver paths (AT-AK-01…08, §9D).
13. **Teaching/privacy gate (Deen scope):** prayer-window golden tests + explainer review badges, curriculum source/madhhab-difference fixtures, Bangla shaping goldens + metadata truthfulness, e-library licence-provenance gate, tasbih-note network/share absence, core data-not-collected audit, no-forum structural absence (§9F).
13b. **Authenticity/personal-dua gate (Dua & Azkar scope):** content-record completeness build gate, correction-log + status-code fixtures, personal-dua migration/rollback/restore/export tests, counter-state survival, per-font shaping (Uthmani/Indopak/Bangla/Nastaliq), madhab-guide labelling fixtures, personal-text network-absence audit (§9G).
13c. **Live-scholar gate (Muslim Muna scope):** vetting/safeguarding policy fixtures, moderated-queue redaction/anonymity tests, no-DM structural absence, incident-drill pass (pause/end/crisis/personal-data slip), caption quality labelling, archive transcript/correction workflow, streaming-SDK data audit, no-golds/VIP/ads/tracking CI gates, seasonal-copy expiry audit (AT-MM-01…16, §9H).
14. **Freeze gate (5 Feb 2027):** Ramadan correctness suite (fasting, taraweeh, khatmah, Laylat al-Qadr, Eid rollover) green before any capped-slice feature is declared done.

## 15. Master screenshot capture checklist

To replace [I]/[N] tags with observed fact from Mohammed's installed copies. Privacy-safe: plans screens only, signed-out profile only, **no payment receipts, cards, emails, account details, or personal totals**. Send in batches per app, say "done" at the end.

- **All apps:** home + each bottom tab; settings root; premium/plans screen; widgets on Home/Lock Screen; dark mode home + reader.
- **Huzur (identify variant):** tracker/qada screens, AR Qibla, calm/sleep player, scroll-to-read, AI assistant answer with sources, Live Activity.
- **Khatmah:** plan creation (duration + portion), wird reader, missed-day/catch-up flow, share card, widget types, Kahf reminder.
- **iMuslim360:** satellite Qibla, Fajr adhan setting, Mushaf page + controls, reciter/translation pickers, donation/support screen, language picker.
- **AyahDeck:** deck/card UI (critical — unexplained in listing), Learn home + lesson, audio player + repeat, reminder settings, paywall.
- **NihAyet:** daily ayah + explanation/story with sources, Special tab Kahf/Mulk, favourite widget, profile card, ad placement, sound settings.
- **Ihsan Flow:** wallet screens (critical — unexplained), Fajr alarm setup + challenge dismissal, sadaqa partner detail + webview handoff, milestones.
- **Islambook:** dreams search + one entry detail (attribution/disclaimer; **not your own dreams**), halal finder list/map + one detail (certification display) + report flow, mosque detail, events list/detail, ad placements, location prompt wording, language picker.
- **Muslim App:** prayer provenance/method screens, adhan sound picker + per-prayer settings, Watch app + complications, Qibla map/globe/compass designs, AI Imam answer with sources, azkar virtue/audio detail, Jumu'ah eve, Prayer Focus/desk clock, imsakiyah, leaderboard + premium tiers, location prompt wording.
- **Quran Majeed Tier A (awaited since 13 Dec):** Prayer tab, Word By Word + tap-word, Search results, Dua detail, Premium plans (prices only), AI Finds answer; plus Academy interior, QuranTV player, Playlist, Masjid/Halal maps, Inflight, Language picker, onboarding, signed-out profile, night mode. **No payment receipts/cards/emails/personal totals.**
- **Athkar:** My Athkar builder/editor + copy-set flow, share sheet, loved-ones list/person file (**dummy name only, no real names/photos**), ruqyah + player, greeting cards, booklet preview, timetable share, rhythm settings, blind Qibla, Focus, Tadabbur, My Day, widget designer, watch faces, paywall, storage page.
- **Tarteel:** hidden-verse session + peeking, live correction/mistake detail, goals, analytics/heatmap, voice search, Mushaf script settings (Madani/Indo-Pak), premium paywall, privacy/consent prompts. **No recordings of children, no personal recitation audio.**

- **Golden Quran gates:** edition-switch position, pagination boundaries, linguistic golden ayahs + source labels, mutashabihat accuracy, manifest-count derivation, kids safeguarding checklist, share-video shaping goldens.
- **Deen screenshots:** prayer forbidden periods + widget end-times, Quran Bangla pronunciation, hifz tracker, hadith detail grading, tasbih note, forum structure (no names/posts), e-library catalogue/reader, Kalimas, Wudu steps, rakats guide, Nurani page, language/settings, privacy screen.
- **Dua & Azkar screenshots:** chapter list, after-salah item, 40 Rabbana list + one dua, missed-rakah guide, ruqyah chapter, My Duas add form (**no personal dua text**), counter + counter-size setting, font list, reminder settings, restore-duas setting, audio player, tablet layout.
- **Muslim Muna screenshots:** Imam Live session list + one live room (**no faces/names of attendees, no private questions**), scholar profile, Q&A submission form, archive/transcript, news/fatwa feed structure, greeting cards, halal restaurant detail, muezzin picker, offline downloads, premium/golds/VIP screens (prices only), language picker, stale Ramadan copy if still shown.
- **Golden Quran screenshots:** edition picker, Mushaf geometry, topic legend, linguistic tabs, mutashabihat, share video, playlists, catalogue lists/sizes, Qaida/kids, Hajj rite, widgets/Spotlight, storage.


## Design-pack QA
Every pack: contrast report AA, Arabic shaping screenshots, RTL mirror, reader invariance, widget/Watch tint, switch persistence guest+account, fallback to Golden on invalid pack, no feature hidden by pack.

## iMuslim360 website batch acceptance (2026-12-15)
1. Font zoom: A+ steps Arabic up once per tap in study reader + Mushaf text leaf, % label updates, reset = 28sp, persists relaunch, clamps 18/44sp, SVG printed proportions unchanged (pinch zooms). 2. Follow-along: play page → highlight steps per ayah, leaf turns at page end and recitation resumes; repeat loops; follow-off stops after one; prev/next/pause exact; offline audio failure leaves no false playing state; no word-level claims. 3. Ayah sheet: any ayah → translation + labelled Tafsir (switcher persists) + I'rab sections same page; zero invented commentary. 4. Adhan/Qibla: city change propagates to Dashboard/Tools/Adhan/Qibla; next prayer correct in place timezone, Sunrise never next; reminder/voice persist; offline labelled + retry. 5. Azkar: morning and evening both completable same day, both ✓, reset next day, due card follows saved-city boundaries. 6. Daily progress: pages-today/wird bar/due reviews/word counts move only from real logs; no streak/score anywhere. Structural verification done 2026-12-15; device compile/run still required before any Live claim.
