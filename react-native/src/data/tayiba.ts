/**
 * Quran Tayiba data catalogs, merged into the preview (source:
 * quran-tayiba-export-2026-12-13/src/data/*.json, copied verbatim into
 * ./tayiba/). These drive the themes list, translation/tafsir pickers,
 * 99 Names (Arabic + transliteration + meaning), Quranic duas by topic
 * and the reciter catalogue.
 */
import themesJson from './tayiba/themes.json';
import translationsJson from './tayiba/translations.json';
import tafsirsJson from './tayiba/tafsirs.json';
import namesJson from './tayiba/names.json';
import duasJson from './tayiba/duas.json';
import recitersJson from './tayiba/reciters.json';

export type TayibaTheme = {
  id: string; label: string; dark: boolean;
  bg: string; text: string; accent: string; border: string;
};
export type TayibaTranslation = {
  id: string; language: string; author: string;
  direction: 'ltr' | 'rtl'; lang: string;
};
export type TayibaTafsir = {
  id: string; nameAr: string; name: string; about: string;
};
export type TayibaName = { n: number; ar: string; tr: string; en: string;
  /** D11 provenance, carried on every row. */
  source: string };
export type TayibaDua = { topic: string; title: string; ref: string };
export type TayibaReciter = {
  id: string; name: string; style: string; bitrate: number;
};

/** 25 Tayiba themes; the picker adds "System" as the 26th choice. */
export const TAYIBA_THEMES = themesJson as TayibaTheme[];
export const TAYIBA_TRANSLATIONS = translationsJson as TayibaTranslation[];
export const TAYIBA_TAFSIRS = tafsirsJson as TayibaTafsir[];
/** D11: provenance for the Names catalogue (see NAMES_SOURCE in
 *  content.ts). Glosses are short original wording; expanded sourced
 *  explanations remain licence/attribution-pending. */
export const TAYIBA_NAMES_SOURCE =
  'Traditional 99-name enumeration (Al-Bukhari 2736 · Muslim 2677); ' +
  'short glosses original to this preview; expanded sourced ' +
  'explanations licence-pending.';
export const TAYIBA_NAMES: TayibaName[] = (namesJson as
  { n: number; ar: string; tr: string; en: string }[])
  .map((n) => ({ ...n, source: TAYIBA_NAMES_SOURCE }));
export const TAYIBA_DUAS = duasJson as TayibaDua[];
export const TAYIBA_RECITERS = recitersJson as TayibaReciter[];

/** City coordinates for Nearby / prayer defaults (Dubai first). */
export const TAYIBA_CITIES: { name: string; lat: number; lng: number }[] = [
  { name: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { name: 'Abu Dhabi', lat: 24.4539, lng: 54.3773 },
  { name: 'Sharjah', lat: 25.3463, lng: 55.4209 },
  { name: 'Makkah', lat: 21.4225, lng: 39.8262 },
  { name: 'Madinah', lat: 24.4672, lng: 39.6111 },
  { name: 'Riyadh', lat: 24.7136, lng: 46.6753 },
  { name: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
];
