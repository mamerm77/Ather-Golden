/**
 * Unit tests for pageFit.ts. Run from react-native/:
 *   node --test src/components/pageFit.test.mjs
 * (Node >= 22.6 strips the types from the imported .ts directly;
 * the module is pure and has no other imports.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageFitDecision, PAGE_SIDE_MARGIN } from './pageFit.ts';

test('page fills full height with 14pt side margins, no letterbox', () => {
  // Tall phone, landscape, tablet, square: identical decision.
  for (const [containerW, containerH] of [
    [390, 844], [428, 926], [844, 390], [1180, 820], [600, 600],
  ]) {
    const fit = pageFitDecision({ containerW, containerH });
    assert.equal(fit.mode, 'fill');
    assert.equal(fit.preserveAspectRatio, 'none');
    assert.equal(PAGE_SIDE_MARGIN, 14);
    assert.deepEqual(fit.box, {
      width: containerW - 28, height: containerH,
      marginX: 14, marginY: 0,
    });
    // Ink clears frame/edge-stack/ribbon (all <= 12pt wide).
    assert.ok(fit.box.marginX >= 12);
  }
});

test('unmeasured container still decides fill (stage falls back to inset 0)', () => {
  const fit = pageFitDecision({ containerW: 0, containerH: 0 });
  assert.equal(fit.mode, 'fill');
  assert.equal(fit.preserveAspectRatio, 'none');
  assert.deepEqual(fit.box, { width: 0, height: 0, marginX: 0, marginY: 0 });
});
