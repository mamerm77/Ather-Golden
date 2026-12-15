/**
 * Unit tests for video4Logic.ts. Run from react-native/:
 *   node --test src/data/video4Logic.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ATHKAR_CATEGORIES, DAILY_REMINDER_OPTIONS, reminderLabel,
  HISN_CATEGORIES, searchHisn, AWRAD_SECTIONS, sampleCountLabel,
  readerProgress, readerTap, athkarShareText,
  khatmahPct, readUpToOptions, applyReadUpTo, markWirdDonePage,
  dailyWirdList, qiblaBearing4, distanceToKaabaKm, compassPoint,
  SAMPLE_NEARBY_COUNT, sampleMosquePins,
  periodStats, moreInsights, preferredTimeLabel,
  smartReminderSuggestion, SMART_REMINDER_PRIVACY,
  EXPLORE_V4, misbahaShareText, misbahaShareFor, MISBAHA_SHARE_OPTIONS,
} from './video4Logic.ts';

test('athkar counts sample-first; Awrad claims no invented total', () => {
  const byId = Object.fromEntries(ATHKAR_CATEGORIES.map((c) => [c.id, c.fullCount]));
  assert.deepEqual(
    [byId.morning, byId.evening, byId.sleep, byId['after-salah'], byId.awrad],
    [24, 22, 15, 15, null]);
  assert.equal(sampleCountLabel(8, 24), '8 of 24 sample');
  assert.ok(ATHKAR_CATEGORIES.some((c) => c.id === 'favorites'));
  assert.ok(DAILY_REMINDER_OPTIONS.length >= 5);
  assert.equal(reminderLabel('after-asr'), 'After Asr');
  assert.equal(reminderLabel('bogus'), 'After Fajr');
});

test('Hisn D3: titles only, licence-pending, no substitute dua', () => {
  assert.ok(HISN_CATEGORIES.length >= 100, `${HISN_CATEGORIES.length}`);
  assert.equal(new Set(HISN_CATEGORIES.map((c) => c.title)).size,
    HISN_CATEGORIES.length);
  for (const c of HISN_CATEGORIES) {
    assert.ok(c.title && c.licencePending === true);
    assert.equal(c.sample, undefined);
  }
  assert.equal(searchHisn('').length, HISN_CATEGORIES.length);
  assert.ok(searchHisn('travel').length >= 3);
  assert.ok(searchHisn('WAKING').some((c) => c.title === 'When waking up'));
  assert.equal(searchHisn('zzzz-no-match').length, 0);
});

test('Awrad D3: 7 section titles, no invented count, no sample dua', () => {
  assert.equal(AWRAD_SECTIONS.length, 7);
  for (const s of AWRAD_SECTIONS) {
    assert.ok(s.title && s.licencePending === true);
    assert.equal(s.duas, undefined);
    assert.equal(s.sample, undefined);
  }
});

test('athkar reader progress + tap advance/finish + share text', () => {
  const items = [
    { ar: 'أ', tr: 'a', count: 3, src: 'S1' },
    { ar: 'ب', tr: 'b', count: 1, src: 'S2' },
  ];
  assert.deepEqual(readerProgress(items, 0, 0),
    { total: 4, done: 0, pct: 0, remaining: 4 });
  assert.equal(readerProgress(items, 1, 0).pct, 75);
  assert.equal(readerProgress(items, 1, 1).pct, 100);
  assert.deepEqual(readerTap(items, 0, 1), { index: 0, counted: 2, finished: false });
  assert.deepEqual(readerTap(items, 0, 2), { index: 1, counted: 0, finished: false });
  assert.deepEqual(readerTap(items, 1, 0), { index: 1, counted: 1, finished: true });
  const share = athkarShareText('Morning Athkar', items[0]);
  assert.ok(share.includes('Morning Athkar') && share.includes('S1'));
});

test('khatmah % / read-up-to wheel / mark done never goes backwards', () => {
  assert.equal(Math.round(khatmahPct(1)), 0);
  assert.equal(Math.round(khatmahPct(604)), 100);
  assert.ok(khatmahPct(303) > 49 && khatmahPct(303) < 51);
  const opts = readUpToOptions(100, 10);
  assert.deepEqual(opts, [100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110]);
  assert.equal(readUpToOptions(600).at(-1), 604);
  assert.equal(applyReadUpTo(100, 140), 140);
  assert.equal(applyReadUpTo(100, 40), 100);
  assert.equal(markWirdDonePage(100, 120), 121);
  assert.equal(markWirdDonePage(100, 604), 604);
});

test('daily wird dated list: states, today, mark-previous eligibility', () => {
  const list = dailyWirdList(
    { days: 30, startPage: 1, currentPage: 45, createdAt: '2026-12-01T08:00:00.000Z' },
    '2026-12-05');
  assert.ok(list.length >= 29); // 21/day finishes the 604 pages inside 30 days
  assert.equal(list.at(-1).to, 604);
  assert.equal(list[0].dateKey, '2026-12-01');
  assert.equal(list[0].state, 'done'); // pages 1–21 < 45
  const current = list.find((w) => w.state === 'current');
  assert.ok(current && current.from <= 45 && current.to >= 45);
  assert.ok(list.some((w) => w.isToday && w.dateKey === '2026-12-05'));
  // Past undone wirds (before today, not done) can be marked previous;
  // done and future ones cannot.
  for (const w of list) {
    if (w.state === 'done' || w.dateKey >= '2026-12-05')
      assert.equal(w.canMarkPrevious, false);
  }
  assert.ok(list.some((w) => w.canMarkPrevious));
});

test('qibla bearing/distance from Dubai + compass point + sample pins', () => {
  const b = qiblaBearing4(25.2048, 55.2708);
  assert.ok(b > 257 && b < 259.5, `${b}`);
  assert.equal(compassPoint(b), 'west-southwest'); // 258° sits just south of due west
  const km = distanceToKaabaKm(25.2048, 55.2708);
  assert.ok(km > 1600 && km < 1800, `${km}`);
  assert.ok(distanceToKaabaKm(21.4225, 39.8262) < 1);
  assert.equal(SAMPLE_NEARBY_COUNT, 200);
  const pins = sampleMosquePins(24);
  assert.equal(pins.length, 24);
  for (const p of pins) {
    assert.equal(p.sample, true);
    assert.ok(p.name.startsWith('Sample Mosque'));
    assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
    assert.ok(p.distKm > 0);
  }
  assert.deepEqual(sampleMosquePins(5), sampleMosquePins(5)); // deterministic
});

const TODAY = '2026-12-16';
const readingLog = { '2026-12-16': [1, 2, 3], '2026-12-15': [4, 5],
  '2026-11-20': [6], '2026-06-10': [7, 8, 9, 10] };
const dailyCounts = { '2026-12-16': { athkar: 10, misbaha: 100 },
  '2026-12-10': { athkar: 5, misbaha: 50 },
  '2026-06-10': { athkar: 2, misbaha: 20 } };

test('statistics week/month/year totals from on-device records', () => {
  const week = periodStats(readingLog, dailyCounts, 'week', TODAY);
  assert.equal(week.buckets.length, 7);
  assert.equal(week.totals.reading, 5);
  assert.equal(week.totals.athkar, 15);
  assert.equal(week.totals.misbaha, 150);
  assert.equal(week.activeDays, 3);
  const month = periodStats(readingLog, dailyCounts, 'month', TODAY);
  assert.equal(month.buckets.length, 6);
  assert.equal(month.totals.reading, 6); // + 2026-11-20
  const year = periodStats(readingLog, dailyCounts, 'year', TODAY);
  assert.equal(year.buckets.length, 12);
  assert.equal(year.totals.reading, 10);
  assert.equal(year.totals.misbaha, 170);
  const empty = periodStats({}, {}, 'week', TODAY);
  assert.equal(empty.anyRecorded, false);
  assert.equal(empty.totals.reading, 0);
});

test('more insights: shine, consistency, trend, preferred time, last14, report', () => {
  const ins = moreInsights(readingLog, dailyCounts, [5, 5, 6, 20], TODAY);
  assert.equal(ins.last14.length, 14);
  assert.equal(ins.shineDay.dateKey, '2026-12-16');
  assert.equal(ins.activeDays14, 3);
  assert.equal(ins.consistencyPct, Math.round((3 / 14) * 100));
  assert.ok(ins.thisWeek > ins.priorWeek && ins.trendPct > 0);
  assert.ok(ins.preferredTime.includes('Early morning'));
  assert.ok(ins.weeklyReport.includes('5 pages'));
  const empty = moreInsights({}, {}, [], TODAY);
  assert.equal(empty.shineDay, null);
  assert.equal(empty.consistencyPct, 0);
  assert.equal(empty.preferredTime, 'Not enough sessions yet');
  assert.ok(empty.weeklyReport.includes('No activity'));
  assert.equal(preferredTimeLabel([19, 19, 20]), 'Evening (Maghrib–Isha)');
});

test('smart reminder: local-privacy note + suggestion states', () => {
  assert.ok(SMART_REMINDER_PRIVACY.includes('only on this device'));
  assert.ok(SMART_REMINDER_PRIVACY.includes('Nothing is uploaded'));
  assert.equal(smartReminderSuggestion(
    { preferredTime: 'Morning', activeDays14: 5, trendPct: 10 }, false),
    'Smart Reminder is off.');
  assert.ok(smartReminderSuggestion(
    { preferredTime: 'Not enough sessions yet', activeDays14: 0, trendPct: 0 }, true)
    .includes('after Fajr'));
  assert.ok(smartReminderSuggestion(
    { preferredTime: 'Morning', activeDays14: 5, trendPct: -20 }, true)
    .includes('never escalate'));
});

test('explore grid entries cover video4 doors with routes', () => {
  const labels = EXPLORE_V4.map((e) => e.label);
  for (const need of ['Morning Athkar', 'Evening Athkar', 'Sleep Athkar',
    'After Salah', 'Daily Awrad', 'Favorites', 'Hisn al-Muslim', 'Khatmah',
    'Qibla & Mosques', 'Statistics', 'Misbaha'])
    assert.ok(labels.includes(need), need);
  for (const e of EXPLORE_V4) assert.ok(e.route && e.detail);
  assert.ok(EXPLORE_V4.find((e) => e.label === 'Daily Awrad')
    .detail.includes('licence pending'));
});

test('misbaha share is generic — no contacts, no score', () => {
  const t = misbahaShareText('SubhanAllah');
  assert.ok(t.includes('SubhanAllah') && t.includes('MashaAllah'));
  assert.ok(!/\d/.test(t.replace('Quran Tayiba', '')));
  assert.ok(misbahaShareFor('invite').includes('Assalamu alaikum'));
  assert.equal(misbahaShareFor('encouragement'), misbahaShareText());
  assert.ok(MISBAHA_SHARE_OPTIONS.every((o) => !/contact/i.test(o.label)));
});
