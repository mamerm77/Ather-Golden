/**
 * Unit tests for pageFit.ts. Run from react-native/:
 *   node --test src/components/pageFit.test.mjs
 * (Node >= 22.6 strips the types from the imported .ts directly;
 * the module is pure and has no other imports.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pageFitDecision, readerBands, PAGE_SIDE_MARGIN, TOP_BAND,
  BOTTOM_BAND, PRINTED_INK_ASPECT, MAX_ANISOTROPY, isOpeningPage,
} from './pageFit.ts';

const near = (a, b, eps = 0.01) =>
  assert.ok(Math.abs(a - b) <= eps, `${a} !~= ${b}`);

test('390x844: box 362x596 between 96/152 bands, 14pt sides', () => {
  const fit = pageFitDecision({ containerW: 390, containerH: 844, page: 8 });
  assert.equal(fit.mode, 'fill');
  assert.equal(fit.preserveAspectRatio, 'none');
  assert.equal(PAGE_SIDE_MARGIN, 14);
  assert.deepEqual(fit.box, {
    width: 362, height: 596, marginX: 14, marginY: 96,
    topBand: 96, bottomBand: 152,
  });
  // Bands + box exactly tile the screen: chrome in the bands
  // can never overlap the page box.
  assert.equal(fit.box.marginY + fit.box.height + fit.box.bottomBand, 844);
  // ~2.5% vertical stretch (was ~45% filling the full height):
  // scaleY/scaleX against the printed ink ~341x548.
  const stretch = (596 / 548) / (362 / 341);
  assert.ok(stretch > 1.02 && stretch < 1.03, `stretch=${stretch}`);
});

test('bands: full at >=844, scaled below, floored on short screens', () => {
  assert.deepEqual(readerBands(844), { top: 96, bottom: 152 });
  assert.deepEqual(readerBands(926), { top: 96, bottom: 152 });
  assert.deepEqual(readerBands(1180), { top: 96, bottom: 152 });
  // Proportional scaling.
  near(readerBands(667).top, 667 * 96 / 844);
  near(readerBands(667).bottom, 667 * 152 / 844);
  near(readerBands(820).top, 93.27);
  near(readerBands(820).bottom, 147.68);
  // Floors: landscape / very short screens still reserve bands
  // and leave a positive page box.
  assert.deepEqual(readerBands(390), { top: 56, bottom: 80 });
  assert.deepEqual(readerBands(320), { top: 56, bottom: 80 });
  assert.deepEqual(readerBands(0), { top: 0, bottom: 0 });
  assert.equal(TOP_BAND, 96);
  assert.equal(BOTTOM_BAND, 152);
});

test('width cap: anisotropy <= ~12%, extra width becomes margin', () => {
  // Tablet, landscape, square, short portrait: the cap binds,
  // box aspect is exactly ink aspect x 1.12, centred.
  for (const [containerW, containerH] of [
    [1180, 820], [844, 390], [600, 600], [390, 667], [820, 1180],
  ]) {
    const { box } = pageFitDecision({ containerW, containerH, page: 100 });
    near(box.width / box.height, PRINTED_INK_ASPECT * MAX_ANISOTROPY, 1e-9);
    assert.ok(box.marginX > PAGE_SIDE_MARGIN, `${containerW}x${containerH}`);
    near(box.marginX * 2 + box.width, containerW, 1e-9); // centred
    near(box.marginY + box.height + box.bottomBand, containerH, 1e-9);
    assert.equal(box.marginY, box.topBand);
  }
  // Exact tablet / landscape numbers.
  const tablet = pageFitDecision({ containerW: 1180, containerH: 820 });
  near(tablet.box.height, 579.05);
  near(tablet.box.width, 403.39);
  near(tablet.box.marginX, 388.30);
  const land = pageFitDecision({ containerW: 844, containerH: 390 });
  assert.equal(land.box.height, 254); // 390 - 56 - 80
  near(land.box.width, 176.95);
  near(land.box.marginX, 333.53);
});

test('tall phones: side margin stays 14, height between bands', () => {
  for (const [containerW, containerH, height] of [
    [390, 844, 596], [428, 926, 678], [393, 852, 604],
  ]) {
    const { box } = pageFitDecision({ containerW, containerH, page: 604 });
    assert.equal(box.marginX, 14);
    assert.equal(box.width, containerW - 28);
    assert.equal(box.height, height);
    // Ink clears frame/edge-stack/ribbon/gutter (all <= 12pt).
    assert.ok(box.marginX >= 12);
    // Aspect never exceeds the cap even when width-bound.
    assert.ok(box.width / box.height <=
      PRINTED_INK_ASPECT * MAX_ANISOTROPY + 1e-9);
  }
});

test('unmeasured container still decides fill (stage falls back to inset 0)', () => {
  const fit = pageFitDecision({ containerW: 0, containerH: 0 });
  assert.equal(fit.mode, 'fill');
  assert.equal(fit.preserveAspectRatio, 'none');
  assert.deepEqual(fit.box, {
    width: 0, height: 0, marginX: 0, marginY: 0,
    topBand: 0, bottomBand: 0,
  });
});

test('pages 1-2 exempt: exact aspect, centred, large margins unchanged', () => {
  for (const page of [1, 2]) {
    assert.ok(isOpeningPage(page));
    const fit = pageFitDecision({ containerW: 390, containerH: 844, page });
    assert.equal(fit.mode, 'opening');
    assert.equal(fit.preserveAspectRatio, 'xMidYMid meet');
    assert.equal(fit.box.marginX, 39);          // 10% of 390
    near(fit.box.marginY, 101.28);              // 12% of 844
    assert.equal(fit.box.width, 390 - 78);
    near(fit.box.height, 844 - 202.56);
    assert.ok(fit.box.marginX > PAGE_SIDE_MARGIN);
    assert.ok(fit.box.marginY > 64);
    // Bands still reported for the chrome defaults. The exact-
    // aspect ink letterboxes inside the opening box, so at this
    // size the ink itself clears both bands (~171pt top/bottom).
    assert.equal(fit.box.topBand, 96);
    assert.equal(fit.box.bottomBand, 152);
    const inkH = Math.min(fit.box.height,
      fit.box.width / PRINTED_INK_ASPECT);
    const inkMarginY = fit.box.marginY + (fit.box.height - inkH) / 2;
    assert.ok(inkMarginY >= fit.box.bottomBand,
      `inkMarginY=${inkMarginY}`);
  }
  // Page 3 and beyond: band fit, not the opening exemption.
  for (const page of [3, 8, 604, undefined]) {
    const fit = pageFitDecision({ containerW: 390, containerH: 844, page });
    assert.equal(fit.mode, 'fill');
    assert.equal(fit.preserveAspectRatio, 'none');
    assert.deepEqual(fit.box, {
      width: 362, height: 596, marginX: 14, marginY: 96,
      topBand: 96, bottomBand: 152,
    });
  }
});
