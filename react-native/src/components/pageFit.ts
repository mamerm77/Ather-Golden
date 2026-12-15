/**
 * Printed-page fitting (Mohammed's choice C, 2026-12-15, side
 * margins widened later that day): the page fills the full
 * HEIGHT, with a 14pt margin on each side so no character touches
 * or slides under the frame, edge stacks or ribbon — on every
 * page, pages 1-2 included. The SVG is cropped
 * to its ink (services/mushafSvg.ts cropToInk) and stretched to the
 * container with preserveAspectRatio="none"; there is no letterbox
 * and no capped-fit stage. The aspect distortion on a tall phone is
 * accepted by design: the printed page is the screen.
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

/** Clear cream margin each side of the printed ink (pt). The edge
 * stacks (<=11pt), ribbon (<=12pt) and gutter all live inside it. */
export const PAGE_SIDE_MARGIN = 14;

export interface PageFit {
  mode: 'fill';
  preserveAspectRatio: 'none';
  box: PageFitBox;
}

export function pageFitDecision(input: {
  containerW: number;
  containerH: number;
}): PageFit {
  const { containerW, containerH } = input;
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
