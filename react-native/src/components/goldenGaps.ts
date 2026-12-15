/**
 * Golden Quran gap batch (preview): pure logic for the cover edit
 * pencil (per-copy rename), the cover/Books language pill, the
 * reader edge scrub thumb, auto-dark-by-device and the app-wide
 * info-card font-size slider. Side-effect free; unit-tested in
 * goldenGaps.test.mjs (`node --test src/components/goldenGaps.test.mjs`).
 */

/** App languages offered by the pill and Settings (one shared pref). */
export const LANGUAGES = ['English', 'العربية', 'اردو', 'Bahasa'] as const;

/** Next language in the pill cycle; unknown values restart at English. */
export const nextLanguage = (current: unknown): string => {
  const i = (LANGUAGES as readonly string[]).indexOf(String(current));
  return LANGUAGES[(i + 1) % LANGUAGES.length];
};

/** AsyncStorage pref key holding one Quran copy's renamed title. */
export const copyNamePrefKey = (editionId: string): string =>
  `copyName_${editionId}`;

/** A rename is trimmed and capped; empty means "use the edition name". */
export const sanitiseCopyName = (raw: unknown): string =>
  String(raw ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);

/** Display name for a copy: the persisted rename, else the edition. */
export const resolveCopyName = (
  prefs: Record<string, unknown> | undefined,
  editionId: string,
  fallback: string,
): string =>
  sanitiseCopyName(prefs?.[copyNamePrefKey(editionId)]) || fallback;

/** Madinah Mushaf page where each juz' begins (juz' 1..30). */
export const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 243, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
] as const;

export const TOTAL_PAGES = 604;

export const clampPage = (page: number, total = TOTAL_PAGES): number =>
  Math.min(total, Math.max(1, Math.round(page) || 1));

/** Juz' (1..30) containing a printed page. */
export const juzForPage = (page: number): number => {
  const p = clampPage(page);
  let juz = 1;
  for (let i = 0; i < JUZ_START_PAGES.length; i++)
    if (p >= JUZ_START_PAGES[i]) juz = i + 1;
  return juz;
};

/**
 * Edge scrub mapping: a finger Y inside the scrub track
 * [trackTop, trackTop + trackH] selects a page, top = page 1,
 * bottom = last page. Y outside the track clamps to the ends.
 */
export const pageFromEdgeY = (
  y: number, trackTop: number, trackH: number, total = TOTAL_PAGES,
): number => {
  if (!(trackH > 0)) return 1;
  const frac = Math.min(1, Math.max(0, (y - trackTop) / trackH));
  return clampPage(1 + frac * (total - 1), total);
};

/** Inverse: thumb centre Y for a page inside the scrub track. */
export const edgeYForPage = (
  page: number, trackTop: number, trackH: number, total = TOTAL_PAGES,
): number => trackTop + ((clampPage(page, total) - 1) / (total - 1)) * trackH;

/** Auto-dark: only the Settings opt-in + a dark device scheme darken. */
export const isAutoDark = (
  autoDarkByDevice: unknown, deviceScheme: unknown,
): boolean => autoDarkByDevice === true && deviceScheme === 'dark';

/** App-wide info-card font scale, percent (slider range 85..130). */
export const APP_FONT_MIN = 85;
export const APP_FONT_MAX = 130;
export const APP_FONT_STEP = 5;

export const appFontScalePct = (pref: unknown): number => {
  const n = Number(pref);
  if (!Number.isFinite(n) || n <= 0) return 100;
  const stepped = Math.round(n / APP_FONT_STEP) * APP_FONT_STEP;
  return Math.min(APP_FONT_MAX, Math.max(APP_FONT_MIN, stepped));
};

/** Scale a base info-card font size by the slider pref (1 decimal). */
export const scaledFont = (base: number, pref: unknown): number =>
  Math.round(base * (appFontScalePct(pref) / 100) * 10) / 10;

/** Slider value from a touch X inside a track of the given width. */
export const sliderValueFromX = (
  x: number, trackW: number,
  min = APP_FONT_MIN, max = APP_FONT_MAX, step = APP_FONT_STEP,
): number => {
  if (!(trackW > 0)) return min;
  const frac = Math.min(1, Math.max(0, x / trackW));
  const raw = min + frac * (max - min);
  return Math.min(max, Math.max(min, Math.round(raw / step) * step));
};
