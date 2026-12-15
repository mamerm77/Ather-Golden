/**
 * Prayer-time arithmetic for the labelled place (Dubai in this preview).
 *
 * Audit fix 2026-12-15: "now" must be read in the selected city's
 * timezone, never the viewer's device clock — a visitor in another
 * timezone otherwise sees the wrong next prayer / due azkar against
 * Dubai-labelled times. Sunrise is a boundary marker, not a prayer:
 * it is listed in the day but never returned as the next prayer.
 */

export const CITY = 'Dubai';
export const CITY_TIME_ZONE = 'Asia/Dubai';

/** Day rows in display order (Sunrise shown, labelled as a boundary). */
export const DAY_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
/** The five prayers — the only names next/current/markable may return. */
export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

/** Minutes since midnight in `timeZone` for instant `now`. */
export function minutesInTimeZone(now: Date, timeZone: string = CITY_TIME_ZONE): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  // h23 can report 24 at midnight in some engines; normalise.
  return (get('hour') % 24) * 60 + get('minute');
}

/** "05:33 (GST)" / "05:33" -> minutes since midnight, or null. */
export function timingMinutes(raw: string | undefined): number | null {
  if (!raw) return null;
  const m = raw.match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export type NextPrayer = { name: string; time: string; tomorrow: boolean };

/** Next of the five prayers at `now` in the city's timezone. */
export function nextPrayer(
  timings: Record<string, string>,
  now: Date = new Date(),
  timeZone: string = CITY_TIME_ZONE,
): NextPrayer | null {
  const mins = minutesInTimeZone(now, timeZone);
  for (const name of PRAYERS) {
    const at = timingMinutes(timings[name]);
    if (at !== null && at > mins) return { name, time: timings[name], tomorrow: false };
  }
  return timings.Fajr ? { name: 'Fajr', time: timings.Fajr, tomorrow: true } : null;
}

/**
 * Azkar set due at `now` in the city's timezone, anchored to the day's
 * actual prayer boundaries: morning Fajr→Dhuhr, after-salah Dhuhr→Asr,
 * evening Asr→Isha, before-sleeping Isha→Fajr.
 */
export function dueAzkarSetId(
  timings: Record<string, string>,
  now: Date = new Date(),
  timeZone: string = CITY_TIME_ZONE,
): string {
  const mins = minutesInTimeZone(now, timeZone);
  const fajr = timingMinutes(timings.Fajr);
  const dhuhr = timingMinutes(timings.Dhuhr);
  const asr = timingMinutes(timings.Asr);
  const isha = timingMinutes(timings.Isha);
  if (fajr === null || dhuhr === null || asr === null || isha === null) {
    // No usable boundaries: fall back to city-clock hour bands only.
    const h = Math.floor(mins / 60);
    if (h >= 4 && h < 12) return 'morning';
    if (h >= 15 && h < 20) return 'evening';
    if (h >= 20 || h < 4) return 'sleep';
    return 'after-salah';
  }
  if (mins >= fajr && mins < dhuhr) return 'morning';
  if (mins >= asr && mins < isha) return 'evening';
  if (mins >= isha || mins < fajr) return 'sleep';
  return 'after-salah';
}

/**
 * Saved Dubai times, used ONLY after a live fetch fails and always
 * labelled as saved/fallback in the UI — never captioned as live.
 * (14 Dec 2026, UAE method.)
 */
export const SAVED_DUBAI_TIMINGS: Record<string, string> = {
  Fajr: '05:33', Sunrise: '06:53', Dhuhr: '12:16',
  Asr: '15:14', Maghrib: '17:34', Isha: '18:54',
};

/* ------------------------------------------------------------------ */
/* Audit fixes 2026-12-16 (H3/H4/M1/M10). Pure logic, unit-tested    */
/* in src/components/auditFix.test.mjs.                               */
/* ------------------------------------------------------------------ */

/**
 * Prayer calculation method (Settings → Prayer settings) mapped to
 * Aladhan method ids. Empty/unknown pref = the city's own method.
 * 'custom' uses Aladhan method 99 with the fixed 18°/18° angles the
 * settings screen shows.
 */
export const PRAYER_METHOD_ALADHAN: Record<string,
  { method: number; methodSettings?: string; label: string }> = {
  uae: { method: 8, label: 'UAE method' },
  mwl: { method: 3, label: 'Muslim World League method' },
  ummalqura: { method: 4, label: 'Umm al-Qura method' },
  egypt: { method: 5, label: 'Egyptian method' },
  karachi: { method: 1, label: 'Karachi method' },
  isna: { method: 2, label: 'ISNA method' },
  custom: { method: 99, methodSettings: '18,null,18',
    label: 'Custom angles (Fajr 18°, Isha 18°)' },
};

export function resolvePrayerMethod(pref: unknown, cityMethod: number,
  cityMethodLabel: string): { method: number; methodSettings?: string;
  label: string; applied: boolean } {
  const hit = PRAYER_METHOD_ALADHAN[String(pref ?? '')];
  if (!hit) return { method: cityMethod, label: cityMethodLabel, applied: false };
  return { ...hit, applied: true };
}

/** Asr school for Aladhan: 0 = Standard (Shafi'i), 1 = Hanafi. */
export const asrSchool = (pref: unknown): 0 | 1 =>
  String(pref ?? '').toLowerCase().includes('hanafi') ? 1 : 0;

/** Aladhan timings URL with method + Asr school actually applied. */
export function aladhanTimingsUrl(city: string, country: string,
  resolved: { method: number; methodSettings?: string }, school: 0 | 1): string {
  const base = 'https://api.aladhan.com/v1/timingsByCity' +
    `?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}` +
    `&method=${resolved.method}&school=${school}`;
  return resolved.methodSettings
    ? `${base}&methodSettings=${encodeURIComponent(resolved.methodSettings)}`
    : base;
}

const clampOffsetMin = (n: unknown): number =>
  Math.max(-30, Math.min(30, Math.round(Number(n) || 0)));

/** Shift an "HH:MM" time by whole minutes, wrapping the day. */
export function shiftTiming(raw: string, offsetMin: number): string {
  const mins = timingMinutes(raw);
  if (mins === null || !offsetMin) return raw;
  const shifted = ((mins + offsetMin) % 1440 + 1440) % 1440;
  const hh = String(Math.floor(shifted / 60)).padStart(2, '0');
  const mm = String(shifted % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Per-prayer offsets (Settings → Prayer settings, `offset_<Prayer>`
 * prefs, ±30 min) applied to a timings record. Sunrise is a boundary
 * marker and is never offset. Returns a new record; input untouched.
 */
export function applyPrayerOffsets(
  timings: Record<string, string>,
  prefs: Record<string, unknown>,
): Record<string, string> {
  const out = { ...timings };
  for (const name of PRAYERS) {
    const off = clampOffsetMin(prefs?.[`offset_${name}`]);
    if (off && out[name]) out[name] = shiftTiming(out[name], off);
  }
  return out;
}

export const hasPrayerOffsets = (prefs: Record<string, unknown>): boolean =>
  PRAYERS.some((name) => clampOffsetMin(prefs?.[`offset_${name}`]) !== 0);

/** Local calendar-day key "YYYY-MM-DD" for instant `now` in a zone. */
export function todayKeyInTimeZone(now: Date,
  timeZone: string = CITY_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '01';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * H4: "today" state is date-keyed. `prayed`/`athkarDone` carry the
 * day they belong to (`prayedDate`/`athkarDate`); when the stored
 * day is not today they reset instead of leaking into the new day.
 * Legacy state with no date stamp is stamped today once (kept), so
 * an upgrade never wipes marks made earlier the same day.
 */
export function rolloverTodayState<T extends {
  prayed: Record<string, boolean>; athkarDone: Record<string, number>;
  prayedDate?: string; athkarDate?: string;
}>(state: T, todayKey: string): T {
  const prayedStale = !!state.prayedDate && state.prayedDate !== todayKey;
  const athkarStale = !!state.athkarDate && state.athkarDate !== todayKey;
  if (!prayedStale && !athkarStale &&
      state.prayedDate === todayKey && state.athkarDate === todayKey)
    return state;
  return {
    ...state,
    prayed: prayedStale ? {} : state.prayed,
    athkarDone: athkarStale ? {} : state.athkarDone,
    prayedDate: todayKey,
    athkarDate: todayKey,
  };
}


/**
 * Madinah division tables (kept import-free so this module stays
 * node-testable, like components/goldenGaps.ts; auditFix.test.mjs
 * cross-checks these against goldenGaps/surahs so they cannot
 * drift silently).
 */
export const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 243, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
] as const;
const juzForPageLocal = (page: number): number => {
  const p = Math.min(604, Math.max(1, Math.round(page) || 1));
  let juz = 1;
  for (let i = 0; i < JUZ_START_PAGES.length; i++)
    if (p >= JUZ_START_PAGES[i]) juz = i + 1;
  return juz;
};
/** Printed start page of each surah (Madinah Mushaf). */
export const SURAH_START_PAGES = [
  1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235,
  249, 255, 262, 267, 282, 293, 305, 312, 322, 332, 342, 350,
  359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440,
  446, 453, 458, 467, 477, 483, 489, 496, 499, 502, 507, 511,
  515, 518, 520, 523, 526, 528, 531, 534, 537, 542, 545, 549,
  551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572,
  574, 575, 577, 578, 580, 582, 583, 585, 586, 587, 587, 589,
  590, 591, 591, 592, 593, 594, 595, 595, 596, 596, 597, 597,
  598, 598, 599, 599, 600, 600, 601, 601, 601, 602, 602, 602,
  603, 603, 603, 604, 604, 604,
] as const;
/** Ayah count of each surah. */
export const SURAH_AYAH_COUNTS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111,
  43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64,
  77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83,
  182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29,
  18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28,
  20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25,
  22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19,
  5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3,
  6, 3, 5, 4, 5, 6,
] as const;

/**
 * M1: hizb label for every printed page, derived per page. When the
 * page's first ayah metadata is loaded its exact hizb quarter
 * (1..240) is used; before that (or if the fetch failed) the quarter
 * is estimated by interpolating across the juz' span from the real
 * juz' start pages and flagged `exact: false` so the UI can label
 * it approximate — never presented as printed fact.
 */
export function hizbForPage(page: number,
  firstAyahQuarter?: number | null): {
  hizb: number; quarter: number; label: string; exact: boolean;
} {
  const p = Math.min(604, Math.max(1, Math.round(page) || 1));
  let quarter240: number;
  let exact = false;
  if (firstAyahQuarter && firstAyahQuarter >= 1 && firstAyahQuarter <= 240) {
    quarter240 = Math.round(firstAyahQuarter);
    exact = true;
  } else {
    const juz = juzForPageLocal(p);
    const start = JUZ_START_PAGES[juz - 1];
    const end = juz < 30 ? JUZ_START_PAGES[juz] : 605;
    const idx = Math.min(7,
      Math.floor(((p - start) / Math.max(1, end - start)) * 8));
    quarter240 = (juz - 1) * 8 + idx + 1;
  }
  const hizb = Math.ceil(quarter240 / 4);
  const quarter = ((quarter240 - 1) % 4) + 1;
  return {
    hizb, quarter, exact,
    label: `Hizb ${hizb} · Quarter ${quarter}${exact ? '' : ' (approx.)'}`,
  };
}

/** M10: real Madinah page where a juz' begins (not (j-1)*20+1). */
export const juzStartPage = (juz: number): number =>
  JUZ_START_PAGES[Math.min(30, Math.max(1, Math.round(juz) || 1)) - 1];

/**
 * M10: estimated printed page for a surah:ayah, interpolated between
 * the surah's real start page and the next surah's start page by
 * ayah fraction. Ayah 1 is exact (the surah start page); later ayahs
 * are nearest-page estimates until a licensed ayah→page table is
 * bundled — callers must label them as such.
 */
export function pageForAyah(surah: number, ayah: number): {
  page: number; exact: boolean;
} {
  const idx = Math.min(114, Math.max(1, Math.round(surah) || 1)) - 1;
  const startPage = SURAH_START_PAGES[idx];
  const ayahCount = SURAH_AYAH_COUNTS[idx];
  const a = Math.min(ayahCount, Math.max(1, Math.round(ayah) || 1));
  if (a === 1) return { page: startPage, exact: true };
  const endPage = idx < 113 ? SURAH_START_PAGES[idx + 1] : 604;
  const span = Math.max(0, endPage - startPage);
  const page = Math.min(604, startPage +
    Math.floor(((a - 1) / Math.max(1, ayahCount)) * span));
  return { page: Math.max(startPage, page), exact: false };
}
