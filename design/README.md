# Design — Noor × Athar unified style system

This folder is the single source of truth for the product's visual language. It merges two
high-fidelity design systems into one token set so iOS, Android, web and any future surface all
read the same numbers.

| Folder | What lives here |
|---|---|
| `tokens/` | `themes.json` (source of truth), JSON Schema, generator, generated artefacts |
| `prototype/noor/` | Noor v2 style explorer (16 styles × 10 home layouts × 5 nav variants) |
| `prototype/athar/` | Athar v2 handoff prototype (12 themes, printed + text Mushaf, 18 screens) |
| `assets/` | Shared artwork and Madinah Mushaf page scans used by both prototypes |
| `screenshots/` | Captured reference frames from both prototypes |
| `HANDOFF-ATHAR.md` | Original Athar handoff brief (screen-by-screen spec, tokens, gaps) |

## Why two systems became one

The two bundles overlapped on `andalus` and `aurora` and disagreed on token names (`surface`
vs `card`, `hero` vs `sky1`, `dna.nav` vs top-level `nav`). Rather than pick a winner, the merge
takes each system's strongest contribution:

- **Noor** contributes **naming, 16 palettes, and layout DNA** — the part that changes *structure*
  (navigation pattern, home layout, card treatment, radius, density, Quran default view).
- **Athar** contributes **CTA gradients, mesh backdrops, page colours, and printed-Mushaf theming** —
  the part Noor only approximated with flat colours.

Result: **26 themes**, each carrying both a full colour set and a full structural recipe.

## The 26 themes

Ordered Reference → Heritage → Modern → Glass → Concept → Seasonal.

| Group | Themes |
|---|---|
| **Reference** (the apps this product descends from) | Five Skies · Golden Mushaf · Athar Oasis *(default)* · Quran Tayiba |
| **Heritage** | Night Sky · Illuminated · Mushaf Classic · Emerald Royale · Emerald Glass · Mihrab · Andalus · Qalam & Ink |
| **Modern** | Noor Minimal · Desert Dune · Midnight Qiyam · Soft Clay |
| **Glass** | Glass Aurora · Rose Dusk Glass · Sapphire Glass · Fajr Glow |
| **Concept** | Living Sky · Folio Editorial · Square Kufic · Little Bloom · High Contrast |
| **Seasonal** | Ramadan Nights |

Five are launch-primary: `oasis`, `fiveskies`, `golden`, `tayiba`, `night`. `oasis` is the default.

## Token shape

Every theme has five blocks:

```jsonc
{
  "id": "oasis",
  "name": "Athar Oasis", "nameAr": "أثر", "tag": "sand, mosque green, deep brown",
  "group": "Reference",
  "dark": false, "glass": false, "pattern": "hex",   // pattern = geometric overlay key
  "colors":  { …33 colour tokens… },
  "fonts":   { ui, display, displayWeight, displayTrack, ar, arUi },
  "dna":     { nav, home, card, header, pattern, radius, density, quran, icon, upper, arch, playful, ramadan },
  "pageAuto": "cream",                                // Mushaf page colour this theme defaults to
  "backdrop": { kind, mesh?, from?, to?, pattern, orbs, patternOpacity },
  "glassSpec": null,                                  // populated only for glass themes
  "preset":  { label, tabSet, heroArt, readMode, frame, pageColor }
}
```

### Colour channels

`bg` `bgTop` `surface` `surface2` `card` `cardSolid` `line` `ink` `ink2`
`accent` `accentInk` `accent2` `soft`
`cta` `ctaInk` `cta2` `cta2Ink`
`hero` `heroInk` `title` `sky1` `sky2` `silhouette` `glow`
`page` `pageInk` `pageFrame` `quranInk` `tabBg`

Plus four **derived opaque anchors** for platforms that cannot hold a gradient in one colour value:
`accentSolid`, `ctaSolid`, `bgSolid`, `cardSolidOpaque`.

`cta` is the only token that may be a CSS gradient — glass themes use it for the primary button.

### Layout DNA

`dna` is what makes themes feel structurally different rather than recoloured:

| Field | Values |
|---|---|
| `nav` | `tab` (edge-to-edge) · `dock` (floating glass) · `pill` (active tab grows) · `drawer` (menu + Mushaf CTA) · `top` (top rail) · `fab` (floating action) |
| `home` | `hero` · `sky` · `list` · `grid` · `bento` · `timeline` · `widgets` · `dial` · `stories` · `editorial` |
| `card` | `flat` · `solid` · `outline` · `glass` · `ornate` · `shadow` · `chunky` · `clay` · `rule` · `block` |
| `header` | `large` · `center` · `mast` |
| `radius` | 0–30 px (tiles use radius × 0.8) |
| `density` | 0.8–1.4 vertical rhythm multiplier |
| `quran` | `verse` (verse-by-verse) · `page` (printed-page) |
| `icon` | stroke weight 1.0–3.0 |

> Golden Mushaf is the reason `nav: drawer` exists: it opens straight on the Mushaf with a
> floating menu, no tab bar. Quran Tayiba is the reason `nav: tab` + `home: bento` exists.

## Generating artefacts

`themes.json` is the only file to edit. Everything else is generated.

```bash
python3 design/tokens/build.py          # write all targets
python3 design/tokens/build.py --check  # CI: fail if any target is stale
```

| Target | Consumer |
|---|---|
| `tokens/css/noor-themes.css` | Web / PWA / prototypes — one `[data-theme="id"]` block per theme |
| `tokens/dist/themes.ts` | React Native, Next.js, any TypeScript surface |
| `tokens/dist/themes.dart` | Flutter (const maps + `AppTheme` model) |
| `tokens/dist/swift/Themes.swift` | SwiftUI (`NoorThemes.all`, `Color(token:)`) |
| `tokens/dist/themes.json` | Minified runtime payload for on-device fetches |

Verification status: `themes.ts` compiles under `tsc --strict`; `themes.dart` passes
`dart analyze`; `Themes.swift` is structurally validated and must be build-verified on macOS
(this Linux image has no Swift toolchain). `themes.json` validates against
`tokens/schema/theme.schema.json`.

## Global tokens

Non-colour primitives are stored once in `themes.json → globalTokens` and re-emitted to every
target: 4-pt spacing scale, screen padding (16 / 20 / top 54), tab-bar content inset 112,
hit targets (40 min / 48 primary), 390 × 844 phone canvas, motion (press 120 ms @ 0.97, screen
enter 300 ms, sheets 280 ms `cubic-bezier(.2,.8,.2,1)`, page turn 220 ms), type scale, glass
elevation recipe, and the 24-grid / 1.7-stroke icon set.

## Mushaf page colours

Six page presets drive the printed reader, and each theme declares its default via `pageAuto`:

| Name | bg | ink | frame |
|---|---|---|---|
| Cream | `#FBF5E6` | `#1B160E` | `#B0832F` |
| White | `#FFFFFF` | `#111111` | `#9A6A1E` |
| Sepia | `#F0E2C2` | `#3A2A12` | `#8E6420` |
| Mint | `#E8F0E3` | `#17251A` | `#3F7F52` |
| Dusk | `#1D2433` | `#E9E4D8` | `#C9A55A` |
| Night | `#060606` | `#E4DFD3` | `#B89650` |

Dark themes default to `night`/`dusk`, light themes to `cream`/`white`/`sepia`.

## Prayer-driven sky

When a theme runs `skyMode: prayer`, the hero gradient follows the current prayer instead of the
theme palette — this is the mechanic behind Five Skies. Values live in `themes.json → prayerSky`.

## Running the prototypes

The HTML prototypes load JSX over XHR, so they must be **served**, never opened as `file://`:

```bash
cd design/prototype/athar && python3 -m http.server 8100
cd design/prototype/noor  && python3 -m http.server 8101
```

The Athar prototype keeps its assets at `design/assets/` — copy or symlink `design/assets` next to
the prototype before serving if you want the Mushaf page images and artwork to render.

> **Do not port `tweaks_panel.jsx`.** It is a design-time control panel, not product code.

## Rules for contributors

1. Never hand-edit anything under `tokens/css/` or `tokens/dist/` — edit `themes.json`, then run
   `build.py`.
2. Never add a colour to one platform only. Add the token to `themes.json`, and the generator
   fans it out.
3. A new theme must fill every colour channel and every `dna` field; `--check` in CI will catch
   drift between the source and the artefacts.
4. Keep the existing names (`oasis`, `fiveskies`, `golden`, `tayiba`) stable — native persisted
   state and the Appearance picker reference them by id.
5. Layout changes belong in `dna`, not in per-screen overrides. That is the whole point.
