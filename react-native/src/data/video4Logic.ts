/**
 * Video4 (Golden Quran recording 4) preview logic — pure, unit-tested
 * (video4Logic.test.mjs). Athkar/Hisn/Awrad catalogues, athkar reader,
 * khatmah, qibla sample map, statistics/insights, smart reminders,
 * Explore doors and the generic misbaha share text.
 *
 * Honesty rules: full-set counts (Morning 24 … Awrad 189) describe the
 * complete sets; the phrases bundled in this preview are a small
 * sourced SAMPLE and every Hisn/Awrad sample text is labelled
 * licence-pending in the UI — never presented as the licensed corpus.
 * Mosque pins are a labelled sample (no live claim); statistics are
 * computed only from on-device records. Original wording throughout.
 */

/* ---------------- Athkar categories (full-set counts) ---------------- */
export type AthkarCategory = {
  id: string; title: string; ar: string; when: string; glyph: string;
  /** Phrases in the complete set (recording 4 counts). */
  fullCount: number;
};
export const ATHKAR_CATEGORIES: AthkarCategory[] = [
  { id: 'morning', title: 'Morning Athkar', ar: 'أذكار الصباح', when: 'After Fajr', glyph: '☀', fullCount: 24 },
  { id: 'evening', title: 'Evening Athkar', ar: 'أذكار المساء', when: 'After Asr', glyph: '☾', fullCount: 22 },
  { id: 'sleep', title: 'Sleep Athkar', ar: 'أذكار النوم', when: 'Before sleeping', glyph: '✦', fullCount: 15 },
  { id: 'after-salah', title: 'After Salah', ar: 'أذكار بعد الصلاة', when: 'After each prayer', glyph: '◉', fullCount: 15 },
  { id: 'awrad', title: 'Daily Awrad', ar: 'الأوراد اليومية', when: 'Any time', glyph: '❋', fullCount: 189 },
  { id: 'favorites', title: 'Favorites', ar: 'المفضلة', when: 'Your starred athkar', glyph: '★', fullCount: 0 },
];
export const athkarCategory = (id: string) =>
  ATHKAR_CATEGORIES.find((c) => c.id === id) ?? ATHKAR_CATEGORIES[0];

/** Daily reminder sheet options (preference only in the preview;
 *  delivery is a native surface — labelled as such in the UI). */
export const DAILY_REMINDER_OPTIONS = [
  { id: 'after-fajr', label: 'After Fajr', detail: 'Morning athkar when they are due' },
  { id: 'morning', label: 'Morning', detail: 'A gentle start to the day' },
  { id: 'after-asr', label: 'After Asr', detail: 'Evening athkar when they are due' },
  { id: 'evening', label: 'Evening', detail: 'Close the day with remembrance' },
  { id: 'before-sleep', label: 'Before sleep', detail: 'Sleep athkar at bedtime' },
  { id: 'off', label: 'Off', detail: 'No daily athkar reminder' },
] as const;
export const reminderLabel = (id: unknown) =>
  DAILY_REMINDER_OPTIONS.find((o) => o.id === id)?.label ?? 'After Fajr';

/* ---------------- Hisn al-Muslim: full category list ----------------
 * ~100 occasion titles (generic occasion names). Each carries ONE
 * short sourced sample phrase as a placeholder; the chapter's full
 * licensed text is pending and labelled licence-pending in the UI. */
export type HisnSample = { ar: string; tr: string; count: number; src: string };
const HISN_SAMPLES: HisnSample[] = [
  { ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tr: 'In the name of Allah, the Most Merciful, the Most Compassionate.', count: 1, src: 'Quran 1:1' },
  { ar: 'الْحَمْدُ لِلَّهِ', tr: 'All praise is for Allah.', count: 1, src: 'Quran 1:2' },
  { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Glory and praise be to Allah.', count: 3, src: 'Muslim 2692' },
  { ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', tr: 'I seek Allah’s forgiveness and turn to Him in repentance.', count: 3, src: 'Al-Bukhari 6307' },
  { ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'There is no power and no strength except with Allah.', count: 1, src: 'Al-Bukhari 4205' },
  { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', tr: 'O Allah, send blessings upon Muhammad ﷺ.', count: 1, src: 'Muslim 384' },
];
const HISN_TITLES = [
  'When waking up', 'When wearing a garment', 'When wearing a new garment',
  'For the one who wears a new garment', 'Before undressing',
  'Before entering the toilet', 'After leaving the toilet',
  'Before wudu', 'After wudu', 'When leaving the home',
  'When entering the home', 'Going to the mosque', 'Entering the mosque',
  'Leaving the mosque', 'Hearing the adhan', 'After the adhan',
  'Opening dua of the prayer', 'Bowing in prayer', 'Rising from bowing',
  'Prostrating in prayer', 'Between the two prostrations',
  'Prostration of recitation', 'The tashahhud', 'Blessings on the Prophet ﷺ in prayer',
  'After the tashahhud, before salam', 'After the salam',
  'Istikhara — seeking guidance', 'Morning remembrance', 'Evening remembrance',
  'Before sleeping', 'Turning over at night', 'Alarm or fear during sleep',
  'Seeing a good dream', 'Seeing a bad dream', 'Qunut in witr',
  'After the witr prayer', 'For anxiety and sorrow', 'For distress',
  'Meeting an enemy or authority', 'Fear of an unjust ruler',
  'Against an enemy', 'Fear of shirk', 'When something displeases you',
  'For debt', 'In prayer and recitation against whispers',
  'When a matter becomes difficult', 'For forgiveness of sins',
  'When struck by a calamity', 'Condolence', 'Placing the deceased in the grave',
  'After burying the deceased', 'Visiting the graveyard',
  'When the wind blows', 'Hearing thunder', 'Seeking rain',
  'When it rains', 'After rain', 'Seeing the crescent moon',
  'Breaking the fast', 'Before eating', 'After eating',
  'For the host who served food', 'Seeing the first fruit of the season',
  'When sneezing', 'For the disbeliever who sneezes and praises Allah',
  'For a newly married couple', 'Before marital relations',
  'When angry', 'Seeing someone afflicted', 'In a gathering',
  'Expiation of a gathering', 'For the one who says “May Allah forgive you”',
  'For the one who does you a favour', 'Protection from the Dajjal',
  'For the one who says “I love you for Allah”', 'For the one who offers you wealth',
  'For the one who lends you money', 'Fear of falling into shirk unknowingly',
  'For the one who says “May Allah bless you”', 'Disliking omens',
  'Mounting a vehicle or animal', 'When travelling', 'Entering a town or city',
  'Entering the market', 'When the mount stumbles', 'For the traveller returning',
  'For the resident bidding the traveller farewell', 'Glorifying Allah on a journey',
  'The traveller as dawn approaches', 'Stopping at a place on a journey',
  'Returning from a journey', 'Good or bad news', 'Sending blessings on the Prophet ﷺ',
  'Spreading salam', 'Returning salam to a non-Muslim',
  'Hearing a rooster crow or donkey bray', 'Hearing dogs bark at night',
  'For the one you have insulted', 'Praising a fellow Muslim',
  'When a Muslim praises you', 'The talbiyah of Hajj and Umrah',
  'At the Black Stone', 'Between the Yemeni corner and the Black Stone',
  'At Safa and Marwah', 'On the Day of Arafah', 'At the sacred monument',
  'Throwing the pebbles at the Jamarat', 'When amazed or delighted',
  'When receiving good news', 'Feeling pain in the body',
  'Fear of harming something with the eye', 'When frightened',
  'Slaughtering an animal', 'Repelling the devil’s whispers',
];
export type HisnCategory = { id: string; n: number; title: string; sample: HisnSample };
export const HISN_CATEGORIES: HisnCategory[] = HISN_TITLES.map((title, i) => ({
  id: `hisn-${i + 1}`, n: i + 1, title,
  sample: HISN_SAMPLES[i % HISN_SAMPLES.length],
}));

/** Diacritic-insensitive fold for Arabic + Latin search. */
export const fold4 = (s: string) => s.toLowerCase()
  .replace(/[ً-ٰٟۖ-ۭ]/g, '')
  .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .trim();
export function searchHisn(query: string): HisnCategory[] {
  const q = fold4(query);
  if (!q) return HISN_CATEGORIES;
  return HISN_CATEGORIES.filter((c) =>
    fold4(c.title).includes(q) || fold4(c.sample.ar).includes(q)
    || fold4(c.sample.tr).includes(q) || fold4(c.sample.src).includes(q)
    || String(c.n) === q);
}

/* ---------------- Awrad book: 7 sections, 189 duas ---------------- */
export type AwradSection = {
  id: string; n: number; title: string; ar: string; duas: number;
  detail: string; sample: HisnSample;
};
export const AWRAD_SECTIONS: AwradSection[] = [
  { id: 'awrad-1', n: 1, title: 'Opening & praise', ar: 'الافتتاح والحمد', duas: 30, detail: 'Begin with gratitude and praise', sample: HISN_SAMPLES[1] },
  { id: 'awrad-2', n: 2, title: 'Seeking forgiveness', ar: 'الاستغفار', duas: 28, detail: 'Istighfar and turning back', sample: HISN_SAMPLES[3] },
  { id: 'awrad-3', n: 3, title: 'Blessings on the Prophet ﷺ', ar: 'الصلاة على النبي ﷺ', duas: 27, detail: 'Salawat through the day', sample: HISN_SAMPLES[5] },
  { id: 'awrad-4', n: 4, title: 'Protection & refuge', ar: 'الحفظ والاستعاذة', duas: 26, detail: 'Refuge from every harm', sample: HISN_SAMPLES[4] },
  { id: 'awrad-5', n: 5, title: 'Provision & gratitude', ar: 'الرزق والشكر', duas: 26, detail: 'Asking, thanking, trusting', sample: HISN_SAMPLES[2] },
  { id: 'awrad-6', n: 6, title: 'Family & community', ar: 'الأهل والمجتمع', duas: 26, detail: 'Duas for loved ones and the ummah', sample: HISN_SAMPLES[0] },
  { id: 'awrad-7', n: 7, title: 'Closing & trust', ar: 'الختام والتوكل', duas: 26, detail: 'Hand the day back to Allah', sample: HISN_SAMPLES[4] },
];
export const AWRAD_TOTAL = AWRAD_SECTIONS.reduce((a, s) => a + s.duas, 0); // 189

/* ---------------- Athkar reader ---------------- */
export type ReaderItem = { ar: string; tr: string; count: number; src: string };
/** Bottom progress: counted repetitions across the whole set. */
export function readerProgress(items: ReaderItem[], index: number, counted: number) {
  const total = items.reduce((a, x) => a + Math.max(1, x.count), 0);
  const before = items.slice(0, index)
    .reduce((a, x) => a + Math.max(1, x.count), 0);
  const done = Math.min(total, before + Math.max(0, counted));
  return { total, done, pct: total ? (done / total) * 100 : 0,
    remaining: Math.max(0, total - done) };
}
/** One tap in the reader: advance within a phrase, then to the next. */
export function readerTap(items: ReaderItem[], index: number, counted: number) {
  const item = items[index];
  if (!item) return { index, counted, finished: true };
  const n = counted + 1;
  if (n < Math.max(1, item.count)) return { index, counted: n, finished: false };
  if (index >= items.length - 1)
    return { index, counted: Math.max(1, item.count), finished: true };
  return { index: index + 1, counted: 0, finished: false };
}
export const athkarShareText = (title: string, item: ReaderItem) =>
  `${item.ar}\n${item.tr}\n— ${title} · Source: ${item.src}\nShared from Quran Tayiba`;

/* ---------------- Khatmah ---------------- */
export const TOTAL_PAGES4 = 604;
export const clampPage = (p: number) =>
  Math.min(TOTAL_PAGES4, Math.max(1, Math.round(p) || 1));
export const khatmahPct = (currentPage: number) =>
  Math.min(100, Math.max(0, ((clampPage(currentPage) - 1) / TOTAL_PAGES4) * 100));
export const khatmahPerDay = (days: number) =>
  Math.max(1, Math.ceil(TOTAL_PAGES4 / Math.max(1, days)));
/** “Add pages — read up to” wheel options around the current page. */
export function readUpToOptions(currentPage: number, span = 60): number[] {
  const from = clampPage(currentPage);
  const to = Math.min(TOTAL_PAGES4, from + span);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
/** Applying a read-up-to choice never moves the plan backwards. */
export const applyReadUpTo = (currentPage: number, readUpTo: number) =>
  Math.max(clampPage(currentPage), clampPage(readUpTo));
export const markWirdDonePage = (currentPage: number, wirdTo: number) =>
  Math.min(TOTAL_PAGES4, Math.max(clampPage(currentPage), clampPage(wirdTo) + (wirdTo >= TOTAL_PAGES4 ? 0 : 1)));

export type DailyWird = {
  n: number; dateKey: string; from: number; to: number;
  state: 'done' | 'current' | 'upcoming'; isToday: boolean;
  /** A past, not-yet-done wird the user may mark done (“mark previous”). */
  canMarkPrevious: boolean;
};
const addDaysKey4 = (key: string, days: number) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
export const dayKey4 = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dailyWirdList(
  k: { days: number; startPage: number; currentPage: number; createdAt: string },
  todayKey: string = dayKey4(new Date()),
): DailyWird[] {
  const per = khatmahPerDay(k.days);
  const startKey = String(k.createdAt || '').slice(0, 10) || todayKey;
  const out: DailyWird[] = [];
  let currentAssigned = false;
  for (let i = 1; i <= k.days; i++) {
    const from = k.startPage + (i - 1) * per;
    if (from > TOTAL_PAGES4) break;
    const to = Math.min(TOTAL_PAGES4, from + per - 1);
    const dateKey = addDaysKey4(startKey, i - 1);
    let state: DailyWird['state'];
    if (to < k.currentPage) state = 'done';
    else if (!currentAssigned) { state = 'current'; currentAssigned = true; }
    else state = 'upcoming';
    out.push({ n: i, dateKey, from, to, state,
      isToday: dateKey === todayKey,
      canMarkPrevious: state !== 'done' && dateKey < todayKey });
  }
  return out;
}

/* ---------------- Qibla & sample mosques ---------------- */
export const KAABA = { lat: 21.4225, lon: 39.8262 };
const rad = (d: number) => (d * Math.PI) / 180;
export function qiblaBearing4(lat: number, lon: number) {
  const dLon = rad(KAABA.lon - lon);
  const y = Math.sin(dLon);
  const x = Math.cos(rad(lat)) * Math.tan(rad(KAABA.lat))
    - Math.sin(rad(lat)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
export function distanceToKaabaKm(lat: number, lon: number) {
  const dLat = rad(KAABA.lat - lat); const dLon = rad(KAABA.lon - lon);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export function compassPoint(bearing: number) {
  const pts = ['north', 'north-northeast', 'northeast', 'east-northeast',
    'east', 'east-southeast', 'southeast', 'south-southeast', 'south',
    'south-southwest', 'southwest', 'west-southwest', 'west',
    'west-northwest', 'northwest', 'north-northwest'];
  return pts[Math.round(((bearing % 360) + 360) % 360 / 22.5) % 16];
}
/** Sample nearby count shown on the map — a labelled sample figure,
 *  never a live nearby search result. */
export const SAMPLE_NEARBY_COUNT = 200;
export type SamplePin = {
  id: string; name: string; x: number; y: number;
  distKm: number; bearing: number; sample: true;
};
/** Deterministic sample pins for the satellite-style placeholder map. */
export function sampleMosquePins(shown = 24): SamplePin[] {
  return Array.from({ length: shown }, (_, i) => {
    const angle = (i * 137.5) % 360; // golden-angle spread, stable
    const radius = 8 + ((i * 29) % 38);
    return {
      id: `sample-mosque-${i + 1}`,
      name: `Sample Mosque ${i + 1}`,
      x: Math.min(94, Math.max(6, 50 + radius * Math.cos(rad(angle)))),
      y: Math.min(90, Math.max(10, 50 + radius * 0.82 * Math.sin(rad(angle)))),
      distKm: Math.round((0.4 + ((i * 37) % 90) / 10) * 10) / 10,
      bearing: Math.round(angle),
      sample: true as const,
    };
  });
}
export const mosqueDirectionsNote = (name: string) =>
  `Sample directions to ${name}: head ${'towards the pin'} on the preview map. ` +
  'Live routing opens in the native app — this sample map makes no live claim.';

/* ---------------- Statistics: week / month / year ---------------- */
export type StatMetric = 'reading' | 'athkar' | 'misbaha';
export type StatPeriod = 'week' | 'month' | 'year';
export type DayRecord = { dateKey: string; reading: number; athkar: number; misbaha: number };
export function dayRecords(
  readingLog: Record<string, number[]> | undefined | null,
  dailyCounts: Record<string, { athkar: number; misbaha: number }> | undefined | null,
  days: number, todayKey: string = dayKey4(new Date()),
): DayRecord[] {
  return Array.from({ length: days }, (_, i) => {
    const dateKey = addDaysKey4(todayKey, i - (days - 1));
    return { dateKey,
      reading: readingLog?.[dateKey]?.length ?? 0,
      athkar: dailyCounts?.[dateKey]?.athkar ?? 0,
      misbaha: dailyCounts?.[dateKey]?.misbaha ?? 0 };
  });
}
export type StatBucket = { label: string; reading: number; athkar: number; misbaha: number };
/** Week = 7 days, month = last 30 days in 5-day buckets,
 *  year = last 12 calendar months. On-device records only. */
export function periodStats(
  readingLog: Record<string, number[]> | undefined | null,
  dailyCounts: Record<string, { athkar: number; misbaha: number }> | undefined | null,
  period: StatPeriod, todayKey: string = dayKey4(new Date()),
) {
  const sum = (rows: DayRecord[]): Omit<StatBucket, 'label'> => ({
    reading: rows.reduce((a, r) => a + r.reading, 0),
    athkar: rows.reduce((a, r) => a + r.athkar, 0),
    misbaha: rows.reduce((a, r) => a + r.misbaha, 0),
  });
  let buckets: StatBucket[] = [];
  if (period === 'week') {
    buckets = dayRecords(readingLog, dailyCounts, 7, todayKey).map((r) => ({
      label: new Date(`${r.dateKey}T12:00:00Z`)
        .toLocaleDateString('en-GB', { weekday: 'narrow', timeZone: 'UTC' }),
      ...sum([r]) }));
  } else if (period === 'month') {
    const rows = dayRecords(readingLog, dailyCounts, 30, todayKey);
    buckets = Array.from({ length: 6 }, (_, i) => ({
      label: `W${i + 1}`, ...sum(rows.slice(i * 5, i * 5 + 5)) }));
  } else {
    const rows = dayRecords(readingLog, dailyCounts, 365, todayKey);
    const byMonth = new Map<string, DayRecord[]>();
    for (const r of rows) {
      const key = r.dateKey.slice(0, 7);
      byMonth.set(key, [...(byMonth.get(key) ?? []), r]);
    }
    buckets = [...byMonth.entries()].slice(-12).map(([key, rs]) => ({
      label: new Date(`${key}-15T12:00:00Z`)
        .toLocaleDateString('en-GB', { month: 'narrow', timeZone: 'UTC' }),
      ...sum(rs) }));
  }
  const totals = sum(buckets.map((b) => ({ dateKey: '', ...b })));
  const activeDays = period === 'year'
    ? dayRecords(readingLog, dailyCounts, 365, todayKey)
        .filter((r) => r.reading + r.athkar + r.misbaha > 0).length
    : dayRecords(readingLog, dailyCounts, period === 'week' ? 7 : 30, todayKey)
        .filter((r) => r.reading + r.athkar + r.misbaha > 0).length;
  return { buckets, totals, activeDays,
    anyRecorded: totals.reading + totals.athkar + totals.misbaha > 0 };
}

/* ---------------- More Insights ---------------- */
export function preferredTimeLabel(hours: number[]): string {
  if (!hours.length) return 'Not enough sessions yet';
  const bands = [
    { label: 'Early morning (Fajr–sunrise)', test: (h: number) => h >= 4 && h < 7 },
    { label: 'Morning', test: (h: number) => h >= 7 && h < 12 },
    { label: 'Afternoon', test: (h: number) => h >= 12 && h < 17 },
    { label: 'Evening (Maghrib–Isha)', test: (h: number) => h >= 17 && h < 21 },
    { label: 'Night', test: (h: number) => h >= 21 || h < 4 },
  ];
  const scored = bands.map((b) => ({ ...b, n: hours.filter(b.test).length }))
    .sort((a, b) => b.n - a.n);
  return scored[0].n ? scored[0].label : 'Not enough sessions yet';
}
export function moreInsights(
  readingLog: Record<string, number[]> | undefined | null,
  dailyCounts: Record<string, { athkar: number; misbaha: number }> | undefined | null,
  sessionHours: number[] = [], todayKey: string = dayKey4(new Date()),
) {
  const last14 = dayRecords(readingLog, dailyCounts, 14, todayKey);
  const totalOf = (r: DayRecord) => r.reading + r.athkar + r.misbaha;
  const shine = last14.reduce((best, r) =>
    totalOf(r) > totalOf(best) ? r : best, last14[0]);
  const active = last14.filter((r) => totalOf(r) > 0).length;
  const thisWeek = last14.slice(7).reduce((a, r) => a + totalOf(r), 0);
  const priorWeek = last14.slice(0, 7).reduce((a, r) => a + totalOf(r), 0);
  const trendPct = priorWeek === 0
    ? (thisWeek > 0 ? 100 : 0)
    : Math.round(((thisWeek - priorWeek) / priorWeek) * 100);
  const week = periodStats(readingLog, dailyCounts, 'week', todayKey);
  return {
    last14,
    shineDay: totalOf(shine) > 0 ? shine : null,
    consistencyPct: Math.round((active / 14) * 100),
    activeDays14: active,
    trendPct, thisWeek, priorWeek,
    preferredTime: preferredTimeLabel(sessionHours),
    weeklyReport: week.anyRecorded
      ? `This week: ${week.totals.reading} pages read, ` +
        `${week.totals.athkar} athkar counts, ${week.totals.misbaha} ` +
        `misbaha counts across ${week.activeDays} active ` +
        `day${week.activeDays === 1 ? '' : 's'}. Described, never scored.`
      : 'No activity recorded this week yet — your weekly report will ' +
        'describe reading, athkar and misbaha here, from this device only.',
  };
}

/** Smart Reminder: a local suggestion from on-device patterns only.
 *  Nothing is uploaded; the UI carries the privacy note verbatim. */
export const SMART_REMINDER_PRIVACY =
  'Smart Reminder learns only on this device, from your own counts. ' +
  'Nothing is uploaded, shared or used for advertising — turn it off ' +
  'any time and the suggestion is forgotten.';
export function smartReminderSuggestion(
  insights: { preferredTime: string; activeDays14: number; trendPct: number },
  enabled: boolean,
) {
  if (!enabled) return 'Smart Reminder is off.';
  if (insights.activeDays14 === 0)
    return 'A gentle daily reminder after Fajr — adjust any time.';
  const when = insights.preferredTime === 'Not enough sessions yet'
    ? 'after Fajr' : `in your usual time (${insights.preferredTime.toLowerCase()})`;
  return insights.trendPct < 0
    ? `A softer nudge ${when} — missed days extend, never escalate.`
    : `Keep the reminder ${when} — it matches your rhythm.`;
}

/* ---------------- Explore grid (video4 doors) ---------------- */
export type ExploreEntry = {
  glyph: string; label: string; detail: string;
  route?: string; params?: Record<string, string>; door?: string;
};
export const EXPLORE_V4: ExploreEntry[] = [
  { glyph: '☀', label: 'Morning Athkar', detail: '24 phrases', route: 'AthkarCounter', params: { id: 'morning' } },
  { glyph: '☾', label: 'Evening Athkar', detail: '22 phrases', route: 'AthkarCounter', params: { id: 'evening' } },
  { glyph: '✦', label: 'Sleep Athkar', detail: '15 phrases', route: 'AthkarCounter', params: { id: 'sleep' } },
  { glyph: '◉', label: 'After Salah', detail: '15 phrases', route: 'AthkarCounter', params: { id: 'after-salah' } },
  { glyph: '❋', label: 'Daily Awrad', detail: '7 sections · 189 duas', route: 'AthkarCounter', params: { id: 'awrad-book' } },
  { glyph: '★', label: 'Favorites', detail: 'Your starred athkar', route: 'AthkarCounter', params: { id: 'favorites' } },
  { glyph: '▤', label: 'Hisn al-Muslim', detail: `${HISN_CATEGORIES.length} categories`, route: 'Athkar' },
  { glyph: '☰', label: 'Khatmah', detail: 'Wird · % · resume', route: 'Khatmah' },
  { glyph: '➤', label: 'Qibla & Mosques', detail: 'Map · bearing · sample pins', route: 'QiblaMosques' },
  { glyph: '⌖', label: 'Map Picker', detail: 'Mosques · schools · halal · shops', route: 'MapPicker' },
  { glyph: '▦', label: 'Statistics', detail: 'Week · month · year', route: 'Stats' },
  { glyph: '◉', label: 'Misbaha', detail: 'Beads · tap anywhere', route: 'Misbaha' },
  { glyph: '♛', label: 'Competition', detail: 'Simulated sample', route: 'Misbaha', door: 'competition' },
  { glyph: '◎', label: 'Progress', detail: 'Levels · 75 badges', route: 'ProgressLevels' },
  { glyph: '☀', label: "Today's wird", detail: 'Portion & athkar', route: 'Misbaha', door: 'wird' },
  { glyph: '✎', label: 'Custom tasbehas', detail: 'Your phrases', route: 'Misbaha', door: 'custom' },
  { glyph: '✦', label: '99 Names', detail: 'Grid · meanings', route: 'Names' },
  { glyph: '☾', label: 'Islamic Calendar', detail: 'Events · white days', route: 'Hijri' },
  { glyph: '✧', label: 'Zakat', detail: 'Simple & advanced', route: 'Zakat' },
  { glyph: '☪', label: 'Ramadan', detail: 'Make-up tracker', route: 'Ramadan' },
  { glyph: 'ا', label: 'Qaida Nooraniyah', detail: '17 lessons', route: 'Qaida' },
  { glyph: '❀', label: 'Quran Kids', detail: '10 worlds', route: 'Qaida', door: 'kids' },
];

/* ---------------- Misbaha completion share (generic) ----------------
 * Generic encouragement only: no personal contacts are read, named
 * or suggested, and no score is shared unless the user picks it. */
export const misbahaShareText = (dhikrName?: string) =>
  `MashaAllah — I completed my daily dhikr${dhikrName ? ` (${dhikrName})` : ''} ` +
  'today with Quran Tayiba. May Allah accept it from us all.';
export const MISBAHA_SHARE_OPTIONS = [
  { id: 'encouragement', label: 'Share encouragement',
    detail: 'Generic message — no counts, no contacts' },
  { id: 'invite', label: 'Invite to remember together',
    detail: 'A kind invitation, sent by you' },
  { id: 'not-now', label: 'Not now', detail: 'Keep it between you and Allah' },
] as const;
export const misbahaShareFor = (optionId: string, dhikrName?: string) =>
  optionId === 'invite'
    ? 'Assalamu alaikum — join me in a little daily dhikr with Quran Tayiba. ' +
      'May Allah bless your remembrance.'
    : misbahaShareText(dhikrName);
