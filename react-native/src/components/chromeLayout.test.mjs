/**
 * Unit tests for chromeLayout.ts. Run from react-native/:
 *   node --test src/components/chromeLayout.test.mjs
 * (Node >= 22.6 strips the types from the imported .ts directly;
 * the module is pure and has no other imports.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHROME_IDS, CHROME_POS_RESET, LONG_PRESS_CANCEL_PT, LONG_PRESS_MS,
  SAFE_MARGIN, anchorTopLeft, chromePrefKey, clampOffsetPx,
  dragEndOffset, finalizeOffsetPx, isChromeId, isLongPressCancelled,
  offsetToPx, parseChromePos, placedOffsetPx, pxToOffset,
  serializeChromePos, snapOffsetPx,
} from './chromeLayout.ts';

const SCREEN = { w: 390, h: 844 };
const PILL = { w: 80, h: 38 }; // page-number pill incl. wrapper border
const near = (a, b, eps = 1e-9) =>
  assert.ok(Math.abs(a - b) <= eps, `${a} !~= ${b}`);

test('element ids and pref keys', () => {
  assert.deepEqual(CHROME_IDS,
    ['header', 'khatmah', 'hizb', 'exit', 'toolbar', 'pageNumber']);
  for (const id of CHROME_IDS) {
    assert.ok(isChromeId(id));
    assert.equal(chromePrefKey(id), `chromePos_${id}`);
  }
  assert.ok(!isChromeId('ribbon'));
  assert.ok(!isChromeId(undefined));
});

test('parse/serialize round-trip; reset and garbage mean no position', () => {
  const pos = { x: -0.25, y: 0.12345 };
  assert.deepEqual(parseChromePos(serializeChromePos(pos)), pos);
  // {0,0} is a remembered position (pins the canonical corner),
  // distinct from the empty reset value.
  assert.deepEqual(parseChromePos(serializeChromePos({ x: 0, y: 0 })),
    { x: 0, y: 0 });
  assert.equal(parseChromePos(CHROME_POS_RESET), null);
  assert.equal(parseChromePos(''), null);
  assert.equal(parseChromePos('   '), null);
  assert.equal(parseChromePos(undefined), null);
  assert.equal(parseChromePos(null), null);
  assert.equal(parseChromePos('not json'), null);
  assert.equal(parseChromePos('[1,2]'), null);
  assert.equal(parseChromePos('{"x":"1","y":0}'), null);
  assert.equal(parseChromePos('{"x":1}'), null);
  assert.equal(parseChromePos({ x: Number.NaN, y: 0 }), null);
  assert.equal(parseChromePos({ x: Infinity, y: 0 }), null);
  // Plain objects accepted; wild fractions clamped to one screen.
  assert.deepEqual(parseChromePos({ x: 5, y: -5 }), { x: 1, y: -1 });
  assert.deepEqual(parseChromePos('{"x":2,"y":-0.5}'), { x: 1, y: -0.5 });
});

test('anchorTopLeft: insets, right/bottom, centred, missing axis', () => {
  assert.deepEqual(
    anchorTopLeft({ left: 12, top: 26 }, SCREEN, PILL), { x: 12, y: 26 });
  assert.deepEqual(
    anchorTopLeft({ right: 6, bottom: 26 }, SCREEN, PILL),
    { x: 390 - 6 - 80, y: 844 - 26 - 38 });
  assert.deepEqual(
    anchorTopLeft({ centerX: true, bottom: 26 }, SCREEN, PILL),
    { x: (390 - 80) / 2, y: 780 });
  assert.deepEqual(anchorTopLeft({}, SCREEN, PILL),
    { x: 155, y: (844 - 38) / 2 });
});

test('clampOffsetPx keeps the element fully on screen, 4pt margin', () => {
  const anchor = anchorTopLeft({ right: 6, bottom: 26 }, SCREEN, PILL);
  // Dragged far past every edge.
  const c = clampOffsetPx({ x: 9999, y: 9999 }, anchor, PILL, SCREEN);
  assert.equal(anchor.x + c.x + PILL.w, SCREEN.w - SAFE_MARGIN);
  assert.equal(anchor.y + c.y + PILL.h, SCREEN.h - SAFE_MARGIN);
  const c2 = clampOffsetPx({ x: -9999, y: -9999 }, anchor, PILL, SCREEN);
  assert.equal(anchor.x + c2.x, SAFE_MARGIN);
  assert.equal(anchor.y + c2.y, SAFE_MARGIN);
  // Inside bounds: untouched.
  assert.deepEqual(clampOffsetPx({ x: -40, y: -100 }, anchor, PILL, SCREEN),
    { x: -40, y: -100 });
  // Element wider than the screen centres instead of pinning.
  const wide = { w: 500, h: 38 };
  const wa = anchorTopLeft({ left: 12, top: 26 }, SCREEN, wide);
  const wc = clampOffsetPx({ x: 0, y: 0 }, wa, wide, SCREEN);
  near(wa.x + wc.x, (SCREEN.w - wide.w) / 2);
});

test('snapOffsetPx: centre, edges and default rows within threshold', () => {
  const anchor = anchorTopLeft({ left: 12, top: 26 }, SCREEN, PILL);
  const abs = (o) => ({ x: anchor.x + o.x, y: anchor.y + o.y });
  // Near horizontal centre -> centred.
  let s = snapOffsetPx(
    { x: (390 - 80) / 2 - 12 + 10, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, (390 - 80) / 2);
  assert.equal(abs(s).y, 326); // no row near: untouched
  // Near left / right edge insets.
  s = snapOffsetPx({ x: -8, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, 12);
  s = snapOffsetPx(
    { x: 390 - 12 - 80 - 12 - 9, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, 390 - 12 - 80);
  // Near top default rows (header 26, khatmah 70).
  s = snapOffsetPx({ x: 60, y: 12 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 26);
  s = snapOffsetPx({ x: 60, y: 70 - 26 - 14 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 70);
  // Near bottom default rows (footer, toolbar).
  s = snapOffsetPx(
    { x: 60, y: 844 - 26 - 38 - 26 + 11 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 26 - 38);
  s = snapOffsetPx(
    { x: 60, y: 844 - 66 - 38 - 26 - 13 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 66 - 38);
  // Beyond threshold on both axes: no snap.
  s = snapOffsetPx({ x: 60, y: 300 }, anchor, PILL, SCREEN);
  assert.deepEqual(s, { x: 60, y: 300 });
});

test('finalizeOffsetPx clamps after snapping', () => {
  // Wide bar: snapping x to the left inset must not overflow right.
  const bar = { w: 382, h: 42 };
  const anchor = anchorTopLeft({ left: 12, top: 26 }, SCREEN, bar);
  const f = finalizeOffsetPx({ x: -30, y: 9999 }, anchor, bar, SCREEN);
  assert.ok(anchor.x + f.x >= SAFE_MARGIN);
  assert.ok(anchor.x + f.x + bar.w <= SCREEN.w - SAFE_MARGIN);
  assert.equal(anchor.y + f.y + bar.h, SCREEN.h - SAFE_MARGIN);
});

test('placedOffsetPx: parity default until moved, then remembered wins', () => {
  // Page number: canonical anchor right corner; even-page default left.
  const anchor = { right: 6, bottom: 26 };
  const evenDefault = { left: 6, bottom: 26 };
  const anchorTl = anchorTopLeft(anchor, SCREEN, PILL);
  // No remembered position: even page sits in the left corner.
  let o = placedOffsetPx({
    stored: null, anchor, defaultAnchor: evenDefault, el: PILL, screen: SCREEN,
  });
  assert.equal(anchorTl.x + o.x, 6);
  assert.equal(anchorTl.y + o.y, 844 - 26 - 38);
  // Odd page (default = canonical): offset zero, extreme right corner.
  o = placedOffsetPx({ stored: null, anchor, el: PILL, screen: SCREEN });
  assert.deepEqual(o, { x: 0, y: 0 });
  // Remembered position: parity default ignored on the even page too.
  const stored = { x: -0.5, y: -0.5 };
  o = placedOffsetPx({
    stored, anchor, defaultAnchor: evenDefault, el: PILL, screen: SCREEN,
  });
  assert.deepEqual(o, offsetToPx(stored, SCREEN));
  // Remembered on a big screen, placed on a small one: re-clamped.
  o = placedOffsetPx({
    stored: { x: -1, y: -1 }, anchor, el: PILL,
    screen: { w: 320, h: 568 },
  });
  const smallTl = anchorTopLeft(anchor, { w: 320, h: 568 }, PILL);
  assert.equal(smallTl.x + o.x, SAFE_MARGIN);
  assert.equal(smallTl.y + o.y, SAFE_MARGIN);
});

test('dragEndOffset normalizes the settled position for persistence', () => {
  const anchor = { right: 6, bottom: 26 };
  // Dropped near screen centre / header row: snapped, then normalized.
  const end = dragEndOffset({
    offsetPx: { x: (390 - 80) / 2 - (390 - 6 - 80) + 8, y: 26 - 780 - 6 },
    anchor, el: PILL, screen: SCREEN,
  });
  const px = offsetToPx(end, SCREEN);
  const tl = anchorTopLeft(anchor, SCREEN, PILL);
  near(tl.x + px.x, (390 - 80) / 2, 0.01);
  near(tl.y + px.y, 26, 0.01);
  // Round-trips through the pref string (to stored precision).
  const back = parseChromePos(serializeChromePos(end));
  near(back.x, end.x, 1e-5);
  near(back.y, end.y, 1e-5);
  // pxToOffset guards a zero-size screen.
  assert.deepEqual(pxToOffset({ x: 10, y: 10 }, { w: 0, h: 0 }),
    { x: 0, y: 0 });
});

test('long-press timing constants and cancel slop', () => {
  assert.equal(LONG_PRESS_MS, 450);
  assert.equal(LONG_PRESS_CANCEL_PT, 10);
  assert.ok(!isLongPressCancelled(6, 8));   // exactly 10: still armed
  assert.ok(isLongPressCancelled(7, 8));    // > 10: cancelled
  assert.ok(isLongPressCancelled(0, -11));
  assert.ok(!isLongPressCancelled(0, 0));
});
