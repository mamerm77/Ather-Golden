/**
 * Pure logic for the 2026-12-15 video-features batch (reader khatmah
 * bar, dated wird list, notification set, athkar search/favourites,
 * audio search, weekly statistics, progress levels). No imports, so
 * node --test can strip types and run it directly (batchLogic.test.mjs).
 * Descriptive only: no streaks, no leaderboards, no shame wording.
 */

export const TOTAL_PAGES = 604;

/* ---------------- Notifications (video 1:22 / 5.7) ---------------- */

export type NotificationKind = {
  key: string; glyph: string; label: string; detail: string;
  defaultOn: boolean;
};

/** Full toggle set from the recording, plus the hadith/Ramadan
 *  toggles Quran Tayiba already shipped (kept, never removed).
 *  Mon/Thu and White Days fasting are OFF by default, as recorded. */
export const NOTIFICATION_KINDS: NotificationKind[] = [
  { key: 'notifLongSince', glyph: '◷', label: 'Long since recited',
    detail: 'A gentle nudge after days away from the Mushaf', defaultOn: true },
  { key: 'notifWeeklySummary', glyph: '▦', label: 'Weekly reading summary',
    detail: 'Pages read this week, described — never scored', defaultOn: true },
  { key: 'notifKhatmah', glyph: '☰', label: 'Daily khatmah reminder',
    detail: "Today's wird portion, mercifully worded", defaultOn: true },
  { key: 'notifPrayer', glyph: '☾', label: 'Prayer times',
    detail: 'Adhan and iqamah in the native app', defaultOn: true },
  { key: 'notifAthkar', glyph: '◉', label: 'Athkar & dhikr',
    detail: 'Morning and evening sets when due', defaultOn: true },
  { key: 'notifDhikr', glyph: '❋', label: 'Dhikr reminders',
    detail: 'Occasional remembrance through the day', defaultOn: true },
  { key: 'notifHadith', glyph: '✦', label: 'Daily hadith',
    detail: 'One sourced hadith in Alerts', defaultOn: true },
  { key: 'notifIslamicEvents', glyph: '☀', label: 'Islamic events',
    detail: 'Blessed days and occasions as they approach', defaultOn: true },
  { key: 'notifRamadan', glyph: '☾', label: 'Ramadan',
    detail: 'Suhoor, iftar and last ten nights', defaultOn: false },
  { key: 'notifMonThuFasting', glyph: '◐', label: 'Monday & Thursday fasting',
    detail: 'A reminder the evening before', defaultOn: false },
  { key: 'notifWhiteDaysFasting', glyph: '○', label: 'White Days fasting',
    detail: '13th, 14th and 15th of each Hijri month', defaultOn: false },
];

export const notificationDefaultPrefs = (): Record<string, boolean> =>
  Object.fromEntries(NOTIFICATION_KINDS.map((k) => [k.key, k.defaultOn]));

/** "N on" for the Settings row: stored pref wins, else the default. */
export function notificationsOnCount(
  prefs: Record<string, unknown> | undefined | null,
): number {
  return NOTIFICATION_KINDS.filter((k) => {
    const v = prefs?.[k.key];
    return typeof v === 'boolean' ? v : k.defaultOn;
  }).length;
}

/* ---------------- Khatmah bar + dated wird list ---------------- */

export type KhatmahLike = {
  days: number; startPage: number; currentPage: number;
  createdAt: string;
} | null | undefined;

export const khatmahPerDay = (days: number) =>
  Math.max(1, Math.ceil(TOTAL_PAGES / Math.max(1, days)));

/** Reader overlay data (2.8): null when no khatmah is active, so the
 *  bar is absent — never a placeholder over the page. */
export function khatmahBar(k: KhatmahLike) {
  if (!k) return null;
  const perDay = khatmahPerDay(k.days);
  const currentPage = Math.min(TOTAL_PAGES, Math.max(1, k.currentPage));
  const wirdNumber = Math.min(k.days,
    Math.floor((currentPage - k.startPage) / perDay) + 1);
  return {
    pct: ((currentPage - 1) / TOTAL_PAGES) * 100,
    perDay,
    wirdNumber: Math.max(1, wirdNumber),
    wirdFrom: currentPage,
    wirdTo: Math.min(TOTAL_PAGES, currentPage + perDay - 1),
    currentPage,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKeyOf = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDaysKey = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKeyOf(new Date(y, m - 1, d + n));
};

export type WirdEntry = {
  n: number; dateKey: string; from: number; to: number;
  state: 'done' | 'current' | 'upcoming'; isToday: boolean;
};

/** Dated daily-wird schedule (7.6) derived from the real plan:
 *  wird i covers the next perDay pages from the plan's start page,
 *  dated createdAt + (i-1) days. State comes from the plan's real
 *  current page — a wird is done only when its pages are behind the
 *  reader, current when it holds the current page (or is the first
 *  not-yet-done wird), upcoming otherwise. Missed days simply mean
 *  the current wird's date is in the past; nothing escalates. */
export function wirdSchedule(
  k: NonNullable<KhatmahLike>, todayKey: string = dayKeyOf(new Date()),
): WirdEntry[] {
  const perDay = khatmahPerDay(k.days);
  const startKey = String(k.createdAt || '').slice(0, 10) || todayKey;
  const out: WirdEntry[] = [];
  let currentAssigned = false;
  for (let i = 1; i <= k.days; i++) {
    const from = k.startPage + (i - 1) * perDay;
    if (from > TOTAL_PAGES) break;
    const to = Math.min(TOTAL_PAGES, from + perDay - 1);
    const dateKey = addDaysKey(startKey, i - 1);
    let state: WirdEntry['state'];
    if (to < k.currentPage) state = 'done';
    else if (!currentAssigned) { state = 'current'; currentAssigned = true; }
    else state = 'upcoming';
    out.push({ n: i, dateKey, from, to, state, isToday: dateKey === todayKey });
  }
  return out;
}

/* ---------------- Athkar search + favourites (6.1/6.2/6.4) ---------------- */

/** Diacritic-insensitive fold for Arabic + Latin search. */
export const foldSearch = (s: string) =>
  s.toLowerCase()
    .replace(/[ً-ٰٟۖ-ۭ]/g, '')
    .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .trim();

export type AthkarItemLike = { ar: string; tr: string; count: number; src: string };
export type AthkarSetLike = {
  id: string; title: string; ar: string; items: AthkarItemLike[];
};

/** Stable favourite key from content (never a per-launch id). */
export const athkarKey = (item: AthkarItemLike) => `${item.src}|${item.ar}`;

export const toggleFavourite = (list: string[], key: string) =>
  list.includes(key) ? list.filter((x) => x !== key) : [...list, key];

/** Starred items across all sets (the Favourites set is derived from
 *  the user's stars, in set order; the old static sample is gone). */
export function favouriteAthkar(
  sets: AthkarSetLike[], favourites: string[],
): { setId: string; setTitle: string; index: number; item: AthkarItemLike }[] {
  const out: ReturnType<typeof favouriteAthkar> = [];
  for (const set of sets) {
    if (set.id === 'favorites') continue;
    set.items.forEach((item, index) => {
      if (favourites.includes(athkarKey(item)))
        out.push({ setId: set.id, setTitle: set.title, index, item });
    });
  }
  return out;
}

/** Search by dhikr/dua name across sets: set title (EN/AR), Arabic
 *  text, translation and source all match, diacritic-insensitively. */
export function searchAthkar(sets: AthkarSetLike[], query: string) {
  const q = foldSearch(query);
  if (!q) return [];
  const out: ReturnType<typeof favouriteAthkar> = [];
  for (const set of sets) {
    if (set.id === 'favorites') continue;
    const setHit = foldSearch(set.title).includes(q) ||
      foldSearch(set.ar).includes(q);
    set.items.forEach((item, index) => {
      if (setHit || foldSearch(item.ar).includes(q) ||
          foldSearch(item.tr).includes(q) ||
          foldSearch(item.src).includes(q))
        out.push({ setId: set.id, setTitle: set.title, index, item });
    });
  }
  return out;
}

/* ---------------- Audio library search (10.1) ---------------- */

export function filterAudioSections<
  S extends { title: string; reciters: { name: string; meta: string }[] },
>(sections: S[], query: string): S[] {
  const q = foldSearch(query);
  if (!q) return sections;
  return sections
    .map((sec) => foldSearch(sec.title).includes(q)
      ? sec
      : { ...sec, reciters: sec.reciters.filter((r) =>
          foldSearch(r.name).includes(q) || foldSearch(r.meta).includes(q)) })
    .filter((sec) => sec.reciters.length > 0);
}

/* ---------------- Weekly statistics (4.4) ---------------- */

export type DailyCounts = Record<string, { athkar: number; misbaha: number }>;

/** Last 7 days (oldest → today) from the real local records:
 *  readingLog (date → pages) and dailyCounts (athkar/misbaha taps).
 *  Averages are per calendar day of the week shown. */
export function weeklyStats(
  readingLog: Record<string, number[]> | undefined | null,
  dailyCounts: DailyCounts | undefined | null,
  todayKey: string = dayKeyOf(new Date()),
) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const dateKey = addDaysKey(todayKey, i - 6);
    return {
      dateKey,
      pages: readingLog?.[dateKey]?.length ?? 0,
      athkar: dailyCounts?.[dateKey]?.athkar ?? 0,
      misbaha: dailyCounts?.[dateKey]?.misbaha ?? 0,
    };
  });
  const totals = {
    pages: days.reduce((a, d) => a + d.pages, 0),
    athkar: days.reduce((a, d) => a + d.athkar, 0),
    misbaha: days.reduce((a, d) => a + d.misbaha, 0),
  };
  return {
    days, totals,
    averages: {
      pages: totals.pages / 7,
      athkar: totals.athkar / 7,
      misbaha: totals.misbaha / 7,
    },
    anyRecorded: totals.pages + totals.athkar + totals.misbaha > 0,
  };
}

/* ---------------- Progress levels (5.1, descriptive) ---------------- */

/** Levels describe where the journey is; they change as reading and
 *  remembrance grow ("As it changes", as recorded). No streaks, no
 *  leaderboards, nothing to lose — a quiet week changes nothing. */
export const PROGRESS_LEVELS = [
  { name: 'Beginning', detail: 'Opening the Mushaf and finding a rhythm.' },
  { name: 'Settling in', detail: 'Returning to the pages and the morning/evening athkar.' },
  { name: 'Steady', detail: 'A regular wird and remembrance through the week.' },
  { name: 'Deepening', detail: 'Longer sittings, more of the Mushaf covered.' },
  { name: 'Khatmah journey', detail: 'Reading through the whole Mushaf, page by page.' },
] as const;

export function progressLevel(pagesRead: number, athkarItemsDone: number) {
  const score = pagesRead + athkarItemsDone * 4;
  const idx = score >= 400 ? 4 : score >= 150 ? 3 : score >= 50 ? 2
    : score >= 10 ? 1 : 0;
  return { index: idx, ...PROGRESS_LEVELS[idx] };
}
