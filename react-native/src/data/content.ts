
export const AZKAR_SETS = [
 {id:'morning',title:'Morning Azkar',when:'After Fajr',items:[
  {ar:'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ',tr:'We have entered the morning and the dominion belongs to Allah.',count:1,src:'Muslim 2723'},
  {ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'Glory and praise be to Allah.',count:100,src:'Muslim 2692'},
  {ar:'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا',tr:'O Allah, by You we enter morning and evening.',count:1,src:'At-Tirmidhi 3391'},
  {ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',tr:'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.',count:1,src:'Ibn Majah 925'},
  {ar:'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',tr:'Allah is sufficient for me; there is no god but He. In Him I trust, Lord of the Mighty Throne.',count:7,src:'Abu Dawud 5081'}]},
 {id:'evening',title:'Evening Azkar',when:'After Asr',items:[
  {ar:'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ',tr:'We have entered the evening and the dominion belongs to Allah.',count:1,src:'Muslim 2723'},
  {ar:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',tr:'I seek refuge in Allah’s perfect words from the evil of what He created.',count:3,src:'Muslim 2708'},
  {ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ',tr:'In the name of Allah, with whose name nothing on earth or in heaven can harm.',count:3,src:'Abu Dawud 5088'}]},
 {id:'after-salah',title:'Azkar After Salah',when:'After each prayer',items:[
  {ar:'أَسْتَغْفِرُ اللَّهَ',tr:'I seek Allah’s forgiveness.',count:3,src:'Muslim 591'},
  {ar:'سُبْحَانَ اللَّهِ',tr:'Glory be to Allah.',count:33,src:'Muslim 595'},
  {ar:'الْحَمْدُ لِلَّهِ',tr:'All praise is for Allah.',count:33,src:'Muslim 595'},
  {ar:'اللَّهُ أَكْبَرُ',tr:'Allah is the Greatest.',count:33,src:'Muslim 595'}]},
 {id:'sleep',title:'Before Sleeping',when:'At night',items:[
  {ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',tr:'In Your name, O Allah, I die and I live.',count:1,src:'Al-Bukhari 6324'},
  {ar:'آيَةُ الْكُرْسِيِّ — اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',tr:'Ayat al-Kursi (2:255) — recite full ayah in Quran tab.',count:1,src:'Quran 2:255'}]},
 {id:'ruqyah',title:'Ruqyah — Protection',when:'When needed, with care',items:[
  {ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ',tr:'In the name of Allah, with whose name nothing harms.',count:3,src:'Abu Dawud 5088'}]},
];
export type RabbanaDua = { n: number; ref: string; title: string; src: string };
/** 40 DISTINCT Quranic Rabbana supplications (2026-12-16 audit fix:
 *  previously one dua repeated 40 times and only 10 shown). Arabic
 *  text streams from the Quran source in the Rabbana screen by
 *  reference; titles are original. */
export const RABBANA: RabbanaDua[] = [
 {
  "n": 1,
  "ref": "2:127",
  "title": "Accept this from us",
  "src": "Quran 2:127"
 },
 {
  "n": 2,
  "ref": "2:128",
  "title": "Make us submissive to You",
  "src": "Quran 2:128"
 },
 {
  "n": 3,
  "ref": "2:129",
  "title": "Send among them a messenger",
  "src": "Quran 2:129"
 },
 {
  "n": 4,
  "ref": "2:201",
  "title": "Good in both worlds",
  "src": "Quran 2:201"
 },
 {
  "n": 5,
  "ref": "2:250",
  "title": "Pour patience upon us",
  "src": "Quran 2:250"
 },
 {
  "n": 6,
  "ref": "2:286",
  "title": "Do not burden us beyond capacity",
  "src": "Quran 2:286"
 },
 {
  "n": 7,
  "ref": "3:8",
  "title": "Do not let our hearts deviate",
  "src": "Quran 3:8"
 },
 {
  "n": 8,
  "ref": "3:9",
  "title": "You will gather mankind",
  "src": "Quran 3:9"
 },
 {
  "n": 9,
  "ref": "3:16",
  "title": "Forgive us our sins",
  "src": "Quran 3:16"
 },
 {
  "n": 10,
  "ref": "3:38",
  "title": "Grant me righteous offspring",
  "src": "Quran 3:38"
 },
 {
  "n": 11,
  "ref": "3:53",
  "title": "Write us among the witnesses",
  "src": "Quran 3:53"
 },
 {
  "n": 12,
  "ref": "3:147",
  "title": "Forgive us and steady our feet",
  "src": "Quran 3:147"
 },
 {
  "n": 13,
  "ref": "3:191",
  "title": "You did not create this in vain",
  "src": "Quran 3:191"
 },
 {
  "n": 14,
  "ref": "3:192",
  "title": "Whoever enters Fire is disgraced",
  "src": "Quran 3:192"
 },
 {
  "n": 15,
  "ref": "3:193",
  "title": "We heard the caller to faith",
  "src": "Quran 3:193"
 },
 {
  "n": 16,
  "ref": "3:194",
  "title": "Grant us what You promised",
  "src": "Quran 3:194"
 },
 {
  "n": 17,
  "ref": "5:83",
  "title": "Our Lord, we believe — write us with witnesses",
  "src": "Quran 5:83"
 },
 {
  "n": 18,
  "ref": "7:23",
  "title": "We wronged ourselves",
  "src": "Quran 7:23"
 },
 {
  "n": 19,
  "ref": "7:47",
  "title": "Do not place us with wrongdoers",
  "src": "Quran 7:47"
 },
 {
  "n": 20,
  "ref": "7:89",
  "title": "Decide between us in truth",
  "src": "Quran 7:89"
 },
 {
  "n": 21,
  "ref": "7:126",
  "title": "Pour patience and let us die as Muslims",
  "src": "Quran 7:126"
 },
 {
  "n": 22,
  "ref": "7:151",
  "title": "Forgive me and my brother",
  "src": "Quran 7:151"
 },
 {
  "n": 23,
  "ref": "10:85",
  "title": "Do not make us a trial",
  "src": "Quran 10:85"
 },
 {
  "n": 24,
  "ref": "10:86",
  "title": "Save us by Your mercy",
  "src": "Quran 10:86"
 },
 {
  "n": 25,
  "ref": "10:88",
  "title": "Our Lord, You gave Pharaoh wealth",
  "src": "Quran 10:88"
 },
 {
  "n": 26,
  "ref": "14:35",
  "title": "Make this city secure",
  "src": "Quran 14:35"
 },
 {
  "n": 27,
  "ref": "14:37",
  "title": "Settle my offspring by Your House",
  "src": "Quran 14:37"
 },
 {
  "n": 28,
  "ref": "14:38",
  "title": "You know what we conceal",
  "src": "Quran 14:38"
 },
 {
  "n": 29,
  "ref": "14:40",
  "title": "Make me steadfast in prayer",
  "src": "Quran 14:40"
 },
 {
  "n": 30,
  "ref": "14:41",
  "title": "Forgive me, my parents, believers",
  "src": "Quran 14:41"
 },
 {
  "n": 31,
  "ref": "18:10",
  "title": "Grant us mercy from You",
  "src": "Quran 18:10"
 },
 {
  "n": 32,
  "ref": "23:109",
  "title": "We believed, so forgive us",
  "src": "Quran 23:109"
 },
 {
  "n": 33,
  "ref": "25:65",
  "title": "Avert the punishment of Hell",
  "src": "Quran 25:65"
 },
 {
  "n": 34,
  "ref": "25:74",
  "title": "Comfort of eyes in family",
  "src": "Quran 25:74"
 },
 {
  "n": 35,
  "ref": "40:7",
  "title": "Forgive those who repented",
  "src": "Quran 40:7"
 },
 {
  "n": 36,
  "ref": "40:8",
  "title": "Admit them to Gardens of Eden",
  "src": "Quran 40:8"
 },
 {
  "n": 37,
  "ref": "59:10",
  "title": "Forgive us and our brothers",
  "src": "Quran 59:10"
 },
 {
  "n": 38,
  "ref": "60:4",
  "title": "In You we trust",
  "src": "Quran 60:4"
 },
 {
  "n": 39,
  "ref": "60:5",
  "title": "Do not make us a trial for disbelievers",
  "src": "Quran 60:5"
 },
 {
  "n": 40,
  "ref": "66:8",
  "title": "Perfect our light and forgive us",
  "src": "Quran 66:8"
 }
];
export const NAMES = 'Ar-Rahman Ar-Raheem Al-Malik Al-Quddus As-Salam Al-Mumin Al-Muhaymin Al-Aziz Al-Jabbar Al-Mutakabbir Al-Khaliq Al-Bari Al-Musawwir Al-Ghaffar Al-Qahhar Al-Wahhab Ar-Razzaq Al-Fattah Al-Alim Al-Qabid Al-Basit Al-Khafid Ar-Rafi Al-Muizz Al-Mudhill As-Sami Al-Basir Al-Hakam Al-Adl Al-Latif Al-Khabir Al-Halim Al-Azim Al-Ghafoor Ash-Shakoor Al-Ali Al-Kabeer Al-Hafeez Al-Muqeet Al-Haseeb Al-Jaleel Al-Kareem Ar-Raqeeb Al-Mujeeb Al-Wasi Al-Hakeem Al-Wadood Al-Majeed Al-Baith Ash-Shaheed Al-Haqq Al-Wakeel Al-Qawiyy Al-Mateen Al-Waliyy Al-Hameed Al-Muhsi Al-Mubdi Al-Mueed Al-Muhyi Al-Mumeet Al-Hayy Al-Qayyoom Al-Wajid Al-Maajid Al-Waahid As-Samad Al-Qaadir Al-Muqtadir Al-Muqaddim Al-Muakhkhir Al-Awwal Al-Aakhir Az-Zaahir Al-Baatin Al-Waali Al-Mutaali Al-Barr At-Tawwaab Al-Muntaqim Al-Afuww Ar-Raoof Maalik-ul-Mulk Dhul-Jalaali wal-Ikraam Al-Muqsit Al-Jaami Al-Ghaniyy Al-Mughni Al-Maani Ad-Daarr An-Naafi An-Noor Al-Haadi Al-Badee Al-Baaqi Al-Waarith Ar-Rasheed As-Saboor'.split(' ');
/** Provenance for the 99 Names list/glosses: traditional enumeration
 *  (hadith of the ninety-nine names, Al-Bukhari 2736 · Muslim 2677);
 *  short glosses are original wording in this preview. The full
 *  sourced explanation set (Dorar) is licence/attribution-pending —
 *  never presented as cleared. */
export const NAMES_SOURCE =
  'Traditional 99-name enumeration (Al-Bukhari 2736 · Muslim 2677); ' +
  'short glosses original to this preview; expanded sourced ' +
  'explanations licence-pending.';
export type HadithItem = { text: string; src: string; grade: string;
  collection: string; ar: string };
/** Sourced hadith sample set with grading per hadith (unique refs; count = HADITH.length, shown as sample). Short
 *  texts in original translation wording; full collections are
 *  catalogue-loaded in Books and licence-pending for full text. */
export const HADITH: HadithItem[] = [
 {
  "text": "Actions are but by intentions, and every person shall have only that which he intended.",
  "src": "Al-Bukhari 1 · Muslim 1907",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ"
 },
 {
  "text": "The best among you are those who learn the Quran and teach it.",
  "src": "Al-Bukhari 5027",
  "grade": "Sahih",
  "collection": "Bukhari",
  "ar": "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ"
 },
 {
  "text": "Make things easy and do not make them difficult; give glad tidings and do not repel people.",
  "src": "Al-Bukhari 69",
  "grade": "Sahih",
  "collection": "Bukhari",
  "ar": "يَسِّرُوا وَلَا تُعَسِّرُوا"
 },
 {
  "text": "Purity is half of faith, and Alhamdulillah fills the scale.",
  "src": "Muslim 223",
  "grade": "Sahih",
  "collection": "Muslim",
  "ar": "الطُّهُورُ شَطْرُ الْإِيمَانِ"
 },
 {
  "text": "Whoever reads a letter from the Book of Allah earns a good deed for it.",
  "src": "At-Tirmidhi 2910",
  "grade": "Hasan sahih",
  "collection": "Tirmidhi",
  "ar": "مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ"
 },
 {
  "text": "None of you truly believes until he loves for his brother what he loves for himself.",
  "src": "Al-Bukhari 13 · Muslim 45",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ"
 },
 {
  "text": "The most beloved deeds to Allah are the most consistent, even if small.",
  "src": "Al-Bukhari 6464 · Muslim 783",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ"
 },
 {
  "text": "Whoever believes in Allah and the Last Day, let him speak good or remain silent.",
  "src": "Al-Bukhari 6018 · Muslim 47",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ"
 },
 {
  "text": "Make use of five before five: youth before old age, health before sickness, wealth before poverty, free time before busyness, life before death.",
  "src": "Al-Hakim 7846",
  "grade": "Sahih (al-Hakim)",
  "collection": "Mustadrak",
  "ar": "اغْتَنِمْ خَمْسًا قَبْلَ خَمْسٍ"
 },
 {
  "text": "The upper hand is better than the lower hand; the upper hand gives, the lower takes.",
  "src": "Al-Bukhari 1429 · Muslim 1033",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى"
 },
 {
  "text": "Whoever removes a hardship of this world from a believer, Allah removes a hardship of the Day of Resurrection from him.",
  "src": "Muslim 2699",
  "grade": "Sahih",
  "collection": "Muslim",
  "ar": "مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً مِنْ كُرَبِ الدُّنْيَا"
 },
 {
  "text": "Allah does not look at your forms or wealth, but at your hearts and deeds.",
  "src": "Muslim 2564",
  "grade": "Sahih",
  "collection": "Muslim",
  "ar": "إِنَّ اللَّهَ لَا يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ"
 },
 {
  "text": "The best of you are the best in character.",
  "src": "Al-Bukhari 3559",
  "grade": "Sahih",
  "collection": "Bukhari",
  "ar": "إِنَّ مِنْ خِيَارِكُمْ أَحْسَنَكُمْ أَخْلَاقًا"
 },
 {
  "text": "Whoever prays Fajr in congregation... whoever sits remembering Allah until sunrise then prays two rakahs has the reward of Hajj and Umrah, complete.",
  "src": "At-Tirmidhi 586",
  "grade": "Hasan",
  "collection": "Tirmidhi",
  "ar": "مَنْ صَلَّى الْفَجْرَ فِي جَمَاعَةٍ"
 },
 {
  "text": "Two words light on the tongue, heavy on the scale, beloved to the Most Merciful: SubhanAllahi wa bihamdih, SubhanAllahil Azim.",
  "src": "Al-Bukhari 6682 · Muslim 2694",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ"
 },
 {
  "text": "Whoever says SubhanAllahi wa bihamdih 100 times, his sins are forgiven even if like the foam of the sea.",
  "src": "Al-Bukhari 6405 · Muslim 2691",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "مَنْ قَالَ سُبْحَانَ اللَّهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ"
 },
 {
  "text": "The prayer in congregation is twenty-seven degrees better than prayer alone.",
  "src": "Al-Bukhari 645 · Muslim 650",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "صَلَاةُ الْجَمَاعَةِ تَفْضُلُ صَلَاةَ الْفَذِّ"
 },
 {
  "text": "Whoever fasts Ramadan in faith and hope of reward, his past sins are forgiven.",
  "src": "Al-Bukhari 38 · Muslim 760",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا"
 },
 {
  "text": "Take from deeds what you can bear; Allah does not tire until you tire.",
  "src": "Al-Bukhari 43 · Muslim 785",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "خُذُوا مِنَ الأَعْمَالِ مَا تُطِيقُونَ"
 },
 {
  "text": "Part of the excellence of a person’s Islam is leaving what does not concern him.",
  "src": "At-Tirmidhi 2317",
  "grade": "Hasan",
  "collection": "Tirmidhi",
  "ar": "مِنْ حُسْنِ إِسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ"
 },
 {
  "text": "The strong is not the one who overcomes people by wrestling; the strong controls himself in anger.",
  "src": "Al-Bukhari 6114 · Muslim 2609",
  "grade": "Sahih",
  "collection": "Bukhari & Muslim",
  "ar": "لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ"
 },
 {
  "text": "Whoever guides to good has a reward like the one who does it.",
  "src": "Muslim 1893",
  "grade": "Sahih",
  "collection": "Muslim",
  "ar": "مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ"
 },
 {
  "text": "Do not belittle any good deed, even meeting your brother with a cheerful face.",
  "src": "Muslim 2626",
  "grade": "Sahih",
  "collection": "Muslim",
  "ar": "لَا تَحْقِرَنَّ مِنَ الْمَعْرُوفِ شَيْئًا"
 },
 {
  "text": "Be in this world as though you were a stranger or a traveller.",
  "src": "Al-Bukhari 6416",
  "grade": "Sahih",
  "collection": "Bukhari",
  "ar": "كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ"
 },
 { "text": "The best of you are those who are best to their families, and I am the best of you to my family.",
   "src": "At-Tirmidhi 3895", "grade": "Sahih", "collection": "Tirmidhi",
   "ar": "خَيْرُكُمْ خَيْرُكُمْ لِأَهْلِهِ" },
 { "text": "Removing something harmful from the road is charity.",
   "src": "Al-Bukhari 2989 · Muslim 1009", "grade": "Sahih",
   "collection": "Bukhari & Muslim", "ar": "وَيُمِيطُ الأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ" },
 { "text": "Feed the hungry, visit the sick, and free the captive.",
   "src": "Al-Bukhari 5373", "grade": "Sahih", "collection": "Bukhari",
   "ar": "أَطْعِمُوا الْجَائِعَ، وَعُودُوا الْمَرِيضَ" },
 { "text": "Allah is Gentle and loves gentleness in all things.",
   "src": "Al-Bukhari 6927 · Muslim 2165", "grade": "Sahih",
   "collection": "Bukhari & Muslim", "ar": "إِنَّ اللَّهَ رَفِيقٌ يُحِبُّ الرِّفْقَ فِي الأَمْرِ كُلِّهِ" },
 { "text": "The merciful are shown mercy by the Most Merciful; be merciful to those on earth.",
   "src": "At-Tirmidhi 1924", "grade": "Hasan sahih", "collection": "Tirmidhi",
   "ar": "الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ" }
];
export const FOUNDATIONS = ['5 Pillars of Islam','How to make Wudu — step by step','How to Pray — rakats Fard/Sunnah/Nafl/Witr','Six Kalimas with pronunciation','Ayat al-Kursi memorisation','99 Names — meanings and virtues','Qaida Noorania — letters to words','Kids: Arabic alphabet to full words'];
export const CALM = ['Breathing — 4-4-6 calm','Sleep wind-down adhkar','Rain / nature sounds (licensed audio placeholder)','Anxiety: duas and grounding','Grief: mercy, no streaks'];
export const SEERAH = ['Makkah: revelation begins','Migration to Madinah','Badr and Uhud — lessons','Treaty of Hudaybiyyah','Conquest of Makkah — mercy','Farewell Sermon'];
export type MushafEdition = {
  id: string; name: string; riwayah: string; pages: number; note: string;
  /** Only editions with licensed artwork in hand may be selected.
   *  D2: Warsh/Qaloon and every non-Hafs / print-specific edition is
   *  catalogue-only until its own licensed artwork arrives — Hafs
   *  pages must NEVER be substituted under another riwayah/print. */
  selectable: boolean; licencePending: boolean;
};
export const MUSHAFS: MushafEdition[] = [
 {id:'hafs',name:'Mushaf Hafs',riwayah:"Hafs 'an 'Asim",pages:604,selectable:true,licencePending:false,note:'Madinah print 2001 (1422H) — printed Mushaf al-Madinah SVG pages (KFQC Hafs, quran-ws)'},
 {id:'hafs-1985',name:'Mushaf Hafs 1985',riwayah:"Hafs 'an 'Asim",pages:604,selectable:false,licencePending:true,note:'Licence pending — print-specific 1985 (1405H) artwork not in hand; not selectable, no substitute print shown'},
 {id:'hafs-2017',name:'Mushaf Hafs 2017',riwayah:"Hafs 'an 'Asim",pages:604,selectable:false,licencePending:true,note:'Licence pending — print-specific 2017 (1439H) artwork not in hand; not selectable, no substitute print shown'},
 {id:'warsh',name:'Mushaf Warsh',riwayah:"Warsh 'an Nafi'",pages:604,selectable:false,licencePending:true,note:'Licence pending — Warsh artwork not in hand; not selectable, Hafs is never substituted for Warsh'},
 {id:'fahd',name:'Mushaf Fahd',riwayah:'King Fahd Complex print',pages:604,selectable:false,licencePending:true,note:'Licence pending — Fahd Complex edition not verified; not selectable, no substitute print shown'},
 {id:'qaloon',name:'Mushaf Qaloon',riwayah:"Qaloon 'an Nafi'",pages:604,selectable:false,licencePending:true,note:'Licence pending — Qaloon artwork not in hand; not selectable, Hafs is never substituted for Qaloon'},
 {id:'indopak',name:'Mushaf Indo-Pak',riwayah:'Indo-Pak script',pages:604,selectable:false,licencePending:true,note:'Licence pending — Indo-Pak script artwork not in hand; not selectable, no substitute script shown'},
];
export const isSelectableMushaf = (id: string) =>
  MUSHAFS.some((m) => m.id === id && m.selectable);
export const RECITERS = ['Mishary Rashid Alafasy','Abdul Rahman Al-Sudais','Saad Al-Ghamdi','Maher Al-Muaiqly','Abdul Basit Abdul Samad','Husary (Murattal)'];
export const TRANSLATIONS = ['Saheeh International (EN)','Pickthall (EN)','Urdu — Jalandhry','Urdu — Maududi','Indonesian','Bangla','Turkish','French'];
export const TAFSEERS = ['Ibn Kathir (abridged)','As-Saadi','Al-Jalalayn','Tafseer Muyassar'];
