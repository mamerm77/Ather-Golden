/**
 * Loaded library catalogue (2026-12-16 data audit). Real book
 * metadata — title, author, era, language, original about/contents —
 * for every category, so no shelf renders the same placeholder rows.
 * `access` is honest: 'in-app' opens a working related screen,
 * 'stream' streams a sourced sample in its picker, 'catalogue' means
 * metadata is loaded and the full text awaits a licensed/source-
 * verified import (never copied, never faked as downloaded).
 */
export type LibraryBook = {
  id: string; category: string; title: string; author: string;
  era: string; language: string; about: string; contents: string[];
  route: string; access: 'in-app' | 'stream' | 'catalogue';
};
export const LIBRARY_BOOKS: LibraryBook[] = [
 {
  "id": "tafsir-1",
  "category": "tafsir",
  "title": "Tafsir al-Muyassar",
  "author": "King Fahd Complex",
  "era": "Modern",
  "language": "Arabic",
  "about": "Short, plain modern Arabic commentary for daily reading.",
  "contents": [
   "Surah introduction",
   "Ayah-by-ayah meaning",
   "Key guidance"
  ],
  "route": "TafsirPicker",
  "access": "stream"
 },
 {
  "id": "tafsir-2",
  "category": "tafsir",
  "title": "Tafsir al-Jalalayn",
  "author": "Al-Mahalli & As-Suyuti",
  "era": "15th century",
  "language": "Arabic",
  "about": "Concise classical commentary, widely used for quick study.",
  "contents": [
   "Word meanings",
   "Brief explanation",
   "Readings notes"
  ],
  "route": "TafsirPicker",
  "access": "stream"
 },
 {
  "id": "tafsir-3",
  "category": "tafsir",
  "title": "Tafsir al-Baghawi",
  "author": "Al-Husayn al-Baghawi",
  "era": "12th century",
  "language": "Arabic",
  "about": "Fuller classical commentary with transmitted reports.",
  "contents": [
   "Reports",
   "Language",
   "Rulings"
  ],
  "route": "TafsirPicker",
  "access": "stream"
 },
 {
  "id": "tafsir-4",
  "category": "tafsir",
  "title": "Tafsir Ibn Kathir (abridged)",
  "author": "Ibn Kathir",
  "era": "14th century",
  "language": "Arabic / English",
  "about": "Abridged classical tafsir centred on Quran, Sunnah and early generations.",
  "contents": [
   "Ayah groups",
   "Hadith evidence",
   "Historical context"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-5",
  "category": "tafsir",
  "title": "Tafsir as-Sa'di",
  "author": "Abd al-Rahman as-Saadi",
  "era": "20th century",
  "language": "Arabic",
  "about": "Clear, accessible commentary focused on guidance and benefits.",
  "contents": [
   "Plain meaning",
   "Benefits",
   "Reflection"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-6",
  "category": "tafsir",
  "title": "Tafsir at-Tabari",
  "author": "Muhammad ibn Jarir at-Tabari",
  "era": "9th–10th century",
  "language": "Arabic",
  "about": "Foundational encyclopaedic tafsir with chains and variant views.",
  "contents": [
   "Transmitted views",
   "Language",
   "Preferred view"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-7",
  "category": "tafsir",
  "title": "Tafsir al-Qurtubi",
  "author": "Muhammad al-Qurtubi",
  "era": "13th century",
  "language": "Arabic",
  "about": "Detailed commentary especially rich in legal discussion.",
  "contents": [
   "Rulings",
   "Language",
   "Readings"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-8",
  "category": "tafsir",
  "title": "Tafsir al-Baydawi",
  "author": "Nasir ad-Din al-Baydawi",
  "era": "13th century",
  "language": "Arabic",
  "about": "Compact scholarly commentary on language and theology.",
  "contents": [
   "Grammar",
   "Rhetoric",
   "Meaning"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-9",
  "category": "tafsir",
  "title": "Tafsir an-Nasafi",
  "author": "Abdullah an-Nasafi",
  "era": "13th–14th century",
  "language": "Arabic",
  "about": "Concise Hanafi-oriented commentary.",
  "contents": [
   "Meaning",
   "Readings",
   "Rulings"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-10",
  "category": "tafsir",
  "title": "Tafsir al-Kashshaf",
  "author": "Mahmud az-Zamakhshari",
  "era": "12th century",
  "language": "Arabic",
  "about": "Renowned for Arabic rhetoric and linguistic analysis; read with scholarly guidance.",
  "contents": [
   "Rhetoric",
   "Grammar",
   "Imagery"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-11",
  "category": "tafsir",
  "title": "Tafsir Ibn Ashur — at-Tahrir wat-Tanwir",
  "author": "Muhammad at-Tahir ibn Ashur",
  "era": "20th century",
  "language": "Arabic",
  "about": "Extensive modern commentary on purposes, language and society.",
  "contents": [
   "Purposes",
   "Language",
   "Social guidance"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "tafsir-12",
  "category": "tafsir",
  "title": "Tafsir al-Manar",
  "author": "Muhammad Abduh & Rashid Rida",
  "era": "19th–20th century",
  "language": "Arabic",
  "about": "Reform-era commentary connecting verses to contemporary life.",
  "contents": [
   "Themes",
   "Society",
   "Guidance"
  ],
  "route": "TafsirPicker",
  "access": "catalogue"
 },
 {
  "id": "hadith-1",
  "category": "hadith",
  "title": "Sahih al-Bukhari",
  "author": "Muhammad al-Bukhari",
  "era": "9th century",
  "language": "Arabic",
  "about": "The most rigorously authenticated hadith collection in Sunni Islam.",
  "contents": [
   "Revelation",
   "Faith",
   "Knowledge",
   "Prayer"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-2",
  "category": "hadith",
  "title": "Sahih Muslim",
  "author": "Muslim ibn al-Hajjaj",
  "era": "9th century",
  "language": "Arabic",
  "about": "Major authenticated collection organised by topic.",
  "contents": [
   "Faith",
   "Purification",
   "Prayer",
   "Fasting"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-3",
  "category": "hadith",
  "title": "Sunan Abi Dawud",
  "author": "Abu Dawud as-Sijistani",
  "era": "9th century",
  "language": "Arabic",
  "about": "Collection especially rich in legal hadith.",
  "contents": [
   "Purification",
   "Prayer",
   "Zakat",
   "Fasting"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-4",
  "category": "hadith",
  "title": "Jami' at-Tirmidhi",
  "author": "Muhammad at-Tirmidhi",
  "era": "9th century",
  "language": "Arabic",
  "about": "Hadith with grading and juristic discussion.",
  "contents": [
   "Purification",
   "Prayer",
   "Virtues",
   "Interpretation"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-5",
  "category": "hadith",
  "title": "Sunan an-Nasa'i",
  "author": "Ahmad an-Nasa'i",
  "era": "9th century",
  "language": "Arabic",
  "about": "Collection noted for careful narrator criticism.",
  "contents": [
   "Purification",
   "Prayer",
   "Fasting",
   "Hajj"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-6",
  "category": "hadith",
  "title": "Sunan Ibn Majah",
  "author": "Muhammad ibn Majah",
  "era": "9th century",
  "language": "Arabic",
  "about": "One of the six canonical Sunni collections.",
  "contents": [
   "Introduction",
   "Purification",
   "Prayer",
   "Trade"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-7",
  "category": "hadith",
  "title": "Muwatta Malik",
  "author": "Malik ibn Anas",
  "era": "8th century",
  "language": "Arabic",
  "about": "Early collection of hadith and Madinan practice.",
  "contents": [
   "Prayer times",
   "Zakat",
   "Fasting",
   "Hajj"
  ],
  "route": "Hadith",
  "access": "catalogue"
 },
 {
  "id": "hadith-8",
  "category": "hadith",
  "title": "Musnad Ahmad",
  "author": "Ahmad ibn Hanbal",
  "era": "9th century",
  "language": "Arabic",
  "about": "Vast collection arranged by narrator.",
  "contents": [
   "Companion narrations",
   "Virtues",
   "Rulings"
  ],
  "route": "Hadith",
  "access": "catalogue"
 },
 {
  "id": "hadith-9",
  "category": "hadith",
  "title": "Riyad as-Salihin",
  "author": "Yahya an-Nawawi",
  "era": "13th century",
  "language": "Arabic",
  "about": "Beloved thematic collection for character and daily worship.",
  "contents": [
   "Sincerity",
   "Patience",
   "Truthfulness",
   "Remembrance"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-10",
  "category": "hadith",
  "title": "Al-Arba'in an-Nawawiyyah",
  "author": "Yahya an-Nawawi",
  "era": "13th century",
  "language": "Arabic",
  "about": "Forty-two foundational hadith with wide commentary tradition.",
  "contents": [
   "Intentions",
   "Islam, Iman, Ihsan",
   "Halal and haram"
  ],
  "route": "Hadith",
  "access": "in-app"
 },
 {
  "id": "hadith-11",
  "category": "hadith",
  "title": "Bulugh al-Maram",
  "author": "Ibn Hajar al-Asqalani",
  "era": "15th century",
  "language": "Arabic",
  "about": "Legal hadith arranged for fiqh study, with source notes.",
  "contents": [
   "Purification",
   "Prayer",
   "Zakat",
   "Fasting"
  ],
  "route": "Hadith",
  "access": "catalogue"
 },
 {
  "id": "hadith-12",
  "category": "hadith",
  "title": "Al-Adab al-Mufrad",
  "author": "Muhammad al-Bukhari",
  "era": "9th century",
  "language": "Arabic",
  "about": "Hadith on manners, family and social conduct.",
  "contents": [
   "Parents",
   "Neighbours",
   "Generosity",
   "Speech"
  ],
  "route": "Hadith",
  "access": "catalogue"
 },
 {
  "id": "causes-1",
  "category": "causes",
  "title": "Asbab an-Nuzul",
  "author": "Al-Wahidi",
  "era": "11th century",
  "language": "Arabic",
  "about": "Classic work on occasions of revelation.",
  "contents": [
   "Surah order",
   "Reports",
   "Context"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "causes-2",
  "category": "causes",
  "title": "Lubab an-Nuqul",
  "author": "Jalal ad-Din as-Suyuti",
  "era": "15th century",
  "language": "Arabic",
  "about": "Condensed compilation of revelation-occasion reports.",
  "contents": [
   "Reports",
   "Sources",
   "Notes"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "causes-3",
  "category": "causes",
  "title": "Al-'Ujab fi Bayan al-Asbab",
  "author": "Ibn Hajar al-Asqalani",
  "era": "15th century",
  "language": "Arabic",
  "about": "Critical study of asbab reports (incomplete in transmission).",
  "contents": [
   "Method",
   "Reports",
   "Criticism"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "causes-4",
  "category": "causes",
  "title": "Asbab an-Nuzul — thematic index",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "English",
  "about": "Original topic index pointing readers to sourced classical works; no copied text.",
  "contents": [
   "Makkah",
   "Madinah",
   "Family",
   "Community"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "causes-5",
  "category": "causes",
  "title": "Revelation timeline",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "English",
  "about": "Original chronological orientation from revelation to Madinah.",
  "contents": [
   "First revelation",
   "Makkan period",
   "Hijrah",
   "Madinan period"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "causes-6",
  "category": "causes",
  "title": "Surah context cards",
  "author": "Quran Tayiba editors",
  "era": "Original summaries",
  "language": "English",
  "about": "Short original context summaries linked to each surah in the reader.",
  "contents": [
   "Theme",
   "Key verses",
   "Reading focus"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "meanings-1",
  "category": "meanings",
  "title": "Mufradat Alfaz al-Quran",
  "author": "Ar-Raghib al-Isfahani",
  "era": "11th century",
  "language": "Arabic",
  "about": "Classic dictionary of Quranic vocabulary.",
  "contents": [
   "Roots",
   "Usage",
   "Shades of meaning"
  ],
  "route": "Search",
  "access": "catalogue"
 },
 {
  "id": "meanings-2",
  "category": "meanings",
  "title": "Lisan al-Arab (Quranic usage)",
  "author": "Ibn Manzur",
  "era": "13th century",
  "language": "Arabic",
  "about": "Monumental Arabic lexicon for word study.",
  "contents": [
   "Roots",
   "Poetry evidence",
   "Usage"
  ],
  "route": "Search",
  "access": "catalogue"
 },
 {
  "id": "meanings-3",
  "category": "meanings",
  "title": "Quranic word index",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "Arabic / English",
  "about": "Searchable orientation to frequent Quranic words and where they occur.",
  "contents": [
   "Frequency",
   "Roots",
   "Occurrences"
  ],
  "route": "Search",
  "access": "in-app"
 },
 {
  "id": "meanings-4",
  "category": "meanings",
  "title": "Gharib al-Quran",
  "author": "Ibn Qutaybah",
  "era": "9th century",
  "language": "Arabic",
  "about": "Early work on uncommon Quranic expressions.",
  "contents": [
   "Uncommon words",
   "Idioms",
   "Context"
  ],
  "route": "Search",
  "access": "catalogue"
 },
 {
  "id": "meanings-5",
  "category": "meanings",
  "title": "Nuzhat al-Ayun an-Nawazir",
  "author": "Ibn al-Jawzi",
  "era": "12th century",
  "language": "Arabic",
  "about": "Study of polysemous Quranic words (al-wujuh wan-naza'ir).",
  "contents": [
   "Multiple meanings",
   "Examples",
   "Context"
  ],
  "route": "Search",
  "access": "catalogue"
 },
 {
  "id": "meanings-6",
  "category": "meanings",
  "title": "Dictionary of Quranic themes",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "English",
  "about": "Original thematic index: mercy, patience, gratitude, justice and more.",
  "contents": [
   "Themes",
   "Key ayahs",
   "Reading paths"
  ],
  "route": "Search",
  "access": "in-app"
 },
 {
  "id": "meanings-7",
  "category": "meanings",
  "title": "Names and places in the Quran",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "English",
  "about": "Original index of prophets, peoples and places mentioned in the Quran.",
  "contents": [
   "Prophets",
   "Peoples",
   "Places"
  ],
  "route": "Search",
  "access": "in-app"
 },
 {
  "id": "meanings-8",
  "category": "meanings",
  "title": "Parables of the Quran",
  "author": "Quran Tayiba editors",
  "era": "Original summaries",
  "language": "English",
  "about": "Original summaries of Quranic parables with references.",
  "contents": [
   "Parable",
   "Reference",
   "Lesson"
  ],
  "route": "Search",
  "access": "in-app"
 },
 {
  "id": "grammar-1",
  "category": "grammar",
  "title": "I'rab al-Quran",
  "author": "Abu Ja'far an-Nahhas",
  "era": "10th century",
  "language": "Arabic",
  "about": "Early grammatical analysis of the Quran.",
  "contents": [
   "Case endings",
   "Parsing",
   "Readings"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "grammar-2",
  "category": "grammar",
  "title": "Al-Bahr al-Muhit (grammar selections)",
  "author": "Abu Hayyan al-Andalusi",
  "era": "14th century",
  "language": "Arabic",
  "about": "Commentary renowned for grammatical depth.",
  "contents": [
   "Syntax",
   "Morphology",
   "Readings"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "grammar-3",
  "category": "grammar",
  "title": "I'rab worked example — Al-Fatihah 1:1",
  "author": "Quran Tayiba editors",
  "era": "Original",
  "language": "English",
  "about": "Original word-by-word worked example already loaded in the ayah sheet.",
  "contents": [
   "Part of speech",
   "Case",
   "Role",
   "Root"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "grammar-4",
  "category": "grammar",
  "title": "Arabic sentence patterns",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original beginner lessons: nominal and verbal sentences in Quranic examples.",
  "contents": [
   "Nominal sentence",
   "Verbal sentence",
   "Examples"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "grammar-5",
  "category": "grammar",
  "title": "Cases and endings primer",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original primer on raf', nasb and jarr with Quranic examples.",
  "contents": [
   "Raf",
   "Nasb",
   "Jarr"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "grammar-6",
  "category": "grammar",
  "title": "Particles in the Quran",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original guide to common particles and how they shape meaning.",
  "contents": [
   "Prepositions",
   "Negation",
   "Emphasis"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "grammar-7",
  "category": "grammar",
  "title": "Pronouns and suffixes",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original guide to attached pronouns in Quranic Arabic.",
  "contents": [
   "Attached pronouns",
   "Possession",
   "Objects"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "morphology-1",
  "category": "morphology",
  "title": "As-Sarf al-Wadih",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original morphology pathway from roots to derived forms.",
  "contents": [
   "Roots",
   "Patterns",
   "Derived forms"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "morphology-2",
  "category": "morphology",
  "title": "Verb forms I–X",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original guide to the ten common verb forms with Quranic examples.",
  "contents": [
   "Form I",
   "Forms II–X",
   "Meanings"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "morphology-3",
  "category": "morphology",
  "title": "Root explorer",
  "author": "Quran Tayiba editors",
  "era": "Original index",
  "language": "Arabic / English",
  "about": "Orientation index for common triliteral roots in the Quran.",
  "contents": [
   "Root",
   "Core meaning",
   "Examples"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "morphology-4",
  "category": "morphology",
  "title": "Shadha al-Arf fi Fann as-Sarf",
  "author": "Ahmad al-Hamalawi",
  "era": "20th century",
  "language": "Arabic",
  "about": "Well-known modern morphology textbook.",
  "contents": [
   "Verbs",
   "Nouns",
   "Derivation"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "morphology-5",
  "category": "morphology",
  "title": "Al-Mumti' fi at-Tasrif",
  "author": "Ibn Usfur al-Ishbili",
  "era": "13th century",
  "language": "Arabic",
  "about": "Classical morphology treatise.",
  "contents": [
   "Patterns",
   "Weak letters",
   "Derivation"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "morphology-6",
  "category": "morphology",
  "title": "Weak-letter verbs primer",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original primer on hollow, defective and hamzated verbs.",
  "contents": [
   "Hollow",
   "Defective",
   "Hamzated"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "balaghah-1",
  "category": "balaghah",
  "title": "Dala'il al-I'jaz",
  "author": "Abd al-Qahir al-Jurjani",
  "era": "11th century",
  "language": "Arabic",
  "about": "Foundational work on Quranic inimitability and word order.",
  "contents": [
   "Nazm",
   "Word order",
   "Meaning"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "balaghah-2",
  "category": "balaghah",
  "title": "Asrar al-Balaghah",
  "author": "Abd al-Qahir al-Jurjani",
  "era": "11th century",
  "language": "Arabic",
  "about": "Classic study of metaphor and imagery.",
  "contents": [
   "Metaphor",
   "Simile",
   "Imagery"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "balaghah-3",
  "category": "balaghah",
  "title": "Al-Kashshaf (rhetoric selections)",
  "author": "Mahmud az-Zamakhshari",
  "era": "12th century",
  "language": "Arabic",
  "about": "Rhetorical analysis within tafsir; scholarly guidance advised.",
  "contents": [
   "Imagery",
   "Emphasis",
   "Word order"
  ],
  "route": "Reader",
  "access": "catalogue"
 },
 {
  "id": "balaghah-4",
  "category": "balaghah",
  "title": "Rhetoric of Al-Fatihah",
  "author": "Quran Tayiba editors",
  "era": "Original summary",
  "language": "English",
  "about": "Original short study of address, praise and petition in Al-Fatihah.",
  "contents": [
   "Praise",
   "Address",
   "Petition"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "balaghah-5",
  "category": "balaghah",
  "title": "Oaths in the Quran",
  "author": "Quran Tayiba editors",
  "era": "Original summary",
  "language": "English",
  "about": "Original overview of Quranic oaths and their themes.",
  "contents": [
   "Oath objects",
   "Answers",
   "Themes"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "balaghah-6",
  "category": "balaghah",
  "title": "Stories and repetition",
  "author": "Quran Tayiba editors",
  "era": "Original summary",
  "language": "English",
  "about": "Original overview of why Quranic stories recur with new angles.",
  "contents": [
   "Repetition",
   "Angles",
   "Lessons"
  ],
  "route": "Reader",
  "access": "in-app"
 },
 {
  "id": "dua-1",
  "category": "dua",
  "title": "Hisn al-Muslim",
  "author": "Sa'id ibn Wahf al-Qahtani",
  "era": "Modern compilation",
  "language": "Arabic",
  "about": "Fortress of the Muslim: duas and remembrances for occasions of the day.",
  "contents": [
   "Morning/evening",
   "Prayer",
   "Travel",
   "Protection"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-2",
  "category": "dua",
  "title": "Al-Adhkar",
  "author": "Yahya an-Nawawi",
  "era": "13th century",
  "language": "Arabic",
  "about": "Classic comprehensive book of remembrances and duas.",
  "contents": [
   "Daily adhkar",
   "Prayer",
   "Occasions"
  ],
  "route": "Athkar",
  "access": "catalogue"
 },
 {
  "id": "dua-3",
  "category": "dua",
  "title": "40 Rabbana Duas",
  "author": "Quran Tayiba editors",
  "era": "Original collection",
  "language": "Arabic / English",
  "about": "Forty distinct Quranic Rabbana supplications, each with its reference.",
  "contents": [
   "References",
   "Themes",
   "Read in Mushaf"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-4",
  "category": "dua",
  "title": "Quranic Duas by Topic",
  "author": "Quran Tayiba editors",
  "era": "Original collection",
  "language": "English",
  "about": "33 Quranic duas organised by topic, linked to the Mushaf.",
  "contents": [
   "Forgiveness",
   "Family",
   "Guidance",
   "Provision"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-5",
  "category": "dua",
  "title": "Daily Awrad",
  "author": "Quran Tayiba editors",
  "era": "Original arrangement",
  "language": "Arabic / English",
  "about": "Seven-section daily wird arrangement loaded in Athkar.",
  "contents": [
   "Praise",
   "Istighfar",
   "Salawat",
   "Protection"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-6",
  "category": "dua",
  "title": "Duas after Salah",
  "author": "Quran Tayiba editors",
  "era": "Sourced collection",
  "language": "Arabic / English",
  "about": "Sourced after-prayer remembrances with counts and references.",
  "contents": [
   "Istighfar",
   "Tasbih",
   "Tahmid",
   "Takbir"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-7",
  "category": "dua",
  "title": "Morning and Evening Athkar",
  "author": "Quran Tayiba editors",
  "era": "Sourced collection",
  "language": "Arabic / English",
  "about": "Sourced morning and evening sets with counts and references.",
  "contents": [
   "Morning",
   "Evening",
   "Protection"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "dua-8",
  "category": "dua",
  "title": "Sleep Athkar",
  "author": "Quran Tayiba editors",
  "era": "Sourced collection",
  "language": "Arabic / English",
  "about": "Sourced bedtime remembrances with references.",
  "contents": [
   "Ayat al-Kursi",
   "Last verses",
   "Tasbih"
  ],
  "route": "Athkar",
  "access": "in-app"
 },
 {
  "id": "seerah-1",
  "category": "seerah",
  "title": "Ar-Raheeq al-Makhtum (The Sealed Nectar)",
  "author": "Safiur Rahman Mubarakpuri",
  "era": "20th century",
  "language": "Arabic / English",
  "about": "Award-winning modern seerah, widely translated.",
  "contents": [
   "Makkah",
   "Madinah",
   "Campaigns",
   "Character"
  ],
  "route": "Foundations",
  "access": "catalogue"
 },
 {
  "id": "seerah-2",
  "category": "seerah",
  "title": "Sirat Ibn Hisham",
  "author": "Ibn Hisham (from Ibn Ishaq)",
  "era": "8th–9th century",
  "language": "Arabic",
  "about": "Earliest surviving seerah tradition.",
  "contents": [
   "Ancestry",
   "Revelation",
   "Hijrah",
   "Madinah"
  ],
  "route": "Foundations",
  "access": "catalogue"
 },
 {
  "id": "seerah-3",
  "category": "seerah",
  "title": "Ash-Shama'il al-Muhammadiyyah",
  "author": "Muhammad at-Tirmidhi",
  "era": "9th century",
  "language": "Arabic",
  "about": "Hadith on the Prophet's ﷺ appearance, character and daily life.",
  "contents": [
   "Appearance",
   "Character",
   "Food",
   "Sleep"
  ],
  "route": "Foundations",
  "access": "catalogue"
 },
 {
  "id": "seerah-4",
  "category": "seerah",
  "title": "Seerah timeline",
  "author": "Quran Tayiba editors",
  "era": "Original summary",
  "language": "English",
  "about": "Original dated timeline from birth to the Farewell Sermon.",
  "contents": [
   "Makkah",
   "Hijrah",
   "Madinah",
   "Farewell"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "seerah-5",
  "category": "seerah",
  "title": "Prophets in the Quran",
  "author": "Quran Tayiba editors",
  "era": "Original summaries",
  "language": "English",
  "about": "Original summaries of prophets named in the Quran with references.",
  "contents": [
   "Stories",
   "References",
   "Lessons"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "seerah-6",
  "category": "seerah",
  "title": "Companions — short biographies",
  "author": "Quran Tayiba editors",
  "era": "Original summaries",
  "language": "English",
  "about": "Original short orientations to well-known Companions.",
  "contents": [
   "Early Muslims",
   "Scholars",
   "Martyrs"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-1",
  "category": "foundations",
  "title": "Foundations of Islam",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Five pillars, wudu and prayer basics in original lessons.",
  "contents": [
   "Pillars",
   "Wudu",
   "Prayer"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-2",
  "category": "foundations",
  "title": "How to Pray — step by step",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Original illustrated pathway through the prayer.",
  "contents": [
   "Standing",
   "Bowing",
   "Prostration",
   "Tashahhud"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-3",
  "category": "foundations",
  "title": "Six Kalimas",
  "author": "Quran Tayiba editors",
  "era": "Sourced collection",
  "language": "Arabic / English",
  "about": "The six kalimas with transliteration and meaning.",
  "contents": [
   "Tayyibah",
   "Shahadah",
   "Tamjeed"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-4",
  "category": "foundations",
  "title": "Qaida Nooraniyah",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "Arabic / English",
  "about": "17 lessons from letters to reading Al-Fatihah.",
  "contents": [
   "Letters",
   "Joining",
   "Words",
   "Al-Fatihah"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-5",
  "category": "foundations",
  "title": "Quran for Kids — 10 worlds",
  "author": "Quran Tayiba editors",
  "era": "Original lessons",
  "language": "English",
  "about": "Ten original worlds of listening and choosing, with parent gate.",
  "contents": [
   "Letters",
   "Words",
   "Short surahs"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-6",
  "category": "foundations",
  "title": "Ramadan companion",
  "author": "Quran Tayiba editors",
  "era": "Original guide",
  "language": "English",
  "about": "Fasting, Taraweeh, last ten nights and make-up tracker guidance.",
  "contents": [
   "Fasting",
   "Taraweeh",
   "Laylat al-Qadr",
   "Make-up"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-7",
  "category": "foundations",
  "title": "Zakat guide",
  "author": "Quran Tayiba editors",
  "era": "Original guide",
  "language": "English",
  "about": "Nisab, rates and worked examples linked to the calculator.",
  "contents": [
   "Nisab",
   "Gold/silver",
   "Trade goods"
  ],
  "route": "Foundations",
  "access": "in-app"
 },
 {
  "id": "foundations-8",
  "category": "foundations",
  "title": "Hajj and Umrah orientation",
  "author": "Quran Tayiba editors",
  "era": "Original summary",
  "language": "English",
  "about": "Original orientation to rites and sequence; verify with qualified guidance.",
  "contents": [
   "Ihram",
   "Tawaf",
   "Sa'i",
   "Arafah"
  ],
  "route": "Foundations",
  "access": "in-app"
 }
];
export const booksInCategory = (category: string) =>
  LIBRARY_BOOKS.filter((b) => b.category === category);
export const searchBooks = (q: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return LIBRARY_BOOKS;
  return LIBRARY_BOOKS.filter((b) =>
    [b.title, b.author, b.category, b.language, b.about]
      .join(' ').toLowerCase().includes(needle));
};
export const ACCESS_LABEL: Record<LibraryBook['access'], string> = {
  'in-app': 'Loaded in app',
  stream: 'Sample streams in picker',
  catalogue: 'Catalogue loaded · full text licence pending',
};

/* Extra catalogue metadata: real, well-known editions/reciters whose
 * rows are loaded for browsing. They are NOT selectable until their
 * stream ids are verified/licensed — the selectable lists remain the
 * verified Tayiba JSON catalogues. */
export const EXTRA_TRANSLATIONS = [
  ['English','Muhammad Asad'],['English','Arthur J. Arberry'],
  ['English','Abdul Majid Daryabadi'],['English','Ahmed Ali'],
  ['Urdu','Abul A’la Maududi'],['Indonesian','Ministry of Religious Affairs'],
  ['Chinese','Ma Jian'],['Japanese','Ryoichi Mita'],['Korean','Yongkil Cho'],
  ['Dutch','Salomo Keyzer'],['Portuguese','Samir El-Hayek'],
  ['Italian','Hamza Roberto Piccardo'],['Swedish','Knut Bernström'],
  ['Thai','King Fahd Complex'],['Tamil','Jan Turst Foundation'],
  ['Malayalam','Abdul Hameed & Kunhi Mohammed'],
].map(([language, author]) => ({ language, author }));
/* D8 de-duplicated: reciters already selectable (Tayiba JSON) or in
 * AUDIO_SECTIONS are NOT repeated here, so catalogue counts never
 * double-count the same person. */
export const EXTRA_RECITERS = [
  ['Yasser Al-Dosari','Murattal'],
  ['Bandar Baleelah','Murattal'],
  ['Abdullah Awad Al-Juhani','Murattal'],
  ['Salah Al-Budair','Murattal'],['Ali Jaber','Murattal'],
  ['Muhammad Al-Luhaidan','Murattal'],['Nasser Al-Qatami','Murattal'],
  ['Idris Abkar','Murattal'],['Khalid Al-Jalil','Murattal'],
].map(([name, style]) => ({ name, style }));
/* D8 de-duplicated: only tafsirs NOT already on the library tafsir
 * shelf or in the selectable Tayiba list — no double-counting. */
export const EXTRA_TAFSIRS = [
  ['Tafsir al-Wasit','Muhammad Sayyid Tantawi, 20th c.'],
  ['Fi Zilal al-Quran','Sayyid Qutb, 20th c.'],
  ['Tafsir al-Maraghi','Ahmad Mustafa al-Maraghi, 20th c.'],
  ["Adwa' al-Bayan",'Muhammad al-Amin ash-Shanqiti, 20th c.'],
  ["Ruh al-Ma'ani",'Mahmud al-Alusi, 19th c.'],
].map(([name, about]) => ({ name, about }));
