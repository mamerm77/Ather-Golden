/**
 * Printed-page fitting.
 *
 * Pages 3-604 (Mohammed's choice C, 2026-12-15, side margins
 * widened later that day): the page fills the full HEIGHT, with a
 * 14pt margin on each side so no character touches or slides
 * under the frame, edge stacks or ribbon. The SVG is cropped to
 * its ink (services/mushafSvg.ts cropToInk) and stretched to the
 * container with preserveAspectRatio="none"; no letterbox.
 *
 * Pages 1-2 (Mohammed, later 2026-12-15): the opening spread is
 * EXEMPT from full-page fitting. It is not zoomed and not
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
  marginX: number;
  marginY: number;
}

/** Clear cream margin each side of the printed ink (pt) on
 * full-fit pages. Edge stacks/ribbon/gutter live inside it. */
export const PAGE_SIDE_MARGIN = 14;

/** Opening spread (pages 1-2) large margins: fraction of the
 * container, clamped so small/large screens stay generous. */
export const OPENING_MARGIN_X_FRACTION = 0.10;
export const OPENING_MARGIN_Y_FRACTION = 0.12;

export const isOpeningPage = (page?: number) =>
  page === 1 || page === 2;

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
      },
    };
  }
  const marginX = Math.min(PAGE_SIDE_MARGIN, containerW / 2);
  return {
    mode: 'fill',
    preserveAspectRatio: 'none',
    box: {
      width: Math.max(0, containerW - marginX * 2),
      height: containerH, marginX, marginY: 0,
    },
  };
}
