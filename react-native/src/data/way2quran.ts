/** Way2Quran downloadable Mushaf catalogue (51 copies).
 * Source: https://way2quran.com/en/download-mushaf (fetched 2026-12-16).
 * PDFs are NOT rehosted: download/read link out to media.way2quran.com.
 * Sizes HEAD-verified 2026-12-16 (all 200 application/pdf, ranges). */
export type W2QCategory = 'mushaf' | 'qiraat' | 'translation';
export interface W2QMushaf { id: string; title: string; arabic: string;
  category: W2QCategory; url: string; bytes: number }
export const W2Q_SOURCE = 'https://way2quran.com/en/download-mushaf';
export const WAY2QURAN_MUSHAFS: W2QMushaf[] = [
  { id: "w2q-madina-mushaf", title: "Madina Mushaf", arabic: "مصحف المدينة المنورة", category: "mushaf", bytes: 134126939, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9.pdf" },
  { id: "w2q-tajweed-quran", title: "Tajweed Quran", arabic: "مصحف التجويد", category: "mushaf", bytes: 201651504, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%AA%D8%AC%D9%88%D9%8A%D8%AF.pdf" },
  { id: "w2q-qatar-mushaf", title: "Qatar Mushaf", arabic: "مصحف دولة قطر", category: "mushaf", bytes: 251441752, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%AF%D9%88%D9%84%D8%A9-%D9%82%D8%B7%D8%B1.pdf" },
  { id: "w2q-kuwait-mushaf", title: "Kuwait Mushaf", arabic: "مصحف دولة الكويت", category: "mushaf", bytes: 399401194, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%AF%D9%88%D9%84%D8%A9-%D8%A7%D9%84%D9%83%D9%88%D9%8A%D8%AA.pdf" },
  { id: "w2q-holy-quran-warsh-an-nafi-azraq-path", title: "Holy Quran — Warsh an Nafi (Azraq path)", arabic: "", category: "qiraat", bytes: 234021291, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D9%88%D8%B1%D8%B4-%D8%B9%D9%86-%D9%86%D8%A7%D9%81%D8%B9.pdf" },
  { id: "w2q-holy-quran-shu-bah-an-asim", title: "Holy Quran — Shu'bah an Asim", arabic: "", category: "qiraat", bytes: 162525663, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%B4%D8%B9%D8%A8%D8%A9-%D8%B9%D9%86-%D8%B9%D8%A7%D8%B5%D9%85.pdf" },
  { id: "w2q-juz-tabarak", title: "Juz' Tabarak", arabic: "جزء تبارك", category: "mushaf", bytes: 14190666, url: "https://media.way2quran.com/quran-pdf/%D8%AC%D8%B2%D8%A1-%D8%AA%D8%A8%D8%A7%D8%B1%D9%83.pdf" },
  { id: "w2q-holy-quran-qalun-an-nafi-tajweed-edition", title: "Holy Quran — Qalun an Nafi (tajweed edition)", arabic: "", category: "qiraat", bytes: 142067952, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D9%82%D8%A7%D9%84%D9%88%D9%86-%D8%B9%D9%86-%D9%86%D8%A7%D9%81%D8%B9.pdf" },
  { id: "w2q-holy-quran-al-susi-an-abi-amr", title: "Holy Quran — al-Susi an Abi Amr", arabic: "", category: "qiraat", bytes: 212834876, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%B3%D9%88%D8%B3%D9%8A-%D8%B9%D9%86-%D8%A3%D8%A8%D9%8A-%D8%B9%D9%85%D8%B1%D9%88.pdf" },
  { id: "w2q-shamarly-mushaf", title: "Shamarly Mushaf", arabic: "مصحف الشمرلي", category: "mushaf", bytes: 97351067, url: "https://media.way2quran.com/mushaf/pdf/shamarly-mushaf.pdf" },
  { id: "w2q-quran-in-indonesian-bahasa-indonesia", title: "Quran in Indonesian (Bahasa Indonesia)", arabic: "", category: "translation", bytes: 584354142, url: "https://media.way2quran.com/quran-pdf/indonesian.pdf" },
  { id: "w2q-quran-in-english-english", title: "Quran in English (English)", arabic: "", category: "translation", bytes: 2668146, url: "https://media.way2quran.com/quran-pdf/english.pdf" },
  { id: "w2q-juz-qad-samia", title: "Juz' Qad Samia", arabic: "جزء قد سمع", category: "mushaf", bytes: 12807428, url: "https://media.way2quran.com/quran-pdf/%D8%AC%D8%B2%D8%A1-%D9%82%D8%AF-%D8%B3%D9%85%D8%B9.pdf" },
  { id: "w2q-holy-quran-al-bazzi-an-ibn-kathir", title: "Holy Quran — al-Bazzi an Ibn Kathir", arabic: "", category: "qiraat", bytes: 100324844, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81-%D8%A7%D9%84%D8%A8%D8%B2%D9%8A-%D8%B9%D9%86-%D8%A7%D8%A8%D9%86-%D9%83%D8%AB%D9%8A%D8%B1.pdf" },
  { id: "w2q-quran-in-urdu", title: "Quran in Urdu (اردو)", arabic: "", category: "translation", bytes: 370047012, url: "https://media.way2quran.com/quran-pdf/urdu.pdf" },
  { id: "w2q-holy-quran-al-duri-an-al-kisai", title: "Holy Quran — al-Duri an al-Kisai", arabic: "", category: "qiraat", bytes: 2998786, url: "https://media.way2quran.com/quran-pdf/%D9%85%D8%B5%D8%AD%D9%81%20-%D8%A7%D9%84%D8%AF%D9%88%D8%B1%D9%8A-%D8%B9%D9%86-%D8%A7%D9%84%D9%83%D8%B3%D8%A7%D8%A6%D9%8A.pdf" },
  { id: "w2q-quran-in-malay-bahasa-melayu", title: "Quran in Malay (Bahasa Melayu)", arabic: "", category: "translation", bytes: 235316782, url: "https://media.way2quran.com/quran-pdf/malay.pdf" },
  { id: "w2q-holy-quran-hafs-an-asim", title: "Holy Quran — Hafs an Asim", arabic: "", category: "qiraat", bytes: 100958248, url: "https://media.way2quran.com/mushaf/pdf/hafs-standalone.pdf" },
  { id: "w2q-holy-quran-khalaf-khallad-an-hamzah", title: "Holy Quran — Khalaf & Khallad an Hamzah", arabic: "", category: "qiraat", bytes: 217925082, url: "https://media.way2quran.com/mushaf/pdf/hamzah-combined.pdf" },
  { id: "w2q-quran-in-turkish-t-rk-e", title: "Quran in Turkish (Türkçe)", arabic: "", category: "translation", bytes: 186510049, url: "https://media.way2quran.com/quran-pdf/turkish.pdf" },
  { id: "w2q-holy-quran-10-qiraat-karim-rajih-margin-format", title: "Holy Quran — 10 Qiraat (Karim Rajih, margin format)", arabic: "", category: "qiraat", bytes: 60500201, url: "https://media.way2quran.com/mushaf/pdf/ten-in-one-rajih.pdf" },
  { id: "w2q-quran-in-bengali", title: "Quran in Bengali (বাংলা)", arabic: "", category: "translation", bytes: 333220943, url: "https://media.way2quran.com/quran-pdf/bengali.pdf" },
  { id: "w2q-quran-in-french-fran-ais", title: "Quran in French (Français)", arabic: "", category: "translation", bytes: 32743611, url: "https://media.way2quran.com/quran-pdf/france.pdf" },
  { id: "w2q-holy-quran-al-bazzi-qunbul-an-ibn-kathir", title: "Holy Quran — al-Bazzi & Qunbul an Ibn Kathir", arabic: "", category: "qiraat", bytes: 393949787, url: "https://media.way2quran.com/mushaf/pdf/ibn-kathir-combined.pdf" },
  { id: "w2q-quran-in-persian", title: "Quran in Persian (فارسی)", arabic: "", category: "translation", bytes: 313305486, url: "https://media.way2quran.com/quran-pdf/persian.pdf" },
  { id: "w2q-holy-quran-warsh-an-nafi", title: "Holy Quran — Warsh an Nafi", arabic: "", category: "qiraat", bytes: 152309873, url: "https://media.way2quran.com/mushaf/pdf/warsh-standalone.pdf" },
  { id: "w2q-holy-quran-qalun-an-nafi", title: "Holy Quran — Qalun an Nafi", arabic: "", category: "qiraat", bytes: 48453607, url: "https://media.way2quran.com/mushaf/pdf/qalun-standalone.pdf" },
  { id: "w2q-holy-quran-10-qiraat-dar-al-sahaba", title: "Holy Quran — 10 Qiraat (Dar al-Sahaba)", arabic: "", category: "qiraat", bytes: 59411181, url: "https://media.way2quran.com/mushaf/pdf/ten-in-one-sharaf.pdf" },
  { id: "w2q-quran-in-russian", title: "Quran in Russian (Русский)", arabic: "", category: "translation", bytes: 23092535, url: "https://media.way2quran.com/quran-pdf/russia.pdf" },
  { id: "w2q-quran-in-hindi", title: "Quran in Hindi (हिन्दी)", arabic: "", category: "translation", bytes: 230163247, url: "https://media.way2quran.com/quran-pdf/hindi.pdf" },
  { id: "w2q-quran-in-sawahili-kiswahili", title: "Quran in Sawahili (Kiswahili)", arabic: "", category: "translation", bytes: 24865904, url: "https://media.way2quran.com/quran-pdf/sawahili.pdf" },
  { id: "w2q-holy-quran-abu-al-harith-al-duri-an-al-kisai", title: "Holy Quran — Abu al-Harith & al-Duri an al-Kisai", arabic: "", category: "qiraat", bytes: 87987071, url: "https://media.way2quran.com/mushaf/pdf/kisai-combined.pdf" },
  { id: "w2q-holy-quran-ibn-wardan-ibn-jammaz-an-abi-jafar", title: "Holy Quran — Ibn Wardan & Ibn Jammaz an Abi Jafar", arabic: "", category: "qiraat", bytes: 91175019, url: "https://media.way2quran.com/mushaf/pdf/abu-jafar-combined.pdf" },
  { id: "w2q-holy-quran-hisham-ibn-dhakwan-an-ibn-amir", title: "Holy Quran — Hisham & Ibn Dhakwan an Ibn Amir", arabic: "", category: "qiraat", bytes: 85630705, url: "https://media.way2quran.com/mushaf/pdf/ibn-amir-combined.pdf" },
  { id: "w2q-quran-in-chinese", title: "Quran in Chinese (中文)", arabic: "", category: "translation", bytes: 14676312, url: "https://media.way2quran.com/quran-pdf/chinese.pdf" },
  { id: "w2q-holy-quran-ishaq-idris-an-khalaf-al-ashir", title: "Holy Quran — Ishaq & Idris an Khalaf al-Ashir", arabic: "", category: "qiraat", bytes: 197422266, url: "https://media.way2quran.com/mushaf/pdf/khalaf-ashir-combined.pdf" },
  { id: "w2q-holy-quran-ruwais-rawh-an-yaqub", title: "Holy Quran — Ruwais & Rawh an Yaqub", arabic: "", category: "qiraat", bytes: 93857885, url: "https://media.way2quran.com/mushaf/pdf/yaqub-combined.pdf" },
  { id: "w2q-quran-in-german-deutsch", title: "Quran in German (Deutsch)", arabic: "", category: "translation", bytes: 444453501, url: "https://media.way2quran.com/quran-pdf/german.pdf" },
  { id: "w2q-quran-in-mandariya-mandinka", title: "Quran in Mandariya (Mandinka)", arabic: "", category: "translation", bytes: 340894460, url: "https://media.way2quran.com/quran-pdf/mandariya.pdf" },
  { id: "w2q-quran-in-korean", title: "Quran in Korean (한국어)", arabic: "", category: "translation", bytes: 28734980, url: "https://media.way2quran.com/quran-pdf/korean.pdf" },
  { id: "w2q-quran-in-amharic", title: "Quran in Amharic (አማርኛ)", arabic: "", category: "translation", bytes: 14789382, url: "https://media.way2quran.com/quran-pdf/amharic.pdf" },
  { id: "w2q-quran-in-spanish-espa-ol", title: "Quran in Spanish (Español)", arabic: "", category: "translation", bytes: 27584982, url: "https://media.way2quran.com/quran-pdf/spain.pdf" },
  { id: "w2q-quran-in-japanese", title: "Quran in Japanese (日本語)", arabic: "", category: "translation", bytes: 695010472, url: "https://media.way2quran.com/quran-pdf/japanese.pdf" },
  { id: "w2q-quran-in-filipino-filipino", title: "Quran in Filipino (Filipino)", arabic: "", category: "translation", bytes: 62699824, url: "https://media.way2quran.com/quran-pdf/philipino.pdf" },
  { id: "w2q-quran-in-thai", title: "Quran in Thai (ไทย)", arabic: "", category: "translation", bytes: 324638233, url: "https://media.way2quran.com/quran-pdf/thai.pdf" },
  { id: "w2q-quran-in-folani-fulfulde", title: "Quran in Folani (Fulfulde)", arabic: "", category: "translation", bytes: 321075428, url: "https://media.way2quran.com/quran-pdf/folani.pdf" },
  { id: "w2q-quran-in-swedish-svenska", title: "Quran in Swedish (Svenska)", arabic: "", category: "translation", bytes: 23800085, url: "https://media.way2quran.com/quran-pdf/swedish.pdf" },
  { id: "w2q-quran-in-vietnamese-ti-ng-vi-t", title: "Quran in Vietnamese (Tiếng Việt)", arabic: "", category: "translation", bytes: 369036640, url: "https://media.way2quran.com/quran-pdf/vietnamese.pdf" },
  { id: "w2q-quran-in-italian-italiano", title: "Quran in Italian (Italiano)", arabic: "", category: "translation", bytes: 18556454, url: "https://media.way2quran.com/quran-pdf/italy.pdf" },
  { id: "w2q-quran-in-portuguese-portugu-s", title: "Quran in Portuguese (Português)", arabic: "", category: "translation", bytes: 20688783, url: "https://media.way2quran.com/quran-pdf/portugal.pdf" },
  { id: "w2q-quran-in-nepali", title: "Quran in Nepali (नेपाली)", arabic: "", category: "translation", bytes: 141791293, url: "https://media.way2quran.com/quran-pdf/nepali.pdf" },
];
export const w2qCounts = () => ({
  mushaf: WAY2QURAN_MUSHAFS.filter((m) => m.category === 'mushaf').length,
  qiraat: WAY2QURAN_MUSHAFS.filter((m) => m.category === 'qiraat').length,
  translation: WAY2QURAN_MUSHAFS.filter((m) => m.category === 'translation').length,
  total: WAY2QURAN_MUSHAFS.length });
export const formatMB = (b: number) => b >= 1e9 ? `${(b / 1e9).toFixed(2)} GB` : `${Math.round(b / 1048576)} MB`;
export function searchW2Q(q: string, cat: W2QCategory | 'all') {
  const n = q.trim().toLowerCase();
  return WAY2QURAN_MUSHAFS.filter((m) => (cat === 'all' || m.category === cat)
    && (!n || m.title.toLowerCase().includes(n) || m.arabic.includes(q.trim()))); }
