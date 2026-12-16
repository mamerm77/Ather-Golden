/**
 * Pure parsers for real book providers (unit-tested, no RN imports).
 */
export type BookChapter = { id: string; title: string; count?: number };
export type BookEntry = {
  id: string; title: string; arabic?: string; text: string;
  source?: string; repeat?: number;
};

export const stripHtml = (s: string) => (s || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

/* ---------- pure parsers (unit-tested) ---------- */
export function parseTafsirSurah(j: any, surah: number): BookEntry[] {
  if (!Array.isArray(j)) throw new Error('Tafsir response is not a list');
  return j.filter((x) => x && typeof x.text === 'string' && x.text.trim())
    .map((x) => ({
      id: `${surah}:${x.ayah}`, title: `Ayah ${surah}:${x.ayah}`,
      text: stripHtml(x.text),
    }));
}
export function parseHadithBooks(j: any): BookChapter[] {
  const rows = Array.isArray(j?.data) ? j.data : null;
  if (!rows) throw new Error('Hadith books response missing data');
  return rows.map((b: any) => ({
    id: String(b.bookNumber),
    title: b.name?.en || b.name?.ar || `Book ${b.bookNumber}`,
    count: typeof b.hadithCount === 'number' ? b.hadithCount : undefined,
  }));
}
export function parseHadiths(j: any): BookEntry[] {
  const rows = Array.isArray(j?.data) ? j.data
    : Array.isArray(j?.data?.hadiths) ? j.data.hadiths : null;
  if (!rows) throw new Error('Hadith response missing data');
  return rows.map((h: any, i: number) => {
    const en = h.english ?? h.en ?? {};
    const ar = h.arabic ?? h.ar ?? {};
    const text = stripHtml(typeof en === 'string' ? en
      : en.text || en.body || h.text || '');
    const arabic = stripHtml(typeof ar === 'string' ? ar
      : ar.text || ar.body || '');
    const narrator = typeof en === 'object' ? en.narrator : undefined;
    return {
      id: String(h.hadithNumber ?? h.number ?? i + 1),
      title: `Hadith ${h.hadithNumber ?? h.number ?? i + 1}` +
        (narrator ? ` · ${stripHtml(narrator)}` : ''),
      arabic: arabic || undefined,
      text,
      source: h.grades?.length
        ? h.grades.map((g: any) => `${g.graded_by}: ${g.grade}`).join(' · ')
        : undefined,
    };
  }).filter((e: BookEntry) => e.text || e.arabic);
}
export function parseHisnChapters(j: any): BookChapter[] {
  if (!Array.isArray(j?.items)) throw new Error('Hisn chapters missing');
  return j.items.map((c: any) => ({
    id: String(c.id), title: `${c.number}. ${c.title}`,
    count: c.entryCount,
  }));
}
export function parseHisnEntries(j: any): BookEntry[] {
  const rows = Array.isArray(j?.items) ? j.items
    : Array.isArray(j) ? j : null;
  if (!rows) throw new Error('Hisn entries missing');
  return rows.map((e: any, i: number) => {
    const d = e.dua ?? e;
    return {
      id: String(e.id ?? i + 1),
      title: e.title || d.title || `Entry ${i + 1}`,
      arabic: d.arabic || d.ar || undefined,
      text: [d.transliteration, d.english || d.translation || d.en]
        .filter(Boolean).join('\n\n'),
      source: e.sourceReference || d.source || undefined,
      repeat: d.repeatCount ?? d.repeat ?? undefined,
    };
  }).filter((e: BookEntry) => e.arabic || e.text);
}
export function parseQuranWords(j: any, surah: number): BookEntry[] {
  if (!Array.isArray(j?.verses)) throw new Error('Words response missing');
  return j.verses.map((v: any) => ({
    id: v.verse_key || `${surah}:${v.verse_number}`,
    title: `Ayah ${v.verse_key || `${surah}:${v.verse_number}`}`,
    arabic: v.text_uthmani || undefined,
    text: (v.words || [])
      .filter((w: any) => w.char_type_name !== 'end')
      .map((w: any) => `${w.text_uthmani || w.text || ''} — ` +
        `${w.translation?.text || ''}` +
        (w.transliteration?.text ? ` (${w.transliteration.text})` : ''))
      .join('\n'),
  }));
}
export function searchEntries(entries: BookEntry[], q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((e) =>
    `${e.title} ${e.arabic || ''} ${e.text}`.toLowerCase().includes(needle));
}

