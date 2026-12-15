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
