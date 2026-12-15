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
