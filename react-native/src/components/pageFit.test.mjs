/**
 * Unit tests for pageFit.ts. Run from react-native/:
 *   node --test src/components/pageFit.test.mjs
 * (Node >= 22.6 strips the types from the imported .ts directly;
 * the module is pure and has no other imports.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageFitDecision } from './pageFit.ts';

test('page always fills the full container, no margins, no letterbox', () => {
  // Tall phone, landscape, tablet, square: identical decision.
  for (const [containerW, containerH] of [
    [390, 844], [428, 926], [844, 390], [1180, 820], [600, 600],
  ]) {
    const fit = pageFitDecision({ containerW, containerH });
    assert.equal(fit.mode, 'fill');
    assert.equal(fit.preserveAspectRatio, 'none');
    assert.deepEqual(fit.box,
      { width: containerW, height: containerH, marginX: 0, marginY: 0 });
  }
});

test('unmeasured container still decides fill (stage falls back to inset 0)', () => {
  const fit = pageFitDecision({ containerW: 0, containerH: 0 });
  assert.equal(fit.mode, 'fill');
  assert.equal(fit.preserveAspectRatio, 'none');
  assert.deepEqual(fit.box, { width: 0, height: 0, marginX: 0, marginY: 0 });
});
