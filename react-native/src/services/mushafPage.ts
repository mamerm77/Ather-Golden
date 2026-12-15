/**
 * Mushaf page data — AlQuran Cloud page API (public, no key):
 *   GET https://api.alquran.cloud/v1/page/{1..604}/quran-uthmani
 * Returns the exact ayahs of that Madinah-layout page with juz /
 * hizbQuarter / surah metadata. Text rendering only: no page-image CDN
 * is integrated (sources unverified); licensed page images plug into the
 * native app later. Source is labelled in the reader toolbar.
 */
export type PageAyah = {
  number: number;          // global ayah number 1..6236
  numberInSurah: number;
  text: string;            // Uthmani text, Basmala prefix stripped (see below)
  juz: number;
  hizbQuarter: number;     // 1..240
  surah: { number: number; englishName: string; numberOfAyahs: number };
};
export type MushafPageData = { page: number; ayahs: PageAyah[] };

/** Diacritic-insensitive Basmala detection (mark order varies by source). */
const stripMarks = (t: string) => t.replace(/[ً-ٰٓ]/g, '');
const BASMALA_PLAIN = 'بسم ٱلله ٱلرحمن ٱلرحيم';
const cache = new Map<number, Promise<MushafPageData>>();

export function fetchMushafPage(page: number): Promise<MushafPageData> {
  const p = Math.min(604, Math.max(1, Math.round(page)));
  let hit = cache.get(p);
  if (!hit) {
    hit = fetch(`https://api.alquran.cloud/v1/page/${p}/quran-uthmani`)
      .then((r) => {
        if (!r.ok) throw new Error(`page ${p}: HTTP ${r.status}`);
        return r.json();
      })
      .then((j) => ({
        page: p,
        ayahs: (j.data.ayahs as any[]).map((a) => {
          let text = String(a.text).replace(/^﻿/, '');
          // The edition prepends the Basmala to ayah 1 of every surah
          // except Al-Fatihah (where it IS ayah 1) and At-Tawba (none).
          // Strip it: the reader draws its own Basmala line under the
          // surah band, exactly like the printed page.
          if (a.numberInSurah === 1 && a.surah.number !== 1 &&
              stripMarks(text).startsWith(BASMALA_PLAIN)) {
            text = text.replace(/^\S+ \S+ \S+ \S+ /, '');
          }
          return {
            number: a.number,
            numberInSurah: a.numberInSurah,
            text,
            juz: a.juz,
            hizbQuarter: a.hizbQuarter,
            surah: {
              number: a.surah.number,
              englishName: a.surah.englishName,
              numberOfAyahs: a.surah.numberOfAyahs,
            },
          } as PageAyah;
        }),
      }));
    // Never cache a failure — a swipe away and back retries.
    hit.catch(() => cache.delete(p));
    cache.set(p, hit);
  }
  return hit;
}

/** Warm the cache for the neighbouring pages so turns feel instant. */
export function preloadAdjacent(page: number) {
  if (page > 1) fetchMushafPage(page - 1).catch(() => {});
  if (page < 604) fetchMushafPage(page + 1).catch(() => {});
}

export async function fetchAyahText(globalNumber: number, edition: string) {
  const r = await fetch(
    `https://api.alquran.cloud/v1/ayah/${globalNumber}/${edition}`);
  if (!r.ok) throw new Error(`ayah ${globalNumber}: HTTP ${r.status}`);
  const j = await r.json();
  return String(j.data.text);
}

/** Per-ayah recitation audio (same source the surah reader already uses). */
export const ayahAudioUrl = (globalNumber: number) =>
  `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalNumber}.mp3`;
