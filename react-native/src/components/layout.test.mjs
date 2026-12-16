/**
 * Header/toolbar layout tests. Run from react-native/:
 *   node --test src/components/layout.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAP, GAP_GROUP, HEADER_PILL_W, PAGE_PAD, TAB_COUNT, TOUCH_MIN,
  TOOLBAR_MORE, TOOLBAR_PRIMARY, headerTitleWidth,
  readerHeaderClusterW, tabWidth, toolbarSlotWidth,
} from './layout.ts';

const WIDTHS = [320, 360, 375, 390, 393, 414, 430];

test('tokens: 44 target, 8 gap, 12 group gap', () => {
  assert.equal(TOUCH_MIN, 44);
  assert.ok(GAP >= 8 && GAP_GROUP >= 12);
});

test('tab bar: every tab >=44 wide at 320-430, 6 tabs', () => {
  assert.equal(TAB_COUNT, 6);
  for (const w of WIDTHS) assert.ok(tabWidth(w) >= 44, `${w}: ${tabWidth(w)}`);
  // before: outer16+inner6+gap0 -> 46 at 320 but labels touching;
  // now gap 4 between tabs and still >=44
  assert.ok(Math.abs(tabWidth(320) - 44.67) < 0.01);
});

test('header pills: buttons GAP apart, title keeps room at 320', () => {
  assert.equal(HEADER_PILL_W, 104);
  for (const w of WIDTHS) assert.ok(headerTitleWidth(w) >= 56, `${w}`);
  assert.equal(headerTitleWidth(390), 390 - PAGE_PAD * 2 - 208 - 24);
});

test('reader toolbar: 6 primary slots >=44 from 320 up', () => {
  assert.equal(TOOLBAR_PRIMARY.length, 6);
  assert.ok(TOOLBAR_PRIMARY.includes('More'));
  for (const w of WIDTHS) assert.ok(toolbarSlotWidth(w) >= 44, `${w}`);
  // no action lost: primary + more covers the old 16-button row
  const all = [...TOOLBAR_PRIMARY, ...TOOLBAR_MORE];
  for (const a of ['Tools', 'Play', 'A+', 'Bookmark', 'Explore',
    'Search', 'Settings', 'Share', 'Cover', 'Scope', 'Prev ayah',
    'Follow', 'Next ayah', 'Speed', 'Repeat', 'Stop']) {
    assert.ok(all.includes(a), a);
  }
});

test('reader header cluster fits beside Juz pill + chip at 320', () => {
  // pillH 32 at reference: cluster 28+28+78+16 = 150; Juz pill
  // ~72 + 12 inset + cluster + 12 inset = 246 < 320, middle free
  assert.equal(readerHeaderClusterW(32), 150);
  assert.ok(12 + 72 + readerHeaderClusterW(32) + 12 < 320);
});
