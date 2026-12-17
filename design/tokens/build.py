#!/usr/bin/env python3
"""
Generate platform artefacts from design/tokens/themes.json.

  python3 design/tokens/build.py            # write all targets
  python3 design/tokens/build.py --check    # fail if any target is stale

Targets
  css/noor-themes.css        CSS custom properties, one [data-theme] block per theme
  dist/themes.ts             typed TypeScript module
  dist/themes.dart           Flutter/Dart module (const maps + light helpers)
  dist/themes.json           minified token payload for runtime fetches
  dist/swift/Themes.swift    SwiftUI token structs
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tokenlib import solid  # noqa: E402

ROOT = os.path.dirname(os.path.abspath(__file__))
DOC = json.load(open(os.path.join(ROOT, 'themes.json'), encoding='utf-8'))

THEMES = DOC['themes']

# Derived, mobile-safe opaque anchors computed once into themes.json.
# They are re-emitted explicitly per target, so skip them in raw colour loops.
DERIVED_COLOR_KEYS = {'accentSolid', 'ctaSolid', 'bgSolid', 'cardSolidOpaque'}

G = DOC['globalTokens']


# ───────────────────────────────────────────────────────────── CSS ──
def hex_to_rgb(v):
    if not v or not v.startswith('#'):
        return None
    h = v.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    if len(h) != 6:
        return None
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def css_blocks():
    out = ['/* ==========================================================================',
           '   Noor · Athar — CSS theme tokens',
           '   GENERATED FILE — edit design/tokens/themes.json then run:',
           '     python3 design/tokens/build.py',
           '   ========================================================================== */',
           '',
           ':root {']
    # global tokens once
    out.append('  --noor-space-base: 4px;')
    for s in G['spacing']:
        out.append(f'  --noor-space-{s}: {s}px;')
    out.append(f"  --noor-pad-x: {G['screenPaddingX']}px;")
    out.append(f"  --noor-pad-title: {G['screenPaddingTitle']}px;")
    out.append(f"  --noor-pad-top: {G['screenPaddingTop']}px;")
    out.append(f"  --noor-inset-tabbar: {G['tabBarContentInset']}px;")
    out.append(f"  --noor-hit-min: {G['hitTargetMin']}px;")
    out.append(f"  --noor-hit-primary: {G['hitTargetPrimary']}px;")
    out.append(f"  --noor-radius-pill: {G['radiusPill']}px;")
    m = G['motion']
    out.append(f"  --noor-press-scale: {m['pressScale']};")
    out.append(f"  --noor-press-ms: {m['pressMs']}ms;")
    out.append(f"  --noor-enter-ms: {m['screenEnterMs']}ms;")
    out.append(f"  --noor-sheet-ms: {m['sheetEnterMs']}ms;")
    out.append(f"  --noor-sheet-ease: {m['sheetEasing']};")
    t = G['typeScale']
    out.append(f"  --noor-title-size: {t['screenTitle']['size']}px;")
    out.append(f"  --noor-body-size: {t['body'][0]}px;")
    out.append(f"  --noor-meta-size: {t['meta'][0]}px;")
    out.append(f"  --noor-eyebrow-size: {t['eyebrow']['size']}px;")
    out.append(f"  --noor-eyebrow-track: {t['eyebrow']['tracking']};")
    out.append(f"  --noor-quran-size: {t['quranDefault']}px;")
    out.append(f"  --noor-quran-leading: {t['quranLineHeight']};")
    e = G['elevation']
    out.append(f"  --noor-glass-blur: {e['glassBlur']}px;")
    out.append(f"  --noor-glass-sat: {e['glassSaturate']};")
    out.append(f"  --noor-shadow-glass-dark: {e['glassCardShadowDark']};")
    out.append(f"  --noor-shadow-glass-light: {e['glassCardShadowLight']};")
    out.append(f"  --noor-shadow-flat: {e['flatCardShadowLight']};")
    out.append('}')

    for tid, th in THEMES.items():
        c = th['colors']
        f = th['fonts']
        d = th['dna']
        out.append('')
        out.append(f'/* {th["name"]} — {th["tag"]} [{th["group"]}] */')
        out.append(f'[data-theme="{tid}"] {{')
        for k, v in c.items():
            if v is None or k in DERIVED_COLOR_KEYS:
                continue
            out.append(f'  --t-{k}: {v};')
        out.append(f'  --t-solid-accent: {c.get("accentSolid") or solid(c["accent"])};')
        out.append(f'  --t-solid-cta: {c.get("ctaSolid") or solid(c["cta"], solid(c["accent"]))};')
        out.append(f'  --t-solid-bg: {c.get("bgSolid") or solid(c["bg"], "#000000")};')
        out.append(f'  --t-solid-card: {c.get("cardSolidOpaque") or solid(c.get("cardSolid") or c.get("card"), "#FFFFFF")};')
        out.append(f'  --t-ui-font: "{f["ui"]}", system-ui, sans-serif;')
        out.append(f'  --t-display-font: "{f["display"]}", Georgia, serif;')
        out.append(f'  --t-display-weight: {f["displayWeight"]};')
        out.append(f'  --t-display-track: {f["displayTrack"]};')
        out.append(f'  --t-ar-font: "{f["ar"]}", serif;')
        out.append(f'  --t-arui-font: "{f["arUi"]}", sans-serif;')
        out.append(f'  --t-radius: {d["radius"]}px;')
        out.append(f'  --t-radius-tile: {round(d["radius"] * G["tileRadiusFactor"])}px;')
        out.append(f'  --t-density: {d["density"]};')
        out.append(f'  --t-icon-stroke: {d["icon"]};')
        out.append(f'  --t-dark: {1 if th["dark"] else 0};')
        out.append(f'  --t-glass: {1 if th["glass"] else 0};')
        bd = th['backdrop']
        if bd['kind'] == 'mesh':
            out.append(f'  --t-backdrop: {bd["mesh"]};')
        else:
            out.append(f'  --t-backdrop: linear-gradient(180deg, {bd["from"]} 0px, {bd["to"]} {bd["stopped"] if "stopped" in bd else bd["stopsAt"]}px);')
        out.append('}')
    return '\n'.join(out) + '\n'


# ──────────────────────────────────────────────────── TypeScript ──
def ts_module():
    rows = []
    for tid, th in THEMES.items():
        c, f, d = th['colors'], th['fonts'], th['dna']
        rows.append('  ' + tid + ': {')
        rows.append(f'    id: {json.dumps(tid)}, name: {json.dumps(th["name"])}, '
                    f'nameAr: {json.dumps(th["nameAr"], ensure_ascii=False)}, tag: {json.dumps(th["tag"])},')
        rows.append(f'    group: {json.dumps(th["group"])}, dark: {str(th["dark"]).lower()}, '
                    f'glass: {str(th["glass"]).lower()}, pattern: {json.dumps(th["pattern"])},')
        rows.append('    colors: {')
        for k, v in c.items():
            if v is None or k in DERIVED_COLOR_KEYS:
                continue
            rows.append(f'      {k}: {json.dumps(v, ensure_ascii=False)},')
        rows.append(f'      accentSolid: {json.dumps(c.get("accentSolid") or solid(c["accent"]))},')
        rows.append(f'      ctaSolid: {json.dumps(c.get("ctaSolid") or solid(c["cta"], solid(c["accent"])))} ,')
        rows.append('    },')
        rows.append('    fonts: {')
        for k, v in f.items():
            if isinstance(v, str):
                rows.append(f'      {k}: {json.dumps(v, ensure_ascii=False)},')
            else:
                rows.append(f'      {k}: {v},')
        rows.append('    },')
        rows.append('    dna: {')
        for k, v in d.items():
            if isinstance(v, bool):
                rows.append(f'      {k}: {str(v).lower()},')
            elif isinstance(v, str):
                rows.append(f'      {k}: {json.dumps(v)},')
            else:
                rows.append(f'      {k}: {v},')
        rows.append('    },')
        rows.append(f'    pageAuto: {json.dumps(th["pageAuto"])},')
        bd = th['backdrop']
        rows.append('    backdrop: {')
        rows.append(f'      kind: {json.dumps(bd["kind"])},')
        rows.append(f'      mesh: {json.dumps(bd["mesh"]) if bd.get("mesh") else "null"},')
        if bd.get('from'):
            rows.append(f'      from: {json.dumps(bd["from"])},')
        if bd.get('to'):
            rows.append(f'      to: {json.dumps(bd["to"])},')
        if bd.get('stopsAt') is not None:
            rows.append(f'      stopsAt: {bd["stopsAt"]},')
        rows.append(f'      orbs: {str(bd["orbs"]).lower()},')
        rows.append(f'      pattern: {json.dumps(bd["pattern"]) if bd.get("pattern") else "null"},')
        rows.append(f'      patternOpacity: {bd["patternOpacity"]},')
        rows.append('    },')
        gs = th.get('glassSpec')
        if gs:
            rows.append('    glassSpec: {')
            for k, v in gs.items():
                if isinstance(v, str):
                    rows.append(f'      {k}: {json.dumps(v)},')
                else:
                    rows.append(f'      {k}: {v},')
            rows.append('    },')
        else:
            rows.append('    glassSpec: null,')
        pr = th['preset']
        rows.append('    preset: {')
        for k, v in pr.items():
            rows.append(f'      {k}: {json.dumps(v, ensure_ascii=False)},')
        rows.append('    },')
        rows.append('  },')

    return f'''/**
 * Noor · Athar — design tokens (TypeScript)
 * GENERATED FILE — edit design/tokens/themes.json then run:
 *   python3 design/tokens/build.py
 */

export type ThemeGroup = 'Reference' | 'Heritage' | 'Modern' | 'Glass' | 'Concept' | 'Seasonal';
export type NavKind = 'tab' | 'dock' | 'pill' | 'drawer' | 'top' | 'fab';
export type HomeLayout = 'hero' | 'sky' | 'list' | 'grid' | 'bento' | 'timeline'
  | 'widgets' | 'dial' | 'stories' | 'editorial';
export type CardKind = 'flat' | 'solid' | 'outline' | 'glass' | 'ornate' | 'shadow'
  | 'chunky' | 'clay' | 'rule' | 'block';

export interface ThemeColors {{
  bg: string; bgTop: string; surface: string; surface2: string;
  card: string; cardSolid: string; line: string;
  ink: string; ink2: string;
  accent: string; accentInk: string; accent2: string; soft: string;
  cta: string; ctaInk: string; cta2: string; cta2Ink: string;
  hero: string; heroInk: string; title: string;
  sky1: string; sky2: string; silhouette: string; glow: string;
  page: string; pageInk: string; pageFrame: string;
  quranInk: string; tabBg: string;
  accentSolid: string; ctaSolid: string;
}}

export interface ThemeFonts {{
  ui: string; display: string; displayWeight: number; displayTrack: string;
  ar: string; arUi: string;
}}

export interface ThemeDna {{
  nav: NavKind; home: HomeLayout; card: CardKind;
  header: 'large' | 'center' | 'mast'; pattern: string;
  radius: number; density: number; quran: 'verse' | 'page';
  icon: number; upper: boolean; arch: boolean; playful: boolean; ramadan: boolean;
}}

export interface Preset {{
  label: string; tabSet: 'athar' | 'skies' | 'tayiba';
  heroArt: string; readMode: 'printed' | 'text';
  frame: 'ornate' | 'classic' | 'minimal'; pageColor: string;
}}

export interface Backdrop {{
  kind: 'mesh' | 'linear'; mesh?: string | null;
  from?: string; to?: string; stopsAt?: number;
  orbs: boolean; pattern: string | null; patternOpacity: number;
}}

export interface GlassSpec {{
  tint: string; cardFill: string; blur: number; saturate: number;
  borderWidth: number; borderColor: string; innerHighlight: string;
  shadow: string; shadowSpec: string;
  navBlur: number; navSaturate: number; navFill: string;
}}

export interface Theme {{
  id: string; name: string; nameAr: string; tag: string;
  group: ThemeGroup; dark: boolean; glass: boolean; pattern: string;
  colors: ThemeColors; fonts: ThemeFonts; dna: ThemeDna;
  pageAuto: string; backdrop: Backdrop; glassSpec: GlassSpec | null; preset: Preset;
}}

export const THEMES: Record<string, Theme> = {{
{chr(10).join(rows)}
}};

export const THEME_ORDER: string[] = {json.dumps(list(THEMES.keys()))};

export const GROUP_ORDER: ThemeGroup[] = ['Reference', 'Heritage', 'Modern', 'Glass', 'Concept', 'Seasonal'];

export const PAGE_COLORS = {json.dumps(DOC['pageColors'], ensure_ascii=False, indent=2)};

export const PRAYER_SKY = {json.dumps(DOC['prayerSky'], ensure_ascii=False, indent=2)};

export const TAB_SETS = {json.dumps(DOC['tabSets'], ensure_ascii=False, indent=2)};

export const PRESETS = {json.dumps(DOC['presets'], ensure_ascii=False, indent=2)};

export const GLOBAL_TOKENS = {json.dumps(G, ensure_ascii=False, indent=2)};

export const DEFAULT_THEME = {json.dumps(DOC['meta']['defaultTheme'])};
export const PRIMARY_THEMES = {json.dumps(DOC['meta']['primaryThemes'])};

export function themeById(id: string): Theme {{
  return THEMES[id] ?? THEMES[DEFAULT_THEME];
}}

export function themesByGroup(): Record<string, Theme[]> {{
  const out: Record<string, Theme[]> = {{}};
  for (const g of GROUP_ORDER) out[g] = [];
  for (const id of THEME_ORDER) out[THEMES[id].group].push(THEMES[id]);
  return out;
}}

/** Flatten a CSS gradient / rgba() token down to an opaque #rrggbb. */
export function solidColor(token: string, fallback = '#000000'): string {{
  if (!token) return fallback;
  if (token.startsWith('#')) return token;
  const rgba = token.match(/rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/);
  if (rgba) {{
    const [r, g, b] = [1, 2, 3].map(i => Math.round(parseFloat(rgba[i])));
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }}
  const hex = token.match(/#[0-9a-fA-F]{{3,8}}/);
  return hex ? hex[0] : fallback;
}}
'''


# ────────────────────────────────────────────────────────── Dart ──
def dart_module():
    def s(v):
        return json.dumps(v, ensure_ascii=False) if isinstance(v, str) else str(v)

    entries = []
    for tid, th in THEMES.items():
        c, f, d = th['colors'], th['fonts'], th['dna']
        entries.append(f"  '{tid}': AppTheme(")
        entries.append(f"    id: '{tid}',")
        entries.append(f"    name: {s(th['name'])},")
        entries.append(f"    nameAr: {s(th['nameAr'])},")
        entries.append(f"    tag: {s(th['tag'])},")
        entries.append(f"    group: {s(th['group'])},")
        entries.append(f"    dark: {'true' if th['dark'] else 'false'},")
        entries.append(f"    glass: {'true' if th['glass'] else 'false'},")
        entries.append(f"    pattern: {s(th['pattern'])},")
        entries.append("    colors: AppColors(")
        for k, v in c.items():
            if v is None or k in DERIVED_COLOR_KEYS:
                continue
            if k in ('pageInk', 'pageFrame'):
                continue
            entries.append(f"      {k}: {s(v)},")
        entries.append(f"      pageInk: {s(c.get('pageInk') or c['quranInk'])},")
        entries.append(f"      pageFrame: {s(c.get('pageFrame') or c['accent'])},")
        entries.append(f"      accentSolid: {s(c.get('accentSolid') or solid(c['accent']))},")
        entries.append(f"      ctaSolid: {s(c.get('ctaSolid') or solid(c['cta'], solid(c['accent'])))},")
        entries.append("    ),")
        entries.append("    fonts: AppFonts(")
        entries.append(f"      ui: {s(f['ui'])},")
        entries.append(f"      display: {s(f['display'])},")
        entries.append(f"      displayWeight: {f['displayWeight']},")
        entries.append(f"      displayTrack: {s(f['displayTrack'])},")
        entries.append(f"      ar: {s(f['ar'])},")
        entries.append(f"      arUi: {s(f['arUi'])},")
        entries.append("    ),")
        entries.append("    dna: AppDna(")
        entries.append(f"      nav: {s(d['nav'])}, home: {s(d['home'])}, card: {s(d['card'])},")
        entries.append(f"      header: {s(d['header'])}, pattern: {s(d['pattern'])},")
        entries.append(f"      radius: {d['radius']}, density: {d['density']},")
        entries.append(f"      quran: {s(d['quran'])}, icon: {d['icon']},")
        entries.append(f"      upper: {'true' if d['upper'] else 'false'},")
        entries.append(f"      arch: {'true' if d['arch'] else 'false'},")
        entries.append(f"      playful: {'true' if d['playful'] else 'false'},")
        entries.append(f"      ramadan: {'true' if d['ramadan'] else 'false'},")
        entries.append("    ),")
        entries.append(f"    pageAuto: {s(th['pageAuto'])},")
        bd = th['backdrop']
        entries.append(f"    backdrop: AppBackdrop(kind: {s(bd['kind'])}, mesh: {s(bd['mesh']) if bd.get('mesh') else 'null'}, "
                       f"from: {s(bd.get('from')) if bd.get('from') else 'null'}, to: {s(bd.get('to')) if bd.get('to') else 'null'}, "
                       f"pattern: {s(bd.get('pattern')) if bd.get('pattern') else 'null'}),")
        entries.append(f"    preset: AppPreset(label: {s(th['preset']['label'])}, tabSet: {s(th['preset']['tabSet'])}, "
                       f"heroArt: {s(th['preset']['heroArt'])}, readMode: {s(th['preset']['readMode'])}, "
                       f"frame: {s(th['preset']['frame'])}, pageColor: {s(th['preset']['pageColor'])}),")
        entries.append("  ),")

    page_colors = ',\n'.join(
        f"  '{k}': AppPageColor(name: {s(v['name'])}, bg: {s(v['bg'])}, ink: {s(v['ink'])}, frame: {s(v['frame'])})"
        for k, v in DOC['pageColors'].items())

    return f'''// Noor · Athar — design tokens (Dart / Flutter)
// GENERATED FILE — edit design/tokens/themes.json then run:
//   python3 design/tokens/build.py

// ignore_for_file: constant_identifier_names

/// Named colour channels for one theme.
class AppColors {{
{chr(10).join(f"  final String {k};" for k in ["bg", "bgTop", "surface", "surface2", "card", "cardSolid", "line", "ink", "ink2", "accent", "accentInk", "accent2", "soft", "cta", "ctaInk", "cta2", "cta2Ink", "hero", "heroInk", "title", "sky1", "sky2", "silhouette", "glow", "page", "pageInk", "pageFrame", "quranInk", "tabBg", "accentSolid", "ctaSolid"])}

  const AppColors({{
{chr(10).join(f"    required this.{k}," for k in ["bg", "bgTop", "surface", "surface2", "card", "cardSolid", "line", "ink", "ink2", "accent", "accentInk", "accent2", "soft", "cta", "ctaInk", "cta2", "cta2Ink", "hero", "heroInk", "title", "sky1", "sky2", "silhouette", "glow", "page", "pageInk", "pageFrame", "quranInk", "tabBg", "accentSolid", "ctaSolid"])}
  }});
}}

/// Font family + weight recipe for one theme.
class AppFonts {{
  final String ui;
  final String display;
  final int displayWeight;
  final String displayTrack;
  final String ar;
  final String arUi;

  const AppFonts({{
    required this.ui,
    required this.display,
    required this.displayWeight,
    required this.displayTrack,
    required this.ar,
    required this.arUi,
  }});
}}

/// Layout DNA — drives structure, not just colour.
class AppDna {{
  final String nav;
  final String home;
  final String card;
  final String header;
  final String pattern;
  final int radius;
  final double density;
  final String quran;
  final double icon;
  final bool upper;
  final bool arch;
  final bool playful;
  final bool ramadan;

  const AppDna({{
    required this.nav,
    required this.home,
    required this.card,
    required this.header,
    required this.pattern,
    required this.radius,
    required this.density,
    required this.quran,
    required this.icon,
    required this.upper,
    required this.arch,
    required this.playful,
    required this.ramadan,
  }});
}}

class AppBackdrop {{
  final String kind;
  final String? mesh;
  final String? from;
  final String? to;
  final String? pattern;

  const AppBackdrop({{required this.kind, this.mesh, this.from, this.to, this.pattern}});
}}

class AppPreset {{
  final String label;
  final String tabSet;
  final String heroArt;
  final String readMode;
  final String frame;
  final String pageColor;

  const AppPreset({{
    required this.label,
    required this.tabSet,
    required this.heroArt,
    required this.readMode,
    required this.frame,
    required this.pageColor,
  }});
}}

class AppPageColor {{
  final String name;
  final String bg;
  final String ink;
  final String frame;

  const AppPageColor({{required this.name, required this.bg, required this.ink, required this.frame}});
}}

/// One complete theme.
class AppTheme {{
  final String id;
  final String name;
  final String nameAr;
  final String tag;
  final String group;
  final bool dark;
  final bool glass;
  final String pattern;
  final AppColors colors;
  final AppFonts fonts;
  final AppDna dna;
  final String pageAuto;
  final AppBackdrop backdrop;
  final AppPreset preset;

  const AppTheme({{
    required this.id,
    required this.name,
    required this.nameAr,
    required this.tag,
    required this.group,
    required this.dark,
    required this.glass,
    required this.pattern,
    required this.colors,
    required this.fonts,
    required this.dna,
    required this.pageAuto,
    required this.backdrop,
    required this.preset,
  }});
}}

/// All {len(THEMES)} themes, keyed by id.
const Map<String, AppTheme> appThemeMap = {{
{chr(10).join(entries)}
}};

/// Canonical display order (Reference → Heritage → Modern → Glass → Concept → Seasonal).
const List<String> appThemeOrder = {json.dumps(list(THEMES.keys()))};

const List<String> appThemeGroups = ['Reference', 'Heritage', 'Modern', 'Glass', 'Concept', 'Seasonal'];

const String appDefaultTheme = {json.dumps(DOC['meta']['defaultTheme'])};

const List<String> appPrimaryThemes = {json.dumps(DOC['meta']['primaryThemes'])};

/// Printing-page colour presets for the Mushaf.
const Map<String, AppPageColor> appPageColors = {{
{page_colors},
}};

/// Sky gradient per prayer (used by the Five Skies hero when skyMode = prayer).
const Map<String, Map<String, dynamic>> appPrayerSky = {json.dumps(DOC['prayerSky'], indent=2)};

List<AppTheme> themesInGroup(String group) =>
    appThemeOrder.map((id) => appThemeMap[id]!).where((t) => t.group == group).toList();

AppTheme themeById(String id) => appThemeMap[id] ?? appThemeMap[appDefaultTheme]!;
'''


# ───────────────────────────────────────────────────────── Swift ──
def swift_module():
    def q(v):
        return json.dumps(v, ensure_ascii=False)

    entries = []
    for tid, th in THEMES.items():
        c, f, d = th['colors'], th['fonts'], th['dna']
        entries.append(f'    Theme(')
        entries.append(f'        id: {q(tid)}, name: {q(th["name"])}, nameAr: {q(th["nameAr"])}, tag: {q(th["tag"])},')
        entries.append(f'        group: {q(th["group"])}, isDark: {"true" if th["dark"] else "false"}, '
                       f'isGlass: {"true" if th["glass"] else "false"}, pattern: {q(th["pattern"])},')
        entries.append('        colors: Colors(')
        for k, v in c.items():
            if v is None or k not in SWIFT_COLOR_KEYS or k in DERIVED_COLOR_KEYS:
                continue
            entries.append(f'            {k}: {q(v)},')
        entries.append(f'            pageInk: {q(c.get("pageInk") or c["quranInk"])},')
        entries.append(f'            pageFrame: {q(c.get("pageFrame") or c["accent"])},')
        entries.append(f'            accentSolid: {q(c.get("accentSolid") or solid(c["accent"]))},')
        entries.append(f'            ctaSolid: {q(c.get("ctaSolid") or solid(c["cta"], solid(c["accent"])))}')
        entries.append('        ),')
        entries.append(f'        fonts: Fonts(ui: {q(f["ui"])}, display: {q(f["display"])}, '
                       f'displayWeight: {f["displayWeight"]}, ar: {q(f["ar"])}, arUi: {q(f["arUi"])}),')
        entries.append(f'        dna: DNA(nav: {q(d["nav"])}, home: {q(d["home"])}, card: {q(d["card"])}, '
                       f'header: {q(d["header"])}, radius: {d["radius"]}, density: {d["density"]}, '
                       f'quran: {q(d["quran"])}, icon: {d["icon"]}, upper: {"true" if d["upper"] else "false"})')
        entries.append('    ),')

    return f'''// Noor · Athar — design tokens (SwiftUI)
// GENERATED FILE — edit design/tokens/themes.json then run:
//   python3 design/tokens/build.py

import SwiftUI

public struct Colors {{
{chr(10).join(f"    public let {k}: String" for k in list(SWIFT_COLOR_KEYS) + ['pageInk', 'pageFrame', 'accentSolid', 'ctaSolid'])}

    public init(
{chr(10).join(f"        {k}: String," for k in list(SWIFT_COLOR_KEYS) + ['pageInk', 'pageFrame', 'accentSolid', 'ctaSolid'])}
    ) {{
{chr(10).join(f"        self.{k} = {k}" for k in list(SWIFT_COLOR_KEYS) + ['pageInk', 'pageFrame', 'accentSolid', 'ctaSolid'])}
    }}
}}

public struct Fonts {{
    public let ui: String
    public let display: String
    public let displayWeight: Int
    public let ar: String
    public let arUi: String

    public init(ui: String, display: String, displayWeight: Int, ar: String, arUi: String) {{
        self.ui = ui
        self.display = display
        self.displayWeight = displayWeight
        self.ar = ar
        self.arUi = arUi
    }}
}}

public struct DNA {{
    public let nav: String
    public let home: String
    public let card: String
    public let header: String
    public let radius: Int
    public let density: Double
    public let quran: String
    public let icon: Double
    public let upper: Bool

    public init(nav: String, home: String, card: String, header: String,
                radius: Int, density: Double, quran: String, icon: Double, upper: Bool) {{
        self.nav = nav
        self.home = home
        self.card = card
        self.header = header
        self.radius = radius
        self.density = density
        self.quran = quran
        self.icon = icon
        self.upper = upper
    }}
}}

public struct Theme: Identifiable {{
    public let id: String
    public let name: String
    public let nameAr: String
    public let tag: String
    public let group: String
    public let isDark: Bool
    public let isGlass: Bool
    public let pattern: String
    public let colors: Colors
    public let fonts: Fonts
    public let dna: DNA

    public init(id: String, name: String, nameAr: String, tag: String, group: String,
                isDark: Bool, isGlass: Bool, pattern: String,
                colors: Colors, fonts: Fonts, dna: DNA) {{
        self.id = id
        self.name = name
        self.nameAr = nameAr
        self.tag = tag
        self.group = group
        self.isDark = isDark
        self.isGlass = isGlass
        self.pattern = pattern
        self.colors = colors
        self.fonts = fonts
        self.dna = dna
    }}
}}

public enum NoorThemes {{
    public static let defaultTheme = {q(DOC['meta']['defaultTheme'])}
    public static let order: [String] = {json.dumps(list(THEMES.keys()))}
    public static let groups: [String] = ["Reference", "Heritage", "Modern", "Glass", "Concept", "Seasonal"]

    public static let all: [Theme] = [
{chr(10).join(entries)}
    ]

    public static func theme(_ id: String) -> Theme {{
        all.first(where: {{ $0.id == id }}) ?? all.first(where: {{ $0.id == defaultTheme }})!
    }}
}}

public extension Color {{
    /// Build a Color from a token string, which may be #rrggbb, #rgb or rgba(r,g,b,a).
    init(token: String) {{
        let s = token.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") {{
            var hex = String(s.dropFirst())
            if hex.count == 3 {{ hex = hex.map {{ "\\($0)\\($0)" }}.joined() }}
            guard let v = UInt64(hex, radix: 16), hex.count == 6 else {{
                self = .clear; return
            }}
            self.init(.sRGB,
                      red: Double((v >> 16) & 0xFF) / 255,
                      green: Double((v >> 8) & 0xFF) / 255,
                      blue: Double(v & 0xFF) / 255)
            return
        }}
        let nums = s.replacingOccurrences(of: "rgba(", with: "")
            .replacingOccurrences(of: "rgb(", with: "")
            .replacingOccurrences(of: ")", with: "")
            .split(separator: ",").compactMap {{ Double($0.trimmingCharacters(in: .whitespaces)) }}
        if nums.count >= 3 {{
            self.init(.sRGB, red: nums[0] / 255, green: nums[1] / 255, blue: nums[2] / 255,
                      opacity: nums.count > 3 ? nums[3] : 1)
        }} else {{
            self = .clear
        }}
    }}
}}
'''


SWIFT_COLOR_KEYS = ['bg', 'bgTop', 'surface', 'surface2', 'card', 'cardSolid', 'line', 'ink', 'ink2',
                    'accent', 'accentInk', 'accent2', 'soft', 'cta', 'ctaInk', 'cta2', 'cta2Ink',
                    'hero', 'heroInk', 'title', 'sky1', 'sky2', 'silhouette', 'glow',
                    'page', 'quranInk', 'tabBg']


def write(path, content):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as fh:
        fh.write(content)
    return full


def main():
    check = '--check' in sys.argv
    targets = {
        'css/noor-themes.css': css_blocks(),
        'dist/themes.ts': ts_module(),
        'dist/themes.dart': dart_module(),
        'dist/themes.json': json.dumps(DOC, ensure_ascii=False, separators=(',', ':')),
        'dist/swift/Themes.swift': swift_module(),
    }
    stale = []
    for rel, content in targets.items():
        full = os.path.join(ROOT, rel)
        if check:
            if not os.path.exists(full) or open(full, encoding='utf-8').read() != content:
                stale.append(rel)
        else:
            write(rel, content)
            print(f'wrote {rel}  ({len(content) // 1024} KB)')
    if check:
        if stale:
            print('STALE: ' + ', '.join(stale))
            sys.exit(1)
        print('all artefacts up to date')
    else:
        print(f'{len(THEMES)} themes → {len(targets)} targets')


if __name__ == '__main__':
    main()
