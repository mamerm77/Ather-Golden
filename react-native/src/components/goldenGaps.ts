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

/* ---------------- Video 1 gaps (Explore / Index / copies) -------- */

/** Madani surahs (Tanzil revelation-type metadata); rest are Makki. */
export const MADANI_SURAHS = new Set([
  2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57, 58, 59, 60,
  61, 62, 63, 64, 65, 66, 76, 98, 99, 110,
]);
export const revelationPlace = (surah: number): 'Makki' | 'Madani' =>
  MADANI_SURAHS.has(surah) ? 'Madani' : 'Makki';

export type HizbQuarter = {
  juz: number; hizb: number; quarter: number; // quarter 1..4 in hizb
  fraction: number; // 0.25 / 0.5 / 0.75 / 1
  page: number; // nearest printed page (juz starts are exact)
  exact: boolean;
};

/**
 * The eight hizb quarters of a juz' (2 hizb x 4 quarters). Juz'
 * start pages are the exact Madinah starts above; quarter starts
 * are interpolated across the juz' span (a quarter is ~2.5 printed
 * pages), so only the first quarter's page is exact — callers
 * label the rest as nearest-page estimates, never as printed fact.
 */
export const hizbQuartersForJuz = (juz: number): HizbQuarter[] => {
  const j = Math.min(30, Math.max(1, Math.round(juz) || 1));
  const start = JUZ_START_PAGES[j - 1];
  const end = j < 30 ? JUZ_START_PAGES[j] : TOTAL_PAGES + 1;
  return Array.from({ length: 8 }, (_, i) => ({
    juz: j,
    hizb: (j - 1) * 2 + Math.floor(i / 4) + 1,
    quarter: (i % 4) + 1,
    fraction: (i % 4 + 1) / 4,
    page: clampPage(start + Math.floor((i * (end - start)) / 8)),
    exact: i === 0,
  }));
};

export type SavedSort = 'date' | 'page';
export type SavedItem = { key: string; page: number; order: number };

/**
 * Notes/Bookmarks ordering (Index tabs): by date = most recently
 * added first (insertion order is the only date the preview
 * stores), by page = printed-page order, ties keep insertion.
 */
export const sortSavedItems = <T extends SavedItem>(
  items: T[], sort: SavedSort,
): T[] => [...items].sort((a, b) => sort === 'date'
  ? b.order - a.order
  : a.page - b.page || a.order - b.order);

/**
 * Minutes from `nowMinutes` (city clock) until a prayer at
 * `prayerMinutes`, wrapping past midnight for tomorrow's Fajr.
 */
export const minutesUntilPrayer = (
  nowMinutes: number, prayerMinutes: number, tomorrow = false,
): number => {
  const diff = prayerMinutes - nowMinutes + (tomorrow ? 1440 : 0);
  return ((diff % 1440) + 1440) % 1440;
};

/** "7h 12m" / "12m" / "under a minute" countdown wording. */
export const countdownLabel = (totalMinutes: number): string => {
  const m = Math.max(0, Math.round(totalMinutes));
  if (m < 1) return 'under a minute';
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
};

/** Carousel dots collapse to "n / total" past seven copies. */
export const carouselDotsLabel = (index: number, total: number): string =>
  total > 7 ? `${index + 1} / ${total}` : '';

/** Add-copy name gate: Add stays disabled until a name is entered. */
export const canAddCopy = (name: unknown): boolean =>
  sanitiseCopyName(name).length > 0;

/* ---------------- Video 2 gaps (spreads / player / playlists) ---- */

/** Facing spread for a page: odd page right, even page left (RTL). */
export const spreadForPage = (page: number): { right: number; left: number } => {
  const p = clampPage(page);
  const right = p % 2 === 1 ? p : p - 1;
  return { right, left: Math.min(TOTAL_PAGES, right + 1) };
};
export const SPREAD_COUNT = TOTAL_PAGES / 2;
export const spreadIndexForPage = (page: number): number =>
  Math.floor((clampPage(page) - 1) / 2);

/** Explore/reader zoom slider: 50–200%, 5% steps, 100% = printed size. */
export const ZOOM_MIN = 50;
export const ZOOM_MAX = 200;
export const clampZoom = (pct: unknown): number => {
  const n = Number(pct);
  if (!Number.isFinite(n) || n <= 0) return 100;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(n / 5) * 5));
};
/** Tajweed colour layer is shown at/above this zoom (Video 2). */
export const TAJWEED_ZOOM_PCT = 125;
export const isTajweedZoom = (pct: unknown): boolean =>
  clampZoom(pct) >= TAJWEED_ZOOM_PCT;

/** Global ayah number (1..6236) from surah ayah counts. */
export const globalAyahNumber = (
  surah: number, ayah: number, ayahCounts: number[],
): number => ayahCounts.slice(0, Math.max(0, surah - 1))
  .reduce((a, b) => a + b, 0) + Math.max(1, ayah);

/** Normalised repeat range inside one surah (from <= to, clamped). */
export const repeatRange = (
  from: number, to: number, surahAyahs: number,
): { from: number; to: number } => {
  const cap = Math.max(1, surahAyahs);
  const a = Math.min(cap, Math.max(1, Math.round(from) || 1));
  const b = Math.min(cap, Math.max(1, Math.round(to) || a));
  return { from: Math.min(a, b), to: Math.max(a, b) };
};

/**
 * Preset playlists observed in Video 2 (names only; contents were
 * not established, so these surah selections are our own authored
 * defaults and are labelled as such in the UI).
 */
export const PRESET_PLAYLISTS: { name: string; surahs: number[] }[] = [
  { name: 'Short', surahs: [112, 113, 114] },
  { name: 'Juz Amma', surahs: Array.from({ length: 37 }, (_, i) => 78 + i) },
  { name: 'Daily four', surahs: [36, 56, 67, 78] },
  { name: 'three Quls', surahs: [109, 112, 113, 114] },
  { name: 'Friday Kahf', surahs: [18] },
  { name: 'Before sleep', surahs: [67, 112, 113, 114] },
  { name: 'Ruqyah', surahs: [1, 112, 113, 114] },
  { name: 'Night', surahs: [67, 73] },
  { name: 'Friday Reading', surahs: [18, 36] },
];

/** Amplifier slider: 50–200% requested gain, output capped at 100%. */
export const amplifierVolume = (pct: unknown): number => {
  const n = Number(pct);
  if (!Number.isFinite(n) || n <= 0) return 1;
  return Math.min(1, Math.max(0.1, n / 100));
};
