/**
 * Unit tests for zoomMath.ts. Run from react-native/:
 *   node --test src/components/zoomMath.test.mjs
 * (Node >= 22.6 strips the types from the imported .ts directly;
 * the module is pure and has no other imports.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp, clampZoom, offsetBounds, clampOffset, rubberBand,
  rubberBandOffset, dampZoom, focalZoom, pinchTransform, settleTarget,
  isTapGesture, velocityFromSamples, easeOutCubic, lerpTransform,
  decayFactor,
} from './zoomMath.ts';

const SIZE = { w: 400, h: 640 };
const near = (a, b, eps = 1e-9) =>
  assert.ok(Math.abs(a - b) <= eps, `${a} !~= ${b}`);

test('clamp / clampZoom', () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.equal(clamp(-5, 0, 3), 0);
  assert.equal(clampZoom(0.5), 1);
  assert.equal(clampZoom(9), 5);
  assert.equal(clampZoom(2.5), 2.5);
});

test('offsetBounds: zoom 1 pins offset to 0, zoom 2 spans one viewport', () => {
  assert.deepEqual(offsetBounds(SIZE, 1),
    { minX: 0, maxX: 0, minY: 0, maxY: 0 });
  assert.deepEqual(offsetBounds(SIZE, 2),
    { minX: -400, maxX: 0, minY: -640, maxY: 0 });
  // Below 1 (overshoot) the smaller page stays inside the viewport.
  const b = offsetBounds(SIZE, 0.9);
  near(b.minX, 0); near(b.maxX, 40); near(b.maxY, 64);
});

test('clampOffset clamps into bounds', () => {
  assert.deepEqual(clampOffset({ x: 50, y: -9999 }, SIZE, 2),
    { x: 0, y: -640 });
  assert.deepEqual(clampOffset({ x: -100, y: -100 }, SIZE, 2),
    { x: -100, y: -100 });
});

test('focalZoom keeps content under the focal point fixed', () => {
  const cases = [
    [{ zoom: 1, x: 0, y: 0 }, { x: 123, y: 456 }, 2.5],
    [{ zoom: 2.5, x: -300, y: -700 }, { x: 40, y: 600 }, 1],
    [{ zoom: 3, x: -500, y: -900 }, { x: 200, y: 320 }, 4.2],
    [{ zoom: 1.5, x: -80, y: -120 }, { x: 0, y: 0 }, 5],
  ];
  for (const [cur, focal, next] of cases) {
    const out = focalZoom(cur, focal, next);
    // Content point under focal before == after.
    near((focal.x - cur.x) / cur.zoom, (focal.x - out.x) / out.zoom);
    near((focal.y - cur.y) / cur.zoom, (focal.y - out.y) / out.zoom);
    assert.equal(out.zoom, next);
  }
});

test('pinchTransform: midpoint pan + scale, content tracks midpoint', () => {
  const cur = { zoom: 1, x: 0, y: 0 };
  const prevMid = { x: 200, y: 320 };
  const mid = { x: 230, y: 300 }; // midpoint moved while spreading
  const out = pinchTransform(cur, prevMid, 100, mid, 200);
  near(out.zoom, 2);
  near((prevMid.x - cur.x) / cur.zoom, (mid.x - out.x) / out.zoom);
  near((prevMid.y - cur.y) / cur.zoom, (mid.y - out.y) / out.zoom);
  // Pure pan (same distance): offset follows the midpoint exactly.
  const panned = pinchTransform(
    { zoom: 2, x: -100, y: -100 }, prevMid, 150, mid, 150);
  near(panned.zoom, 2);
  near(panned.x, -70); near(panned.y, -120);
});

test('dampZoom: identity inside, damped + capped outside', () => {
  assert.equal(dampZoom(2.5), 2.5);
  const over = dampZoom(7);
  assert.ok(over > 5 && over < 7, `over=${over}`);
  assert.ok(dampZoom(100) <= 5.6);
  const under = dampZoom(0.6);
  assert.ok(under < 1 && under > 0.6, `under=${under}`);
  assert.ok(dampZoom(0.01) >= 0.82);
  // Pinching past the limit uses the damped zoom, never raw.
  const out = pinchTransform({ zoom: 4.9, x: 0, y: 0 },
    { x: 0, y: 0 }, 100, { x: 0, y: 0 }, 200);
  assert.ok(out.zoom > 5 && out.zoom <= 5.6);
});

test('rubberBand: identity inside, resisted + monotonic outside', () => {
  assert.equal(rubberBand(-100, -400, 0, 400), -100);
  assert.equal(rubberBand(0, -400, 0, 400), 0);
  const small = rubberBand(40, -400, 0, 400);
  const big = rubberBand(400, -400, 0, 400);
  assert.ok(small > 0 && small < 40, `small=${small}`);
  assert.ok(big > small && big < 400, `big=${big}`);
  assert.ok(rubberBand(100000, -400, 0, 400) < 400); // asymptote = dim
  const below = rubberBand(-440, -400, 0, 400);
  assert.ok(below < -400 && below > -440);
  // No dimension: flat factor.
  near(rubberBand(100, 0, 0, 0), 35);
});

test('rubberBandOffset resists only the out-of-bounds axis', () => {
  const out = rubberBandOffset({ x: 80, y: -100 }, SIZE, 2);
  assert.ok(out.x > 0 && out.x < 80);
  assert.equal(out.y, -100);
});

test('settleTarget: snaps near 1, clamps zoom and offset', () => {
  assert.deepEqual(settleTarget({ zoom: 1.03, x: -5, y: -5 }, SIZE),
    { zoom: 1, x: 0, y: 0 });
  assert.deepEqual(settleTarget({ zoom: 0.9, x: 20, y: 30 }, SIZE),
    { zoom: 1, x: 0, y: 0 });
  assert.deepEqual(settleTarget({ zoom: 5.4, x: 10, y: -99999 }, SIZE),
    { zoom: 5, x: 0, y: -2560 });
  assert.deepEqual(settleTarget({ zoom: 2, x: -100, y: -100 }, SIZE),
    { zoom: 2, x: -100, y: -100 });
});

test('isTapGesture: strict <8px and <350ms', () => {
  assert.equal(isTapGesture(0, 100), true);
  assert.equal(isTapGesture(7.9, 349), true);
  assert.equal(isTapGesture(8, 100), false);
  assert.equal(isTapGesture(2, 350), false);
  // A slow pan accumulates total movement, so it is never a tap.
  assert.equal(isTapGesture(60, 900), false);
});

test('velocityFromSamples: px/s over trailing window, still = 0', () => {
  const v = velocityFromSamples(
    [{ t: 0, x: 0, y: 0 }, { t: 50, x: 25, y: -10 },
     { t: 100, x: 50, y: -20 }], 100);
  near(v.x, 500); near(v.y, -200);
  // Held still before release: no fling.
  assert.deepEqual(velocityFromSamples(
    [{ t: 0, x: 0, y: 0 }, { t: 50, x: 50, y: 0 }], 500),
    { x: 0, y: 0 });
  assert.deepEqual(velocityFromSamples([{ t: 0, x: 0, y: 0 }], 0),
    { x: 0, y: 0 });
  // Samples older than the window are ignored.
  const v2 = velocityFromSamples(
    [{ t: 0, x: -1000, y: 0 }, { t: 900, x: 0, y: 0 },
     { t: 1000, x: 10, y: 0 }], 1000);
  near(v2.x, 100);
});

test('easeOutCubic / lerpTransform / decayFactor', () => {
  near(easeOutCubic(0), 0); near(easeOutCubic(1), 1);
  assert.ok(easeOutCubic(0.5) > 0.5); // fast start, soft landing
  assert.deepEqual(
    lerpTransform({ zoom: 1, x: 0, y: 0 }, { zoom: 3, x: -100, y: 50 }, 0.5),
    { zoom: 2, x: -50, y: 25 });
  near(decayFactor(0), 1);
  assert.ok(decayFactor(320) < 0.37 && decayFactor(320) > 0.36);
});
