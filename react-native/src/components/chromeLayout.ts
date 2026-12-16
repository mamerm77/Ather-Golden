/**
 * Movable reader chrome (Mohammed, 2026-12-15): the page number and
 * every header/footer bar can be long-pressed and dragged to a place
 * the reader chooses; the last location is remembered.
 *
 * Model: each element has a canonical default anchor (insets from the
 * screen edges, or centred). A remembered position is a normalized
 * offset {x, y} — fractions of the screen width/height — from that
 * canonical anchor, persisted as a JSON string pref
 * (`chromePos_<id>`). Normalized offsets survive rotation / a
 * different phone size; the offset is re-clamped against the live
 * screen + measured element size on every render, so a position
 * saved on a large screen can never strand a bar off a small one.
 *
 * Two elements (page number, exit pill) have a parity default: the
 * page number sits in the extreme bottom corner, odd pages right /
 * even pages left, exit opposite. That parity anchor is only the
 * *default* (`defaultAnchor`): once the reader has moved the element,
 * the remembered offset from the canonical anchor wins on every page
 * and parity no longer overrides it. Reset = empty pref string, which
 * restores the parity/default anchor exactly.
 *
 * On release a drag snaps (within SNAP_THRESHOLD) to the horizontal
 * centre, the left/right edge insets, or the top/bottom default rows,
 * then clamps so the whole element stays on screen with a 4pt margin.
 *
 * Default rows live inside the reserved cream bands above/below
 * the page box (pageFit.ts readerBands: top 44 / bottom 56 at
 * 844pt, scaled down on shorter screens), so at their defaults no
 * bar ever overlaps the Quran contents. readerChromeGeometry()
 * below is the single source for those row positions/heights;
 * the reader's anchors, the zoom pill and the snap rows all read
 * it. A remembered position keeps its old semantics — a
 * normalized offset from the (new) canonical anchor — so dragging
 * still works exactly as before, only the defaults moved into
 * the bands.
 *
 * Pure and side-effect free; unit-tested in chromeLayout.test.mjs
 * (`node --test src/components/chromeLayout.test.mjs`).
 */

export type ChromeId =
  | 'header' | 'khatmah' | 'hizb' | 'exit' | 'toolbar' | 'pageNumber';

export const CHROME_IDS: ChromeId[] = [
  'header', 'khatmah', 'hizb', 'exit', 'toolbar', 'pageNumber',
];

export const isChromeId = (v: unknown): v is ChromeId =>
  typeof v === 'string' && (CHROME_IDS as string[]).includes(v);

/** AsyncStorage pref key holding one element's remembered position. */
export const chromePrefKey = (id: ChromeId): string => `chromePos_${id}`;

/** Reset value: an empty pref string parses back to "no position". */
export const CHROME_POS_RESET = '';

/** Remembered offset from the canonical anchor, as fractions of the
 *  screen width (x) and height (y). */
export interface ChromeOffset { x: number; y: number }

/** Pixel vector / size in screen points. */
export interface VecPx { x: number; y: number }
export interface SizePx { w: number; h: number }

/** Default anchor: insets from screen edges, or centred on an axis.
 *  A missing axis centres on that axis. */
export interface AnchorSpec {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  centerX?: boolean;
  centerY?: boolean;
}

/** Keep the whole element on screen with at least this margin. */
export const SAFE_MARGIN = 4;
/** Release within this many points of a snap target and it snaps. */
export const SNAP_THRESHOLD = 16;
/** Left/right edge snap inset. The draggable wrapper carries a 2pt
 *  (transparent, gold while dragging) border, so 12 here puts the
 *  visible pill at the reader's usual 14pt inset. */
export const SNAP_EDGE_INSET = 12;
/** Top default rows (wrapper y) at the 844pt reference height:
 *  the single merged header row — header wrapper at 4, the
 *  khatmah/clock chip sharing the same row at 8 (its pill is
 *  shorter and centred in the row) — both inside the 44pt top
 *  band. Shorter screens scale these rows with the band; see
 *  readerChromeGeometry().snapTopRows. */
export const SNAP_TOP_ROWS = [4, 8];
/** Bottom default rows as insets from the bottom edge to the
 *  wrapper's bottom at the reference height: footer row,
 *  merged toolbar row — both inside the 56pt bottom band
 *  (footer pill at bottom 4, toolbar bar from bottom 32).
 *  Scaled per screen by readerChromeGeometry(). */
export const SNAP_BOTTOM_ROW_INSETS = [2, 30];

/** Long-press that picks a bar up, and the movement that cancels it
 *  (a quicker / moving touch stays a tap, page turn or ayah press). */
export const LONG_PRESS_MS = 450;
export const LONG_PRESS_CANCEL_PT = 10;

/**
 * Default chrome geometry inside the reserved bands, for one
 * screen height. Drastically compact reference layout at
 * 844pt (bands 44 / 56; Mohammed: upper/bottom margins still
 * too much at 64/88, left/right OK) — bar rows are merged so
 * the page box is near full height between the bands:
 *
 *   top band 44   ONE row, everything centred on y=22:
 *                 header pills top 6, h 32 (wrapper 4, h 36;
 *                   Juz'/bookmark left, play/grid/surah right,
 *                   surah pill capped so the middle is free)
 *                 khatmah/clock chip top 10, h 24 (wrapper 8,
 *                   h 28), in the header row's free middle,
 *                   left of the zoom pill — no second row
 *                 zoom pill top 13, h 18, right inset 174
 *                   (clear of the play/grid/surah cluster),
 *                   also in the free middle
 *                 header pill ends 38, 6pt clear of the ink
 *   page box      44 .. H-56 — no chrome in here by default
 *   bottom band 56  two slim rows:
 *                 toolbar bar bottom 32, h 20 (wrapper 30,
 *                   h 24): main + follow controls merged into
 *                   ONE glyph-only row (labels stay as
 *                   accessibility labels); ends 52 of 56,
 *                   4pt clear of the ink
 *                 footer pills bottom 4, h 24 (wrapper 2,
 *                   h 28): page number alone in the extreme
 *                   bottom corner (odd right / even left,
 *                   always visible), exit opposite, hizb
 *                   centred — hizb/exit/toolbar hide only
 *                   when auto-hide is enabled in Settings
 *                   (off by default: always shown)
 *
 * Shorter screens scale every row with its band (floors
 * 36 / 46 keep pills legible). At every height the defaults
 * fit inside the bands: header/khatmah/zoom end above the
 * page box, footer/toolbar start below it, so nothing at its
 * default overlaps the Quran contents.
 */
export interface ReaderChromeGeometry {
  topBand: number;
  bottomBand: number;
  headerTop: number;        // wrapper y
  headerWrapperH: number;
  headerPillTop: number;
  headerPillH: number;
  headerFont: number;
  khatmahTop: number;       // wrapper y (shares the header row)
  khatmahWrapperH: number;
  khatmahPillTop: number;
  khatmahPillH: number;
  khatmahFont: number;
  footerBottom: number;     // wrapper inset from bottom
  footerWrapperH: number;
  footerPillBottom: number;
  footerPillH: number;
  footerFont: number;
  toolbarBottom: number;    // wrapper inset from bottom
  toolbarWrapperH: number;
  /** The one merged main+follow toolbar row (glyph-only). */
  toolbarRowH: number;
  /** The zoom pill shares the top band's single header row. */
  zoomPlacement: 'bottom' | 'top';
  zoomTop: number;          // pill top, from screen top
  zoomBottom: number;       // pill bottom, from screen bottom
  zoomH: number;
  /** Right inset of the zoom pill in the header row: clear of
   *  the play/grid/surah cluster at the row's right end. */
  zoomRight: number;
  /** Approx. rendered zoom-pill width (two round buttons +
   *  percent + padding), so the khatmah chip sharing the row
   *  can size itself to end clear of the zoom pill. */
  zoomW: number;
  snapTopRows: number[];
  snapBottomRowInsets: number[];
}

export function readerChromeGeometry(
  screenH: number,
): ReaderChromeGeometry {
  const h = screenH > 0 ? screenH : 844;
  // Reserved bands — mirrors pageFit.ts readerBands() exactly
  // (kept import-free so this module stays node-testable as a
  // bare .ts file; chromeLayout.test.mjs asserts the two agree
  // at every height).
  const bands = {
    top: Math.min(44, Math.max(36, h * 44 / 844)),
    bottom: Math.min(56, Math.max(46, h * 56 / 844)),
  };
  const sT = bands.top / 44;
  const sB = bands.bottom / 56;
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));

  // Wrapper-first: each wrapper carries the constant 2pt drag
  // border, so pill height = wrapper height - 4 and the pill
  // sits 2pt inside. Scaling the wrapper positions/heights
  // with the band keeps every wrapper inside its band at any
  // height. Top band is ONE row: header, khatmah chip and
  // zoom pill are all centred on the same row centre.
  const headerTop = 4 * sT;
  const headerWrapperH = 36 * sT;
  const headerPillTop = headerTop + 2;
  const headerPillH = headerWrapperH - 4;
  const khatmahTop = 8 * sT;
  const khatmahWrapperH = 28 * sT;
  const khatmahPillTop = khatmahTop + 2;
  const khatmahPillH = khatmahWrapperH - 4;

  const footerBottom = 2 * sB;
  const footerWrapperH = 28 * sB;
  const footerPillBottom = footerBottom + 2;
  const footerPillH = footerWrapperH - 4;

  // Main + follow controls merged into one glyph-only row
  // above the footer row; no second toolbar row, no spacer.
  const toolbarBottom = 30 * sB;
  const toolbarWrapperH = 24 * sB;
  const toolbarRowH = toolbarWrapperH - 4;

  // Zoom pill shares the single header row (free middle,
  // right of the khatmah chip), centred on the row, so it
  // needs no row of its own in either band.
  const zoomH = 18 * sT;
  const zoomTop = 13 * sT;
  // Rendered width: two buttons of max(12, zoomH - 4), the
  // 30pt percent label and 6pt horizontal padding
  // (MadinahSvgPage).
  const zoomW = 2 * Math.max(12, zoomH - 4) + 36;

  return {
    topBand: bands.top, bottomBand: bands.bottom,
    headerTop, headerWrapperH, headerPillTop, headerPillH,
    headerFont: clamp(12 * sT, 10, 12),
    khatmahTop, khatmahWrapperH, khatmahPillTop, khatmahPillH,
    khatmahFont: clamp(10 * sT, 8.5, 10),
    footerBottom, footerWrapperH, footerPillBottom, footerPillH,
    footerFont: clamp(12 * sB, 10, 12),
    toolbarBottom, toolbarWrapperH, toolbarRowH,
    zoomPlacement: 'top',
    zoomTop,
    zoomBottom: h - zoomTop - zoomH, zoomH,
    zoomRight: 174, // cluster 150 + 12 inset + 12 group gap
    zoomW,
    snapTopRows: [headerTop, khatmahTop],
    snapBottomRowInsets: [footerBottom, toolbarBottom],
  };
}

const clampNum = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/**
 * Parse a persisted pref value safely: anything that is not a JSON
 * object (or plain object) with finite numeric x/y is "no remembered
 * position" (null) — empty string (reset), garbage, NaN, arrays.
 * Fractions are clamped to [-1, 1] (a full screen away at most);
 * pixel clamping against the live screen happens at placement.
 */
export function parseChromePos(raw: unknown): ChromeOffset | null {
  let v: unknown = raw;
  if (typeof raw === 'string') {
    if (!raw.trim()) return null;
    try { v = JSON.parse(raw); } catch { return null; }
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const { x, y } = v as { x?: unknown; y?: unknown };
  if (typeof x !== 'number' || typeof y !== 'number' ||
      !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: clampNum(x, -1, 1), y: clampNum(y, -1, 1) };
}

/** Serialize for the pref. Rounded so stored values stay stable;
 *  {0,0} is a real remembered position (pins a parity element to
 *  its canonical corner), distinct from the empty reset value. */
export function serializeChromePos(offset: ChromeOffset): string {
  const r = (n: number) => Math.round(clampNum(n, -1, 1) * 100000) / 100000;
  return JSON.stringify({ x: r(offset.x), y: r(offset.y) });
}

export const offsetToPx = (offset: ChromeOffset, screen: SizePx): VecPx => ({
  x: offset.x * screen.w,
  y: offset.y * screen.h,
});

export const pxToOffset = (px: VecPx, screen: SizePx): ChromeOffset => ({
  x: screen.w > 0 ? px.x / screen.w : 0,
  y: screen.h > 0 ? px.y / screen.h : 0,
});

/** Absolute top-left of an anchor for a measured element size. */
export function anchorTopLeft(
  spec: AnchorSpec, screen: SizePx, el: SizePx,
): VecPx {
  const x = spec.centerX || (spec.left == null && spec.right == null)
    ? (screen.w - el.w) / 2
    : spec.left != null ? spec.left : screen.w - (spec.right ?? 0) - el.w;
  const y = spec.centerY || (spec.top == null && spec.bottom == null)
    ? (screen.h - el.h) / 2
    : spec.top != null ? spec.top : screen.h - (spec.bottom ?? 0) - el.h;
  return { x, y };
}

/**
 * Clamp a pixel offset (from `anchor`, the canonical anchor's
 * top-left) so the element stays fully on screen with `margin` to
 * spare. An element larger than the screen on an axis is centred on
 * that axis rather than pinned to one overflowing side.
 */
export function clampOffsetPx(
  offsetPx: VecPx, anchor: VecPx, el: SizePx, screen: SizePx,
  margin: number = SAFE_MARGIN,
): VecPx {
  const axis = (v: number, anchorV: number, elV: number, screenV: number) => {
    const min = margin - anchorV;
    const max = screenV - margin - elV - anchorV;
    return max < min ? (min + max) / 2 : clampNum(v, min, max);
  };
  return {
    x: axis(offsetPx.x, anchor.x, el.w, screen.w),
    y: axis(offsetPx.y, anchor.y, el.h, screen.h),
  };
}

export interface SnapOptions {
  threshold?: number;
  edgeInset?: number;
  topRows?: number[];
  bottomRowInsets?: number[];
}

const nearestWithin = (
  v: number, targets: number[], threshold: number,
): number => {
  let best = v;
  let bestDist = threshold;
  for (const t of targets) {
    const d = Math.abs(t - v);
    if (d <= bestDist) { best = t; bestDist = d; }
  }
  return best;
};

/**
 * Snap a pixel offset (from the canonical anchor) so the element's
 * absolute position aligns with the horizontal centre, the left or
 * right edge inset, or a top/bottom default row — each only when
 * already within `threshold` points of it. Axes snap independently.
 */
export function snapOffsetPx(
  offsetPx: VecPx, anchor: VecPx, el: SizePx, screen: SizePx,
  opts: SnapOptions = {},
): VecPx {
  const threshold = opts.threshold ?? SNAP_THRESHOLD;
  const edge = opts.edgeInset ?? SNAP_EDGE_INSET;
  const absX = anchor.x + offsetPx.x;
  const absY = anchor.y + offsetPx.y;
  const snappedX = nearestWithin(absX, [
    edge,
    (screen.w - el.w) / 2,
    screen.w - edge - el.w,
  ], threshold);
  const snappedY = nearestWithin(absY, [
    ...(opts.topRows ?? SNAP_TOP_ROWS),
    ...(opts.bottomRowInsets ?? SNAP_BOTTOM_ROW_INSETS)
      .map((inset) => screen.h - inset - el.h),
  ], threshold);
  return { x: snappedX - anchor.x, y: snappedY - anchor.y };
}

/** Release settle: clamp, snap, clamp again (snapping to an edge
 *  inset must never push a wide element past the safe margin). */
export function finalizeOffsetPx(
  offsetPx: VecPx, anchor: VecPx, el: SizePx, screen: SizePx,
  opts: SnapOptions = {},
): VecPx {
  return clampOffsetPx(
    snapOffsetPx(
      clampOffsetPx(offsetPx, anchor, el, screen), anchor, el, screen, opts),
    anchor, el, screen);
}

/**
 * Effective pixel offset from the canonical anchor for rendering:
 * the remembered offset (re-clamped to this screen) when one exists,
 * otherwise the offset that reproduces the default anchor — which
 * for parity elements (page number / exit) is the odd/even corner.
 * Once a position is remembered the default anchor is ignored, so
 * the element stays where the reader put it on every page.
 */
export function placedOffsetPx(input: {
  stored: ChromeOffset | null;
  anchor: AnchorSpec;
  defaultAnchor?: AnchorSpec;
  el: SizePx;
  screen: SizePx;
}): VecPx {
  const { stored, anchor, el, screen } = input;
  const anchorTl = anchorTopLeft(anchor, screen, el);
  if (stored) {
    return clampOffsetPx(offsetToPx(stored, screen), anchorTl, el, screen);
  }
  const defTl = anchorTopLeft(input.defaultAnchor ?? anchor, screen, el);
  return clampOffsetPx(
    { x: defTl.x - anchorTl.x, y: defTl.y - anchorTl.y },
    anchorTl, el, screen);
}

/** Drag release -> the normalized offset to persist. */
export function dragEndOffset(input: {
  offsetPx: VecPx;
  anchor: AnchorSpec;
  el: SizePx;
  screen: SizePx;
  snap?: SnapOptions;
}): ChromeOffset {
  const { offsetPx, anchor, el, screen } = input;
  const anchorTl = anchorTopLeft(anchor, screen, el);
  return pxToOffset(
    finalizeOffsetPx(offsetPx, anchorTl, el, screen, input.snap), screen);
}

/** Movement before the long-press fires that cancels the pick-up. */
export const isLongPressCancelled = (
  dx: number, dy: number, slop: number = LONG_PRESS_CANCEL_PT,
): boolean => Math.hypot(dx, dy) > slop;
