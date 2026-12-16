/**
 * Real-data descriptors for every one of the 79 library books
 * (Mohammed, 2026-12-16: "most books are simulated not real — go for
 * every one and add the real book data; deep search sources").
 *
 * Status is honest and never simulated:
 *  - 'real-api': full real text streams at runtime from the named
 *    public source (fetched + cached on device, attributed in UI).
 *  - 'real-inapp': real content already built in the app (editor
 *    lessons/tools over real Quran/hadith data), opens its screen.
 *  - 'licence-pending': no lawful machine-readable source found in
 *    deep search yet — the book opens a source link-out (Shamela /
 *    OpenITI / publisher) and is labelled licence-pending. Its text
 *    is NEVER invented, sampled or simulated.
 */
export type BookDataStatus = 'real-api' | 'real-inapp' | 'licence-pending';
export type BookProvider =
  | 'spa5k-tafsir' | 'islamic-app-hadith' | 'opendua-hisn'
  | 'quran-com-words' | 'alquran-cloud' | 'in-app' | 'link-out';

export type BookData = {
  status: BookDataStatus;
  provider: BookProvider;
  /** provider slug/id: tafsir edition, hadith collection, hisn chapter… */
  slug?: string;
  /** hisn chapter number filter (OpenDua), when scoped */
  chapter?: number;
  sourceName: string;
  sourceUrl: string;
  licence: string;
  coverage: string;
};

const spa5k = (slug: string, coverage: string): BookData => ({
  status: 'real-api', provider: 'spa5k-tafsir', slug,
  sourceName: 'spa5k/tafsir_api (Quran.com / QUL / altafsir.com texts)',
  sourceUrl: 'https://github.com/spa5k/tafsir_api',
  licence: 'Classical text public domain; dataset MIT-packaged. ' +
    'Modern editions: rights stay with publisher — verify before release.',
  coverage,
});
const hadith = (slug: string, coverage: string): BookData => ({
  status: 'real-api', provider: 'islamic-app-hadith', slug,
  sourceName: 'islamic.app API (sunnah.com mirror, keyless)',
  sourceUrl: 'https://docs.islamic.app/api-reference/hadith-collections',
  licence: 'Classical collection public domain; English translation ' +
    'rights stay with its translators/publisher — verify before release.',
  coverage,
});
const hisn = (coverage: string, chapter?: number): BookData => ({
  status: 'real-api', provider: 'opendua-hisn', chapter,
  slug: 'hisn-al-muslim',
  sourceName: 'OpenDua dataset (Hisn al-Muslim)',
  sourceUrl: 'https://opendua.hdfund.org/developers/',
  licence: 'CC BY 4.0 (OpenDua English/transliteration/structure); ' +
    'credit Hisn al-Muslim + OpenDua.',
  coverage,
});
const words = (coverage: string): BookData => ({
  status: 'real-api', provider: 'quran-com-words',
  sourceName: 'Quran.com API v4 (word-by-word)',
  sourceUrl: 'https://api-docs.quran.com/',
  licence: 'Quran text public; word glosses via Quran.com — ' +
    'verify terms before release.',
  coverage,
});
const inApp = (coverage: string): BookData => ({
  status: 'real-inapp', provider: 'in-app',
  sourceName: 'Quran Tayiba editors (original lessons/tools)',
  sourceUrl: 'https://ather-golden.vercel.app',
  licence: 'Original app content.',
  coverage,
});
const pending = (sourceName: string, sourceUrl: string,
  coverage: string): BookData => ({
  status: 'licence-pending', provider: 'link-out',
  sourceName, sourceUrl,
  licence: 'No lawful machine-readable source verified yet — ' +
    'link-out only, text not bundled or simulated.',
  coverage,
});
const shamela = (q: string) =>
  `https://shamela.ws/search?q=${encodeURIComponent(q)}`;
const openiti = 'https://kitab-project.org/data/download';

export const BOOK_DATA: Record<string, BookData> = {
  // ---- Tafsir (12): 9 stream full text, 3 licence-pending ----
  'tafsir-1': spa5k('ar-tafsir-muyassar', 'All 114 surahs, ayah-by-ayah (Arabic)'),
  'tafsir-2': spa5k('en-al-jalalayn', 'All 114 surahs, ayah-by-ayah (English; Arabic via AlQuran Cloud ar.jalalayn)'),
  'tafsir-3': spa5k('ar-tafsir-al-baghawi', 'All 114 surahs, ayah-by-ayah (Arabic)'),
  'tafsir-4': spa5k('en-tafisr-ibn-kathir', 'All 114 surahs, ayah-by-ayah (English abridged; Arabic ar-tafsir-ibn-kathir)'),
  'tafsir-5': spa5k('ar-tafseer-al-saddi', 'All 114 surahs, ayah-by-ayah (Arabic)'),
  'tafsir-6': spa5k('ar-tafsir-al-tabari', 'All 114 surahs, ayah-by-ayah (Arabic)'),
  'tafsir-7': spa5k('ar-tafseer-al-qurtubi', 'All 114 surahs, ayah-by-ayah (Arabic)'),
  'tafsir-8': spa5k('tafsir-al-baydawi', 'All 114 surahs, ayah-by-ayah (Arabic, QUL export)'),
  'tafsir-9': spa5k('tafsir-al-nasafi', 'All 114 surahs, ayah-by-ayah (Arabic, QUL export)'),
  'tafsir-10': pending('al-Maktaba al-Shamela / OpenITI', shamela('الكشاف الزمخشري'),
    'Classical text exists in Shamela/OpenITI corpus; no verse-aligned API verified — link-out.'),
  'tafsir-11': pending('al-Maktaba al-Shamela', shamela('التحرير والتنوير ابن عاشور'),
    '20th-century work; no licensed digital edition verified — link-out.'),
  'tafsir-12': pending('al-Maktaba al-Shamela', shamela('تفسير المنار'),
    'Modern work; no licensed digital edition verified — link-out.'),

  // ---- Hadith (12): all 12 stream full collections ----
  'hadith-1': hadith('bukhari', '7,563 hadith, 97 books, Arabic + English'),
  'hadith-2': hadith('muslim', '7,500 hadith, Arabic + English'),
  'hadith-3': hadith('abudawud', '5,274 hadith, Arabic + English'),
  'hadith-4': hadith('tirmidhi', '3,956 hadith, Arabic + English'),
  'hadith-5': hadith('nasai', "5,761 hadith, Arabic + English"),
  'hadith-6': hadith('ibnmajah', '4,341 hadith, Arabic + English'),
  'hadith-7': hadith('malik', '1,851 hadith, Arabic + English'),
  'hadith-8': hadith('ahmad', '1,998 hadith in this mirror (selection of the Musnad), Arabic + English'),
  'hadith-9': hadith('riyadussalihin', '1,896 hadith, 19 books, Arabic + English'),
  'hadith-10': hadith('forty', "An-Nawawi's Forty (book 1 of the Forty collections), Arabic + English"),
  'hadith-11': hadith('bulugh', '1,658 hadith, Arabic + English'),
  'hadith-12': hadith('adab', '1,322 hadith, Arabic + English'),

  // ---- Causes of revelation (6) ----
  'causes-1': spa5k('en-asbab-al-nuzul-by-al-wahidi',
    'All 114 surahs, ayah-by-ayah (English, altafsir.com text)'),
  'causes-2': pending('al-Maktaba al-Shamela / OpenITI', shamela('لباب النقول السيوطي'),
    'Classical text in Shamela/OpenITI; no verse-aligned API verified — link-out.'),
  'causes-3': pending('al-Maktaba al-Shamela', shamela('العجاب في بيان الأسباب ابن حجر'),
    'Classical text in Shamela; no verse-aligned API verified — link-out.'),
  'causes-4': inApp('Editor index over the real Asbab an-Nuzul stream + surah metadata'),
  'causes-5': inApp('Editor timeline from real surah revelation metadata (Quran.com chapters)'),
  'causes-6': inApp('Editor cards from real surah metadata + Asbab stream'),

  // ---- Meanings (8) ----
  'meanings-1': pending('al-Maktaba al-Shamela / OpenITI', shamela('مفردات ألفاظ القرآن الراغب'),
    'Classical dictionary in Shamela/OpenITI; no structured API verified — link-out.'),
  'meanings-2': pending('al-Maktaba al-Shamela / OpenITI', shamela('لسان العرب ابن منظور'),
    'Classical dictionary in Shamela/OpenITI; no structured API verified — link-out.'),
  'meanings-3': words('Real word-by-word index: every word of every ayah, gloss + transliteration, searchable'),
  'meanings-4': pending('al-Maktaba al-Shamela / OpenITI', shamela('غريب القرآن ابن قتيبة'),
    'Classical text in Shamela/OpenITI; no structured API verified — link-out.'),
  'meanings-5': pending('al-Maktaba al-Shamela', shamela('نزهة الأعين النواظر ابن الجوزي'),
    'Classical text in Shamela; no structured API verified — link-out.'),
  'meanings-6': inApp('Editor theme index over real ayah search (AlQuran Cloud)'),
  'meanings-7': inApp('Editor index of names/places with real ayah references'),
  'meanings-8': inApp('Editor collection with real ayah references + streamed text'),

  // ---- Grammar (7) ----
  'grammar-1': pending('al-Maktaba al-Shamela / OpenITI', shamela('إعراب القرآن النحاس'),
    'Classical text in Shamela/OpenITI; no verse-aligned API verified — link-out.'),
  'grammar-2': pending('al-Maktaba al-Shamela', shamela('البحر المحيط أبو حيان'),
    'Classical text in Shamela; selections not licensed as data — link-out.'),
  'grammar-3': inApp('Original worked i\'rab of 1:1 over real word data'),
  'grammar-4': words('Real sentence patterns from Quran.com word data, surah by surah'),
  'grammar-5': inApp('Original primer with real ayah examples'),
  'grammar-6': words('Real particles in context from Quran.com word data'),
  'grammar-7': words('Real pronouns/suffixes in context from Quran.com word data'),

  // ---- Morphology (6) ----
  'morphology-1': inApp('Original sarf lessons with real ayah examples'),
  'morphology-2': inApp('Original verb-form tables with real ayah examples'),
  'morphology-3': words('Root explorer over real word-by-word data (Quranic Arabic Corpus is the scholarly source; link in reader)'),
  'morphology-4': pending('al-Maktaba al-Shamela', shamela('شذا العرف في فن الصرف'),
    'Modern textbook; no licensed digital edition verified — link-out.'),
  'morphology-5': pending('al-Maktaba al-Shamela / OpenITI', shamela('الممتع في التصريف ابن عصفور'),
    'Classical text in Shamela/OpenITI; no structured API verified — link-out.'),
  'morphology-6': inApp('Original primer with real ayah examples'),

  // ---- Balaghah (6) ----
  'balaghah-1': pending('al-Maktaba al-Shamela / OpenITI', shamela('دلائل الإعجاز الجرجاني'),
    'Classical text in Shamela/OpenITI; no structured API verified — link-out.'),
  'balaghah-2': pending('al-Maktaba al-Shamela / OpenITI', shamela('أسرار البلاغة الجرجاني'),
    'Classical text in Shamela/OpenITI; no structured API verified — link-out.'),
  'balaghah-3': pending('al-Maktaba al-Shamela / OpenITI', shamela('الكشاف الزمخشري'),
    'Same Kashshaf gap as tafsir-10 — link-out, never simulated.'),
  'balaghah-4': inApp('Original rhetoric walk-through of Al-Fatihah, real ayahs'),
  'balaghah-5': inApp('Editor collection of oath ayahs, real streamed text'),
  'balaghah-6': inApp('Editor study over real repeated passages'),

  // ---- Dua & adhkar (8) ----
  'dua-1': hisn('Complete: 132 chapters, 267 entries, Arabic + transliteration + English + source + repeat count'),
  'dua-2': pending('al-Maktaba al-Shamela / OpenITI', shamela('الأذكار النووي'),
    'Classical text in Shamela/OpenITI; Hisn stream covers daily adhkar meanwhile — link-out.'),
  'dua-3': { status: 'real-api', provider: 'alquran-cloud',
    sourceName: 'AlQuran Cloud (Uthmani text + Saheeh International)',
    sourceUrl: 'https://alquran.cloud/api',
    licence: 'Quran text public; translation rights with publisher — verify before release.',
    coverage: '40 distinct Rabbana ayahs, real Arabic + translation streamed by reference' },
  'dua-4': { status: 'real-api', provider: 'alquran-cloud',
    sourceName: 'AlQuran Cloud (Uthmani text + Saheeh International)',
    sourceUrl: 'https://alquran.cloud/api',
    licence: 'Quran text public; translation rights with publisher — verify before release.',
    coverage: '33 Quranic duas by topic, real streamed text by reference' },
  'dua-5': hisn('Daily wird from the complete Hisn stream (132 chapters)'),
  'dua-6': hisn('Chapter 25: what to say after completing the prayer (8 entries)', 25),
  'dua-7': hisn('Chapter 27: morning and evening remembrances (24 entries)', 27),
  'dua-8': hisn('Chapter 28: what to say before sleeping (13 entries)', 28),

  // ---- Seerah (6) ----
  'seerah-1': pending('Darussalam (publisher)', 'https://darussalam.com/',
    'Copyrighted modern work (Mubarakpuri, d. 2006); no licensed digital edition — link-out.'),
  'seerah-2': pending('al-Maktaba al-Shamela / OpenITI', shamela('سيرة ابن هشام'),
    'Classical text in Shamela/OpenITI; no chapter API verified — link-out.'),
  'seerah-3': hadith('shamail', "397 hadith, Arabic + English"),
  'seerah-4': inApp('Editor timeline with sourced events'),
  'seerah-5': inApp('Editor prophet profiles with real ayah references'),
  'seerah-6': inApp('Editor short biographies with sources'),

  // ---- Foundations & kids (8): original real lessons ----
  'foundations-1': inApp('Original foundations curriculum in app'),
  'foundations-2': inApp('Original step-by-step prayer lesson in app'),
  'foundations-3': inApp('Six Kalimas with Arabic + meaning in app'),
  'foundations-4': inApp('17 Qaida lessons in app'),
  'foundations-5': inApp('10 kids worlds, listen + choose lessons in app'),
  'foundations-6': inApp('Ramadan companion: countdown, trackers, khatmah in app'),
  'foundations-7': inApp('Zakat guide + calculator in app'),
  'foundations-8': inApp('Hajj/Umrah orientation + Hisn hajj chapters stream'),
};

export const bookData = (id: string): BookData | undefined => BOOK_DATA[id];
export const STATUS_LABEL: Record<BookDataStatus, string> = {
  'real-api': 'Real book · streams full text',
  'real-inapp': 'Real content · in app',
  'licence-pending': 'Licence pending · source link-out',
};
export const realDataCounts = () => {
  const all = Object.values(BOOK_DATA);
  return {
    total: all.length,
    realApi: all.filter((b) => b.status === 'real-api').length,
    realInApp: all.filter((b) => b.status === 'real-inapp').length,
    licencePending: all.filter((b) => b.status === 'licence-pending').length,
  };
};
export { openiti as OPENITI_URL };
