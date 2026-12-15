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
  // Near top band rows (header wrapper 4, khatmah wrapper 40).
  s = snapOffsetPx({ x: 60, y: 4 - 12 + 9 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 4);
  s = snapOffsetPx({ x: 60, y: 40 - 12 - 14 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 40);
  // Near bottom band rows (footer inset 4, toolbar inset 36).
  s = snapOffsetPx(
    { x: 60, y: 844 - 4 - 38 - 12 + 11 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 4 - 38);
  s = snapOffsetPx(
    { x: 60, y: 844 - 36 - 38 - 12 - 13 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 36 - 38);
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
  // band row (inset 4), still fully on screen.
  assert.equal(anchor.y + f.y + bar.h, SCREEN.h - 4);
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
      y: 4 - (844 - 12 - 38) - 6 },
    anchor, el: PILL, screen: SCREEN,
  });
  const px = offsetToPx(end, SCREEN);
  const tl = anchorTopLeft(anchor, SCREEN, PILL);
  near(tl.x + px.x, (390 - 80) / 2, 0.01);
  near(tl.y + px.y, 4, 0.01);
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

test('readerChromeGeometry at 844: exact compact band rows', () => {
  const g = readerChromeGeometry(844);
  assert.equal(g.topBand, 64);
  assert.equal(g.bottomBand, 88);
  // Header pill top 6 h34; khatmah/clock row top 42 h20, ends
  // 62 of the 64 band (wrapper 40 h24 ends exactly at 64).
  assert.deepEqual([g.headerTop, g.headerWrapperH], [4, 38]);
  assert.deepEqual([g.headerPillTop, g.headerPillH], [6, 34]);
  assert.deepEqual([g.khatmahTop, g.khatmahWrapperH], [40, 24]);
  assert.deepEqual([g.khatmahPillTop, g.khatmahPillH], [42, 20]);
  assert.equal(g.khatmahTop + g.khatmahWrapperH, g.topBand);
  assert.equal(g.khatmahPillTop -
    (g.headerPillTop + g.headerPillH), 2); // visible 2pt gap
  // Zoom pill shares the khatmah row at the right, same height;
  // no spacer row anywhere.
  assert.equal(g.zoomPlacement, 'top');
  assert.deepEqual([g.zoomTop, g.zoomH, g.zoomRight], [42, 20, 14]);
  assert.equal(g.toolbarSpacerH, 0);
  assert.equal(g.toolbarSpacerGap, 0);
  // Footer pill bottom 6 h30; toolbar group above it: two 22pt
  // glyph+short-label rows, wrapper bottom 36 h50, ends 86 of
  // the 88 band, clear of the page box.
  assert.deepEqual([g.footerBottom, g.footerWrapperH], [4, 34]);
  assert.deepEqual([g.footerPillBottom, g.footerPillH], [6, 30]);
  assert.equal(g.toolbarBottom, 36);
  assert.equal(g.toolbarWrapperH, 50);
  assert.equal(g.toolbarRowH, 22);
  assert.equal(g.toolbarGap, 2);
  assert.equal(g.toolbarTwoLine, true);
  assert.equal(g.toolbarBottom + g.toolbarWrapperH, 86);
  assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand);
  // Visible gap between footer pill top (36 from bottom) and
  // the toolbar's bottom row (38 from bottom).
  assert.equal((g.toolbarBottom + 2) -
    (g.footerPillBottom + g.footerPillH), 2);
  // Snap rows are the compact band defaults.
  assert.deepEqual(g.snapTopRows, SNAP_TOP_ROWS);
  assert.deepEqual(g.snapBottomRowInsets, SNAP_BOTTOM_ROW_INSETS);
  assert.deepEqual(SNAP_TOP_ROWS, [4, 40]);
  assert.deepEqual(SNAP_BOTTOM_ROW_INSETS, [4, 36]);
});

test('remembered positions still apply from compact anchors', () => {
  const g = readerChromeGeometry(844);
  // Header canonical anchor is the compact row; a remembered
  // offset from it wins, reset (null) returns to the default.
  const anchor = { left: 12, top: g.headerTop };
  const el = { w: 366, h: g.headerWrapperH };
  const tl = anchorTopLeft(anchor, SCREEN, el);
  let o = placedOffsetPx({ stored: null, anchor, el, screen: SCREEN });
  assert.deepEqual(o, { x: 0, y: 0 });
  assert.equal(tl.y, 4);
  const stored = parseChromePos(serializeChromePos({ x: 0, y: 0.25 }));
  o = placedOffsetPx({ stored, anchor, el, screen: SCREEN });
  near(tl.y + o.y, 4 + 0.25 * 844, 0.01);
  // Dragging the footer pill from its compact corner persists
  // and re-places at the dropped spot, parity ignored.
  const footAnchor = { right: 6, bottom: g.footerBottom };
  const footEl = { w: 84, h: g.footerWrapperH };
  const end = dragEndOffset({
    offsetPx: { x: -120, y: -200 }, anchor: footAnchor,
    el: footEl, screen: SCREEN,
    snap: { topRows: g.snapTopRows,
      bottomRowInsets: g.snapBottomRowInsets },
  });
  const back = placedOffsetPx({
    stored: parseChromePos(serializeChromePos(end)),
    anchor: footAnchor, defaultAnchor: { left: 6, bottom: g.footerBottom },
    el: footEl, screen: SCREEN,
  });
  const footTl = anchorTopLeft(footAnchor, SCREEN, footEl);
  near(footTl.x + back.x, footTl.x - 120, 0.01);
  near(footTl.y + back.y, footTl.y - 200, 0.01);
});

test('bars fit inside the bands at every height; bands agree', () => {
  for (const h of [320, 390, 480, 568, 600, 667, 760, 820, 844, 926, 1180]) {
    const g = readerChromeGeometry(h);
    // Geometry bands mirror pageFit readerBands exactly.
    assert.deepEqual(
      { top: g.topBand, bottom: g.bottomBand }, readerBands(h));
    // Top band: header above khatmah row, wrappers inside the
    // band (only transparent drag borders may overlap, by at
    // most 2pt), visible pills keep a >= 2pt gap.
    assert.ok(g.headerTop >= 0, `h=${h}`);
    assert.ok(g.headerTop + g.headerWrapperH - g.khatmahTop <= 2,
      `h=${h}`);
    assert.ok(g.khatmahPillTop -
      (g.headerPillTop + g.headerPillH) >= 2 - 1e-9, `h=${h}`);
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= g.topBand + 1e-9,
      `h=${h}`);
    assert.ok(g.khatmahPillTop + g.khatmahPillH <= g.topBand, `h=${h}`);
    // Zoom pill shares the khatmah row exactly, inside the band.
    assert.equal(g.zoomPlacement, 'top', `h=${h}`);
    assert.equal(g.zoomTop, g.khatmahPillTop, `h=${h}`);
    assert.equal(g.zoomH, g.khatmahPillH, `h=${h}`);
    assert.ok(g.zoomTop + g.zoomH <= g.topBand, `h=${h}`);
    assert.equal(g.zoomRight, 14, `h=${h}`);
    // Bottom band: footer below toolbar group, wrappers inside
    // the band, visible gap >= 2pt, no spacer row, and the two
    // rows + gap + wrapper border exactly fill the wrapper.
    assert.ok(g.footerBottom >= 0, `h=${h}`);
    assert.ok(g.footerBottom + g.footerWrapperH -
      g.toolbarBottom <= 2, `h=${h}`);
    assert.ok((g.toolbarBottom + 2) -
      (g.footerPillBottom + g.footerPillH) >= 2 - 1e-9, `h=${h}`);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand,
      `h=${h}`);
    assert.equal(g.toolbarSpacerH, 0, `h=${h}`);
    near(4 + 2 * g.toolbarRowH + g.toolbarGap, g.toolbarWrapperH);
    assert.equal(g.toolbarTwoLine, g.toolbarRowH >= 20, `h=${h}`);
    // Snap rows track the scaled compact defaults.
    assert.deepEqual(g.snapTopRows, [g.headerTop, g.khatmahTop]);
    assert.deepEqual(g.snapBottomRowInsets,
      [g.footerBottom, g.toolbarBottom]);
    // And the page box (390 wide) starts/ends clear of the bars:
    // nothing at its default overlaps the Quran contents.
    const { box } = pageFitDecision(
      { containerW: 390, containerH: h, page: 8 });
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= box.marginY + 1e-9,
      `h=${h}`);
    assert.ok(g.zoomTop + g.zoomH <= box.marginY, `h=${h}`);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= box.bottomBand,
      `h=${h}`);
    assert.ok(box.height > 0, `h=${h}`);
  }
  // Short/landscape screens: floored bands, compact glyph-only
  // toolbar rows, zoom still sharing the khatmah row.
  const land = readerChromeGeometry(390);
  assert.deepEqual([land.topBand, land.bottomBand], [50, 70]);
  assert.equal(land.toolbarTwoLine, false);
  assert.equal(land.toolbarSpacerH, 0);
  assert.equal(land.zoomPlacement, 'top');
  near(land.toolbarRowH, 17.09, 0.01);
  // Unmeasured height falls back to the reference layout.
  assert.deepEqual(readerChromeGeometry(0), readerChromeGeometry(844));
});
