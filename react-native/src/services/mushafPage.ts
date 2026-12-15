/**
 * Mushaf page data — Quran Foundation QPC Hafs text (paired with the
 * KFGQPC Uthmanic Hafs font; its marks/joins are encoded for that face):
 *   GET https://api.quran.com/api/v4/verses/by_page/{1..604}?fields=text_qpc_hafs
 * Fallback: AlQuran Cloud quran-uthmani page API.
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

async function fetchQpcPage(p: number): Promise<MushafPageData> {
  const r = await fetch(
    `https://api.quran.com/api/v4/verses/by_page/${p}` +
    `?fields=text_qpc_hafs&per_page=50`);
  if (!r.ok) throw new Error(`page ${p}: HTTP ${r.status}`);
  const j = await r.json();
  const verses = j.verses as any[];
  if (!verses?.length) throw new Error(`page ${p}: empty`);
  return {
    page: p,
    ayahs: verses.map((v) => {
      const [surahN, ayahN] = String(v.verse_key).split(':').map(Number);
      // QPC text ends with the Arabic-Indic ayah number; the reader
      // draws its own ornate gold marker, so strip the plain numeral.
      let text = String(v.text_qpc_hafs).replace(/\s*[٠-٩]+\s*$/, '').trim();
      if (ayahN === 1 && surahN !== 1 && surahN !== 9 &&
          stripMarks(text).startsWith(BASMALA_PLAIN)) {
        text = text.replace(/^\S+ \S+ \S+ \S+ /, '');
      }
      return {
        number: v.id, numberInSurah: ayahN, text,
        juz: v.juz_number, hizbQuarter: v.rub_el_hizb_number,
        surah: { number: surahN, englishName: '', numberOfAyahs: 0 },
      } as PageAyah;
    }),
  };
}

async function fetchFallbackPage(p: number): Promise<MushafPageData> {
  const r = await fetch(`https://api.alquran.cloud/v1/page/${p}/quran-uthmani`);
  if (!r.ok) throw new Error(`page ${p}: HTTP ${r.status}`);
  const j = await r.json();
  return {
    page: p,
    ayahs: (j.data.ayahs as any[]).map((a) => {
      let text = String(a.text).replace(/^\uFEFF/, '');
      if (a.numberInSurah === 1 && a.surah.number !== 1 &&
          stripMarks(text).startsWith(BASMALA_PLAIN)) {
        text = text.replace(/^\S+ \S+ \S+ \S+ /, '');
      }
      return {
        number: a.number, numberInSurah: a.numberInSurah, text,
        juz: a.juz, hizbQuarter: a.hizbQuarter,
        surah: { number: a.surah.number,
          englishName: a.surah.englishName,
          numberOfAyahs: a.surah.numberOfAyahs },
      } as PageAyah;
    }),
  };
}

export function fetchMushafPage(page: number): Promise<MushafPageData> {
  const p = Math.min(604, Math.max(1, Math.round(page)));
  let hit = cache.get(p);
  if (!hit) {
    hit = fetchQpcPage(p).catch(() => fetchFallbackPage(p));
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
