/**
 * iMuslim360-inspired enhancements — original logic and wording only
 * (no copied content, artwork or branding). Pure helpers so the
 * behaviour is unit-testable (imuslim360.test.mjs):
 *  1. one-touch Mushaf font zoom levels (persisted as a percentage),
 *  2. recitation follow-along queue (page/surah scope, speed, repeat),
 *  3. ayah study panel structure: fetched tafsir + an i'rab grammar
 *     panel whose per-word analysis is an honestly-labelled sample /
 *     licensed-dataset slot, never fabricated analysis,
 *  4. prayer-by-city catalogue (adhan reminder preferences are saved
 *     in the preview; sound/scheduling is a native surface) and the
 *     hifz + khatmah daily-progress arithmetic.
 */

/* ---------------- 1. One-touch font zoom -------------------------- */

/** Clear, named levels cycled by one tap in the reader toolbar. */
export const FONT_ZOOM_LEVELS = [
  { pct: 100, scale: 1, label: '100%' },
  { pct: 125, scale: 1.25, label: '125%' },
  { pct: 150, scale: 1.5, label: '150%' },
  { pct: 200, scale: 2, label: '200%' },
] as const;
export type FontZoomLevel = (typeof FONT_ZOOM_LEVELS)[number];

/** Normalise any persisted value to the nearest known level. */
export function fontZoomLevel(value: unknown): FontZoomLevel {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return FONT_ZOOM_LEVELS[0];
  let best: FontZoomLevel = FONT_ZOOM_LEVELS[0];
  for (const level of FONT_ZOOM_LEVELS)
    if (Math.abs(level.pct - n) < Math.abs(best.pct - n)) best = level;
  return best;
}

/** One touch: advance to the next level, wrapping 200% back to 100%. */
export function nextFontZoom(value: unknown): FontZoomLevel {
  const current = fontZoomLevel(value);
  const i = FONT_ZOOM_LEVELS.findIndex((l) => l.pct === current.pct);
  return FONT_ZOOM_LEVELS[(i + 1) % FONT_ZOOM_LEVELS.length];
}

/* ---------------- 2. Recitation follow-along ---------------------- */

export type RecitationScope = 'page' | 'surah' | 'ayah';
export const RECITATION_SPEEDS = [0.75, 1, 1.25, 1.5] as const;
export const RECITATION_REPEATS = [1, 2, 3, 5] as const;

export function normaliseSpeed(value: unknown): number {
  const n = Number(value);
  return (RECITATION_SPEEDS as readonly number[]).includes(n) ? n : 1;
}
export function nextSpeed(value: unknown): number {
  const i = (RECITATION_SPEEDS as readonly number[])
    .indexOf(normaliseSpeed(value));
  return RECITATION_SPEEDS[(i + 1) % RECITATION_SPEEDS.length];
}
export function normaliseRepeat(value: unknown): number {
  const n = Number(value);
  return (RECITATION_REPEATS as readonly number[]).includes(n) ? n : 1;
}
export function nextRepeat(value: unknown): number {
  const i = (RECITATION_REPEATS as readonly number[])
    .indexOf(normaliseRepeat(value));
  return RECITATION_REPEATS[(i + 1) % RECITATION_REPEATS.length];
}

export type FollowAyah = {
  /** Global ayah number 1..6236 (audio file + highlight identity). */
  global: number;
  surah: number;
  ayahInSurah: number;
};
export const followRef = (a: FollowAyah) => `${a.surah}:${a.ayahInSurah}`;

/**
 * Expand a scope into the exact play queue: each ayah repeated
 * `repeat` times in place (hifz-style), order otherwise preserved.
 */
export function followQueue(
  ayahs: FollowAyah[], repeat: unknown,
): FollowAyah[] {
  const r = normaliseRepeat(repeat);
  const out: FollowAyah[] = [];
  for (const a of ayahs) for (let i = 0; i < r; i++) out.push(a);
  return out;
}

/**
 * Index of the next/previous *distinct* ayah in an expanded queue
 * (skipping repeat copies of the current ayah), or null at the ends.
 */
export function stepQueueIndex(
  queue: FollowAyah[], index: number, dir: 1 | -1,
): number | null {
  if (!queue.length) return null;
  const current = queue[Math.min(Math.max(index, 0), queue.length - 1)];
  let i = index + dir;
  while (i >= 0 && i < queue.length && queue[i].global === current.global)
    i += dir;
  if (i < 0 || i >= queue.length) return null;
  // Going back lands on the first repeat copy, so the ayah replays
  // in full rather than from its last repetition.
  if (dir < 0)
    while (i > 0 && queue[i - 1].global === queue[i].global) i--;
  return i;
}

/** Whole-surah scope from surah metadata (counts are public facts). */
export function surahQueue(
  surah: number, ayahCount: number, globalStart: number,
): FollowAyah[] {
  return Array.from({ length: Math.max(0, ayahCount) }, (_, i) => ({
    global: globalStart + i, surah, ayahInSurah: i + 1,
  }));
}

/* ---------------- 3. Tafsir + i'rab study panel ------------------- */

export type IrabWord = {
  word: string;
  /** Null = no licensed analysis bundled; UI shows the honest slot. */
  analysis: string | null;
};

/**
 * Original worked sample for 1:1 only, written for this app to show
 * the shape of the panel. Every other ayah returns its real words
 * with `analysis: null` until a licensed i'rab dataset is bundled —
 * the panel labels that state instead of inventing grammar.
 */
const IRAB_SAMPLE_1_1: Record<string, string> = {
  'بِسْمِ': 'Preposition (bāʾ) + noun in the genitive (ism): "in / with the name of…". The phrase is attached to an implied verb such as "I begin".',
  'ٱللَّهِ': 'Proper noun, genitive as the second term of the possessive construction (muḍāf ilayh).',
  'ٱلرَّحْمَـٰنِ': 'Adjective describing Allah, genitive to match: the Most Merciful, whose mercy encompasses all things.',
  'ٱلرَّحِيمِ': 'Adjective describing Allah, genitive to match: the Especially Merciful to the believers.',
};

export function irabWords(
  surah: number, ayahInSurah: number, ayahText: string,
): { sample: boolean; words: IrabWord[] } {
  const words = ayahText.trim().split(/\s+/).filter(Boolean);
  const sample = surah === 1 && ayahInSurah === 1;
  return {
    sample,
    words: words.map((word) => ({
      word,
      analysis: sample ? IRAB_SAMPLE_1_1[word] ?? null : null,
    })),
  };
}

/** Original reading guide shown under the word table. */
export const IRAB_GUIDE = [
  'Find the verb first, then who did it (the subject, usually nominative).',
  'Ask "what / whom?" to find the object (usually accusative).',
  'A noun after a preposition, or the second term of a possessive pair, is genitive.',
  'Adjectives follow the noun they describe in case, definiteness and number.',
] as const;

/* ---------------- 4a. Prayer adhan by city ------------------------ */

export type PrayerCity = {
  name: string; country: string;
  /** Aladhan calculation method id for the live preview fetch. */
  method: number; methodLabel: string;
  timeZone: string; lat: number; lon: number;
};

/** Cities offered by the prayer/Qibla doors (preview catalogue). */
export const PRAYER_CITIES: PrayerCity[] = [
  { name: 'Dubai', country: 'UAE', method: 8, methodLabel: 'UAE method', timeZone: 'Asia/Dubai', lat: 25.2048, lon: 55.2708 },
  { name: 'Abu Dhabi', country: 'UAE', method: 8, methodLabel: 'UAE method', timeZone: 'Asia/Dubai', lat: 24.4539, lon: 54.3773 },
  { name: 'Sharjah', country: 'UAE', method: 8, methodLabel: 'UAE method', timeZone: 'Asia/Dubai', lat: 25.3463, lon: 55.4209 },
  { name: 'Makkah', country: 'Saudi Arabia', method: 4, methodLabel: 'Umm al-Qura method', timeZone: 'Asia/Riyadh', lat: 21.4225, lon: 39.8262 },
  { name: 'Madinah', country: 'Saudi Arabia', method: 4, methodLabel: 'Umm al-Qura method', timeZone: 'Asia/Riyadh', lat: 24.4672, lon: 39.6111 },
  { name: 'Riyadh', country: 'Saudi Arabia', method: 4, methodLabel: 'Umm al-Qura method', timeZone: 'Asia/Riyadh', lat: 24.7136, lon: 46.6753 },
  { name: 'Cairo', country: 'Egypt', method: 5, methodLabel: 'Egyptian method', timeZone: 'Africa/Cairo', lat: 30.0444, lon: 31.2357 },
  { name: 'London', country: 'United Kingdom', method: 3, methodLabel: 'Muslim World League method', timeZone: 'Europe/London', lat: 51.5074, lon: -0.1278 },
];

export function prayerCity(name: unknown): PrayerCity {
  return PRAYER_CITIES.find((c) => c.name === name) ?? PRAYER_CITIES[0];
}

/** Adhan reminder preference key for a prayer (persisted in prefs). */
export const adhanPrefKey = (prayer: string) => `adhan_${prayer}`;

/* ---------------- 4b. Hifz + khatmah daily progress --------------- */

export type MemoLike = {
  status: 'learning' | 'revising' | 'memorised';
  lastReviewed: string | null; nextReview: string | null;
};

const sameDay = (iso: string | null, now: Date) => {
  if (!iso) return false;
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

/** Hifz plan state for today: due, reviewed today, settled count. */
export function hifzToday(memo: MemoLike[], now: Date = new Date()) {
  const due = memo.filter((m) =>
    !m.nextReview || new Date(m.nextReview).getTime() <= now.getTime());
  const reviewedToday = memo.filter((m) => sameDay(m.lastReviewed, now));
  return {
    total: memo.length,
    due: due.length,
    reviewedToday: reviewedToday.length,
    memorised: memo.filter((m) => m.status === 'memorised').length,
    // Today's hifz work = what was due at day start (reviewed + still due).
    pct: due.length + reviewedToday.length === 0
      ? (memo.length ? 100 : 0)
      : Math.round((reviewedToday.length /
          (due.length + reviewedToday.length)) * 100),
  };
}
