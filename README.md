# Quran Tayiba

Quran Tayiba (formerly ATHAR Golden): 100% ATHAR prototype + all good features from 15 analysed apps, rebuilt native-first per the approved redesign blueprint (docs/13-redesign-blueprint-approved.md, approved 2026-12-15).

- **native/ios** — Swift/SwiftUI (the product)
- **native/android** — Kotlin/Jetpack Compose (the product)
- **react-native** — labelled web preview only, mirrored for Vercel testing; not the product
- **design** — unified Noor × Athar style system: design tokens, prototypes, artwork, screenshots (see [design/README.md](design/README.md))
- **docs** — consolidated document set + approved redesign blueprint

## Repository layout

```
design/                     ← single source of truth for the visual language
├── tokens/                 ← themes.json + generator → CSS / TS / Dart / Swift
├── prototype/noor/         ← Noor v2 style explorer (16 styles × 10 home layouts × 5 nav)
├── prototype/athar/        ← Athar v2 handoff prototype (12 themes, printed + text Mushaf)
├── assets/                 ← shared artwork + Madinah Mushaf page scans
├── screenshots/            ← captured reference frames
└── HANDOFF-ATHAR.md        ← original screen-by-screen handoff brief

native/                     ← the product
├── ios/                    ← SwiftUI
├── android/                ← Kotlin / Jetpack Compose
└── shared/                 ← themes.json registry, feature registry, API contracts

docs/                       ← blueprint, specs, tickets, licensing register
react-native/               ← web preview only (Vercel testing)
windows/                    ← desktop shell
scripts/                    ← CI asset materialisation
```

## Design system (Noor × Athar, 2026-12-17)

The uploaded design bundle has been reorganised into `design/` and unified with the existing theme
registry. Two overlapping design systems became one token set of **26 themes**.

- **Single source of truth:** `design/tokens/themes.json` — 26 themes × 33 colour channels, font
  recipe, layout DNA, backdrop, glass spec, Mushaf page default.
- **Generated for every platform:** `python3 design/tokens/build.py` emits CSS custom properties,
  TypeScript, Dart/Flutter, SwiftUI and a minified JSON payload. Never hand-edit the outputs.
- **Layout DNA, not just palettes:** each theme declares its navigation pattern (`tab` / `dock` /
  `pill` / `drawer` / `top` / `fab`), home layout (10 variants), card treatment, radius, density and
  Quran view — so switching a theme changes structure, not only colour.
- **Launch-primary themes:** `oasis` (default), `fiveskies`, `golden`, `tayiba`, `night`.
- **Verified:** `themes.json` passes its JSON Schema, `themes.ts` compiles under `tsc --strict`,
  `themes.dart` passes `dart analyze`. `Themes.swift` is structurally validated only — this build
  image has no Swift toolchain, so it must be build-verified on macOS.

Details, token reference and contribution rules: **[design/README.md](design/README.md)** and
**[design/tokens/README.md](design/tokens/README.md)**.

## Redesign (blueprint implementation)
- Exactly 5 tabs: Home / Quran / Dhikr / Prayer / Me. Design packs in Me > Look & Feel (5 launch packs primary, Golden main). Feature Index is internal QA/search only, not a tab.
- Golden language: mihrab arch rationed (prayer, reader heading, completion); three fields — emerald frame, sand #F3EAD3 daily, cream #FBF3DC scripture only; gold for significance only; ornament levels; Arabic-first type.
- 4-band hubs, onboarding 7 steps, Home daily spine Fajr -> azkar -> wird -> ayah -> istighfar, Quran library -> edition -> reader -> ayah panel -> study. One primary action per screen; daily <=2 taps, any feature <=3.
- All 144 features placed once: Home 33, Quran 35, Dhikr 16, Prayer 18, Me 18, Contextual 24 (native/shared/feature-registry.csv). 7 Mushaf catalogue entries (only Hafs artwork real; Warsh/Qaloon non-selectable licence-pending); licensed-pending editions absent from production surfaces, auditable in internal QA, never substituted.
- Compile limits: iOS needs Mac/Xcode, Android needs Android Studio/JDK17+SDK35; neither compile-verified on the Linux build machine, structurally verified.


## Quran Tayiba merge (2026-12-15)
- Product name is **Quran Tayiba** user-facing on all platforms (repo/folder and internal identifiers unchanged).
- Exact Mushaf: Quran Tayiba's printed Madinah pages — 604 vector SVG pages (KFQC Hafs) from `cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/NNN.svg` with ayah tap polygons, cached/prefetched, sanitized, inside the Golden physical-book flow (full-screen cover, page turn, Books/Audio/Alerts/Tools/Quran). Fallback KFGQPC Uthmanic Hafs text labelled not-the-printed-page; non-Hafs editions never substituted with Hafs artwork.
- Tayiba features merged into Tools/Books: 25 themes, memorise spaced review, Qaida 9 lessons, full 99 Names, 33 Quranic duas, Hijri calendar, nearby mosques/halal (OSM), progress/khatm, bookmarks, ayah search, translation/tafsir/reciter catalogues.
- Licences to verify before release: quran-ws/KFQC SVG artwork terms, KFGQPC font EULA, OSM ODbL attribution, translation/tafsir/reciter content rights.
