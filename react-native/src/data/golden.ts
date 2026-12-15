/**
 * Golden-flow data for the web preview. All text is original wording or
 * short, sourced sacred text; catalogues are labelled placeholders pending
 * licensed sources in the native app. No copied artwork/branding.
 */
export const SURAH_AR = [
  'الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس',
  'هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه',
  'الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم',
  'لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر',
  'فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق',
  'الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة',
  'الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج',
  'نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس',
  'التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد',
  'الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات',
  'القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر',
  'المسد','الإخلاص','الفلق','الناس',
];

export type AthkarItem = { ar: string; tr: string; count: number; src: string };
export type AthkarSet = { id: string; title: string; ar: string; when: string; glyph: string; items: AthkarItem[] };
export const ATHKAR_SETS: AthkarSet[] = [
  { id: 'morning', title: 'Morning Athkar', ar: 'أذكار الصباح', when: 'After Fajr', glyph: '☀', items: [
    { ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', tr: 'We have entered the morning and the dominion belongs to Allah; all praise is for Allah.', count: 1, src: 'Muslim 2723' },
    { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Glory and praise be to Allah.', count: 100, src: 'Muslim 2692' },
    { ar: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا', tr: 'O Allah, by You we enter the morning and by You we enter the evening.', count: 1, src: 'At-Tirmidhi 3391' },
    { ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا', tr: 'I am pleased with Allah as Lord, Islam as religion, and Muhammad ﷺ as Prophet.', count: 3, src: 'Abu Dawud 5072' },
    { ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', tr: 'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.', count: 1, src: 'Ibn Majah 925' },
    { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', tr: 'Glory and praise be to Allah, as many as His creation, as pleases Him, as heavy as His Throne, and as much as the ink of His words.', count: 3, src: 'Muslim 2726' },
    { ar: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي', tr: 'O Allah, grant me health in my body, my hearing, and my sight.', count: 3, src: 'Abu Dawud 5090' },
    { ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', tr: 'Allah is sufficient for me; there is no god but He. In Him I trust, Lord of the Mighty Throne.', count: 7, src: 'Abu Dawud 5081' },
    { ar: 'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ', tr: 'O Allah, this morning I call You and the bearers of Your Throne to witness.', count: 4, src: 'Abu Dawud 5069' },
    { ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', tr: 'I seek refuge in Allah’s perfect words from the evil of what He created.', count: 3, src: 'Muslim 2708' },
  ]},
  { id: 'evening', title: 'Evening Athkar', ar: 'أذكار المساء', when: 'After Asr', glyph: '☾', items: [
    { ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', tr: 'We have entered the evening and the dominion belongs to Allah; all praise is for Allah.', count: 1, src: 'Muslim 2723' },
    { ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', tr: 'I seek refuge in Allah’s perfect words from the evil of what He created.', count: 3, src: 'Muslim 2708' },
    { ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ', tr: 'In the name of Allah, with whose name nothing on earth or in heaven can harm.', count: 3, src: 'Abu Dawud 5088' },
    { ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا', tr: 'I am pleased with Allah as Lord, Islam as religion, and Muhammad ﷺ as Prophet.', count: 3, src: 'Abu Dawud 5072' },
    { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Glory and praise be to Allah.', count: 100, src: 'Muslim 2692' },
    { ar: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ', tr: 'O Allah, this evening I call You and the bearers of Your Throne to witness.', count: 4, src: 'Abu Dawud 5069' },
    { ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', tr: 'Allah is sufficient for me; there is no god but He. In Him I trust, Lord of the Mighty Throne.', count: 7, src: 'Abu Dawud 5081' },
  ]},
  { id: 'sleep', title: 'Sleep Athkar', ar: 'أذكار النوم', when: 'Before sleeping', glyph: '✦', items: [
    { ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', tr: 'In Your name, O Allah, I die and I live.', count: 1, src: 'Al-Bukhari 6324' },
    { ar: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ', tr: 'Ayat al-Kursi (2:255) — open the full ayah in the Quran tab.', count: 1, src: 'Quran 2:255' },
    { ar: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ', tr: 'Glory be to Allah, praise be to Allah, Allah is the Greatest (33 each).', count: 33, src: 'Al-Bukhari 3113' },
    { ar: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', tr: 'O Allah, shield me from Your punishment on the Day You resurrect Your servants.', count: 3, src: 'At-Tirmidhi 3398' },
    { ar: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ', tr: 'In Your name, my Lord, I lay down my side, and by You I raise it.', count: 1, src: 'Al-Bukhari 6320' },
    { ar: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ', tr: 'O Allah, I submit myself to You and entrust my affair to You.', count: 1, src: 'Al-Bukhari 247' },
    { ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ', tr: 'Al-Ikhlas (112) with Al-Falaq and An-Nas — recite the three short surahs, three times.', count: 3, src: 'Abu Dawud 5082' },
  ]},
  { id: 'after-salah', title: 'After Salah', ar: 'أذكار بعد الصلاة', when: 'After each prayer', glyph: '◉', items: [
    { ar: 'أَسْتَغْفِرُ اللَّهَ', tr: 'I seek Allah’s forgiveness.', count: 3, src: 'Muslim 591' },
    { ar: 'سُبْحَانَ اللَّهِ', tr: 'Glory be to Allah.', count: 33, src: 'Muslim 595' },
    { ar: 'الْحَمْدُ لِلَّهِ', tr: 'All praise is for Allah.', count: 33, src: 'Muslim 595' },
    { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allah is the Greatest.', count: 33, src: 'Muslim 595' },
    { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', tr: 'There is no god but Allah alone, with no partner; His is the dominion and praise, and He has power over all things.', count: 1, src: 'Muslim 593' },
    { ar: 'اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ', tr: 'O Allah, none can withhold what You give, and none can give what You withhold.', count: 1, src: 'Al-Bukhari 844' },
    { ar: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', tr: 'O Allah, help me to remember You, thank You, and worship You excellently.', count: 1, src: 'Abu Dawud 1522' },
    { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ', tr: 'There is no god but Allah alone, with no partner; His is the dominion and praise; He gives life and death.', count: 10, src: 'At-Tirmidhi 3474' },
  ]},
  { id: 'awrad', title: 'Daily Awrad', ar: 'الأوراد اليومية', when: 'Any time', glyph: '❋', items: [
    { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', tr: 'There is no god but Allah alone, with no partner.', count: 100, src: 'Al-Bukhari 3293' },
    { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', tr: 'O Allah, send blessings upon Muhammad and the family of Muhammad.', count: 100, src: 'Muslim 384' },
    { ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ', tr: 'I seek the forgiveness of Allah the Magnificent and turn to Him.', count: 100, src: 'Muslim 2702' },
  ]},
  { id: 'favorites', title: 'Favorites', ar: 'المفضلة', when: 'Your saved athkar', glyph: '♡', items: [
    { ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', tr: 'Allah is sufficient for us, and He is the best Disposer of affairs.', count: 7, src: 'Quran 3:173' },
    { ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'There is no power and no strength except with Allah.', count: 33, src: 'Al-Bukhari 4205' },
  ]},
];
export const HISN_CHAPTERS = [
  'When waking up', 'When wearing a garment', 'Before entering the toilet',
  'When leaving the home', 'When entering the mosque', 'After the adhan',
  'For anxiety and sorrow', 'For debt', 'When travelling', 'When it rains',
  'For the sick', 'When visiting the graveyard', 'Before eating', 'After eating',
  'When sneezing', 'For protection from the evil eye',
];

export const ALERT_HADITH = [
  { id: 'h1', ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ', text: 'Actions are but by intentions, and every person shall have only that which he intended.', src: 'Al-Bukhari 1 · Muslim 1907', grade: 'Sahih', surah: 2 },
  { id: 'h2', ar: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', text: 'The best among you are those who learn the Quran and teach it.', src: 'Al-Bukhari 5027', grade: 'Sahih', surah: 1 },
  { id: 'h3', ar: 'يَسِّرُوا وَلَا تُعَسِّرُوا', text: 'Make things easy and do not make them difficult; give glad tidings and do not repel people.', src: 'Al-Bukhari 69', grade: 'Sahih', surah: 94 },
  { id: 'h4', ar: 'الطُّهُورُ شَطْرُ الْإِيمَانِ', text: 'Purity is half of faith, and Alhamdulillah fills the scale.', src: 'Muslim 223', grade: 'Sahih', surah: 5 },
  { id: 'h5', ar: 'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ', text: 'Whoever reads a letter from the Book of Allah earns a good deed for it.', src: 'At-Tirmidhi 2910', grade: 'Hasan sahih', surah: 36 },
];

/** Counts are loaded catalogue rows only (recount vs libraryData +
 *  Tayiba JSON + MUSHAFS) — never double-counted, never full-set
 *  claims. GoldenLibrary recomputes prints/translations live. */
export const BOOK_CATEGORIES = [
  { id: 'prints', name: 'Quran Prints', glyph: '▤', count: 7, color: '#16233F' },
  { id: 'tafsir', name: 'Tafsir', glyph: '✎', count: 12, color: '#14532D' },
  { id: 'translations', name: 'Translations', glyph: '◈', count: 30, color: '#6D1B4E' },
  { id: 'hadith', name: 'Hadith', glyph: '❋', count: 12, color: '#7A3B06' },
  { id: 'causes', name: 'Causes of Revelation', glyph: '☀', count: 6, color: '#004D5A' },
  { id: 'meanings', name: 'Meanings of Words', glyph: 'Aa', count: 8, color: '#3E2723' },
  { id: 'grammar', name: 'Grammar (I‘rab)', glyph: '§', count: 7, color: '#263238' },
  { id: 'morphology', name: 'Morphology (Sarf)', glyph: '◆', count: 6, color: '#4A148C' },
  { id: 'balaghah', name: 'Balaghah (Rhetoric)', glyph: '✦', count: 6, color: '#880E4F' },
  { id: 'dua', name: 'Dua & Adhkar', glyph: '❋', count: 8, color: '#7A3B06' },
  { id: 'seerah', name: 'Seerah & History', glyph: '☾', count: 6, color: '#004D5A' },
  { id: 'foundations', name: 'Foundations & Kids', glyph: '✎', count: 8, color: '#263238' },
];
export const SUGGESTED_BOOKS = [
  { title: 'Mushaf — Madinah Print', meta: 'Hafs · 604 pages', color: '#16233F', route: 'Cover' },
  { title: 'Tafsir — Abridged', meta: 'Licensed source pending', color: '#14532D', route: 'Catalogue' },
  { title: 'Hisn al-Muslim', meta: '114 categories · text licence pending', color: '#7A3B06', route: 'Athkar' },
  { title: '40 Rabbana Duas', meta: 'Quranic supplications', color: '#004D5A', route: 'Rabbana' },
  { title: '99 Names', meta: 'Meanings & virtues', color: '#6D1B4E', route: 'Names' },
  { title: 'Foundations & Qaida', meta: 'Learn pathway', color: '#263238', route: 'Foundations' },
];

/** editionId = verified public islamic.network audio edition for
 *  THAT reciter/style; null = no verified stream in hand, so the row
 *  plays the labelled Alafasy sample voice and says so (D5). */
export type AudioReciterRow = { name: string; meta: string; surah: number;
  editionId: string | null; bitrate?: number };
export const AUDIO_SECTIONS: { id: string; title: string; reciters: AudioReciterRow[] }[] = [
  { id: 'suggested', title: 'Suggested', reciters: [
    { name: 'Mishary Rashid Alafasy', meta: 'Murattal · full Mushaf', surah: 1, editionId: 'ar.alafasy', bitrate: 128 },
    { name: 'Saad Al-Ghamdi', meta: 'Murattal · full Mushaf', surah: 36, editionId: null },
  ]},
  { id: 'murattal', title: 'Murattal', reciters: [
    { name: 'Mahmoud Khalil Al-Husary', meta: 'Murattal · teaching pace', surah: 2, editionId: 'ar.husary', bitrate: 128 },
    { name: 'Abdul Rahman Al-Sudais', meta: 'Murattal · Haramain', surah: 18, editionId: 'ar.abdurrahmaansudais', bitrate: 192 },
    { name: 'Maher Al-Muaiqly', meta: 'Murattal · Haramain', surah: 67, editionId: 'ar.mahermuaiqly', bitrate: 128 },
  ]},
  { id: 'mujawwad', title: 'Mujawwad', reciters: [
    { name: 'Abdul Basit Abdul Samad', meta: 'Mujawwad · classic', surah: 55, editionId: null },
    { name: 'Mohamed Siddiq El-Minshawi', meta: 'Mujawwad · classic', surah: 12, editionId: null },
  ]},
  { id: 'hadr', title: 'Hadr (fast pace)', reciters: [
    { name: 'Ibrahim Al-Akhdar', meta: 'Hadr · revision pace', surah: 78, editionId: null },
  ]},
  { id: 'learning', title: 'Learning & Repetition', reciters: [
    { name: 'Husary — Muallim', meta: 'Repeat-after-me · hifz', surah: 112, editionId: null },
    { name: 'Ayah-by-ayah drills', meta: 'Loop ranges · Memorise', surah: 1, editionId: 'ar.alafasy', bitrate: 128 },
  ]},
  { id: 'translated', title: 'Translated Recitation', reciters: [
    { name: 'Arabic + English', meta: 'Verse then meaning', surah: 1, editionId: null },
    { name: 'Arabic + Urdu', meta: 'Verse then meaning', surah: 36, editionId: null },
  ]},
];

export const ARABIC_TOPICS = [
  'الصبر', 'الرحمة', 'الشكر', 'التقوى', 'الجنة', 'النار', 'الصلاة', 'الزكاة', 'الصوم', 'الحج',
];
export const MOSQUES: Record<string, { name: string; dist: string; x: number; y: number }[]> = {
  Dubai: [
    { name: 'Jumeirah Mosque', dist: '2.4 km', x: 30, y: 38 },
    { name: 'Al Farooq Omar Bin Al Khattab Mosque', dist: '4.1 km', x: 62, y: 55 },
    { name: 'Grand Mosque Bur Dubai', dist: '5.8 km', x: 45, y: 70 },
    { name: 'Al Salam Mosque', dist: '7.2 km', x: 74, y: 30 },
  ],
  'Abu Dhabi': [
    { name: 'Sheikh Zayed Grand Mosque', dist: '6.3 km', x: 48, y: 52 },
    { name: 'Maryam Umm Eisa Mosque', dist: '3.0 km', x: 34, y: 40 },
  ],
  Sharjah: [
    { name: 'Al Noor Mosque', dist: '1.8 km', x: 42, y: 46 },
    { name: 'King Faisal Mosque', dist: '3.5 km', x: 64, y: 62 },
  ],
};
export const QIBLA_BY_CITY: Record<string, number> = {
  Dubai: 258.2, 'Abu Dhabi': 258.5, Sharjah: 258.1,
};
