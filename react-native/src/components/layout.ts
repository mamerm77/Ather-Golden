/**
 * Header / toolbar layout system (Mohammed, 2026-12-16: "header
 * buttons are too near and not well organized").
 *
 * One token set for every chrome row in the preview — TopBar,
 * floating tab bar, reader header/toolbar/footer pills, chips and
 * button rows — so spacing is consistent instead of per-screen:
 *
 *   TOUCH_MIN   44pt minimum touch target (visual may be slimmer
 *               only inside the reader's reserved 44/56 bands,
 *               where hitSlop grows the target to 44)
 *   GAP         8pt minimum between distinct buttons
 *   GAP_GROUP   12pt between button groups / header clusters
 *   PAGE_PAD    16pt page side padding (12pt tab-bar outer pad on
 *               narrow screens so 6 tabs keep 44pt each at 320pt)
 *
 * Pure and side-effect free; unit-tested in layout.test.mjs.
 */
export const TOUCH_MIN = 44;
export const GAP = 8;
export const GAP_GROUP = 12;
export const PAGE_PAD = 16;

/** Floating tab bar: outer pad + inner pad + inter-tab gap. */
export const TAB_OUTER_PAD = 12;
export const TAB_INNER_PAD = 4;
export const TAB_GAP = 4;
export const TAB_COUNT = 6;

/** Width of one tab at a screen width (bar capped at 560). */
export function tabWidth(screenW: number): number {
  const bar = Math.min(screenW, 560) - TAB_OUTER_PAD * 2;
  return (bar - TAB_INNER_PAD * 2 - TAB_GAP * (TAB_COUNT - 1)) / TAB_COUNT;
}

/** TopBar segmented pill: two 44pt buttons, GAP apart, divider
 *  centred in the gap, GAP/2 padding at each end. */
export const HEADER_PILL_W = TOUCH_MIN * 2 + GAP + GAP; // 104
/** Free title width between the two header pills. */
export function headerTitleWidth(screenW: number): number {
  return Math.min(screenW, 560) - PAGE_PAD * 2
    - HEADER_PILL_W * 2 - GAP_GROUP * 2;
}

/**
 * Reader toolbar: primary actions only in the slim bottom-band
 * row; everything else lives in the More sheet. 6 slots so each
 * slot is >= 44pt wide from 320pt up (320 - 24 insets = 296;
 * 296 / 6 = 49.3pt; at 390pt each slot is 61pt). Before this
 * the row crammed 16 glyph buttons at ~22pt each on a phone.
 * Tools/Cover stay one tap away via the footer Tabs pill and
 * the More sheet.
 */
export const TOOLBAR_PRIMARY = [
  'Play', 'A+', 'Bookmark', 'Explore', 'Search', 'More',
] as const;
export const TOOLBAR_MORE = [
  'Tools', 'Cover', 'Settings', 'Share', 'Scope', 'Prev ayah',
  'Follow', 'Next ayah', 'Speed', 'Repeat', 'Stop',
] as const;

export function toolbarSlotWidth(screenW: number): number {
  return (screenW - 24) / TOOLBAR_PRIMARY.length;
}

/** Reader header right cluster: play + grid (round, pillH-4)
 *  + surah pill (capped), GAP apart. */
export function readerHeaderClusterW(pillH: number, surahCap = 78): number {
  return (pillH - 4) * 2 + surahCap + GAP * 2;
}
