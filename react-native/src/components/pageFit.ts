/**
 * Printed-page fitting — reserved chrome bands, capped stretch
 * (Mohammed, 2026-12-15: left/right margins OK, but the upper/
 * bottom margins were still too much after 96/152 -> 64/88 —
 * reduce them drastically, without overlapping the Quran
 * contents at the bars' defaults).
 *
 * Pages 3-604: slim cream bands are RESERVED above and below
 * the page box — TOP 44pt, BOTTOM 56pt at the 844pt reference
 * height (down from 64 / 88), scaled down proportionally on
 * shorter screens (floors 36 / 46 so landscape/short screens
 * still fit the compact bars). The bars merge into one row per
 * band edge inside those bands (components/chromeLayout.ts
 * readerChromeGeometry: one header row on top; footer row +
 * one merged toolbar row below), so no chrome ever sits over
 * the printed ink at its default. The page box fits between
 * the bands, near full height:
 *
 *   height = H - topBand - bottomBand
 *   width  = min(W - 28, height * 0.622 * 1.12), centred
 *
 * 0.622 is the printed ink aspect (~341/548); the 1.12 cap keeps
 * horizontal-vs-vertical anisotropy within ~12% on wide/short
 * screens (tablet, landscape), where the extra width becomes
 * cream side margin instead of stretched letters. The 14pt side
 * margin is unchanged: edge stacks, ribbon and spine gutter
 * live inside it, never over the ink. At 390x844 the box is
 * 362x744 (844 - 44 - 56), up from 362x692 between the 64/88
 * bands — the taller box is the point of the smaller bands;
 * on a narrow tall phone that is ~28% vertical stretch
 * against the printed ink, balanced by the width cap wherever
 * the screen is wide enough for the cap to bind. The SVG is
 * cropped to its ink
 * (services/mushafSvg.ts cropToInk) and stretched to this box
 * with preserveAspectRatio="none".
 *
 * Pages 1-2 (Mohammed, earlier 2026-12-15): the opening spread
 * is EXEMPT from this fitting. It is not zoomed and not
 * stretched: exact printed aspect (preserveAspectRatio
 * "xMidYMid meet"), centred inside large cream margins on all
 * sides. Manual pinch/double-tap zoom still works from that
 * unzoomed default; the one-touch font-zoom preset does not
 * apply to pages 1-2.
 *
 * Unit-tested in pageFit.test.mjs
 * (`node --test src/components/pageFit.test.mjs`).
 */

export interface PageFitBox {
  width: number;
  height: number;
  /** Cream margin left of the box; the box is centred, so the
   *  right margin is the same. >= 14 on full-fit pages. */
  marginX: number;
  /** Cream margin above the box: the reserved top band on
   *  full-fit pages, the large opening margin on pages 1-2. */
  marginY: number;
  /** Reserved cream band above the page box (chrome lives here). */
  topBand: number;
  /** Reserved cream band below the page box (chrome lives here).
   *  On full-fit pages marginY + height + bottomBand = containerH. */
  bottomBand: number;
}

/** Clear cream margin each side of the printed ink (pt) on
 * full-fit pages. Edge stacks/ribbon/gutter live inside it. */
export const PAGE_SIDE_MARGIN = 14;

/** Reserved chrome bands at the reference height, and their
 * floors on short screens. */
export const TOP_BAND = 44;
export const BOTTOM_BAND = 56;
export const TOP_BAND_MIN = 36;
export const BOTTOM_BAND_MIN = 46;
/** Screen height the band sizes are specified at. */
export const BAND_REFERENCE_H = 844;

/** Printed ink aspect (width/height, ~341/548) and the most the
 * box may exceed it: anisotropy (letter stretch) cap ~12%. */
export const PRINTED_INK_ASPECT = 0.622;
export const MAX_ANISOTROPY = 1.12;

/** Opening spread (pages 1-2) large margins: fraction of the
 * container, clamped so small/large screens stay generous. */
export const OPENING_MARGIN_X_FRACTION = 0.10;
export const OPENING_MARGIN_Y_FRACTION = 0.12;

export const isOpeningPage = (page?: number) =>
  page === 1 || page === 2;

/**
 * Reserved top/bottom cream bands for a screen height: full
 * 44/56 at 844pt and taller, scaled down proportionally below
 * that, floored at 36/46 so landscape/short screens still fit
 * the compact bars and leave a usable page box. An unmeasured
 * (<= 0) height reserves nothing; callers fall back to inset 0
 * until layout lands.
 */
export function readerBands(containerH: number): {
  top: number; bottom: number;
} {
  if (!(containerH > 0)) return { top: 0, bottom: 0 };
  return {
    top: Math.min(TOP_BAND,
      Math.max(TOP_BAND_MIN, containerH * TOP_BAND / BAND_REFERENCE_H)),
    bottom: Math.min(BOTTOM_BAND,
      Math.max(BOTTOM_BAND_MIN,
        containerH * BOTTOM_BAND / BAND_REFERENCE_H)),
  };
}

export interface PageFit {
  mode: 'fill' | 'opening';
  preserveAspectRatio: 'none' | 'xMidYMid meet';
  box: PageFitBox;
}

export function pageFitDecision(input: {
  containerW: number;
  containerH: number;
  page?: number;
}): PageFit {
  const { containerW, containerH, page } = input;
  const bands = readerBands(containerH);
  if (isOpeningPage(page)) {
    const marginX = Math.min(containerW / 2,
      Math.max(36, Math.min(64, containerW * OPENING_MARGIN_X_FRACTION)));
    const marginY = Math.min(containerH / 2,
      Math.max(64, Math.min(140, containerH * OPENING_MARGIN_Y_FRACTION)));
    return {
      mode: 'opening',
      preserveAspectRatio: 'xMidYMid meet',
      box: {
        width: Math.max(0, containerW - marginX * 2),
        height: Math.max(0, containerH - marginY * 2),
        marginX, marginY,
        topBand: bands.top, bottomBand: bands.bottom,
      },
    };
  }
  // Between the bands; width capped so letters never stretch
  // more than ~12% sideways relative to vertically. Whatever
  // width the cap leaves over becomes centred cream margin.
  const height = Math.max(0, containerH - bands.top - bands.bottom);
  const width = Math.max(0, Math.min(
    containerW - PAGE_SIDE_MARGIN * 2,
    height * PRINTED_INK_ASPECT * MAX_ANISOTROPY));
  return {
    mode: 'fill',
    preserveAspectRatio: 'none',
    box: {
      width, height,
      marginX: Math.max(0, (containerW - width) / 2),
      marginY: bands.top,
      topBand: bands.top, bottomBand: bands.bottom,
    },
  };
}
