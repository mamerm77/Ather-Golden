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
      if (res.ok) await cache.put(url, res.clone());
      return res;
    } catch {
      // Private mode or storage blocked: fall through to the network.
    }
  }
  return fetch(url, { signal });
}

/** Remove anything executable before the SVG is put into the page. */
function sanitize(root: any) {
  root.querySelectorAll('script, foreignObject, iframe, image, use')
    .forEach((n: any) => n.remove());
  const walk = (el: any) => {
    for (const attr of [...el.attributes]) {
      if (/^on/i.test(attr.name)) el.removeAttribute(attr.name);
      if ((attr.name === 'href' || attr.name === 'xlink:href') &&
          /^\s*(javascript|data:text\/html)/i.test(attr.value)) {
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
 * call `cropOpeningSpread`, which needs the element to be laid out.
 * Rejects on native (no DOMParser / inline SVG in this preview) so the
 * reader shows its labelled KFGQPC text fallback instead.
 */
export function loadMushafPage(
  page: number, signal?: AbortSignal,
): Promise<LoadedMushafPage> {
  if (!Number.isInteger(page) || page < 1 || page > MUSHAF_TOTAL_PAGES)
    return Promise.reject(new Error('That page is not part of the mushaf.'));
  let hit = memory.get(page);
  if (!hit) {
    hit = loadMushafPageUncached(page, signal);
    hit.catch(() => memory.delete(page));
    memory.set(page, hit);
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
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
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
 * The ornate opening spread (pages 1–2) only fills part of its declared
 * box, so crop it to the ink. Safe to call after the SVG is in the
 * document; other pages are returned unchanged. (Ported from Tayiba's
 * measureMushafPage / unionOfAyahBoxes.)
 */
export function cropOpeningSpread(page: number, host: any): void {
  if (page > 2 || !host) return;
  const svg = host.querySelector?.('svg');
  if (!svg) return;
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  svg.querySelectorAll('path.ayahPolygon').forEach((p: any) => {
    try {
      const b = p.getBBox();
      if (!b.width || !b.height) return;
      x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y);
      x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height);
    } catch {
      // Not laid out yet.
    }
  });
  if (!Number.isFinite(x1) || x2 <= x1) return;
  const pad = 6;
  svg.setAttribute('viewBox',
    `${x1 - pad} ${y1 - pad} ${x2 - x1 + pad * 2} ${y2 - y1 + pad * 2}`);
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
