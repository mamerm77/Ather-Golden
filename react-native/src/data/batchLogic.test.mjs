/**
 * Unit tests for batchLogic.ts (video-features batch, 2026-12-15).
 * Run from react-native/:  node --test src/data/batchLogic.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NOTIFICATION_KINDS, notificationsOnCount, notificationDefaultPrefs,
  khatmahBar, wirdSchedule, searchAthkar, favouriteAthkar, athkarKey,
  toggleFavourite, filterAudioSections, weeklyStats, progressLevel,
} from './batchLogic.ts';

test('notifications: full video set, fasting off by default, count updates', () => {
  const keys = NOTIFICATION_KINDS.map((k) => k.key);
  for (const k of ['notifLongSince', 'notifWeeklySummary', 'notifKhatmah',
    'notifPrayer', 'notifAthkar', 'notifDhikr', 'notifIslamicEvents',
    'notifMonThuFasting', 'notifWhiteDaysFasting'])
    assert.ok(keys.includes(k), `missing ${k}`);
  const d = notificationDefaultPrefs();
  assert.equal(d.notifMonThuFasting, false);
  assert.equal(d.notifWhiteDaysFasting, false);
  assert.equal(notificationsOnCount(undefined), notificationsOnCount(d));
  assert.equal(notificationsOnCount({ ...d, notifPrayer: false }),
    notificationsOnCount(d) - 1);
  assert.equal(notificationsOnCount({ ...d, notifMonThuFasting: true }),
    notificationsOnCount(d) + 1);
});

test('khatmahBar: absent without khatmah, real % + wird with one', () => {
  assert.equal(khatmahBar(null), null);
  assert.equal(khatmahBar(undefined), null);
  const bar = khatmahBar({ days: 30, startPage: 1, currentPage: 302,
    createdAt: '2026-12-01T00:00:00.000Z' });
  assert.equal(bar.perDay, 21); // ceil(604/30)
  assert.equal(bar.wirdFrom, 302);
  assert.equal(bar.wirdTo, 322);
  assert.ok(Math.abs(bar.pct - (301 / 604) * 100) < 1e-9);
  const end = khatmahBar({ days: 7, startPage: 1, currentPage: 604,
    createdAt: '2026-12-01' });
  assert.equal(end.wirdTo, 604);
});

test('wirdSchedule: dated entries, ranges, states, today marked', () => {
  const k = { days: 30, startPage: 1, currentPage: 45,
    createdAt: '2026-12-13T09:00:00.000Z' };
  const list = wirdSchedule(k, '2026-12-15');
  assert.equal(list.length, 29); // 29*21 >= 604, last clamped
  assert.deepEqual(list[0], { n: 1, dateKey: '2026-12-13', from: 1, to: 21,
    state: 'done', isToday: false });
  assert.equal(list[2].dateKey, '2026-12-15');
  assert.equal(list[2].isToday, true);
  assert.equal(list[2].state, 'current'); // pages 43-63 hold page 45
  assert.equal(list[3].state, 'upcoming');
  assert.equal(list.at(-1).to, 604);
  // Behind schedule: current wird date is past, today still marked.
  const behind = wirdSchedule({ ...k, currentPage: 10 }, '2026-12-20');
  assert.equal(behind.find((w) => w.state === 'current').n, 1);
  assert.equal(behind.find((w) => w.isToday).n, 8);
  // Start page honoured.
  const shifted = wirdSchedule({ days: 7, startPage: 500, currentPage: 500,
    createdAt: '2026-12-15' }, '2026-12-15');
  assert.equal(shifted[0].from, 500);
  assert.equal(shifted.at(-1).to, 604);
});

const SETS = [
  { id: 'morning', title: 'Morning Athkar', ar: 'أذكار الصباح', items: [
    { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Glory and praise be to Allah.',
      count: 100, src: 'Muslim 2692' },
    { ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', tr: 'We have entered the morning.',
      count: 1, src: 'Muslim 2723' },
  ]},
  { id: 'sleep', title: 'Sleep Athkar', ar: 'أذكار النوم', items: [
    { ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', tr: 'In Your name I die and live.',
      count: 1, src: 'Al-Bukhari 6324' },
  ]},
  { id: 'favorites', title: 'Favorites', ar: 'المفضلة', items: [
    { ar: 'static sample', tr: 'must never surface', count: 1, src: 'x' },
  ]},
];

test('athkar search: name, translation, source, diacritic-free Arabic', () => {
  assert.equal(searchAthkar(SETS, '').length, 0);
  assert.equal(searchAthkar(SETS, 'morning').length, 2); // set title
  assert.equal(searchAthkar(SETS, 'glory').length, 1); // translation
  assert.equal(searchAthkar(SETS, 'bukhari').length, 1); // source
  assert.equal(searchAthkar(SETS, 'سبحان').length, 1); // no harakat typed
  assert.equal(searchAthkar(SETS, 'static').length, 0); // favourites excluded
});

test('athkar favourites: toggle persists by content key, derived set', () => {
  const key = athkarKey(SETS[0].items[0]);
  let favs = toggleFavourite([], key);
  assert.deepEqual(favs, [key]);
  const derived = favouriteAthkar(SETS, favs);
  assert.equal(derived.length, 1);
  assert.equal(derived[0].setTitle, 'Morning Athkar');
  favs = toggleFavourite(favs, key);
  assert.equal(favouriteAthkar(SETS, favs).length, 0);
});

test('audio search filters reciters and sections', () => {
  const sections = [
    { id: 'a', title: 'Murattal', reciters: [
      { name: 'Mahmoud Khalil Al-Husary', meta: 'teaching pace' },
      { name: 'Saad Al-Ghamdi', meta: 'full Mushaf' } ] },
    { id: 'b', title: 'Mujawwad', reciters: [
      { name: 'Abdul Basit Abdul Samad', meta: 'classic' } ] },
  ];
  assert.equal(filterAudioSections(sections, '').length, 2);
  const husary = filterAudioSections(sections, 'husary');
  assert.equal(husary.length, 1);
  assert.equal(husary[0].reciters.length, 1);
  assert.equal(filterAudioSections(sections, 'mujawwad')[0].reciters.length, 1);
  assert.equal(filterAudioSections(sections, 'nobody').length, 0);
});

test('weeklyStats: real records, averages, honest empty', () => {
  const empty = weeklyStats({}, {}, '2026-12-15');
  assert.equal(empty.anyRecorded, false);
  assert.equal(empty.days.length, 7);
  assert.equal(empty.days.at(-1).dateKey, '2026-12-15');
  const s = weeklyStats(
    { '2026-12-15': [1, 2, 3], '2026-12-14': [4, 5], '2026-12-01': [9] },
    { '2026-12-15': { athkar: 33, misbaha: 7 } },
    '2026-12-15');
  assert.equal(s.totals.pages, 5); // 2026-12-01 outside the week
  assert.equal(s.totals.athkar, 33);
  assert.equal(s.averages.pages, 5 / 7);
  assert.equal(s.anyRecorded, true);
});

test('progressLevel: descriptive, grows, never punishes', () => {
  assert.equal(progressLevel(0, 0).name, 'Beginning');
  assert.ok(progressLevel(600, 20).index > progressLevel(20, 2).index);
  assert.equal(progressLevel(604, 30).name, 'Khatmah journey');
});
