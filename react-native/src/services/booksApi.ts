/**
 * Real book data layer (2026-12-16). Fetches full real text at
 * runtime from public sources, caches on device (AsyncStorage),
 * never simulates: a failed fetch is an honest error, and cached
 * copies are labelled with their fetch date.
 * Providers: spa5k/tafsir_api CDN, islamic.app hadith API,
 * OpenDua Hisn dataset, Quran.com word-by-word, AlQuran Cloud.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchJson } from './api';
import type { BookData } from '../data/booksRealData';

export type { BookChapter, BookEntry } from '../data/booksParsers';
import {
  parseTafsirSurah, parseHadithBooks, parseHadiths, parseHisnChapters,
  parseHisnEntries, parseQuranWords,
  type BookChapter, type BookEntry,
} from '../data/booksParsers';
export { stripHtml, searchEntries } from '../data/booksParsers';

/* ---------- fetch + on-device cache ---------- */
const CACHE_PREFIX = 'booksRealCacheV1:';
export type Cached<T> = { data: T; fetchedAt: string; fromCache: boolean };

async function cachedJson(url: string): Promise<Cached<any>> {
  const key = CACHE_PREFIX + url;
  try {
    const data = await fetchJson(url, 20000);
    const fetchedAt = new Date().toISOString();
    AsyncStorage.setItem(key, JSON.stringify({ data, fetchedAt }))
      .catch(() => {});
    return { data, fetchedAt, fromCache: false };
  } catch (err) {
    const raw = await AsyncStorage.getItem(key).catch(() => null);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { data: parsed.data, fetchedAt: parsed.fetchedAt,
        fromCache: true };
    }
    throw err;
  }
}

export const tafsirUrl = (slug: string, surah: number) =>
  `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1/tafsir/${slug}/${surah}.json`;
export const hadithBooksUrl = (slug: string) =>
  `https://api.islamic.app/v1/hadith/collections/${slug}/books`;
export const hadithsUrl = (slug: string, book: string, limit = 50) =>
  `https://api.islamic.app/v1/hadith/collections/${slug}/books/` +
  `${encodeURIComponent(book)}/hadiths?limit=${limit}`;
export const hisnChaptersUrl =
  'https://api.opendua.org/v2/collections/hisn-al-muslim/chapters';
export const hisnEntriesUrl = (chapterId: string) =>
  'https://api.opendua.org/v2/collections/hisn-al-muslim/chapters/' +
  `${encodeURIComponent(chapterId)}/entries`;
export const wordsUrl = (surah: number) =>
  `https://api.quran.com/api/v4/verses/by_chapter/${surah}` +
  '?words=true&word_fields=text_uthmani&fields=text_uthmani&per_page=300';

/** Chapters for a real-api book (surahs, hadith books, hisn chapters). */
export async function fetchChapters(
  data: BookData, surahNames: string[],
): Promise<Cached<BookChapter[]>> {
  if (data.provider === 'spa5k-tafsir' ||
      data.provider === 'quran-com-words') {
    return { fromCache: false, fetchedAt: new Date().toISOString(),
      data: surahNames.map((name, i) => ({
        id: String(i + 1), title: `${i + 1}. ${name}` })) };
  }
  if (data.provider === 'islamic-app-hadith' && data.slug) {
    const r = await cachedJson(hadithBooksUrl(data.slug));
    return { ...r, data: parseHadithBooks(r.data) };
  }
  if (data.provider === 'opendua-hisn') {
    const r = await cachedJson(hisnChaptersUrl);
    const chapters = parseHisnChapters(r.data);
    return { ...r, data: data.chapter
      ? chapters.filter((c) => c.title.startsWith(`${data.chapter}. `))
      : chapters };
  }
  throw new Error('This book has no chapter API');
}

/** Entries inside one chapter of a real-api book. */
export async function fetchEntries(
  data: BookData, chapterId: string,
): Promise<Cached<BookEntry[]>> {
  if (data.provider === 'spa5k-tafsir' && data.slug) {
    const surah = Number(chapterId);
    const r = await cachedJson(tafsirUrl(data.slug, surah));
    return { ...r, data: parseTafsirSurah(r.data, surah) };
  }
  if (data.provider === 'quran-com-words') {
    const surah = Number(chapterId);
    const r = await cachedJson(wordsUrl(surah));
    return { ...r, data: parseQuranWords(r.data, surah) };
  }
  if (data.provider === 'islamic-app-hadith' && data.slug) {
    const r = await cachedJson(hadithsUrl(data.slug, chapterId));
    return { ...r, data: parseHadiths(r.data) };
  }
  if (data.provider === 'opendua-hisn') {
    const r = await cachedJson(hisnEntriesUrl(chapterId));
    // Entry summaries may omit full text; resolve each entry fully.
    const summaries = parseHisnEntries(r.data);
    const needsFull = summaries.some((e) => !e.arabic && !e.text);
    if (!needsFull) return { ...r, data: summaries };
    const full = await Promise.all(summaries.map(async (e) => {
      try {
        const one = await cachedJson(
          `https://api.opendua.org/v2/entries/${encodeURIComponent(e.id)}`);
        return parseHisnEntries([one.data])[0] || e;
      } catch { return e; }
    }));
    return { ...r, data: full.filter((e) => e.arabic || e.text) };
  }
  throw new Error('This book has no entry API');
}
