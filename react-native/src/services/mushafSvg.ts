/**
 * Mushaf al-Madinah printed-page artwork — merged from Quran Tayiba
 * (src/lib/mushaf.ts in the Tayiba export).
 *
 * The 604 printed pages come from quran-ws/quran-svg (KFQC Hafs), served
 * from their immutable CDN as vector SVG: one file per page,
 * viewBox 345x550, with `path.ayahPolygon` hit paths carrying
 * `surah`/`ayah` attributes — so the exact printed words/letterforms
 * are shown (not re-typeset text) and tapping a verse needs no separate
 * coordinate file. Pages are cached on the device the first time they
 * are opened (Cache Storage `quran-tayiba-mushaf-v1` on web, plus an
 * in-memory map), so they open offline afterwards; adjacent pages are
 * prefetched. Nothing is bundled: the raw set is ~422 MB.
 *
 * Web preview only: the sanitized SVG is injected inline (see
 * components/MadinahSvgPage.tsx) so polygons stay tappable. On native
 * there is no inline-SVG surface in this preview, so callers fall back
 * to the labelled KFGQPC Uthmanic Hafs text page.
 */
import { Platform } from 'react-native';

export const MUSHAF_TOTAL_PAGES = 604;
const CDN = 'https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc';
const CACHE = 'quran-tayiba-mushaf-v1';
/** M7 bounds: in-memory pages and Cache Storage entries. */
export const MAX_MEMORY_PAGES = 24;
export const MAX_CACHED_PAGES = 60;

export type MushafBox = { x: number; y: number; w: number; h: number };

export const mushafSvgUrl = (page: number) =>
  `${CDN}/${String(page).padStart(3, '0')}.svg`;

async function fetchCached(url: string, signal?: AbortSignal): Promise<Response> {
  const g = globalThis as any;
  if (typeof g.caches !== 'undefined') {
    try {
      const cache = await g.caches.open(CACHE);
      const hit = await cache.match(url);
      if (hit) return hit;
      const res = await fetch(url, { signal });
      if (res.ok) {
        await cache.put(url, res.clone());
        // M7: bound Cache Storage (LRU-ish: oldest keys first).
        const keys = await cache.keys();
        for (let i = 0; i < keys.length - MAX_CACHED_PAGES; i++)
          await cache.delete(keys[i]);
      }
      return res;
    } catch {
      // Private mode or storage blocked: fall through to the network.
    }
  }
  return fetch(url, { signal });
}

/** Remove anything executable or externally-referencing before the
 *  SVG is put into the page (M9): script/foreignObject/iframe/image/
 *  use, <style> blocks, SMIL animation (animate/set/animateTransform/
 *  animateMotion/animateColor), event handlers, style attributes,
 *  and every href/xlink:href that is not a same-document fragment
 *  (external, javascript:, data: all stripped). Presentation attrs
 *  carrying url(...) references are stripped too. */
function sanitize(root: any) {
  root.querySelectorAll(
    'script, foreignObject, iframe, image, use, style, animate, set, ' +
    'animateTransform, animateMotion, animateColor, handler, listener')
    .forEach((n: any) => n.remove());
  const walk = (el: any) => {
    for (const attr of [...el.attributes]) {
      const name = String(attr.name).toLowerCase();
      const value = String(attr.value);
      if (/^on/.test(name) || name === 'style' ||
          name === 'formaction' || name === 'action' ||
          name === 'poster' || name === 'background') {
        el.removeAttribute(attr.name);
      } else if (name === 'href' || name === 'xlink:href' ||
                 name === 'src') {
        if (!/^\s*#/.test(value)) el.removeAttribute(attr.name);
      } else if (/url\s*\(\s*['"]?\s*(?!#)/i.test(value) ||
                 /expression\s*\(/i.test(value)) {
        el.removeAttribute(attr.name);
      }
    }
    for (const child of [...el.children]) walk(child);
  };
  walk(root);
}

export type LoadedMushafPage = {
  /** Sanitized SVG markup, ready for dangerouslySetInnerHTML (web). */
  markup: string;
  /** The view box declared by the artwork. */
  box: MushafBox;
  /** Ayah keys present on the page, as `surah:ayah`. */
  ayahs: Set<string>;
};

const memory = new Map<number, Promise<LoadedMushafPage>>();

/**
 * Fetch and sanitize one printed page. After injection the caller may
 * call `cropToInk`, which needs the element to be laid out.
 * Rejects on native (no DOMParser / inline SVG in this preview) so the
 * reader shows its labelled KFGQPC text fallback instead.
 */
export function loadMushafPage(
  page: number, signal?: AbortSignal,
): Promise<LoadedMushafPage> {
  if (!Number.isInteger(page) || page < 1 || page > MUSHAF_TOTAL_PAGES)
    return Promise.reject(new Error('That page is not part of the mushaf.'));
  let hit = memory.get(page);
  if (hit) { // LRU touch: re-insert as most-recently-used.
    memory.delete(page); memory.set(page, hit);
    return hit;
  }
  hit = loadMushafPageUncached(page, signal);
  hit.catch(() => memory.delete(page));
  memory.set(page, hit);
  while (memory.size > MAX_MEMORY_PAGES) {
    const oldest = memory.keys().next().value;
    if (oldest === undefined || oldest === page) break;
    memory.delete(oldest);
  }
  return hit;
}

async function loadMushafPageUncached(
  page: number, signal?: AbortSignal,
): Promise<LoadedMushafPage> {
  const g = globalThis as any;
  if (Platform.OS !== 'web' || typeof g.DOMParser === 'undefined')
    throw new Error('Printed-page artwork is a web-preview surface.');
  const res = await fetchCached(mushafSvgUrl(page), signal);
  if (!res.ok)
    throw new Error(`Page ${page} could not be loaded (${res.status}).`);

  const doc = new g.DOMParser().parseFromString(
    await res.text(), 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || String(svg.nodeName).toLowerCase() !== 'svg')
    throw new Error('The page artwork could not be read.');
  sanitize(svg);

  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('style', 'display:block;width:100%;height:100%');
  // Band fit on pages 3-604 (page box between the reserved
  // chrome bands, stretch capped); opening spread (1-2) exact
  // aspect, centred, large margins — never stretched/zoomed.
  svg.setAttribute('preserveAspectRatio',
    page <= 2 ? 'xMidYMid meet' : 'none');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Mushaf al-Madinah, page ${page}`);

  const ayahs = new Set<string>();
  svg.querySelectorAll('path.ayahPolygon').forEach((p: any) => {
    const s = p.getAttribute('surah'), a = p.getAttribute('ayah');
    if (s && a) ayahs.add(`${s}:${a}`);
    p.setAttribute('data-key', `${s}:${a}`);
    p.setAttribute('fill', '#C29A3B');
    p.setAttribute('fill-opacity', '0');
    p.setAttribute('style', 'cursor:pointer;pointer-events:all');
  });

  const raw = svg.getAttribute('viewBox')?.trim().split(/\s+/).map(Number) ?? [];
  const box: MushafBox = raw.length === 4 && raw.every(Number.isFinite)
    ? { x: raw[0], y: raw[1], w: raw[2], h: raw[3] }
    : { x: 0, y: 0, w: 345, h: 550 };
  svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);

  const markup = new g.XMLSerializer().serializeToString(svg);
  return { markup, box, ayahs };
}

/**
 * Crop the declared viewBox to the ink bounds (union of ayah polygons
 * and visible artwork, clamped to the declared box so off-page
 * decoration cannot widen it), padded by 2 units, so the artwork's
 * own whitespace never becomes page margin. The cropped ink then
 * fills the page box between the reserved bands
 * (preserveAspectRatio="none", stretch capped ~12%) on
 * pages 3-604. Pages 1-2 are never cropped (polygon bounds would
 * cut the surah band/first row): declared viewBox kept whole,
 * exact aspect ("xMidYMid meet") centred in large margins.
 * No line is cropped and ayah polygons scale with the artwork.
 * Returns the cropped ink box.
 * Safe to call after the SVG is in the document, and again after a
 * resize: the declared box is remembered on the element, so a
 * re-crop never clamps against an already-cropped viewBox.
 */
export function cropToInk(page: number, host: any): MushafBox | null {
  if (!host) return null;
  const svg = host.querySelector?.('svg');
  if (!svg) return null;
  if (!svg.dataset.declaredViewBox)
    svg.dataset.declaredViewBox = svg.getAttribute('viewBox') ?? '';
  const declared = (svg.dataset.declaredViewBox ?? '')
    .trim().split(/\s+/).map(Number);
  const box = declared.length === 4 && declared.every(Number.isFinite)
    ? { x: declared[0], y: declared[1], w: declared[2], h: declared[3] }
    : { x: 0, y: 0, w: 345, h: 550 };
  if (page <= 2) {
    // Opening spread: crop to the TRUE ink — surah band, Basmala,
    // ornate frame AND polygons — never polygons alone. The ayah
    // polygons start below the band (page 2 first polygon y=46.08),
    // so the old polygon-bounds crop amputated the first row
    // (Mohammed: page 2 first row missing). Artwork paths sit
    // under nested transforms, so each bbox is mapped into
    // viewBox coordinates via CTMs before union; plain getBBox()
    // would mix coordinate spaces. Exact aspect, large margins.
    let ix1 = Infinity, iy1 = Infinity, ix2 = -Infinity, iy2 = -Infinity;
    const svgCtm = svg.getCTM?.();
    const toViewBox = (el: any) => {
      const b = el.getBBox();
      const m = el.getCTM?.();
      if (!b || !b.width || !b.height) return;
      if (!m || !svgCtm || typeof DOMMatrix === 'undefined') {
        ix1 = Math.min(ix1, b.x); iy1 = Math.min(iy1, b.y);
        ix2 = Math.max(ix2, b.x + b.width);
        iy2 = Math.max(iy2, b.y + b.height);
        return;
      }
      const rel = new DOMMatrix(svgCtm).inverse()
        .multiply(new DOMMatrix(m));
      for (const [px, py] of [[b.x, b.y], [b.x + b.width, b.y],
          [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
        const q = new DOMPoint(px, py).matrixTransform(rel);
        ix1 = Math.min(ix1, q.x); iy1 = Math.min(iy1, q.y);
        ix2 = Math.max(ix2, q.x); iy2 = Math.max(iy2, q.y);
      }
    };
    svg.querySelectorAll('path, rect, circle, ellipse, polygon, text')
      .forEach((el: any) => { try { toViewBox(el); } catch { /* skip */ } });
    if (Number.isFinite(ix1) && ix2 > ix1 && iy2 > iy1) {
      const pad = 4;
      const cx1 = Math.max(box.x, ix1 - pad);
      const cy1 = Math.max(box.y, iy1 - pad);
      const cx2 = Math.min(box.x + box.w, ix2 + pad);
      const cy2 = Math.min(box.y + box.h, iy2 + pad);
      if (cx2 - cx1 > box.w * 0.3 && cy2 - cy1 > box.h * 0.2) {
        svg.setAttribute('viewBox',
          `${cx1} ${cy1} ${cx2 - cx1} ${cy2 - cy1}`);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        return { x: cx1, y: cy1, w: cx2 - cx1, h: cy2 - cy1 };
      }
    }
    // Fallback: declared box whole — complete, never clipped.
    svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    return box;
  }
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  const eat = (b: any) => {
    if (!b || !b.width || !b.height) return;
    x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y);
    x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height);
  };
  svg.querySelectorAll('path.ayahPolygon').forEach((el: any) => {
    try { eat(el.getBBox()); } catch { /* not laid out yet */ }
  });
  if (page > 2) {
    // Include surah bands / ornaments above the first polygon, but
    // ignore any single element spanning (nearly) the whole declared
    // box — that is a background plate, not ink.
    svg.querySelectorAll('path:not(.ayahPolygon), rect, circle, ellipse, polygon, text')
      .forEach((el: any) => {
        try {
          const b = el.getBBox();
          if (b.width >= box.w * 0.98 && b.height >= box.h * 0.98) return;
          eat(b);
        } catch { /* not laid out yet */ }
      });
  }
  if (!Number.isFinite(x1) || x2 <= x1 || y2 <= y1) return null;
  const pad = 2;
  const cx1 = Math.max(box.x, x1 - pad), cy1 = Math.max(box.y, y1 - pad);
  const cx2 = Math.min(box.x + box.w, x2 + pad);
  const cy2 = Math.min(box.y + box.h, y2 + pad);
  if (cx2 - cx1 < box.w * 0.5 || cy2 - cy1 < box.h * 0.3) return null;
  svg.setAttribute('viewBox', `${cx1} ${cy1} ${cx2 - cx1} ${cy2 - cy1}`);
  svg.setAttribute('preserveAspectRatio',
    page <= 2 ? 'xMidYMid meet' : 'none');
  return { x: cx1, y: cy1, w: cx2 - cx1, h: cy2 - cy1 };
}

/** Back-compat alias (opening spread crop is part of cropToInk). */
export function cropOpeningSpread(page: number, host: any): void {
  cropToInk(page, host);
}

/** Warm the cache for neighbouring pages without blocking the current one. */
export function prefetchMushafPage(page: number) {
  if (!Number.isInteger(page) || page < 1 || page > MUSHAF_TOTAL_PAGES) return;
  void loadMushafPage(page).catch(() => {});
}

export function prefetchAdjacentSvg(page: number) {
  prefetchMushafPage(page - 1);
  prefetchMushafPage(page + 1);
}
