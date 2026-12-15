/**
 * Pure zoom/pan math for the printed Mushaf page (MadinahSvgPage).
 *
 * Coordinate convention (transform-origin: 0 0, explicit math):
 * the stage element is exactly the viewport box (w x h) at zoom 1 and is
 * painted with `translate3d(x, y, 0) scale(zoom)`. A content point c
 * (in unscaled stage coordinates) therefore lands at viewport point
 *   screen = { x: t.x + zoom * c.x, y: t.y + zoom * c.y }.
 * Every function here is side-effect free and unit-tested in
 * zoomMath.test.mjs (`node --test src/components/zoomMath.test.mjs`).
 */

export interface Vec { x: number; y: number }
export interface Size { w: number; h: number }
export interface ViewTransform { zoom: number; x: number; y: number }
export interface Bounds { minX: number; maxX: number; minY: number; maxY: number }
export interface TimedPoint { t: number; x: number; y: number }

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;
/** Zoom at or below this settles back to exactly 1 (fit page). */
export const SNAP_ZOOM = 1.04;

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const clampZoom = (
  z: number, min: number = MIN_ZOOM, max: number = MAX_ZOOM,
): number => clamp(z, min, max);

/**
 * Legal offset range so the scaled page always covers the viewport.
 * At zoom >= 1 the offset is in [size * (1 - zoom), 0] per axis; below
 * 1 (rubber-band overshoot only) the range flips so the smaller page
 * stays inside the viewport.
 */
export function offsetBounds(size: Size, zoom: number): Bounds {
  const spanX = size.w * (1 - zoom);
  const spanY = size.h * (1 - zoom);
  return {
    minX: Math.min(0, spanX), maxX: Math.max(0, spanX),
    minY: Math.min(0, spanY), maxY: Math.max(0, spanY),
  };
}

export function clampOffset(
  offset: Vec, size: Size, zoom: number,
): Vec {
  const b = offsetBounds(size, zoom);
  return { x: clamp(offset.x, b.minX, b.maxX),
    y: clamp(offset.y, b.minY, b.maxY) };
}

/**
 * iOS-style rubber band: identity inside [min, max]; outside, the
 * overshoot is resisted by (d * dim * c) / (dim + c * d), which grows
 * monotonically, always stays below the raw overshoot, and asymptotes
 * to `dimension`. Falls back to a flat 0.35 factor with no dimension.
 */
export function rubberBand(
  value: number, min: number, max: number,
  dimension: number = 0, coefficient: number = 0.55,
): number {
  if (value >= min && value <= max) return value;
  const bound = value < min ? min : max;
  const overshoot = Math.abs(value - bound);
  const resisted = dimension > 0
    ? (overshoot * dimension * coefficient) /
      (dimension + coefficient * overshoot)
    : overshoot * 0.35;
  return bound + Math.sign(value - bound) * resisted;
}

export function rubberBandOffset(
  offset: Vec, size: Size, zoom: number,
): Vec {
  const b = offsetBounds(size, zoom);
  return {
    x: rubberBand(offset.x, b.minX, b.maxX, size.w),
    y: rubberBand(offset.y, b.minY, b.maxY, size.h),
  };
}

/**
 * Zoom with damped overshoot past the limits, so a pinch can pull
 * slightly beyond 1x/5x and spring back on release instead of hitting
 * a hard wall mid-gesture.
 */
export function dampZoom(
  raw: number, min: number = MIN_ZOOM, max: number = MAX_ZOOM,
): number {
  if (raw > max) return Math.min(max + 0.6, max + (raw - max) * 0.22);
  if (raw < min) return Math.max(min - 0.18, min + (raw - min) * 0.35);
  return raw;
}

/**
 * Zoom to `nextZoom` keeping the content point under `focal` (viewport
 * coordinates) exactly under `focal`: c = (focal - t) / zoom, then
 * t' = focal - nextZoom * c. Caller clamps/rubber-bands the offset.
 */
export function focalZoom(
  current: ViewTransform, focal: Vec, nextZoom: number,
): ViewTransform {
  const ratio = nextZoom / Math.max(0.0001, current.zoom);
  return {
    zoom: nextZoom,
    x: focal.x - (focal.x - current.x) * ratio,
    y: focal.y - (focal.y - current.y) * ratio,
  };
}

/**
 * One incremental pinch step: the content point that was under the
 * previous finger midpoint ends up under the new midpoint (so midpoint
 * pan is included), scaled by the finger-distance ratio with damped
 * overshoot past the zoom limits.
 */
export function pinchTransform(
  current: ViewTransform,
  prevMid: Vec, prevDist: number,
  mid: Vec, dist: number,
  min: number = MIN_ZOOM, max: number = MAX_ZOOM,
): ViewTransform {
  const rawZoom = current.zoom * (dist / Math.max(1, prevDist));
  const zoom = dampZoom(rawZoom, min, max);
  const ratio = zoom / Math.max(0.0001, current.zoom);
  return {
    zoom,
    x: mid.x - (prevMid.x - current.x) * ratio,
    y: mid.y - (prevMid.y - current.y) * ratio,
  };
}

/**
 * Where a transform settles once the fingers lift: zoom clamped (and
 * snapped to exactly 1 near fit, offset zeroed), offset clamped into
 * bounds.
 */
export function settleTarget(
  current: ViewTransform, size: Size,
  min: number = MIN_ZOOM, max: number = MAX_ZOOM,
  snapZoom: number = SNAP_ZOOM,
): ViewTransform {
  const zoom = clampZoom(current.zoom, min, max);
  if (zoom <= snapZoom) return { zoom: min, x: 0, y: 0 };
  const o = clampOffset(current, size, zoom);
  return { zoom, x: o.x, y: o.y };
}

/** A tap is small total movement and short duration — both strict. */
export function isTapGesture(
  maxMovementPx: number, durationMs: number,
  maxPx: number = 8, maxMs: number = 350,
): boolean {
  return maxMovementPx < maxPx && durationMs < maxMs;
}

/**
 * Release velocity (px/s) from recent pointer samples. Uses the
 * oldest sample inside the trailing window; a finger held still
 * before lifting (last sample older than 80ms) reports zero so a
 * slow, careful pan never flings.
 */
export function velocityFromSamples(
  samples: TimedPoint[], now: number, windowMs: number = 100,
): Vec {
  if (samples.length < 2) return { x: 0, y: 0 };
  const last = samples[samples.length - 1];
  if (now - last.t > 80) return { x: 0, y: 0 };
  let first = last;
  for (let i = samples.length - 1; i >= 0; i--) {
    if (last.t - samples[i].t > windowMs) break;
    first = samples[i];
  }
  const dt = last.t - first.t;
  if (dt < 8) return { x: 0, y: 0 };
  return {
    x: ((last.x - first.x) / dt) * 1000,
    y: ((last.y - first.y) / dt) * 1000,
  };
}

export const easeOutCubic = (t: number): number =>
  1 - Math.pow(1 - clamp(t, 0, 1), 3);

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export function lerpTransform(
  a: ViewTransform, b: ViewTransform, t: number,
): ViewTransform {
  return {
    zoom: lerp(a.zoom, b.zoom, t),
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
  };
}

/** Exponential friction factor for fling inertia over dtMs. */
export const decayFactor = (dtMs: number, tauMs: number = 320): number =>
  Math.exp(-Math.max(0, dtMs) / tauMs);
