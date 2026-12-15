/**
 * iMuslim360-enhancement logic tests. Run from react-native/:
 *   node --test src/data/imuslim360.test.mjs
 * Covers font-zoom cycling/normalising, follow-along queue/speed/
 * repeat stepping, the honest i'rab sample slot, prayer cities and
 * hifz-today arithmetic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FONT_ZOOM_LEVELS, fontZoomLevel, nextFontZoom,
  followQueue, stepQueueIndex, surahQueue,
  normaliseSpeed, nextSpeed, normaliseRepeat, nextRepeat,
  irabWords, PRAYER_CITIES, prayerCity, adhanPrefKey, hifzToday,
} from './imuslim360.ts';

test('font zoom: clear levels, one-touch cycle wraps, junk normalises', () => {
  assert.deepEqual(FONT_ZOOM_LEVELS.map((l) => l.pct), [100, 125, 150, 200]);
  assert.equal(nextFontZoom(100).pct, 125);
  assert.equal(nextFontZoom(125).pct, 150);
  assert.equal(nextFontZoom(150).pct, 200);
  assert.equal(nextFontZoom(200).pct, 100);
  assert.equal(fontZoomLevel(undefined).pct, 100);
  assert.equal(fontZoomLevel('150').scale, 1.5);
  assert.equal(fontZoomLevel(140).pct, 150); // nearest known level
  assert.equal(fontZoomLevel(-5).pct, 100);
});

const A = (global, surah = 2, ayahInSurah = global) =>
  ({ global, surah, ayahInSurah });

test('follow queue expands repeats in place; stepping skips copies', () => {
  const q = followQueue([A(8), A(9), A(10)], 3);
  assert.deepEqual(q.map((a) => a.global), [8, 8, 8, 9, 9, 9, 10, 10, 10]);
  assert.equal(stepQueueIndex(q, 0, 1), 3);
  assert.equal(stepQueueIndex(q, 4, 1), 6);
  assert.equal(stepQueueIndex(q, 4, -1), 0);
  assert.equal(stepQueueIndex(q, 8, 1), null);
  assert.equal(stepQueueIndex(q, 0, -1), null);
  assert.equal(stepQueueIndex([], 0, 1), null);
  assert.deepEqual(followQueue([A(1)], 'junk').map((a) => a.global), [1]);
});

test('surah queue covers the whole surah with global numbers', () => {
  const q = surahQueue(112, 4, 6222);
  assert.deepEqual(q.map((a) => `${a.surah}:${a.ayahInSurah}`),
    ['112:1', '112:2', '112:3', '112:4']);
  assert.deepEqual(q.map((a) => a.global), [6222, 6223, 6224, 6225]);
});

test('speed and repeat cycle through known values only', () => {
  assert.equal(normaliseSpeed(2), 1);
  assert.equal(nextSpeed(0.75), 1);
  assert.equal(nextSpeed(1.5), 0.75);
  assert.equal(normaliseRepeat(4), 1);
  assert.equal(nextRepeat(1), 2);
  assert.equal(nextRepeat(5), 1);
});

test("i'rab: 1:1 is a labelled sample, other ayahs stay unanalysed", () => {
  const sample = irabWords(1, 1, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ');
  assert.equal(sample.sample, true);
  assert.equal(sample.words.length, 4);
  assert.ok(sample.words.every((w) => w.analysis));
  const other = irabWords(2, 255, 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ');
  assert.equal(other.sample, false);
  assert.ok(other.words.every((w) => w.analysis === null));
  assert.deepEqual(irabWords(2, 1, '  ').words, []);
});

test('prayer cities: known city resolves, unknown falls back to Dubai', () => {
  assert.ok(PRAYER_CITIES.length >= 8);
  assert.equal(prayerCity('Makkah').timeZone, 'Asia/Riyadh');
  assert.equal(prayerCity('Nowhere').name, 'Dubai');
  assert.equal(adhanPrefKey('Fajr'), 'adhan_Fajr');
  for (const c of PRAYER_CITIES) {
    assert.ok(c.method > 0 && c.timeZone.includes('/'));
    assert.ok(Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180);
  }
});

test('hifz today: due, reviewed today and progress', () => {
  const now = new Date('2026-12-15T10:00:00');
  const memo = [
    { status: 'learning', lastReviewed: null, nextReview: null },
    { status: 'revising', lastReviewed: '2026-12-15T08:00:00',
      nextReview: '2026-12-18T08:00:00' },
    { status: 'memorised', lastReviewed: '2026-12-01T08:00:00',
      nextReview: '2026-12-20T08:00:00' },
    { status: 'learning', lastReviewed: '2026-12-14T08:00:00',
      nextReview: '2026-12-15T09:00:00' },
  ];
  const h = hifzToday(memo, now);
  assert.deepEqual(
    [h.total, h.due, h.reviewedToday, h.memorised], [4, 2, 1, 1]);
  assert.equal(h.pct, 33);
  assert.equal(hifzToday([], now).pct, 0);
});
