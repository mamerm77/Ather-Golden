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

test('390x844: box 362x744 between 44/56 bands, 14pt sides', () => {
  const fit = pageFitDecision({ containerW: 390, containerH: 844, page: 8 });
  assert.equal(fit.mode, 'fill');
  assert.equal(fit.preserveAspectRatio, 'none');
  assert.equal(PAGE_SIDE_MARGIN, 14);
  assert.deepEqual(fit.box, {
    width: 362, height: 744, marginX: 14, marginY: 44,
    topBand: 44, bottomBand: 56,
  });
  // Height is exactly 844 - 44 - 56: bigger than the 692
  // between 64/88 bands (and 596 between 96/152), near full
  // height, side margin unchanged.
  assert.equal(fit.box.height, 844 - 44 - 56);
  assert.ok(fit.box.height > 692);
  // Bands + box exactly tile the screen: chrome in the bands
  // can never overlap the page box.
  assert.equal(fit.box.marginY + fit.box.height + fit.box.bottomBand, 844);
  // ~28% vertical stretch on this narrow tall phone (the width
  // cap below balances anisotropy wherever the screen is wide
  // enough for it to bind): scaleY/scaleX vs ink ~341x548.
  const stretch = (744 / 548) / (362 / 341);
  assert.ok(stretch > 1.27 && stretch < 1.29, `stretch=${stretch}`);
});

test('bands: full at >=844, scaled below, floored on short screens', () => {
  assert.deepEqual(readerBands(844), { top: 44, bottom: 56 });
  assert.deepEqual(readerBands(926), { top: 44, bottom: 56 });
  assert.deepEqual(readerBands(1180), { top: 44, bottom: 56 });
  // Proportional scaling above the floors.
  near(readerBands(820).top, 42.75);
  near(readerBands(820).bottom, 54.41);
  near(readerBands(760).top, 39.62);
  near(readerBands(760).bottom, 50.43);
  // Floors bind at 667 and below: landscape / short screens
  // still reserve bands the compact bars fit in, and leave a
  // positive page box.
  assert.deepEqual(readerBands(667), { top: 36, bottom: 46 });
  assert.deepEqual(readerBands(390), { top: 36, bottom: 46 });
  assert.deepEqual(readerBands(320), { top: 36, bottom: 46 });
  assert.deepEqual(readerBands(0), { top: 0, bottom: 0 });
  assert.equal(TOP_BAND, 44);
  assert.equal(BOTTOM_BAND, 56);
});

test('width cap: anisotropy <= ~12%, extra width becomes margin', () => {
  // Tablet, landscape, square, short portrait: the cap binds,
  // box aspect is exactly ink aspect x 1.12, centred.
  for (const [containerW, containerH] of [
    [1180, 820], [844, 390], [600, 600], [390, 568], [820, 1180],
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
  near(tablet.box.height, 722.84);
  near(tablet.box.width, 503.56);
  near(tablet.box.marginX, 338.22);
  const land = pageFitDecision({ containerW: 844, containerH: 390 });
  assert.equal(land.box.height, 308); // 390 - 36 - 46
  near(land.box.width, 214.57);
  near(land.box.marginX, 314.72);
});

test('tall phones: side margin stays 14, height between bands', () => {
  for (const [containerW, containerH, height] of [
    [390, 844, 744], [428, 926, 826], [393, 852, 752],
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
    assert.ok(fit.box.marginY > 44);
    // Bands still reported for the chrome defaults (now the
    // slim 44/56; the opening box above is unchanged). The
    // exact-aspect ink letterboxes inside the opening box, so
    // at this size the ink itself clears both bands (~171pt).
    assert.equal(fit.box.topBand, 44);
    assert.equal(fit.box.bottomBand, 56);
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
      width: 362, height: 744, marginX: 14, marginY: 44,
      topBand: 44, bottomBand: 56,
    });
  }
});
