/**
 * Printed-page fitting (Mohammed's choice C, 2026-12-15): the page
 * FILLs the full screen — full height and full width, minimal
 * margins — on every page, pages 1-2 included. The SVG is cropped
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
  return {
    mode: 'fill',
    preserveAspectRatio: 'none',
    box: { width: containerW, height: containerH, marginX: 0, marginY: 0 },
  };
}
