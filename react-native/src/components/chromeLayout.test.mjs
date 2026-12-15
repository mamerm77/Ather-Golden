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
  // Near top band rows (header wrapper 4, khatmah chip wrapper
  // 8 — both the single merged header row in the 44 band).
  s = snapOffsetPx({ x: 60, y: 4 - 12 + 1 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 4);
  s = snapOffsetPx({ x: 60, y: 8 - 12 + 1 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 8);
  // Near bottom band rows (footer inset 2, toolbar inset 30).
  s = snapOffsetPx(
    { x: 60, y: 844 - 2 - 38 - 12 + 11 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 2 - 38);
  s = snapOffsetPx(
    { x: 60, y: 844 - 30 - 38 - 12 - 13 }, anchor, PILL, SCREEN);
  assert.equal(abs(s).y, 844 - 30 - 38);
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
  // Clamped to the bottom margin, snapped toward the footer
  // band row (inset 2), then clamped back fully on screen.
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

test('readerChromeGeometry at 844: exact merged band rows', () => {
  const g = readerChromeGeometry(844);
  assert.equal(g.topBand, 44);
  assert.equal(g.bottomBand, 56);
  // ONE top row centred on y=22: header pill top 6 h32 (ends
  // 38, 6pt clear of the ink at 44); khatmah/clock chip top
  // 10 h24 sharing the row; zoom pill top 13 h18 in the
  // row's free middle, right inset 164 clear of the
  // play/grid/surah cluster, width ~64.
  assert.deepEqual([g.headerTop, g.headerWrapperH], [4, 36]);
  assert.deepEqual([g.headerPillTop, g.headerPillH], [6, 32]);
  assert.deepEqual([g.khatmahTop, g.khatmahWrapperH], [8, 28]);
  assert.deepEqual([g.khatmahPillTop, g.khatmahPillH], [10, 24]);
  assert.equal(g.zoomPlacement, 'top');
  assert.deepEqual([g.zoomTop, g.zoomH, g.zoomRight, g.zoomW],
    [13, 18, 164, 64]);
  const rowCentre = g.headerPillTop + g.headerPillH / 2;
  assert.equal(rowCentre, 22);
  assert.equal(g.khatmahPillTop + g.khatmahPillH / 2, rowCentre);
  assert.equal(g.zoomTop + g.zoomH / 2, rowCentre);
  assert.ok(g.headerTop + g.headerWrapperH <= g.topBand);
  assert.ok(g.khatmahTop + g.khatmahWrapperH <= g.topBand);
  assert.ok(g.zoomTop + g.zoomH <= g.topBand);
  // Khatmah chip at 390 wide: left 94 (clear of the Juz'
  // pill), max width ends 6pt clear of the zoom pill.
  const chipMaxW = 390 - (g.zoomRight + g.zoomW) - 94 - 6;
  assert.equal(chipMaxW, 62);
  assert.ok(94 + chipMaxW + 6 + g.zoomW + g.zoomRight <= 390);
  // Bottom band, two slim rows: footer pill bottom 4 h24
  // (page number alone in the extreme bottom corner);
  // merged main+follow toolbar bar bottom 32 h20 (wrapper
  // bottom 30 h24, ends 54 of the 56 band), 4pt visible gap
  // above the footer pill, bar 4pt clear of the ink.
  assert.deepEqual([g.footerBottom, g.footerWrapperH], [2, 28]);
  assert.deepEqual([g.footerPillBottom, g.footerPillH], [4, 24]);
  assert.equal(g.toolbarBottom, 30);
  assert.equal(g.toolbarWrapperH, 24);
  assert.equal(g.toolbarRowH, 20);
  assert.equal(g.toolbarBottom + g.toolbarWrapperH, 54);
  assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand);
  assert.equal((g.toolbarBottom + 2) -
    (g.footerPillBottom + g.footerPillH), 4);
  // Snap rows are the merged band defaults.
  assert.deepEqual(g.snapTopRows, SNAP_TOP_ROWS);
  assert.deepEqual(g.snapBottomRowInsets, SNAP_BOTTOM_ROW_INSETS);
  assert.deepEqual(SNAP_TOP_ROWS, [4, 8]);
  assert.deepEqual(SNAP_BOTTOM_ROW_INSETS, [2, 30]);
});

test('remembered positions still apply from merged-row anchors', () => {
  const g = readerChromeGeometry(844);
  // Header canonical anchor is the merged top row; a remembered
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
  // Dragging the footer pill from its corner persists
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
    // Top band is ONE merged row: header, khatmah chip and
    // zoom pill share the row centre, wrappers inside the
    // band, pills clear of the page box below.
    assert.ok(g.headerTop >= 0, `h=${h}`);
    near(g.khatmahPillTop + g.khatmahPillH / 2,
      g.headerPillTop + g.headerPillH / 2, 1e-9);
    near(g.zoomTop + g.zoomH / 2,
      g.headerPillTop + g.headerPillH / 2, 1e-9);
    assert.ok(g.headerTop + g.headerWrapperH <= g.topBand, `h=${h}`);
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= g.topBand, `h=${h}`);
    assert.equal(g.zoomPlacement, 'top', `h=${h}`);
    assert.ok(g.zoomTop + g.zoomH <= g.topBand, `h=${h}`);
    assert.equal(g.zoomRight, 164, `h=${h}`);
    near(g.zoomW, 2 * Math.max(12, g.zoomH - 4) + 36, 1e-9);
    // Bottom band: footer row below the one merged toolbar
    // row, wrappers inside the band, visible gap 4pt, and
    // the row + wrapper border exactly fill the wrapper.
    assert.ok(g.footerBottom >= 0, `h=${h}`);
    assert.ok(g.footerBottom + g.footerWrapperH <=
      g.toolbarBottom + 1e-9, `h=${h}`);
    near((g.toolbarBottom + 2) -
      (g.footerPillBottom + g.footerPillH), 4, 1e-9);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= g.bottomBand,
      `h=${h}`);
    near(4 + g.toolbarRowH, g.toolbarWrapperH);
    // Snap rows track the scaled merged defaults.
    assert.deepEqual(g.snapTopRows, [g.headerTop, g.khatmahTop]);
    assert.deepEqual(g.snapBottomRowInsets,
      [g.footerBottom, g.toolbarBottom]);
    // And the page box (390 wide) starts/ends clear of the bars:
    // nothing at its default overlaps the Quran contents.
    const { box } = pageFitDecision(
      { containerW: 390, containerH: h, page: 8 });
    assert.ok(g.headerTop + g.headerWrapperH <= box.marginY, `h=${h}`);
    assert.ok(g.khatmahTop + g.khatmahWrapperH <= box.marginY, `h=${h}`);
    assert.ok(g.zoomTop + g.zoomH <= box.marginY, `h=${h}`);
    assert.ok(g.toolbarBottom + g.toolbarWrapperH <= box.bottomBand,
      `h=${h}`);
    assert.ok(g.footerBottom + g.footerWrapperH <= box.bottomBand,
      `h=${h}`);
    assert.ok(box.height > 0, `h=${h}`);
  }
  // Short/landscape screens: floored bands, scaled-down rows.
  const land = readerChromeGeometry(390);
  assert.deepEqual([land.topBand, land.bottomBand], [36, 46]);
  assert.equal(land.zoomPlacement, 'top');
  near(land.headerPillH, 25.45, 0.01);
  near(land.toolbarRowH, 15.71, 0.01);
  near(land.zoomH, 14.73, 0.01);
  assert.equal(land.zoomW, 60); // button size floored at 12
  // Unmeasured height falls back to the reference layout.
  assert.deepEqual(readerChromeGeometry(0), readerChromeGeometry(844));
});
