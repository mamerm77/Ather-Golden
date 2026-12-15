/**
 * Video3 (Golden Quran recording 3) preview logic — pure, unit-tested
 * (video3Logic.test.mjs). Misbaha/competition/badges/zakat/qaida/kids/
 * calendar/ramadan-makeup calculations. Anything simulated is labelled
 * SAMPLE here and in the UI; no fake real people, no invented live prices.
 */

export type DhikrDef = { id: string; ar: string; tr: string; meaning: string; target: number; src: string };
export const DHIKR_DEFAULTS: DhikrDef[] = [
  { id: 'subhanallah', ar: 'سُبْحَانَ اللَّهِ', tr: 'SubhanAllah', meaning: 'Glory be to Allah', target: 33, src: 'Muslim 595 (after salah, 33×)' },
  { id: 'alhamdulillah', ar: 'الْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah', meaning: 'All praise is for Allah', target: 33, src: 'Muslim 595 (after salah, 33×)' },
  { id: 'allahu-akbar', ar: 'اللَّهُ أَكْبَرُ', tr: 'Allahu Akbar', meaning: 'Allah is the Greatest', target: 33, src: 'Muslim 595 (after salah, 33×)' },
  { id: 'astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ', tr: 'Astaghfirullah', meaning: 'I seek Allah’s forgiveness', target: 100, src: 'Muslim 591; 100× daily (Muslim 2702)' },
  { id: 'la-ilaha', ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', tr: 'La ilaha illa Allah', meaning: 'There is no god but Allah', target: 100, src: 'Al-Bukhari 3293 (100×)' },
  { id: 'subhanallah-wa-bihamdihi', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'SubhanAllahi wa bihamdihi', meaning: 'Glory and praise be to Allah', target: 100, src: 'Muslim 2692 (100×)' },
  { id: 'salawat', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', tr: 'Allahumma salli ala Muhammad', meaning: 'O Allah, send blessings upon Muhammad ﷺ', target: 100, src: 'Muslim 384' },
  { id: 'hawqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'La hawla wa la quwwata illa billah', meaning: 'No might nor power except with Allah', target: 100, src: 'Al-Bukhari 4205 — a treasure of Paradise' },
  { id: 'hasbunallah', ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', tr: 'HasbunAllahu wa ni‘mal wakeel', meaning: 'Allah suffices us, and He is the best Disposer of affairs', target: 100, src: 'Quran 3:173' },
  { id: 'rabbighfirli', ar: 'رَبِّ اغْفِرْ لِي', tr: 'Rabbi-ghfir li', meaning: 'My Lord, forgive me', target: 100, src: 'Abu Dawud 874 (between prostrations)' },
];

export const loopsFor = (session: number, target: number) =>
  target > 0 ? Math.floor(session / target) : 0;
export const inLoopFor = (session: number, target: number) =>
  target > 0 ? session % target : session;

/* ---------------- Competition: SIMULATED sample data only ----------------
 * Clearly-labelled sample rows ("Sample — City A" etc.), never real
 * people. The user's own row uses their real on-device count. */
export type CompScope = 'individuals' | 'cities' | 'countries';
export type CompPeriod = 'today' | 'week' | 'month' | 'all';
const SAMPLE_BASE: Record<CompScope, string[]> = {
  individuals: ['Sample — Reader A', 'Sample — Reader B', 'Sample — Reader C',
    'Sample — Reader D', 'Sample — Reader E', 'Sample — Reader F',
    'Sample — Reader G', 'Sample — Reader H'],
  cities: ['Sample — City A', 'Sample — City B', 'Sample — City C',
    'Sample — City D', 'Sample — City E', 'Sample — City F'],
  countries: ['Sample — Country A', 'Sample — Country B', 'Sample — Country C',
    'Sample — Country D', 'Sample — Country E'],
};
const PERIOD_MULT: Record<CompPeriod, number> = { today: 1, week: 6, month: 24, all: 140 };
export function sampleCompetition(scope: CompScope, period: CompPeriod) {
  const mult = PERIOD_MULT[period];
  const scale = scope === 'individuals' ? 1 : scope === 'cities' ? 420 : 5200;
  return SAMPLE_BASE[scope].map((name, i) => ({
    name, sample: true as const,
    count: Math.round((980 - i * 113 + ((i * 37) % 61)) * mult * scale / 10) * 10,
  })).sort((a, b) => b.count - a.count);
}
export function rankOf(yourCount: number, rows: { count: number }[]) {
  return rows.filter((r) => r.count > yourCount).length + 1;
}

/* ---------------- Progress levels + 75 badges ---------------- */
export type Metrics = {
  pages: number; athkar: number; misbaha: number; prayers: number;
  fasts: number; bookmarks: number; qaida: number; kidsXp: number; giving: number;
};
const BADGE_CATS: { cat: string; glyph: string; metric: keyof Metrics; unit: string; steps: number[] }[] = [
  { cat: 'Reading', glyph: '▤', metric: 'pages', unit: 'Mushaf pages read', steps: [1, 10, 30, 60, 114, 200, 302, 450, 604] },
  { cat: 'Athkar', glyph: '✦', metric: 'athkar', unit: 'athkar phrases completed', steps: [1, 5, 15, 30, 60, 100, 200, 365] },
  { cat: 'Misbaha', glyph: '◉', metric: 'misbaha', unit: 'dhikr counted', steps: [33, 100, 500, 1000, 5000, 10000, 50000, 100000] },
  { cat: 'Prayer', glyph: '☾', metric: 'prayers', unit: 'prayers marked', steps: [1, 5, 25, 50, 100, 250, 500, 1000] },
  { cat: 'Fasting', glyph: '☪', metric: 'fasts', unit: 'fasts recorded', steps: [1, 3, 6, 10, 20, 29, 30, 60] },
  { cat: 'Keeping', glyph: '☆', metric: 'bookmarks', unit: 'bookmarks kept', steps: [1, 3, 7, 15, 30, 60] },
  { cat: 'Learning', glyph: '✎', metric: 'qaida', unit: 'Qaida lessons completed', steps: [1, 3, 5, 9, 13, 17] },
  { cat: 'Kids', glyph: '❋', metric: 'kidsXp', unit: 'Kids XP earned', steps: [10, 50, 100, 250, 500, 1000] },
  { cat: 'Giving', glyph: '♡', metric: 'giving', unit: 'gifts logged privately', steps: [1, 3, 7, 12, 24, 52] },
  { cat: 'Journey', glyph: '◎', metric: 'pages', unit: 'pages on the journey', steps: [7, 40, 100, 250, 500, 604] },
];
export type Badge = { id: string; cat: string; glyph: string; label: string; need: number; have: number; earned: boolean };
export function allBadges(m: Metrics): Badge[] {
  const out: Badge[] = [];
  for (const c of BADGE_CATS) for (const need of c.steps) {
    out.push({
      id: `${c.cat}-${need}`, cat: c.cat, glyph: c.glyph, need,
      label: `${need.toLocaleString()} ${c.unit}`,
      have: m[c.metric], earned: m[c.metric] >= need,
    });
  }
  return out; // 9+8+8+8+8+6+6+6+6+6 = 71 … padded below to exactly 75
}
const EXTRA_BADGES: { cat: string; glyph: string; metric: keyof Metrics; need: number; label: string }[] = [
  { cat: 'Journey', glyph: '◎', metric: 'athkar', need: 500, label: '500 athkar phrases on the journey' },
  { cat: 'Journey', glyph: '◎', metric: 'misbaha', need: 250000, label: '250,000 dhikr on the journey' },
  { cat: 'Journey', glyph: '◎', metric: 'prayers', need: 1825, label: '1,825 prayers marked (a year of five a day)' },
  { cat: 'Journey', glyph: '◎', metric: 'fasts', need: 90, label: '90 fasts recorded on the journey' },
];
export function badges75(m: Metrics): Badge[] {
  const base = allBadges(m);
  for (const e of EXTRA_BADGES) base.push({
    id: `extra-${e.label}`, cat: e.cat, glyph: e.glyph, need: e.need,
    label: e.label, have: m[e.metric], earned: m[e.metric] >= e.need,
  });
  return base;
}
export const LEVELS = [
  { name: 'Beginning', at: 0 }, { name: 'Settling in', at: 50 },
  { name: 'Growing roots', at: 250 }, { name: 'Steady light', at: 1000 },
  { name: 'Deepening', at: 3000 }, { name: 'Flourishing', at: 8000 },
  { name: 'A life of remembrance', at: 20000 },
];
export function levelFor(points: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => { if (points >= l.at) idx = i; });
  const next = LEVELS[idx + 1] ?? null;
  return { ...LEVELS[idx], index: idx, next,
    pct: next ? Math.min(100, ((points - LEVELS[idx].at) / (next.at - LEVELS[idx].at)) * 100) : 100 };
}

/* ---------------- Zakat ---------------- */
export const KARATS = [24, 22, 21, 18] as const;
export type ZakatInput = {
  cash: number; goldGrams: number; karat: number; goldPrice24: number; // per gram, manual/sample
  silverGrams: number; silverPrice: number; business: number;
  receivables: number; debts: number; nisabBasis: 'gold' | 'silver';
};
export function zakatCalc(z: ZakatInput) {
  const goldValue = z.goldGrams * (z.karat / 24) * z.goldPrice24;
  const silverValue = z.silverGrams * z.silverPrice;
  const assets = z.cash + goldValue + silverValue + z.business + z.receivables;
  const net = Math.max(0, assets - z.debts);
  const nisab = z.nisabBasis === 'gold' ? 85 * z.goldPrice24 : 595 * z.silverPrice;
  const aboveNisab = net >= nisab && nisab > 0;
  return { goldValue, silverValue, assets, net, nisab, aboveNisab,
    due: aboveNisab ? net * 0.025 : 0 };
}

/* ---------------- Ramadan make-up tracker ---------------- */
export type RamadanYear = { year: number; fasted: number; missed: number; madeUp: number };
export const ramadanRemaining = (y: RamadanYear) =>
  Math.max(0, y.missed - y.madeUp);
export const ramadanTotals = (ys: RamadanYear[]) => ({
  fasted: ys.reduce((a, y) => a + y.fasted, 0),
  missed: ys.reduce((a, y) => a + y.missed, 0),
  madeUp: ys.reduce((a, y) => a + y.madeUp, 0),
  remaining: ys.reduce((a, y) => a + ramadanRemaining(y), 0),
});

/* ---------------- Calendar extras (white days etc.) ---------------- */
export const WHITE_DAYS = [13, 14, 15];
export const isWhiteDay = (hijriDay: number) => WHITE_DAYS.includes(hijriDay);
export const CALENDAR_EVENTS_EXTRA = [
  { month: 1, day: 9, name: 'Tasu‘a (9 Muharram)', note: 'Fast with Ashura' },
  { month: 7, day: 27, name: 'Isra & Mi‘raj (observed)', note: 'Date observed by many; scholarly views differ' },
  { month: 8, day: 15, name: 'Mid-Sha‘ban (15 Sha‘ban)', note: 'Observed by many; scholarly views differ' },
  { month: 9, day: 27, name: '27th night of Ramadan', note: 'Laylat al-Qadr is sought in the odd last-ten nights' },
  { month: 10, day: 2, name: 'Six fasts of Shawwal begin', note: 'Six days in Shawwal (Muslim 1164)' },
  { month: 12, day: 1, name: 'First ten days of Dhul-Hijjah', note: 'Beloved days for good deeds (Al-Bukhari 969)' },
];

/* ---------------- Qaida: 17 lessons (9 existing + 8 original) ---------------- */
export const QAIDA_EXTRA_LESSONS: { title: string; intro: string; tiles: { ar: string; tr?: string }[]; columns?: number }[] = [
  { title: 'Madd — stretching sounds', intro: 'A small alif, waw or ya above a letter stretches its sound. Stretch gently, about two counts.', columns: 3,
    tiles: ['بَا', 'بِي', 'بُو', 'مَا', 'فِي', 'نُو', 'قَالَ', 'كَانَ', 'نُورٌ'].map((ar) => ({ ar })) },
  { title: 'Hamzat al-wasl', intro: 'The wasl hamza (ٱ) is read at the start of speech and dropped when joined to the word before it.', columns: 3,
    tiles: ['ٱلْحَمْدُ', 'ٱهْدِنَا', 'ٱقْرَأْ', 'ٱسْمِ', 'ٱللَّهِ', 'ٱلرَّحْمَٰنِ'].map((ar) => ({ ar })) },
  { title: 'Lam: sun and moon letters', intro: 'Before sun letters the lam of “al-” melts into the next letter; before moon letters it is read clearly.', columns: 3,
    tiles: [{ ar: 'ٱلشَّمْسُ', tr: 'sun — lam silent' }, { ar: 'ٱلْقَمَرُ', tr: 'moon — lam read' },
      { ar: 'ٱلنُّورُ', tr: 'sun' }, { ar: 'ٱلْكِتَابُ', tr: 'moon' },
      { ar: 'ٱلرَّحِيمِ', tr: 'sun' }, { ar: 'ٱلْحَمْدُ', tr: 'moon' }] },
  { title: 'Waqf — stopping signs', intro: 'Small signs above words guide where to stop or continue. م means stop; لا means do not stop here.', columns: 3,
    tiles: [{ ar: 'م', tr: 'must stop' }, { ar: 'لا', tr: 'do not stop' }, { ar: 'ج', tr: 'may stop' },
      { ar: 'صلى', tr: 'better continue' }, { ar: 'قلى', tr: 'better stop' }, { ar: '∴', tr: 'stop at one of the pair' }] },
  { title: 'Noon sakinah — clear & hidden', intro: 'A noon with sukun is read clearly before throat letters (izhar) and hidden with a nasal sound before others (ikhfa).', columns: 3,
    tiles: ['مِنْ هَادٍ', 'مِنْ عِلْمٍ', 'مِنْ قَبْلُ', 'مِنْ شَرِّ', 'أَنْعَمْتَ', 'مِنْ خَوْفٍ'].map((ar) => ({ ar })) },
  { title: 'Meem sakinah', intro: 'A meem with sukun hums gently before ba (ikhfa shafawi) and is read clearly before most other letters.', columns: 3,
    tiles: ['هُمْ بِهِ', 'لَهُمْ فِيهَا', 'عَلَيْهِمْ وَلَا', 'أَمْ لَمْ', 'كُمْ دِينُكُمْ', 'هُمْ فِيهَا'].map((ar) => ({ ar })) },
  { title: 'Heavy and light letters', intro: 'Seven letters are always heavy (full mouth): خ ص ض غ ط ق ظ. Others stay light unless a rule makes them heavy.', columns: 4,
    tiles: ['خَ', 'صَ', 'ضَ', 'غَ', 'طَ', 'قَ', 'ظَ', 'بَ'].map((ar, i) => ({ ar, tr: i < 7 ? 'heavy' : 'light' })) },
  { title: 'Reading short surahs', intro: 'Put every rule together with words from Al-Ikhlas and Al-Kawthar. Read slowly, right to left, out loud.', columns: 3,
    tiles: ['قُلْ', 'هُوَ', 'ٱللَّهُ', 'أَحَدٌ', 'ٱلصَّمَدُ', 'لَمْ', 'يَلِدْ', 'إِنَّا', 'أَعْطَيْنَاكَ', 'ٱلْكَوْثَرَ', 'فَصَلِّ', 'لِرَبِّكَ'].map((ar) => ({ ar })) },
];

/* ---------------- Quran Kids: 10 worlds (original content) ---------------- */
export type KidsWorld = {
  id: string; name: string; glyph: string; theme: string;
  letters: { ar: string; name: string; sound: string; word: string; wordTr: string }[];
};
const L = (ar: string, name: string, sound: string, word: string, wordTr: string) =>
  ({ ar, name, sound, word, wordTr });
export const KIDS_WORLDS: KidsWorld[] = [
  { id: 'garden', name: 'Letter Garden', glyph: '❀', theme: 'First letters', letters: [L('ا', 'Alif', 'a', 'أَسَد', 'asad — lion'), L('ب', 'Ba', 'b', 'بَاب', 'bab — door'), L('ت', 'Ta', 't', 'تُفَّاح', 'tuffah — apple')] },
  { id: 'river', name: 'River of Sounds', glyph: '≈', theme: 'More letters', letters: [L('ث', 'Tha', 'th', 'ثَعْلَب', 'tha‘lab — fox'), L('ج', 'Jim', 'j', 'جَمَل', 'jamal — camel'), L('ح', 'Ha', 'ḥ', 'حِصَان', 'hisan — horse')] },
  { id: 'stars', name: 'Star Trail', glyph: '✦', theme: 'Letters with dots', letters: [L('خ', 'Kha', 'kh', 'خُبْز', 'khubz — bread'), L('د', 'Dal', 'd', 'دَجَاجَة', 'dajaja — hen'), L('ذ', 'Dhal', 'dh', 'ذَهَب', 'dhahab — gold')] },
  { id: 'desert', name: 'Desert Path', glyph: '☀', theme: 'Rolling letters', letters: [L('ر', 'Ra', 'r', 'رَجُل', 'rajul — man'), L('ز', 'Zay', 'z', 'زَهْرَة', 'zahra — flower'), L('س', 'Sin', 's', 'سَمَك', 'samak — fish')] },
  { id: 'oasis', name: 'Oasis Camp', glyph: '♧', theme: 'Heavy sounds', letters: [L('ش', 'Shin', 'sh', 'شَمْس', 'shams — sun'), L('ص', 'Sad', 'ṣ', 'صَقْر', 'saqr — falcon'), L('ض', 'Dad', 'ḍ', 'ضِفْدَع', 'difda‘ — frog')] },
  { id: 'mountain', name: 'Mountain Climb', glyph: '▲', theme: 'Strong letters', letters: [L('ط', 'Taa', 'ṭ', 'طَائِر', 'ta’ir — bird'), L('ظ', 'Dhaa', 'ẓ', 'ظَبْي', 'zaby — gazelle'), L('ع', 'Ayn', '‘', 'عِنَب', '‘inab — grapes')] },
  { id: 'sea', name: 'Sea Voyage', glyph: '⛵', theme: 'Deep sounds', letters: [L('غ', 'Ghayn', 'gh', 'غَيْم', 'ghaym — cloud'), L('ف', 'Fa', 'f', 'فِيل', 'fil — elephant'), L('ق', 'Qaf', 'q', 'قَمَر', 'qamar — moon')] },
  { id: 'forest', name: 'Forest Friends', glyph: '♣', theme: 'Joining letters', letters: [L('ك', 'Kaf', 'k', 'كِتَاب', 'kitab — book'), L('ل', 'Lam', 'l', 'لَيْمُون', 'laymun — lemon'), L('م', 'Mim', 'm', 'مَاء', 'ma’ — water')] },
  { id: 'sky', name: 'Sky Kingdom', glyph: '☁', theme: 'Last letters', letters: [L('ن', 'Nun', 'n', 'نَجْم', 'najm — star'), L('ه', 'Ha', 'h', 'هِلَال', 'hilal — crescent'), L('و', 'Waw', 'w', 'وَرْدَة', 'warda — rose')] },
  { id: 'palace', name: 'Palace of Words', glyph: '♜', theme: 'Reading words', letters: [L('ي', 'Ya', 'y', 'يَد', 'yad — hand'), L('بِسْمِ', 'Bismi', 'bismi', 'بِسْمِ ٱللَّهِ', 'in the name of Allah'), L('ٱلْحَمْدُ', 'Alhamdu', 'alhamdu', 'ٱلْحَمْدُ لِلَّهِ', 'all praise is for Allah')] },
];
export const KIDS_XP_PER_LESSON = 30;
