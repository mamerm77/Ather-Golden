/**
 * Unit tests for goldenGaps.ts. Run from react-native/:
 *   node --test src/components/goldenGaps.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LANGUAGES, nextLanguage, copyNamePrefKey, sanitiseCopyName,
  resolveCopyName, juzForPage, pageFromEdgeY, edgeYForPage,
  isAutoDark, appFontScalePct, scaledFont, sliderValueFromX,
} from './goldenGaps.ts';

test('language pill cycles and recovers from unknown values', () => {
  assert.equal(nextLanguage('English'), 'العربية');
  assert.equal(nextLanguage(LANGUAGES[LANGUAGES.length - 1]), 'English');
  assert.equal(nextLanguage('Français'), 'English');
  assert.equal(nextLanguage(undefined), 'English');
});

test('copy rename: pref key, sanitising, fallback', () => {
  assert.equal(copyNamePrefKey('hafs'), 'copyName_hafs');
  assert.equal(sanitiseCopyName('  My   Mushaf '), 'My Mushaf');
  assert.equal(sanitiseCopyName(''), '');
  assert.equal(sanitiseCopyName('x'.repeat(60)).length, 40);
  assert.equal(resolveCopyName({ copyName_hafs: 'Home copy' }, 'hafs', 'Mushaf Hafs'),
    'Home copy');
  assert.equal(resolveCopyName({ copyName_hafs: '  ' }, 'hafs', 'Mushaf Hafs'),
    'Mushaf Hafs');
  assert.equal(resolveCopyName(undefined, 'warsh', 'Mushaf Warsh'), 'Mushaf Warsh');
});

test('juz for page at boundaries', () => {
  assert.equal(juzForPage(1), 1);
  assert.equal(juzForPage(21), 1);
  assert.equal(juzForPage(22), 2);
  assert.equal(juzForPage(581), 29);
  assert.equal(juzForPage(582), 30);
  assert.equal(juzForPage(604), 30);
  assert.equal(juzForPage(9999), 30);
});

test('edge scrub maps Y to page and back, clamped', () => {
  assert.equal(pageFromEdgeY(100, 100, 600), 1);
  assert.equal(pageFromEdgeY(700, 100, 600), 604);
  assert.equal(pageFromEdgeY(400, 100, 600), 303); // 1 + 0.5*603 = 302.5
  assert.equal(pageFromEdgeY(-50, 100, 600), 1);
  assert.equal(pageFromEdgeY(5000, 100, 600), 604);
  assert.equal(edgeYForPage(1, 100, 600), 100);
  assert.equal(edgeYForPage(604, 100, 600), 700);
  assert.equal(pageFromEdgeY(edgeYForPage(250, 100, 600), 100, 600), 250);
});

test('auto dark needs opt-in and a dark device', () => {
  assert.equal(isAutoDark(true, 'dark'), true);
  assert.equal(isAutoDark(true, 'light'), false);
  assert.equal(isAutoDark(false, 'dark'), false);
  assert.equal(isAutoDark(undefined, 'dark'), false);
});

test('app font scale clamps, steps and scales', () => {
  assert.equal(appFontScalePct(undefined), 100);
  assert.equal(appFontScalePct(10), 85);
  assert.equal(appFontScalePct(500), 130);
  assert.equal(appFontScalePct(112), 110);
  assert.equal(scaledFont(15.5, 100), 15.5);
  assert.equal(scaledFont(10, 130), 13);
  assert.equal(scaledFont(10, 85), 8.5);
});

test('slider value from track X', () => {
  assert.equal(sliderValueFromX(0, 200), 85);
  assert.equal(sliderValueFromX(200, 200), 130);
  assert.equal(sliderValueFromX(100, 200), 110); // 107.5 -> step 110
  assert.equal(sliderValueFromX(-10, 200), 85);
  assert.equal(sliderValueFromX(999, 200), 130);
});

test('video1: Makki/Madani classification', async () => {
  const { revelationPlace } = await import('./goldenGaps.ts');
  assert.equal(revelationPlace(1), 'Makki');
  assert.equal(revelationPlace(2), 'Madani');
  assert.equal(revelationPlace(36), 'Makki');
  assert.equal(revelationPlace(112), 'Makki');
  assert.equal(revelationPlace(110), 'Madani');
});

test('video1: hizb quarters span the juz from its exact start', async () => {
  const { hizbQuartersForJuz } = await import('./goldenGaps.ts');
  const j1 = hizbQuartersForJuz(1);
  assert.equal(j1.length, 8);
  assert.deepEqual(j1[0], { juz: 1, hizb: 1, quarter: 1,
    fraction: 0.25, page: 1, exact: true });
  assert.equal(j1[4].hizb, 2);
  assert.equal(j1[7].fraction, 1);
  assert.ok(j1.every((q, i) => i === 0 || q.page >= j1[i - 1].page));
  assert.equal(hizbQuartersForJuz(2)[0].page, 22);
  assert.equal(hizbQuartersForJuz(30)[0].page, 582);
  assert.ok(hizbQuartersForJuz(30).every((q) => q.page <= 604));
  assert.equal(hizbQuartersForJuz(99)[0].juz, 30);
});

test('video1: saved sort by date (newest) and by page', async () => {
  const { sortSavedItems } = await import('./goldenGaps.ts');
  const items = [
    { key: 'a', page: 50, order: 0 },
    { key: 'b', page: 5, order: 1 },
    { key: 'c', page: 5, order: 2 },
  ];
  assert.deepEqual(sortSavedItems(items, 'date').map((x) => x.key),
    ['c', 'b', 'a']);
  assert.deepEqual(sortSavedItems(items, 'page').map((x) => x.key),
    ['b', 'c', 'a']);
  assert.deepEqual(items.map((x) => x.key), ['a', 'b', 'c']); // no mutate
});

test('video1: prayer countdown wraps past midnight', async () => {
  const { minutesUntilPrayer, countdownLabel } =
    await import('./goldenGaps.ts');
  assert.equal(minutesUntilPrayer(22 * 60, 5 * 60 + 37, true), 457);
  assert.equal(minutesUntilPrayer(5 * 60, 5 * 60 + 37), 37);
  assert.equal(countdownLabel(457), '7h 37m');
  assert.equal(countdownLabel(37), '37m');
  assert.equal(countdownLabel(0), 'under a minute');
});

test('video1: add-copy name gate and carousel dots collapse', async () => {
  const { canAddCopy, carouselDotsLabel } = await import('./goldenGaps.ts');
  assert.equal(canAddCopy(''), false);
  assert.equal(canAddCopy('   '), false);
  assert.equal(canAddCopy(' Home copy '), true);
  assert.equal(carouselDotsLabel(0, 5), '');
  assert.equal(carouselDotsLabel(2, 9), '3 / 9');
});

test('video2: spread pairing is odd-right/even-left', async () => {
  const { spreadForPage, spreadIndexForPage, SPREAD_COUNT } =
    await import('./goldenGaps.ts');
  assert.deepEqual(spreadForPage(1), { right: 1, left: 2 });
  assert.deepEqual(spreadForPage(5), { right: 5, left: 6 });
  assert.deepEqual(spreadForPage(6), { right: 5, left: 6 });
  assert.deepEqual(spreadForPage(604), { right: 603, left: 604 });
  assert.equal(SPREAD_COUNT, 302);
  assert.equal(spreadIndexForPage(604), 301);
});

test('video2: zoom slider clamps, steps and tajweed threshold', async () => {
  const { clampZoom, isTajweedZoom } = await import('./goldenGaps.ts');
  assert.equal(clampZoom(10), 50);
  assert.equal(clampZoom(999), 200);
  assert.equal(clampZoom(127), 125);
  assert.equal(clampZoom('x'), 100);
  assert.equal(isTajweedZoom(122), false);
  assert.equal(isTajweedZoom(125), true);
});

test('video2: global ayah, repeat range, presets, amplifier', async () => {
  const { globalAyahNumber, repeatRange, PRESET_PLAYLISTS,
    amplifierVolume } = await import('./goldenGaps.ts');
  assert.equal(globalAyahNumber(2, 255, [7, 286, 200]), 262);
  assert.deepEqual(repeatRange(8, 1, 110), { from: 1, to: 8 });
  assert.deepEqual(repeatRange(0, 999, 7), { from: 1, to: 7 });
  assert.equal(PRESET_PLAYLISTS.length, 9);
  assert.ok(PRESET_PLAYLISTS.every((p) => p.surahs.length > 0 &&
    p.surahs.every((n) => n >= 1 && n <= 114)));
  assert.equal(amplifierVolume(200), 1);
  assert.equal(amplifierVolume(50), 0.5);
  assert.equal(amplifierVolume(0), 1);
});
