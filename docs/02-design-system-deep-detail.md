# ATHAR Golden — 02 — ATHAR Design System, Deep Detail

**Consolidated document set · Prepared for Mohammed · Emerald v3 canonical**
**Scope:** the complete visual, typographic, component, motion, accessibility and RTL contract for ATHAR after merging the lessons of 15 reviewed apps (958 programme points). Companion: `03-screen-by-screen-design-spec.md`, which applies this system screen by screen. Sources reconciled here: ATHAR Master §§1–2, Emerald Design System v3 (`athar-enhancement-documents/04`), Design System v2 and Screen Redesign Specifications (`athar-redesign-documents/02–03`), and the design-relevant parts of the Golden Quran integration. Where v2 and v3 conflict, **v3 wins**; where the Master summary tokens differ in name from v3, v3 token names win and the Master values are treated as summary approximations. Where the Master calls the warm theme “Sand” and v3 calls it “Desert”, this document names the shipped warm theme **Golden Accent** (§11.3) and treats Desert/Sand as its ancestor token set; Ocean is retained as a defined-but-deferred token set (§11.5), not a fifth shipped theme, so the shipped count stays at the four Mohammed directed: emerald default, night, golden accent, plus prayer-time tint as a behaviour.

**Originality boundary.** ATHAR is an original app: its own name, أثر calligraphy, island, mosque, companions, artwork and icon set. Colour *families* (deep green header, pale mint cards, gold used sparingly; warm cream Mushaf paper with gold medallions) are pattern benchmarks Muslim users already read as “Quran app, calm, trustworthy”. No reviewed app's name, icon, medallion, calligraphy, page images, screenshots, copy, translations, tafsir, linguistic database, reciter audio or artwork is copied — see §12 for the Golden Quran line specifically.

**Design intent in one line:** *a calm place, not a dashboard — now in daylight.* Pale mint ground for daily reading, deep emerald reserved for headers and primary actions, cream reserved for scripture paper and opaque sheets, gold demoted to significance accent, one drawn line-icon family everywhere a list, tile or toolbar needs a glyph. The island and companions remain the emotional brand moments; they stop competing with every row of settings, and they never cover a control again.

**Muslim lens, applied throughout:** Arabic must shape correctly or not appear (§10, release blocker); worship surfaces must never be covered, translucent or ambiguous; colour must never be the only carrier of meaning (grading, draft/reviewed, tajweed, topic, prayer state, selected state); night use — suhoor, taraweeh, tahajjud — is a first-class appearance tested at minimum brightness, one-handed, half-asleep; mercy in absence — a missed prayer, broken streak or excused fast is neutral ink with a plain label, never red-shamed; sincerity — counts and worship totals are hidden by default on every shareable surface, gold celebrates milestones, it does not grade the user.

---

## 1. Token architecture

### 1.1 Three layers, one rule

| Layer | Example | Who may reference it |
|---|---|---|
| **Primitive** | `emerald.900 #064E3B`, `mint.050 #E6F4EA`, `gold.500 #C9A227` | Token files only |
| **Semantic** | `surface.header`, `text.primary`, `border.hairline`, `focus.ring` | Every component |
| **Component** | `button.primary.bg`, `chip.selected.bg`, `orb.fill.start` | That component only; must alias a semantic token |

**The rule:** components never contain raw hex, never branch on theme, and never reference a primitive directly. A theme is a complete re-mapping of the semantic layer (§11); if a component needs a new colour, it needs a new semantic token with a WCAG pairing (§3) in every shipped theme × appearance × prayer-tint state, or it does not ship. Token changes run the contrast CI (§3.3); a token edit that breaks a listed pairing fails the build, not a review comment.

### 1.2 Naming

`surface.*` grounds · `text.*` foregrounds · `border.*` hairlines/outlines · `icon.*` glyph colours · `state.*` semantic states (success/warning/error/info, selected, disabled, pressed) · `tajweed.*` rule colours · `topic.*` study tints · `chart.*` data series · `focus.ring`, `scrim`, `shadow.*`. State variants suffix the base: `surface.card`, `surface.card.pressed`, `surface.card.selected`. Night/tint values live in the theme file under the identical names.

### 1.3 Derived numbers are design tokens too

Catalogue counts (reciters, translations, tafseer books, Hisn chapters, roots), prayer times, wird portions, percentages and totals are rendered from one content manifest / one prayer engine / one ledger per domain. Hard-coded counts in UI copy are a defect class (audit: reciters shown as 4/8/10, translations 4/14). One percentage precision everywhere; correct plurals (“1 page today”); one numeral system per label (§4.4).

---

## 2. Colour — primitives and semantic mapping

### 2.1 Emerald Light (default) primitives

| Token | Hex | Role |
|---|---|---|
| `emerald.950` | `#04382B` | Deepest header edge, island shadow, night-adjacent surface |
| `emerald.900` | `#064E3B` | **Header band**, brand surface, selected nav ground |
| `emerald.800` | `#0B5D3B` | Header gradient end, pressed header control, accent text on mint |
| `emerald.700` | `#0B6B45` | Primary button pressed, selected segment ground |
| `emerald.600` | `#0E7A4A` | **Primary action**, progress fill, counter-orb base, focus ring |
| `emerald.500` | `#15965C` | Orb highlight, chart fill; white text large/bold only |
| `emerald.200` | `#A9DDBD` | Segmented track on emerald, header back-button fill, duotone icon fill |
| `mint.200` | `#CDE8D2` | Pressed mint card, selected row pressed |
| `mint.100` | `#DDEEDF` | Selected chip ground, success ground |
| `mint.050` | `#E6F4EA` | **Card / tile surface** (the pale mint card) |
| `mint.025` | `#F3F9F1` | **Page ground** behind mint cards |
| `cream.mushaf` | `#FBF3DC` | Mushaf/reader page only — warm paper, never UI chrome |
| `cream.100` | `#FBF7EE` | Sheet and dialog ground (opaque), raised warm card |
| `cream.200` | `#F7EEDC` | Inset well, reader page edge, Bismillah band |
| `cream.300` | `#EFE3CC` | Hairline on cream, disabled ground on cream |
| `gold.700` | `#755C08` | Gold **text** at small sizes on mint/cream |
| `gold.600` | `#9A7B14` | Gold text on cream where `gold.700` reads too brown (v2 value, AA-checked per use) |
| `gold.500` | `#C9A227` | Gold accent: numerals ≥20pt bold, milestone, logo detail, ayah-medallion ring |
| `gold.400` | `#E8A90C` | Celebration highlight, large shapes only, never text |
| `ink.900` | `#14231B` | Primary text on mint/page (green-black, softer than pure black) |
| `ink.mushaf` | `#1A1A14` | Quran body text on `cream.mushaf` |
| `sage.700` | `#3D5546` | Secondary text, descriptors, captions on mint/page |
| `sage.500` | `#6B8272` | Tertiary icons, disabled glyphs (non-text only) |
| `hairline` | `#D3E4D6` | Borders on mint/page (`#EFE3CC` on cream) |
| `white` | `#FFFFFF` | Text/icons on `emerald.800` and darker; raised card |

**Semantic mapping (Emerald Light):** `surface.page = mint.025` · `surface.card = mint.050` · `surface.cardRaised = white` · `surface.sheet = cream.100` · `surface.header = emerald.900` (gradient to `emerald.800`, vertical, subtle — one of only two gradients in the system, §2.5) · `surface.primary = emerald.600` · `surface.primary.pressed = emerald.700` · `surface.selected = mint.100` · `surface.pressed = mint.200` · `surface.mushaf = cream.mushaf` · `surface.inset = cream.200` · `text.primary = ink.900` · `text.secondary = sage.700` · `text.onEmerald = white` · `text.accent = emerald.800` · `text.numeral = gold.700` (small) / `gold.500` (≥20pt bold) · `icon.default = sage.700` · `icon.active = emerald.800` · `icon.onEmerald = white` · `border.hairline = hairline` · `focus.ring = emerald.600` (2dp, 2dp offset, visible on mint, cream and emerald) · `scrim = rgba(4,56,43,.45)`.

**Rules:** gold never carries body text; `emerald.500` never carries white small text; a mint card on a mint page is separated by hairline plus radius, not shadow alone; flat colour everywhere except the header band and the counter orb — if a surface needs a gradient to look finished, the layout is wrong.

### 2.2 Semantic state colours

| Token | Text hex | Ground hex | Use |
|---|---|---|---|
| `state.success` | `#0B5D3B` | `mint.100 #DDEEDF` | Completed set, reviewed badge, prayer done |
| `state.warning` | `#7A4D00` | `#FFF3D6` | Draft / pending scholarly review, excused-day note |
| `state.error` | `#B3261E` | `#FDECEA` | Destructive action, system error message |
| `state.info` | `#14532D` | `mint.050 #E6F4EA` | Informational badge (stays in the emerald family) |
| `state.disabled` | `sage.500 #6B8272` glyph / `sage.700` at reduced opacity for text | `cream.300` or `mint.050` | Must look disabled *and* say why on tap (§7.1) |

**Mercy rule:** a missed prayer, missed wird or broken streak is shown in neutral `ink.900`/`sage.700` with a plain label (“Not yet”, “Paused”, “Excused”), never in `state.error`. Error red is for system failures and destructive actions, not for the worshipper. Every semantic state pairs colour with icon and/or text — “Pending scholarly review”, “Reviewed · [source]”, “Done”, “Excused”, sahih/hasan grading as words — never colour alone.

### 2.3 Tajweed colours (theme-invariant hues, night-lightened values)

One token set used identically in the tajweed reader, rule list, legend sheet, Hifz word-marking and Learn lessons, so a colour learned in one place means the same thing everywhere. The scholarly reviewer confirms rule-to-colour mapping before release; the design system's job is distinguishability, labelling, and never colour-alone (long-press a coloured letter names the rule; a monochrome weight/underline mode ships in reader settings).

| Token | On cream `#FBF3DC` | Night (on `#141A12`) | Rule family (reviewer-confirmed) |
|---|---|---|---|
| `tajweed.madd` | `#C0392B` | `#E5735F` | Madd (prolongation) |
| `tajweed.ghunnah` | `#0E7A6B` | `#4FB3A1` | Ghunnah / ikhfa' family |
| `tajweed.qalqalah` | `#1D5FA8` | `#6FA8DC` | Qalqalah |
| `tajweed.idgham` | `#7B2D8B` | `#B07CC6` | Idgham |
| `tajweed.ikhfa` | `#A85B00` | `#D99A4E` | Ikhfa' / tafkhim emphasis |
| `tajweed.silent` | `#5B6572` | `#9AA5AD` | Silent / not-pronounced letters |

Colour-vision check: madd red vs ghunnah teal and qalqalah blue vs idgham purple are the risky pairs; they are separated by lightness as well as hue, and legend + long-press label + monochrome mode carry the meaning for colour-blind readers.

### 2.4 Topic tints (study layer, opt-in, sourced)

Topic colour-coding of ayahs (Golden Quran pattern, §12) is an editorial interpretation, so: off by default; published sourced taxonomy with named reviewer; legend one tap away; multi-topic ayahs show primary tint + topic chips, never muddy blends; chips/labels carry meaning, tint is reinforcement; tint never drops Arabic below WCAG gates on cream or night; copy says “tagged”, never implying untagged ayahs lack the theme. Token shape: `topic.<name>.tint` (≤12% saturation wash behind the ayah block) + `topic.<name>.chipBg` + `topic.<name>.chipText` (AA pair). Exact hues are an editorial decision frozen with the taxonomy; no topic hue may collide with a tajweed hue on the same surface — if both layers are on, topic shows as margin bar + chips only, never as letter colour.

### 2.5 Gradients, patterns, imagery colour

Gradients exist in exactly three places: header band (`emerald.900 → emerald.800`), counter orb (`emerald.600 → emerald.500` radial highlight), and the prayer-time tint cross-fade (§11.4, a token transition, not a decorative gradient). Geometric pattern (original ATHAR artwork) may sit at ≤6% opacity on header band, empty states and share-card grounds — never behind body text, never behind Arabic. Island/companion imagery is colour-graded to the emerald/mint/cream family; in Night it is dimmed, in true-night (§11.2) paused or near-monochrome. No imagery distracts during prayer, counting or focus.

### 2.6 Emerald Night (dark appearance) primitives

Night is designed, not inverted: grounds deepen toward emerald-black, cream becomes warm off-white text, gold dims, no pure white anywhere.

| Token | Hex | Role |
|---|---|---|
| `surface.page` | `#0A1510` | Page ground |
| `surface.card` | `#12261B` | Mint card, night equivalent |
| `surface.cardRaised` | `#174736` | Raised/selected card |
| `surface.sheet` | `#0E2016` | Opaque sheet/dialog |
| `surface.header` | `#04382B` | Header band |
| `surface.mushaf` | `#141A12` | Reader page, warm-dark paper |
| `surface.primary` | `#0E7A4A` | Primary action (white text passes AA, §3) |
| `text.primary` | `#E8E3D0` | Warm cream text |
| `text.secondary` | `#B9C9BC` | Secondary text |
| `text.numeral` | `#D9B84A` | Dimmed gold numerals |
| `border.hairline` | `#1E4A3A` | Hairlines |
| `surface.selected` | `#174736` | Selected chip/row |
| `state.error` ground/text | `#3A1714` / `#F2B8B2` | Error |
| `state.warning` ground/text | `#3A2E0D` / `#F0D48A` | Draft/review-pending |
| `scrim` | `rgba(0,0,0,.55)` | Sheet scrim |

The Master summary's dark values (`#04231A` header, `#2FA36B` primary, `#0E2E22` mint, `#1C1A12` night Mushaf, `#EDF3EE` ink) are superseded by this table; `#2FA36B` in particular must not carry white small text. V2 dark values (`#071A14` page, `#103528` card) are the migration source, not targets (§13).

---

## 3. WCAG contrast — permitted pairings

### 3.1 The table (Emerald Light + Night)

AA requires 4.5:1 (normal text) and 3:1 (large text ≥18pt, or 14pt bold). **Pairings not listed are not permitted.** Ratios computed from the hex values in §2 (WCAG 2.1 relative luminance); re-verify in CI on any token change.

| Foreground | Background | Ratio | Verdict |
|---|---|---|---|
| White | `emerald.900 #064E3B` header | 9.72:1 | AAA |
| White | `emerald.800 #0B5D3B` | 7.95:1 | AAA |
| White | `emerald.700 #0B6B45` | 6.56:1 | AA |
| White | `emerald.600 #0E7A4A` primary | 5.38:1 | AA |
| White | `emerald.500 #15965C` | 3.78:1 | Large/bold only |
| `ink.900 #14231B` | `mint.050 #E6F4EA` card | 14.38:1 | AAA |
| `ink.900` | `mint.025 #F3F9F1` page | 15.27:1 | AAA |
| `ink.mushaf #1A1A14` | `cream.mushaf #FBF3DC` | 15.77:1 | AAA |
| `sage.700 #3D5546` | `mint.050` | 7.15:1 | AAA |
| `sage.700` | `mint.025` | 7.59:1 | AAA |
| `emerald.800` accent text | `mint.050` | 7.00:1 | AAA |
| `gold.700 #755C08` small gold text | `cream.mushaf` | 5.76:1 | AA |
| `gold.700` | `mint.050` | 5.62:1 | AA |
| `gold.500 #C9A227` | `emerald.900` | 4.02:1 | Large numerals/icons only |
| `ink.900` | `gold.500` milestone fill | 6.75:1 | AA |
| `state.success #0B5D3B` | `mint.100 #DDEEDF` | 6.57:1 | AA |
| `state.warning #7A4D00` | `#FFF3D6` | 6.59:1 | AA |
| `state.error #B3261E` | `#FDECEA` | 5.72:1 | AA |
| Night `text.primary #E8E3D0` | Night page `#0A1510` | 14.48:1 | AAA |
| Night `text.primary` | Night card `#12261B` | 12.38:1 | AAA |
| Night `text.secondary #B9C9BC` | Night page | 10.77:1 | AAA |
| Night gold `#D9B84A` | Night page | 9.67:1 | AAA |
| Tajweed madd `#C0392B` | `cream.mushaf` | 4.91:1 | AA (large Quran text) |
| Tajweed ghunnah `#0E7A6B` | `cream.mushaf` | 4.72:1 | AA |
| Tajweed qalqalah `#1D5FA8` | `cream.mushaf` | 5.82:1 | AA |
| Tajweed idgham `#7B2D8B` | `cream.mushaf` | 7.32:1 | AAA |
| Tajweed ikhfa `#A85B00` | `cream.mushaf` | 4.56:1 | AA |
| Tajweed silent `#5B6572` | `cream.mushaf` | 5.34:1 | AA |

Known current failures this eliminates: gold-on-cream small text, cream-on-cream text inside translucent sheets (the black wedge), pale Mushaf text, white small text on `emerald.500`.

### 3.2 Golden Accent / Desert / Ocean spot checks

Golden Accent (§11.3) and the deferred Ocean set must pass the same table shape before shipping. Verified spot checks carried from v3: white on Desert header `#7A4A12` 7.46:1; ink on sand `#F7EEDC` 13.70:1; white on Ocean header `#0B4F5C` 9.18:1; ink on Ocean mint `#E0F0F2` 13.39:1. Golden Accent additionally requires: gold text on its cream grounds uses `gold.700` or darker (never `gold.500` below 20pt bold), and its header must not be so gold that white title text drops below AAA.

### 3.3 Enforcement

CI token check per theme × appearance × prayer-tint state; screenshot matrix EN/AR/UR × light/night × sheet-open; any component introducing an unlisted pairing fails. Contrast is a floor, not a target: body text aims AAA (the mint/ink system delivers it), which is chosen for older and low-vision readers — core users of a Quran app, not an edge case.

---

## 4. Typography

### 4.1 Latin UI type

One rounded sans for Latin UI (licensed for embedding, subset per language), tabular numerals for counts and prayer times so digits never jitter. The warm, bold character of ATHAR's current UI type is kept; the scale is disciplined. Bangla, Bahasa, Turkish and other Tier-1/2 scripts get matched-weight companions with the same ramp; no script ships in a fallback that truncates labels.

| Style | Size / line-height | Weight | Use |
|---|---|---|---|
| `display.count` | 56 / 60 | Bold, tabular | Counter orb count |
| `display.total` | 34 / 38 | Bold, tabular | Lifetime total, countdown hero |
| `title.large` | 28 / 32 | Bold | Screen title (in emerald header, white) |
| `title` | 22 / 26 | Bold | Sheet title, section heading |
| `headline` | 17 / 22 | Semibold | Tile label, card title |
| `body` | 16 / 24 | Regular | Body, settings rows |
| `body.small` | 14 / 20 | Regular | Descriptors, secondary |
| `caption` | 12.5 / 16 | Medium | Badges, captions (minimum) |
| `tab.label` | 11.5 / 14 | Semibold | Bottom nav; grows with larger-text |
| `button` | 16 / 20 | Semibold | Buttons, toolbar labels |

No text below 12.5sp except tab labels. Larger-text scales the whole ramp (reader Arabic independently, §4.3) and layouts wrap/grow rather than truncate — prayer names, Hijri months, transliteration and counts never ellipsise. Reading measure caps at a book-like width on tablet/desktop (§8).

### 4.2 Arabic UI and devotional type

- **UI Arabic / Urdu:** Naskh UI face with full Arabic + Urdu glyph coverage including Urdu-specific characters, weights matched to the Latin ramp, line-height ≥1.9× for vocalised text. Urdu Nastaliq expectations are decided explicitly and tested with Urdu readers — a partially-covering Urdu font is a defect, not a tier. The same rule covers Farsi/Pashto/Sindhi/Uyghur where shipped.
- **Devotional Arabic** (phrases, adhkar, Hisn, duas, 99 Names): vocalised Naskh, 20–28sp, user-scalable independently of UI text, tashkeel always present (tashkeel is content, not styling), line-height ≥2.0×, `dir="rtl" lang="ar"`. Counter phrase default 36sp. Transliteration and translation sit below at `body.small`/`body`, never competing with the Arabic.
- **Calligraphic identity** (أثر logo, surah headings): original artwork or licensed calligraphic face, as vector asset **or** correctly shaped live text — never per-letter spans. Surah titles never clip; ornaments never crop text.

### 4.3 Quran faces — Amiri, KFGQPC/Uthmani, IndoPak, Warsh, Qaloon, Nurani

Four-plus roles, each licensed for web/PWA/native embedding with subsetting confirmed before release — an unlicensed beautiful font is a takedown risk.

| Face class | Role | Rules |
|---|---|---|
| **Amiri-class Naskh** | Flowing reader, deck, scroll, tadabbur, ayah panel | 22–40sp user scale (default 32sp), line-height ≥2.1× at large sizes so harakat and Quranic marks never collide or clip; ayah medallions/end markers; word-follow highlight per whole word (§10) |
| **KFGQPC / Uthmanic-class (Hafs)** | Mushaf-style page reader, Madinah 15-line pagination | Licensed page/font system only; until licensed, surface is honestly labelled “Mushaf-style reader”. Page geometry line-by-line faithful (§7.10); ruku/hizb/juz markers where the edition supports them |
| **Warsh face/edition** | Warsh Mushaf + flowing Warsh text | Riwayah-correct text and marks, edition labelled everywhere, position preserved on switch (§7.10); never mix Hafs layers into a Warsh page |
| **Qaloon face/edition** | Qaloon edition (Golden Quran delta) | Same edition model; difference notes reviewer-approved, teach-don't-rank |
| **IndoPak / Nastaleeq Quran face** | Indo-Pak script edition (Tarteel delta), hide-markers option | Licensed source + shaping QA with IndoPak readers; marker-visibility is a reader setting, not a different text |
| **Nurani edition** | Nurani script (Deen delta), Bangla pronunciation support | Edition pack; Bangla transliteration/pronunciation licensed and shaping-tested |
| **Tajweed-enlarged** | Enlarged tajweed-coloured text | Same faces, colour tokens §2.3, scale 75–180% with line-height protection |

Edition model (design consequence): every page image, flowing-text variant, tajweed colouring and word-timing set belongs to exactly one `Edition {riwayah, printTradition, publisher, licence, paginationVersion, scriptStyle}`; the UI never mixes layers from two editions without labelling, and switching editions preserves canonical position `surah:ayah` with a confirming toast (“Same ayah, Warsh edition, page 214”). Unlicensed/unavailable editions are absent, not greyed teasers.

**Font loading:** self-host subset WOFF2 (Arabic, Urdu, Latin, Bangla separately); `font-display: swap` for UI, but **block share-card/canvas/video rendering until Arabic fonts are loaded** (§10.3); preload the devotional Arabic subset on counter/adhkar routes; fallback metrics must never truncate an Arabic label; enlarged-text 200% verified per reader mode.

### 4.4 Numerals, dates, copy deck

Tabular numerals for counts, times, wird portions, zakat. One numeral system per label: Western for UI counts; Arabic-Indic only inside Mushaf contexts where the edition requires it; never mixed in one label. Prayer names, Hijri months and transliteration follow one copy deck (Dhuhr; full month names, never “3 Rajb.”; Hijri ±adjustment shown with an “adjusted” note). Bidi isolation around numerals, fractions and Latin references inside RTL so `1/4`, “Bukhari 6306” and Hijri+Gregorian dates never reorder (audit defect 36). Percentages one precision; plurals correct; “approx.” labelled where a figure is approximate (engagement-time conversions, qada estimates).

---

## 5. Spacing, grid, radius, elevation

- **Spacing scale (dp):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. No off-scale values except hairlines (1dp) and icon internals.
- **Screen inline padding:** 20 phone, 24–32 tablet. Tile gaps 12. Card padding 16–20. Section gaps 24–32. Hub scroll bottom padding = tab bar + safe area + 24, so the last tile is always fully reachable (Root Galaxy was unreachable — a P0, now a layout rule).
- **Grid:** phone single column; hub tiles 2 columns (3 only for compact Dhikr/Prayer groups where labels fit untruncated at larger-text); tablet two-pane hub/detail for study, book-like reader measure, island framed not stretched, sheets become centred opaque dialogs.
- **Touch targets:** ≥44×44dp (48 preferred), ≥8dp separation, regardless of glyph size. Whole tile/row tappable where it navigates or toggles.
- **Radii:** sheet top 24, card 20, tile 18, button 16, chip/badge pill, orb fully round, medallion round, input 14. One radius family; no mixed sharp/round chrome.
- **Elevation:** soft, emerald-tinted, low, and rare in the light system: `shadow.raised = 0 4 16 rgba(4,56,43,.10)`, `shadow.sheet = 0 -8 32 rgba(4,56,43,.22)`, `shadow.card` effectively none (mint cards are flat with hairlines). Night: shadows off, hairlines on. Glass/translucency only on island-overlay cards with proven contrast — never on sheets, never behind text-bearing worship surfaces.
- **Safe zones:** content never under tab bar, companion safe zone (§7.11), or device safe areas; island zoom capped so nav is never covered; 3D pauses beneath sheets and pages.

---

## 6. Icon family — one family, no emoji chrome

Today's mix — emoji tiles, 3D renders, occasional line glyphs — is the single loudest source of “cluttered” in the audit. Emoji render differently per platform, carry no stroke or metaphor system, and sit awkwardly beside calligraphic branding. The consolidated system replaces all functional iconography with **one original line-icon family drawn for ATHAR** (~72 glyphs, inventory §6.3).

### 6.1 Construction

- **Grid:** 24dp artboard, 20dp live area, 2dp padding; keyline shapes (circle 20, square 18, rect 20×16) so icons share optical size.
- **Stroke:** 1.8dp (Master summary says 2dp; 1.8 is canonical, 2.0 permitted at 28dp+ hub size), rounded caps and joins echoing the UI type; counters (enclosed spaces) ≥3dp so glyphs survive at 20dp and on low-end screens. No stroke below 1.5dp anywhere.
- **Colour:** duotone on tiles — `emerald.800` stroke with a flat `mint.200`/`emerald.200` fill shape behind or inside the glyph. On emerald header/nav, white stroke with gold fill for selected only. In lists, `sage.700` stroke, `emerald.800` when selected/active. Night: stroke `text.secondary`, duotone fill `surface.selected`, selected gold `#D9B84A`.
- **Sizes:** 20dp inline/list, 24dp toolbar/nav, 28–32dp hub tile, 40dp empty-state. Touch target always ≥44dp.
- **States:** default outline; selected = filled duotone + label weight + indicator (never colour alone); disabled = `sage.500`, reduced opacity, “dimmed” accessibility state, tap explains why; pressed = `mint.200` ground.
- **RTL:** directional icons mirror (back, chevron, share-arrow, progress direction, undo/redo); crescent, compass/Qibla, book, mosque, clock, download, play do **not** mirror. The icon set encodes `mirror: true/false` per glyph — never left to a developer's memory.
- **Delivery:** inline SVG sprite (or icon font with identical names), `aria-hidden` when decorative, every icon-only control labelled (§7.6). Emoji survive only inside user-written journal text, never as UI. Switches never use emoji/dot state.

### 6.2 Where 3D and the companion remain

3D is reserved for brand moments that earn their cost: island home scene, mosque models (21), companion studio/family cast (9), milestone celebrations, onboarding hero. Hub tiles, settings rows, reader toolbars, adhkar lists and prayer rows use the line family — faster to load, clean in RTL, legible at 20dp, calm beside Arabic. Mosque models and companion clothing stay modest, with draft/reviewed labelling on mosque facts; patterns are subtle grounds, never behind body text.

### 6.3 Icon inventory (draw list, per module)

Drawn original; metaphors are generic functional ones (book, crescent, beads) executed in ATHAR's stroke/duotone language. Consolidated deltas from all reviewed apps are folded in (deck, globe, AR, halal, giving, AI guide, live Q&A, watch).

| Module | Icons |
|---|---|
| Bottom nav | home/island, Quran book, dhikr beads, prayer mosque-arch, me/profile |
| Home / Today | sunrise (Fajr), sun, afternoon sun, sunset, moon, calendar, grove tree, gift, search, wird portion, daily ayah card |
| Quran hub/readers | Mushaf book, flowing lines, tajweed coloured-letter, scroll, deck stack, tadabbur leaf, contents list, search, root/branch, ayah-heart, bookmark ribbon, note pen, playlist, share-video |
| Reader toolbars | contents, translation, tafseer, audio play/pause, repeat, bookmark, settings sliders, font-size, night moon, fullscreen enter/exit, share, copy, legend, linguistics (word/morphology), mutashabihat link |
| Hifz / AI recitation | hifz target, mic, ear/listen, word-mark tick, weak-word flag, review queue, teacher-share |
| Dhikr / azkar / Hisn / duas | tasbih beads, counter orb, morning sun, evening moon, after-prayer, sleep, waking, travel, home, shield (Hisn), heart, check, reset, custom-dhikr pen, loved-ones hands, ruqyah shield-heart |
| Prayer / Qibla / places | mosque, compass needle, globe, AR camera, map pin, satellite, bell/reminder, calendar, clock, method sliders, silent/vibrate, halal plate, restaurant, directions |
| Tracker / Ramadan / giving | chart bars, heatmap grid, fasting crescent-plate, qada ledger, lantern (Ramadan), zakat scales, sadaqa hand, ledger book, milestone rosette |
| Learn / kids / library | Qaida letters, graduation path, kids star, book stack, seerah route, 99 Names calligraphy mark, hadith scroll |
| Calm / reflection | breathing circle, sleep moon-star, journal pen, heart check-in |
| AI guide / live Q&A | guide spark-book (never a person/imam figure), live dot + mic, captions, scholar profile (verified badge) |
| Settings / account | gear, palette/theme, type size, language/globe, bell, lock/passphrase, download/offline, trash, chevron, info, help, supporter heart |
| System / platform | back, close, check, plus, minus, undo, pause, voice/mic, focus, warning triangle, error, offline cloud, widget grid, watch, desk-clock |

A streak-flame glyph, if drawn at all, is used sparingly and never as loss-shaming; grove/leaf is the preferred ATHAR metaphor.

---

## 7. Components — element by element

Every component specifies anatomy, tokens, states (default/pressed/selected/disabled/focus), RTL mirror, larger-text behaviour, accessibility label/role, and empty/loading/error where relevant. Disabled never looks enabled; enabled-looking never does nothing — a disabled control tapped explains why in plain words.

### 7.1 Buttons

| Variant | Ground / text | Height / radius | Use |
|---|---|---|---|
| Primary | `emerald.600` / white, pressed `emerald.700` | 52dp (56–64 hero Begin/Resume) / 16 | One per screen: Begin, Resume, Finish, Save, Count |
| Secondary | `mint.050` or white / `emerald.800`, hairline border | 52 / 16 | Alternative action |
| Tertiary/text | transparent / `emerald.800`, underline on focus | ≥44 target | Skip, “Not now”, inline links |
| Destructive | `state.error` ground tint / `state.error` text, separated | 52 / 16 | Delete notes/recordings; explicit verb (“Delete notes”, never “OK”), confirmed |
| On-emerald | white or `emerald.200` fill / `emerald.900` text | 44–52 / 16 or pill | Header actions, prayer-hero CTA |
| Gold milestone | `gold.500` fill / `ink.900` text (6.75:1) | 52 / 16 | Milestone celebration only, never routine CTA |

Label `button` style, semibold, never truncated (wraps or button grows); optional leading 20dp icon; loading state = spinner + label retained (“Saving…”), button disabled-but-explained; focus ring always visible; pressed state within one frame. Full-width primary on phone forms/sheets, inline-end aligned on tablet dialogs (mirrored in RTL).

### 7.2 Cards, tiles, rows, chips, badges

- **Mint card:** `mint.050`, radius 20, hairline, padding 16–20, flat. Raised/selected: white or `mint.100`. Night: `surface.card` + hairline.
- **Hub tile:** duotone icon 28–32dp on mint, `headline` label, optional descriptor with derived count, chevron only where it navigates deeper; whole tile tappable; pressed `mint.200`; min height 88–96dp; two columns phone.
- **List row:** 20dp icon, label, value/state, chevron or switch; min height 52dp; grouped with section headings. Surah row: gold-ringed number medallion (the one gold flourish allowed in lists), Arabic name shaped and unclipped, transliteration + meaning, ayah count, revelation place.
- **Phrase/ayah card:** Arabic (devotional/Quran scale), transliteration, translation, source line, grading/reviewer badge, labelled actions (Count / Copy / Share / Favourite / Listen); no overlap at larger-text; Arabic never ellipsised.
- **Chip:** pill, ≥40dp height (44 target), label never truncated; selected = `mint.100` ground + check + semibold, not colour alone. Used for niyyah intentions, filters, feeling chips, scope chips, Guide prompts, topic chips.
- **Badges:** Draft = warning ground + “Pending scholarly review”; Reviewed = success ground + source/reviewer; grading (sahih/hasan) and halal claim level as text with certifier/date/scope where applicable. Never colour alone, never gold for trust states.
- **Doors:** a completed unit collapses from card to quiet door row (mercy: completion quiets Home). Door = row with check + label + chevron, `sage.700` text.

### 7.3 Sheets and dialogs — opaque, mandatory

Bottom sheets (Today, Account, Search filters, Hisn, Prayer method, Qibla, Look & feel, Progress, All mosques, niyyah, gift, ayah actions, reader settings, edition picker) and dialogs: `cream.100` (light) / `#0E2016` (night) at **100% opacity**, top radius 24, grabber 36×5dp in hairline colour, title `title` 22 semibold, labelled close ✕ 44dp, scrim `rgba(4,56,43,.45)`, max height 92% viewport, safe-area padding, primary action pinned clear of safe area. Translucent text-bearing sheets are forbidden — the black wedge (island diagonal and companion showing through) is eliminated by construction, and 3D pauses beneath. Dismiss by drag, scrim tap, back gesture **and** button (accessibility); focus trapped and returned; content scrolls internally; EN/AR/UR screenshot-tested. Dialogs: radius 24, title 18, body 15/22, two buttons max, destructive in error colour with explicit verb. Tablet: centred opaque dialog, same rules.

### 7.4 Navigation, headers, tabs

- **Bottom nav:** five labelled tabs — Home · Quran · Dhikr · Prayer · Me — 64dp + safe area, 24dp line icons, `tab.label`, opaque surface with top hairline, selected = filled duotone + gold indicator dot + label weight (never colour alone), never covered by island/companion/toast. Giving is a Me section with a Home door (Ramadan-promoted), not a sixth tab, unless Mohammed decides otherwise.
- **Header band:** deep emerald (`emerald.900 → 800`), white `title.large`, optional context line (place/method on Prayer, riwayah/edition on readers, Hijri date on Home), search and back/close as labelled 44dp controls, gold أثر wordmark small at inline-end on Home only. The header is where the old dark identity survives at full strength; it anchors every screen and makes the pale body intentional.
- **Segmented control / mode tabs:** track `mint.100` (on page) or `emerald.200` (on header), selected segment white/`emerald.700` ground + semibold + check where space allows; reader modes (Mushaf / Flowing / Scroll / Deck / Tadabbur), appearance, method groups. Labels wrap before they truncate; at 200% text the control stacks vertically.
- **In-page tabs** (linguistics panel, tracker): text tabs with 3dp emerald underline + semibold selected; swipe and tap both work; tab state announced.

### 7.5 Inputs, search fields, secrets

Fields: label above, helper/error text below, 52dp height (search pill 56dp), radius 14/pill, `surface.cardRaised` ground, hairline border, 2dp `focus.ring` on focus, clear button where text exists. **Passphrase/password masked by default** with labelled show/hide (audit defect: unmasked Legacy passphrase — a security fix, not polish); correct autofill semantics; secrets never in toasts, logs, share cards or analytics. Numeric inputs (zakat, goal, repetitions, qada estimate) tabular with unit/currency labels and plain-language inline validation. Search: scope chips, grouped results (Destinations/Features first), skeleton rows, first results <500ms, honest no-results with suggestions, offline scope labelled. Date/time and city pickers are opaque sheets with the same focus rules.

### 7.6 Switches, sliders, steppers, toolbars

- **Switch:** track 52×32, thumb 26 with shadow; On = `emerald.600` track, thumb at inline-end, text “On”; Off = neutral track, “Off”; label on the row, state text beside the switch, whole row tappable (≥52dp), `role="switch"`, `aria-checked`, mirrored correctly in RTL. Emoji/dot switches are deleted, not restyled.
- **Slider:** labelled, value shown tabular with unit (text size %, sensitivity, audio speed/delay); thumb 28dp, track 4dp `mint.200` with `emerald.600` fill; steppers as accessible alternative for every slider.
- **Stepper:** labelled −/+ 44dp buttons, tabular value pill (min 84×36), bounds announced; goals, repetitions, repeat counts, rak'ah counts.
- **Labelled toolbars:** counter (Undo / Pause / Voice / Focus / Finish), reader, adhkar actions, Mushaf controls, audio player: icon **plus text label** on every control, ≥44dp targets, Finish/primary visually distinct and never under the companion, Voice shows listening state unmistakably with instant stop, fullscreen always shows its exit. Blank icon buttons do not exist. Toolbars auto-hide only in readers, with a visible return affordance (tap centre / edge hint).

### 7.7 Progress: bars, rings, heatmaps, charts

- **Progress bar:** 8dp track `mint.100`, fill `emerald.600`, radius pill; billion bar with one-precision % and “of 1 billion” context; wird/khatmah bar with portion label (“Juz 12 · pages 221–240”).
- **Progress ring:** 8dp stroke, `emerald.600` arc on `mint.100` track, centre tabular count/%; dhikr goal ring, hifz due ring, widget rings. Ring value always also text — never arc-alone.
- **Heatmap calendar:** mint→emerald intensity steps with neutral excused/pause cell (hollow + dot) and empty cell; legend in words; aligned to Hijri/Gregorian toggle; reconciled to the same ledger as stats cards.
- **Charts:** emerald/mint series, gold only for milestone markers; every chart labelled with values, definition on tap; no red series for missed worship; honest denominators (“of days you marked”, excused excluded and stated).

### 7.8 Counter orb and counting surfaces

Orb: 280dp diameter phone (scales to viewport, counter-size accessibility setting applies everywhere), radial `emerald.600 → emerald.500`, session count `display.count` white tabular inside, round/goal arc 8dp around rim, phrase block above (Arabic 36sp vocalised, transliteration, translation, source + review badge), intention line quiet under header, session/today/lifetime row beneath, labelled control row (Undo/Pause/Voice/Focus/Finish). Tap counts with haptic (§9); long-press undoes one (Undo button equivalent always present); paused dims orb with Resume; goal reached = gentle completion sheet, option to continue, no confetti over Arabic. Focus mode: near-black warm screen, orb only, count optional, exit by long-press/swipe with visible hint. Four counter styles (reduced from eight) share orb geometry, label placement and Finish position; surface treatment only. Companion hidden/stepped aside on all counting surfaces.

### 7.9 Toasts, banners, empty/loading/error/offline states

- **Toast:** bottom above tab bar, 16dp margin, `ink.900` pill, white 14sp text, icon + message + optional Undo, 3s, localised, one at a time, manual dismiss, never covers primary CTA (queues if CTA focused), never carries secrets or worship totals.
- **Offline banner:** 32dp under header where relevant, plain scope (“Offline — downloaded surahs and saved-city prayer available”), never blocking counting, adhkar or saved-city prayer.
- **Skeletons** match final layout (Mushaf page with page number, verse list, search rows, mosque models) — no layout shift, no blank pages.
- **Empty states:** 40dp line icon (not emoji), plain words, one next action, mercy copy (“Nothing due — rest, or review a favourite”). **Error states:** what happened, what still works offline, Retry + fallback (e.g. “Read in Flowing mode”). Enabled-looking dead ends are defects.

### 7.10 Reader chrome (unified) and Mushaf page frame

One chrome for every edition/mode — Hafs, Warsh, Qaloon, IndoPak, Nurani, Fahd (Mushaf-style), flowing, tajweed, scroll, deck, tadabbur: emerald header (surah Arabic shaped + transliteration, riwayah/edition label, juz/hizb/page context), cream Mushaf page or mint-white flowing page, labelled toolbar (Contents, Translation/Tafseer, Audio, Bookmark, Settings, Exit), gold-ringed ayah medallions, translation/tafseer in ink/sage below Arabic, controls auto-hide on tap with visible return, **fullscreen always shows exit** (no Mushaf trap), position persisted per edition and synced by canonical `surah:ayah`, tajweed legend one tap away, memorise hides Arabic + transliteration + translation together. Page frame: correct aspect ratio, surah header band, juz/page footer, 16dp side margins phone, centred max-width 640dp larger screens, two-page spread on tablet landscape, line-by-line geometry faithful (no cropped lines, no clipped surah titles, no pale text), page scrubber with page number, bookmark ribbon marker. Reader settings (face, size, line-height, tajweed on/off/monochrome, topic layer, night page, toolbar customisation) live in one opaque sheet, identical across editions. No third-party reader names or foreign chrome; customisable toolbar slots keep labels.

### 7.11 Companion and island safe zones

Companion occupies a defined safe zone on Home only (bottom-inline-end, max 96×96dp, shrinking to 56dp avatar on sheets/settings/reader); on counter, reader, prayer, adhkar-count and under any sheet it steps aside or hides per user setting (default: aside; choice offered in onboarding: visible small / avatar only / hidden). Island stage max 34% viewport height on Home, zoom capped above nav. Content always wins over scenery — this sentence is the fix for audit P0s ATH-001/002 expressed as a design rule.

### 7.12 Widgets, Live Activities, watch, desk clock (native shell)

Specified here, phased with the native shell; until then ATHAR labels web/PWA capability truthfully and never promises what the platform cannot deliver.

- **Prayer widget:** small (next prayer, time, countdown tabular), medium (today's five rows 13pt tabular, next highlighted gold + label), large 338×354 (times + verse of day Arabic 18sp 2-line clamp + reference + dhikr goal ring). Lock-screen circular: ring + countdown minutes; rectangular: prayer name + time + countdown.
- **Wird widget:** today's portion, pages/ayahs remaining, one-tap into wird reader; completion quiets to a check door.
- **Daily ayah widget:** verse + reference, favourite-hourly rotation variant; tap opens explanation/archive.
- **Dhikr widget:** goal ring + phrase; tap opens counter (counting on widget only where platform-honest).
- **Live Activity / Dynamic Island:** prayer countdown, iftar/suhoor countdown in Ramadan; ends at the event, no lingering engagement.
- **Watch:** prayer times + countdown, Qibla compass, tasbih counter with haptic, complications (next prayer, Hijri date, wird ring). **Desk clock / Prayer Focus:** large tabular clock, next prayer, quiet dimming at night, no totals.
- All: tap deep-links to the IA home; Arabic shaping verified in widget rendering; Dynamic Type capped sensibly; stale state shows “Open app to update” instead of wrong times; counts hidden by default; widget designer (backgrounds emerald/cream/night, contrast gate) never lets user art break text contrast.

---

## 8. Responsive and platform

Phone-first (Fajr, suhoor, one-handed). Small Android viewports (360×640) and foldables in every regression pass; landscape reader/counter without cropped controls; tablet/desktop: book-like measure, two-pane hub/detail for study (linguistics panel beside reader), island framed not stretched, sheets become centred opaque dialogs, Mushaf two-page spread. Larger-text and RTL verified per breakpoint. TV surface (deferred): prayer/desk-clock and recitation only, focus-ring-first, no counting. Install budget ≤60MB + user-chosen offline packs; every download surface shows size, progress, pause/resume and storage total.

## 9. Motion and haptics

- **Timing:** 150–250ms ease-out for sheets/chips/segmented/tab transitions; page turn follows finger with RTL-correct direction; deck swipe RTL-aware (next = swipe toward inline-start in RTL reading order, tested with Arabic readers).
- **Counter orb:** gentle pulse, count-synchronous, amplitude small; no bounce on worship surfaces; celebrations ≤1.2s, never covering Arabic, never confetti over scripture.
- **Prayer-time tint:** cross-fade over 60s (imperceptible, §11.4); pauses during reading/counting sessions so a page never changes colour under the eyes.
- **Reduce-motion / power-saving:** equivalents for everything — fades replace slides/zooms, 3D pauses, orb pulse off, auto-advance off. Auto-advance and infinite scroll are off by default everywhere (presence principle).
- **Haptics:** light tap per count (user-adjustable, off option), distinct double-tap at round/goal completion, Qibla alignment haptic + audio option (blind Qibla), prayer-time vibration pattern distinct from notifications. Haptics never substitute for a visible/audible state; every haptic event has a text equivalent for screen-reader announcement (throttled, §10.4).

## 10. Accessibility, RTL/bidi, and the Arabic shaping release blocker

### 10.1 Accessibility floor

AA contrast (§3) as floor, AAA for body; targets ≥44dp with ≥8dp separation; focus ring always visible and in logical order; screen-reader labels on every control with state announced (“On”, “Selected”, “Pending scholarly review”, “Excused”); larger-text to 200% without truncation of labels, prayer names, Hijri months or counts; reduce-motion equivalents; colour never alone for state; monochrome tajweed option; night mode at suhoor brightness; counter-size setting honoured on every counting surface; blind Qibla (audio/haptic bearing), captions for live Q&A and recitation video, alt-text for share media. Hidden memorise text is not read by screen readers until revealed. Voice counting/recitation always shows listening state with instant stop; mic off by default until plain-language consent; recordings stay on device by default with one-action delete.

### 10.2 RTL and bidi

Full RTL mirroring via CSS logical properties (`margin-inline-start`, `padding-inline`, `inset-inline`, `text-align: start`): layout, nav order, progress direction, switch thumbs, deck/page direction mirror structurally; crescent/compass/book/clock/play glyphs do not (§6.1). Reader is locked RTL for Arabic regardless of UI language. Arabic/Urdu UI is a first-class layout, screenshot-tested per release, not a mirrored afterthought; selecting Arabic in onboarding mirrors the whole flow immediately. Mixed strings use `<bdi>` / `unicode-bidi: isolate` for embedded Latin, numerals, fractions and references.

### 10.3 Arabic shaping — release blocker (no feature ships over broken Arabic)

Audit defect: shaping broken in share/progress cards, header أثر and onboarding — disconnected/stacked letters, floating harakat. Arabic is a joining script; anything treating it as independent glyphs destroys it.

**Prohibitions, each a known breaker:**
1. **Never `letter-spacing` Arabic** — including tracking utilities on containers that inherit into Arabic children. Audit every `letter-spacing`/`tracking-*` rule for Arabic reach.
2. **Never split Arabic into per-letter spans** for animation or styling. Per-word highlight (recitation follow-along, hifz reveal) splits on spaces only, each word whole in one text node, joining tested at boundaries. Never reverse strings manually; bidi does ordering.
3. **Never `text-transform` Arabic**, nor Latin small-caps utilities on mixed containers.
4. **Never render Arabic through a shaper-bypassing path unverified:** raw canvas `fillText` with an unloaded font, SVG `<text>` with letter-spacing, image generation with a Latin-only font, PDF/export with unembedded fonts, video burn-in without the golden test.
5. **Never clip vocalised Arabic:** line-height, overflow and tile heights accommodate harakat above and below; ellipsis truncation of devotional Arabic is forbidden — wrap or scroll.

**Correct rendering:** every Arabic/Urdu node carries `lang` and `dir`; OpenType ligatures/contextual alternates left enabled as the foundry documents; strings stored as whole Unicode — no presentation forms, no manual reshaping libraries, no reversed storage; content pipeline validates shaping-sensitive strings on entry.

**Share-card/video pipeline:** render as real DOM (correctly shaped live text) and capture it (SVG `foreignObject` / html-to-image class), so the browser shaper does the work; manual canvas layout for Arabic is forbidden unless proven with the test strings on every target browser. Before capture, `await document.fonts.load(...)` for each face/weight used plus `document.fonts.ready`; a card rendered in a fallback font is a failed card. Capture root carries `dir="rtl"`/`lang`, zero letter-spacing in the subtree, §4 line-heights. QA inspects exported PNGs/videos (light/night, EN/AR/UR, count hidden/shown), not just the DOM. Same rules for notifications, widgets, grove/legacy exports, print timetables, greeting cards and booklet PDFs. If a surface cannot shape Arabic, it shows transliteration or nothing — never broken Arabic.

**Regression test strings** (live, sheets, exported PNGs, EN/AR/UR): `أثر` · `أَسْتَغْفِرُ ٱللَّهَ` · `سَيِّدُ الِاسْتِغْفَارِ` · `لا إله إلا الله` (lam-alef) · shadda stacks · `ٱقْرَأْ بِٱسْمِ رَبِّكَ` · Urdu-specific glyphs · Bangla conjuncts (where Bangla ships) · mixed bidi (`Bukhari 6306`, `1/4`, Hijri + Gregorian date). Any disconnected letter, floating harakah or clipped mark fails the build. Header أثر and onboarding Arabic are named cases.

### 10.4 Announcements and live regions

Count changes, prayer countdown milestones, download progress and AI-recitation corrections announce politely and throttled (never per-tap spam); assertive only for errors the user must act on. Toasts are live regions; sheet open/close returns focus to the invoking control.

---

## 11. Themes — four shipped, one behaviour

Twenty themes × three appearances was a QA explosion that produced unreadable combinations. The consolidated system ships **four** themes, each a full semantic token set passing §3 in light and night, plus one behaviour. Mushaf page cream, tajweed colours, semantic state colours and gold-numeral rules are **theme-invariant** — scripture and trust signals do not change costume. Counter styles reduce 8 → 4; the nine user accents retire into the themes (an accent that cannot pass AA for its text roles does not ship). Appearance setting: Light / Night / Follow system, per theme. Existing users on a retired theme migrate to the nearest of the four with a one-time dismissible note — never a silent reset.

### 11.1 Emerald Light (default)

Header `#064E3B`, page `#F3F9F1`, card `#E6F4EA`, primary `#0E7A4A`, gold `#C9A227` accent. The emerald-led pattern family, ATHAR-owned. Default for new users (Mohammed's simpler/lighter direction); existing users keep their appearance with a preview note.

### 11.2 Emerald Night + true-night reader mode

Header `#04382B`, page `#0A1510`, card `#12261B`, dimmed gold `#D9B84A` (§2.6). For suhoor/taraweeh/tahajjud; also follows system dark if chosen. A separate **true-night reader mode** remains selectable independently of system appearance: page `#0A0F0D`, reader page `#101613`, text `#D8D2C0`, gold `#B9974A`, orb desaturated `#0B4A36`, imagery dimmed/paused, no pure white. Tested at minimum brightness on an inexpensive phone.

### 11.3 Golden Accent (warm cream/gold theme, original)

The warm alternative for users who find mint cold — and the correct home for the gold/cream warmth associated with Mushaf paper, without becoming a gold app. Ancestor token set: Desert/Sand (header `#7A4A12` deep sand-brown, page `#FBF7EE`, card `#F7EEDC`, terracotta `#B45A1B` secondary accent, gold retained). Golden Accent mapping: header deep bronze-brown `#7A4A12` (white title 7.46:1), page cream `#FBF7EE`, card `#F7EEDC` with `#EFE3CC` hairline, primary remains emerald `#0E7A4A` (identity anchor — primary actions do not turn gold), selected ground `#F3E5C3`, numeral `gold.700` small / `gold.500` large, medallion ring `gold.500`, ink `#14231B` on sand 13.70:1. Night variant: page `#171208`, card `#241A0D`, header `#4A2E0B`, text `#EDE3CC`, gold `#D9B84A`. Mushaf cream unchanged. Rules: gold is *more present* here (header warmth, medallions, dividers) but still never body text, never the primary-action colour, never a full gold ground behind Arabic. This is ATHAR's own warm theme; it borrows no medallion, calligraphy or page art from any “golden” branded app (§12).

### 11.4 Prayer-time auto-tint (optional behaviour, off by default)

Within Emerald, header band and page tint shift gently with the user's own prayer day: Fajr (cool pale mint, header `#0B4F4A`), Day (standard Emerald Light), Asr (warmer mint, gold slightly deeper), Maghrib→Isha (dusk emerald `#053F2E`, page warming), Layl/Tahajjud (Emerald Night values). Computed from the user's method/location, cross-fades over 60s, never changes text tokens or contrast pairings (each tint state passes §3), pauses during reading/counting sessions. A delight, not a requirement: if it cannot be made contrast-safe and calm, it does not ship. It is the one place ATHAR can be more itself than any benchmark — the app breathing with the prayer day — and it must never distract from the prayer it marks.

### 11.5 Deferred: Ocean

Ocean token set defined (header `#0B4F5C`, page `#F1F8F8`, card `#E0F0F2`, teal `#0E7A6B`, gold retained; spot checks §3.2) but not shipped in the four-theme set. It may ship post-Eid as a Supporter cosmetic only if it passes the full §3 table and screenshot matrix; sacred surfaces remain identical.

### 11.6 Applying the system to every reader and the whole app

**Readers:** unified chrome §7.10 across all editions/modes. **Hubs** (Quran, Dhikr, Prayer, Me): emerald header, mint tiles, duotone icons, derived counts, last tile reachable. **Azkar/Hisn/duas:** mint phrase cards, morning/evening distinguished by icon + label, not colour alone. **Prayer:** header with place/method, next-prayer card emerald with white tabular countdown, prayer rows mint with done/excused states in text, Qibla compass line-drawn on mint. **Settings:** grouped mint cards, line icons, switches with tracks, settings search, Look & feel reduced to theme (4) + appearance + auto-tint + counter style (4) + companion visibility — one screen, honest labels. **Counter:** orb on mint page, labelled toolbar, Finish clear of everything. **Onboarding:** light emerald/mint, shaped Arabic hero, companion as welcome moment, theme choice as Light/Night/Golden preview — not 20 swatches. **Share cards:** mint/emerald or cream/golden card, gold أثر, shaped Arabic via §10.3 pipeline, count hidden by default, no user stats ever.

---

## 12. Golden Quran gold/cream influence vs ATHAR emerald identity

Golden Quran (المصحف الذهبي) is the deepest *library* in the reviewed set: ad-free, riwayat (Hafs classic/modern, Warsh, Qaloon), line-by-line King Fahd pages, linguistic apparatus (word meanings, i'rab, morphology, rhetoric, asbab al-nuzul), mutashabihat, playlists, share-as-video, Qaida Noorania, kids learning, Hajj/Umrah guide, topic colour-coding, night mode and page backgrounds. Its design lesson for ATHAR is **depth with dignity — a Mushaf that is also a study desk**, plus the warmth of cream paper and gold medallion work that signals reverence for the physical Mushaf.

**What ATHAR takes (pattern/scope only):** edition/riwayah management with position preservation; line-by-line page fidelity as a measurable bar; opt-in sourced topic layer (§2.4); ayah-level linguistic panel; mutashabihat drills; playlists/repeat ranges; share video with shaping golden tests; kids/Qaida with safeguarding first; catalogue operations honesty (manifest-derived counts). Visually: cream Mushaf paper (`#FBF3DC`) as the scripture surface, gold-ringed ayah/surah medallions, warm Bismillah band (`cream.200`), and the Golden Accent theme (§11.3) as the sanctioned place for gold/cream warmth in chrome.

**What ATHAR refuses:** the name Golden Quran / المصحف الذهبي as a brand, its gold medallion icon/calligraphy, its Mushaf page images, encyclopedia text, linguistic database, tafsir/translation corpus as a copied set, reciter audio, artwork and store copy; catalogue-number marketing (“200+”, “70”) unless ATHAR's manifest derives the number from licensed, proofread, downloadable content; streaks/milestones/achievements as worship mechanics; 459MB bulk (ATHAR budget ≤60MB + packs). King Fahd Complex material only under ATHAR's own licence.

**Identity resolution:** ATHAR stays emerald-led. Emerald is the header, the primary action, the selected state, the brand anchor in every theme including Golden Accent. Gold is significance (medallion, milestone, numeral, wordmark detail), cream is scripture paper and sheet ground. A user should recognise ATHAR by emerald + mint + أثر + island/companion, and feel the Mushaf's warmth inside the reader — never mistake ATHAR for a gold-medallion app, and never see gold carrying body text or a gold ground behind Arabic. The same originality line applies to every reviewed app: patterns may be learned from; expression may not be taken.

---

## 13. Migration from the dark 20-theme system

| Old (dark-led) | New (Emerald Light) | Note |
|---|---|---|
| Page `#071A14`-class dark ground | `mint.025 #F3F9F1` | Biggest visible change; preview in onboarding/update note |
| Card `#103528` | `mint.050 #E6F4EA` + hairline | Flat, shadow removed |
| Header `#04382B` | `emerald.900 #064E3B` | Identity retained, slightly lifted |
| Primary `#15965C` (white 3.78:1) | `emerald.600 #0E7A4A` (5.38:1) | Fixes AA failure |
| Cream text `#F7EEDC` on dark | `ink.900 #14231B` on mint | Inverted pair, same warmth |
| Gold numerals `#E3C565` on dark | `gold.700` small / `gold.500` large | Gold demoted to accent |
| Translucent sheet | `cream.100` opaque | Wedge eliminated |
| Emoji tile icons | Duotone line icons (§6) | Per-module swap |
| 3D hub tiles | Mint tiles; 3D to brand moments | Performance + calm |
| 20 themes / 9 accents / 8 counters | 4 themes / — / 4 counters | Nearest-theme migration + note |
| Companion overlay | Safe zone / steps aside | §7.11 |
| Broken Arabic in cards/header | §10.3 pipeline + gate | Release blocker, ships first |

Sequence: (1) shaping fix + opaque sheets + companion safe zone on the current theme (trust fixes, no rebrand needed); (2) token layer + Emerald Light/Night behind a flag, readers first, then hubs, azkar, prayer, settings; (3) icon family swap module by module; (4) theme consolidation with migration note; (5) Golden Accent + auto-tint. Each step screenshot-matrixed EN/AR/UR × light/night × sheet-open. Rollback is a token flag, not a revert.

---

## 14. Design QA gate

No screen ships until every applicable box passes on a low-end device, EN/AR/UR, Emerald Light + Night (Golden Accent spot-checked):

- [ ] Arabic shaping: §10.3 test strings joined, harakat placed, nothing clipped — live, in sheets, in exported card PNGs/videos; header أثر and onboarding named cases pass.
- [ ] No `letter-spacing`, per-letter spans or `text-transform` reaching Arabic; `lang`/`dir`/bidi isolation correct.
- [ ] Every sheet/dialog opaque; no island/companion show-through; 3D paused beneath; scrim correct.
- [ ] Companion in safe zone or stepped aside; nav and primary action (Begin/Resume, Finish) never covered; island zoom capped.
- [ ] One icon family only: no emoji chrome, no 3D in lists/tiles; duotone consistent; RTL mirror flags correct.
- [ ] Contrast: only §3 pairings used; CI token check green per theme × appearance × auto-tint state.
- [ ] Switches show track/thumb/text; toolbars labelled; targets ≥44dp; focus visible and in order.
- [ ] Every hub scrolls; last tile reachable; scroll preserved.
- [ ] Larger-text 200%: no truncation; tiles/rows grow or wrap.
- [ ] Readers: unified chrome across editions/modes; fullscreen exit visible; legend reachable; position persisted per edition, synced by `surah:ayah`.
- [ ] Numbers reconcile everywhere; derived counts; one percentage format; correct plurals; prayer times identical on all surfaces.
- [ ] States: empty, skeleton, error+retry, offline scope; toasts localised, single, never over controls.
- [ ] Secrets masked; destructive actions separated/confirmed; no dead-end or enabled-looking disabled controls.
- [ ] Motion: reduce-motion/power-saving equivalents; celebrations never cover Arabic; auto-tint never shifts mid-session.
- [ ] Mercy/sincerity: missed/excused neutral, counts hidden on share surfaces, no streak/leaderboard/vanity mechanics.
- [ ] Ramadan: suhoor/iftar per named method, excused days honoured, night mode at suhoor brightness, one-handed reach.

## 15. Decisions carried (recommendations in Master §12)

Default appearance Emerald Light for new users, existing users keep theirs with preview; duotone-on-tiles + line-in-lists as one icon family; auto-tint built after the four themes pass QA, off by default; Giving as Me section + Home door (five tabs kept); Ocean deferred. Scholarly reviewer identity and developer count remain Mohammed's inputs and gate content-bearing surfaces, not token values.

## 16. Do / don't

**Do:** pale mint calm with deep emerald anchors; gold sparingly; shaped, vocalised Arabic with room to breathe; one icon family; labelled everything; opaque sheets; mercy in absence; counts hidden by default; the island as a place behind content that always wins. **Don't:** dark-everything by default; 20 themes; emoji/3D clutter in lists; translucent text surfaces; letter-spaced or split Arabic; colour-only state; companion over controls; truncation as layout; another app's branding, medallion, artwork, icons or reader chrome; gold body text or gold grounds behind Arabic; any screen that makes a worshipper perform, compare or feel punished. When in doubt: sincerity, presence, mercy — then check the tokens.
## Design packs — Golden main, every other app selectable (Mohammed direction, 14 Dec 2026)

**New app identity (working name): ATHAR Golden (أثر الذهبي).** This consolidated set no longer describes adding features to the ATHAR prototype alone; it specifies a **new app** consolidating ATHAR + all fifteen reviewed apps. The **main/default design is Golden Quran's golden language** — gold, cream and deep emerald, dignified Mushaf-first surfaces — rebuilt originally for ATHAR Golden (no Golden Quran name, icon, calligraphy, artwork or assets copied). Every other reviewed app's design language becomes a **selectable design pack**: same features, same content, same positions; only tokens, shapes, icon style, header treatment and accent behaviour change. A working prototype artifact named “ATHAR Golden” is being built separately; these documents align with that name and direction.

### Pack catalogue (original interpretations, pattern benchmarks only)
| Pack | Inspired by | Palette (primary / accent / surface) | Character |
|---|---|---|---|
| **Golden (default)** | Golden Quran | Gold `#C9A227` / deep emerald `#064E3B` / cream `#FBF3DC` | Dignified, Mushaf-first, gold for significance |
| Emerald Majeed | Quran Majeed | Emerald `#0E7A4A` / mint `#E6F4EA` / white | Fresh, mint cards, friendly |
| ATHAR Emerald | ATHAR v3 | `#064E3B` / `#0E7A4A` / sand | Calm prototype identity evolved |
| Athkar Blue | Athkar | Sky `#1B9BD8` / deep blue `#0B5FA5` / white | Bright, calligraphic, simple |
| Deen Black | Deen | Black `#0A0A0A` / white / charcoal `#1C1C1E` | Minimal monochrome, high contrast |
| NihAyet Night | NihAyet | Deep green `#07332A` / gold `#C9A227` / cream | Mihrab-arch, sunrise, quiet |
| Huzur Calm | Huzur | Sage `#7FA98C` / sand `#F4EFE6` / white | Soft, spacious, sleep-friendly |
| Tarteel Flow | Tarteel | Green `#2ED573`→blue `#1E90FF` gradient / white | Energetic, AI/hifz-forward |
| Khatmah Noir | Khatmah | Black `#111111` / bright green `#39FF64` accent sparingly / white | Focused wird minimalism |
| iMuslim Teal | iMuslim360 | Teal `#159A8C`→blue `#2477C8` / white | Crescent/book calm |
| AyahDeck Medallion | AyahDeck | Deep green `#064E3B` / ornate gold `#D4AF37` / cream | Card-deck, medallion headers |
| Ihsan Navy | Ihsan Flow | Navy `#123B8F` / silver `#E8EEF7` / white | Geometric star, Fajr discipline |
| Islambook Colour | Islambook | Blue `#1593C9` / pink `#E91E63` + green / white | Colourful, community warmth (restrained) |
| Muslim Green | Muslim App | Green `#3FA46A` / mint / white | Map/pin practicality |
| Dua Gold | Dua & Azkar | Gold `#D9B36A` / black `#1A1A1A` / cream | Elegant silhouette minimalism |
| Muna Green | Muslim Muna | Green `#12A66A` / yellow crescent `#FFD93B` / white | Friendly, live/community |
| Night / Tahajjud | ATHAR + all dark modes | Near-black emerald `#04150F` / gold / slate | True dark, OLED, Fajr-safe |

### Pack architecture (binding rules)
1. **Tokens only:** packs override semantic tokens (colour, radius, elevation, header style, icon stroke/fill, chip shape, progress style, widget tint). No pack may move navigation, hide features, change reading position, or alter Mushaf page images/tajweed colours/Arabic shaping.
2. **Contrast gate per pack:** every pack passes WCAG AA for text (4.5:1 body, 3:1 large/UI) in light and dark variants before release; gold on cream is decorative/large only, never body text.
3. **Picker UX:** Me → Design packs; live preview on Home + reader + azkar sample; Apply / Keep Golden; per-surface override optional (reader stays Golden cream by default); syncs with account, stored on device for guests; switching is instant, reversible, never paywalled for core packs (Golden + Emerald + Deen Black + Night free forever; additional packs may be Supporter cosmetics, sacred content never gated).
4. **Widgets/Watch/icon:** pack tint applies to widgets, Live Activities, Watch complications and alternate app icons (original ATHAR Golden icon variants, not copied icons).
5. **Scope honesty:** pack architecture + Golden main + 4 launch packs are rescoped inside ATH3-001/002/006 design tickets in the 958-point programme; polishing all 17 packs to release quality is estimated +8 points if Mohammed wants every pack at launch — listed as a decision in 12, not silently added to the total.
