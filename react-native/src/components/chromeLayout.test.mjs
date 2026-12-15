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
  SAFE_MARGIN, SNAP_BOTTOM_ROW_INSETS, SNAP_TOP_ROWS, anchorTopLeft,
  chromePrefKey, clampOffsetPx, dragEndOffset, finalizeOffsetPx,
  isChromeId, isLongPressCancelled, offsetToPx, parseChromePos,
  placedOffsetPx, pxToOffset, readerChromeGeometry,
  serializeChromePos, snapOffsetPx,
} from './chromeLayout.ts';
import { pageFitDecision, readerBands } from './pageFit.ts';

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

test('snapOffsetPx: centre, edges and band default rows within threshold', () => {
  const anchor = anchorTopLeft({ left: 12, top: 12 }, SCREEN, PILL);
  const abs = (o) => ({ x: anchor.x + o.x, y: anchor.y + o.y });
  // Near horizontal centre -> centred.
  let s = snapOffsetPx(
    { x: (390 - 80) / 2 - 12 + 10, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, (390 - 80) / 2);
  assert.equal(abs(s).y, 312); // no row near: untouched
  // Near left / right edge insets.
  s = snapOffsetPx({ x: -8, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, 12);
  s = snapOffsetPx(
    { x: 390 - 12 - 80 - 12 - 9, y: 300 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).x, 390 - 12 - 80);
  // Near top band rows (header wrapper 12, khatmah wrapper 58).
  s = snapOffsetPx({ x: 60, y: 12 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 12);
  s = snapOffsetPx({ x: 60, y: 58 - 12 - 14 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 58);
  // Near bottom band rows (footer inset 12, toolbar inset 54).
  s = snapOffsetPx(
    { x: 60, y: 844 - 12 - 38 - 12 + 11 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 12 - 38);
  s = snapOffsetPx(
    { x: 60, y: 844 - 54 - 38 - 12 - 13 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 54 - 38);
  // Beyond threshold on both axes: no snap.
  s = snapOffsetPx({ x: 60, y: 300 }, anchor, PILL, SCREEN);
  assert.deepEqual(s, { x: 60, y: 300 });
});

test('finalizeOffsetPx clamps after snapping', () => {
  // Wide bar: snapping x to the left inset must not overflow right.
  const bar = { w: 382, h: 42 };
  const anchor = anchorTopLeft({ left: 12, top: 12 }, SCREEN, bar);
  const f = finalizeOffsetPx({ x: -30, y: 9999 }, anchor, bar, SCREEN);
  assert.ok(anchor.x + f.x >= SAFE_MARGIN);
  assert.ok(anchor.x + f.x + bar.w <= SCREEN.w - SAFE_MARGIN);
  // Clamped to the bottom margin, then snapped up to the footer
  // band row (inset 12), still fully on screen.
  assert.equal(anchor.y + f.y + bar.h, SCREEN.h - 12);
});

test('placedOffsetPx: parity default until moved, then remembered wins', () => {
  // Page number: canonical anchor right corner of the bottom
  // band; even-page default left.
  const anchor = { right: 6, bottom: 12 };
  const evenDefault = { left: 6, bottom: 12 };
  const anchorTl = anchorTopLeft(anchor, SCREEN, PILL);
  // No remembered position: even page sits in the left corner.
  let o = placedOffsetPx({
    stored: null, anchor, defaultAnchor: evenDefault, el: PILL, screen: SCREEN,
  });
  assert.equal(anchorTl.x + o.x, 6);
  assert.equal(anchorTl.y + o.y, 844 - 12 - 38);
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
  const anchor = { right: 6, bottom: 12 };
  // Dropped near screen centre / header band row: snapped, then
  // normalized.
  const end = dragEndOffset({
    offsetPx: { x: (390 - 80) / 2 - (390 - 6 - 80) + 8,
      y: 12 - (844 - 12 - 38) - 6 },
    anchor, el: PILL, screen: SCREEN,
  });
  const px = offsetToPx(end, SCREEN);
  const tl = anchorTopLeft(anchor, SCREEN, PILL);
  near(tl.x + px.x, (390 - 80) / 2, 0.01);
  near(tl.y + px.y, 12, 0.01);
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

test('readerChromeGeometry at 844: exact band rows, bars fit bands', () => {
  const g = readerChromeGeometry(844);
  assert.equal(g.topBand, 96);
  assert.equal(g.bottomBand, 152);
  // Header pill top 14 h38; khatmah/clock single row top 60 h28,
  // ends 88 (<= 92, inside the 96 band, clear of the page box).
  assert.deepEqual([g.headerPillTop, g.headerPillH], [14, 38]);
  assert.deepEqual([g.khatmahPillTop, g.khatmahPillH], [60, 28]);
  assert.ok(g.khatmahPillTop + g.khatmahPillH <= 92);
  assert.ok(g.khatmahTop + g.khatmahWrapperH <= g.topBand);
  // Footer pill bottom 14 h34; toolbar group above it ends 145
  // of the 152 band; zoom pill in its reserved top row.
  assert.deepEqual([g.footerPillBottom, g.footerPillH], [14, 34]);
  assert.equal(g.toolbarBottom, 54);
  assert.equal(g.toolbarWrapperH, 91);
  assert.equal(g.toolbarBottom + g.toolbarWrapperH, 145);
  assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand);
  assert.equal(g.zoomPlacement, 'bottom');
  assert.deepEqual([g.zoomBottom, g.zoomH], [119, 24]);
  assert.ok(g.zoomBottom + g.zoomH <= g.bottomBand);
  assert.ok(g.zoomBottom >= g.toolbarBottom + g.toolbarWrapperH -
    g.toolbarSpacerH - 2); // inside the spacer row, off the ink
  // No overlap: footer top < toolbar bottom < zoom < page box.
  assert.ok(g.footerBottom + g.footerWrapperH < g.toolbarBottom);
  // Snap rows are the band defaults.
  assert.deepEqual(g.snapTopRows, SNAP_TOP_ROWS);
  assert.deepEqual(g.snapBottomRowInsets, SNAP_BOTTOM_ROW_INSETS);
  assert.deepEqual(SNAP_TOP_ROWS, [12, 58]);
  assert.deepEqual(SNAP_BOTTOM_ROW_INSETS, [12, 54]);
});

test('bars fit inside the bands at every height; bands agree', () => {
  for (const h of [320, 390, 480, 568, 600, 667, 760, 820, 844, 926, 1180]) {
    const g = readerChromeGeometry(h);
    // Geometry bands mirror pageFit readerBands exactly.
    assert.deepEqual(
      { top: g.topBand, bottom: g.bottomBand }, readerBands(h));
    // Top band: header above khatmah row, both end inside it.
    assert.ok(g.headerTop >= 0, `h=${h}`);
    assert.ok(g.headerTop + g.headerWrapperH <= g.khatmahTop, `h=${h}`);
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= g.topBand, `h=${h}`);
    assert.ok(g.khatmahPillTop + g.khatmahPillH <= g.topBand, `h=${h}`);
    // Bottom band: footer below toolbar group, both inside it.
    assert.ok(g.footerBottom >= 0, `h=${h}`);
    assert.ok(g.footerBottom + g.footerWrapperH < g.toolbarBottom,
      `h=${h}`);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand,
      `h=${h}`);
    // Zoom pill inside whichever band it was placed in, never
    // over the page box between the bands.
    if (g.zoomPlacement === 'bottom') {
      assert.ok(g.zoomBottom >= 0, `h=${h}`);
      assert.ok(g.zoomBottom + g.zoomH <= g.bottomBand, `h=${h}`);
    } else {
      assert.ok(g.zoomTop >= g.headerTop + g.headerWrapperH, `h=${h}`);
      assert.ok(g.zoomTop + g.zoomH <= g.topBand, `h=${h}`);
      assert.equal(g.zoomRight, 14);
    }
    // Snap rows track the scaled defaults.
    assert.deepEqual(g.snapTopRows, [g.headerTop, g.khatmahTop]);
    assert.deepEqual(g.snapBottomRowInsets,
      [g.footerBottom, g.toolbarBottom]);
    // And the page box (390 wide) starts/ends clear of the bars.
    const { box } = pageFitDecision(
      { containerW: 390, containerH: h, page: 8 });
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= box.marginY, `h=${h}`);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= box.bottomBand,
      `h=${h}`);
  }
  // Short/landscape screens: compact glyph-only toolbar, zoom
  // falls back to the top band's second row.
  const land = readerChromeGeometry(390);
  assert.equal(land.toolbarTwoLine, false);
  assert.equal(land.toolbarSpacerH, 0);
  assert.equal(land.zoomPlacement, 'top');
  // Unmeasured height falls back to the reference layout.
  assert.deepEqual(readerChromeGeometry(0), readerChromeGeometry(844));
});
