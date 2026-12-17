// ───────────── Themes ─────────────
// Four style directions: two inspired by references (night-sky companion, classic golden mushaf)
// and two optimisations of the user's own apps (Athar, Quran Tayiba).
const THEMES = {
  night: {
    id: 'night', name: 'Night Sky', note: 'Celestial navy + gold, illustrated skyline',
    dark: true, stars: true,
    bg: '#0A1122', bgTop: '#101C3A', card: 'rgba(24,34,62,.78)', cardSolid: '#18223E', line: 'rgba(148,163,184,.16)',
    ink: '#F3EFE6', ink2: '#95A1B9', accent: '#E2B24A', accentInk: '#17120A', soft: 'rgba(226,178,74,.13)',
    cta: '#E2B24A', ctaInk: '#17120A', cta2: '#1E2A4C', cta2Ink: '#F3EFE6',
    title: '#F3EFE6', sky1: '#08102A', sky2: '#26345E', silhouette: '#050A18', glow: '#F4C462',
    display: "'Newsreader', serif", displayWeight: 500, radius: 20, tabBg: 'rgba(13,21,42,.9)', pageAuto: 'night',
  },
  golden: {
    id: 'golden', name: 'Golden Mushaf', note: 'Cream paper, ochre gold, classic ornament',
    dark: false, pattern: true,
    bg: '#F7F1E4', bgTop: '#F2E7CF', card: '#FFFCF5', cardSolid: '#FFFCF5', line: '#E7D7B4',
    ink: '#241C0F', ink2: '#7D6E53', accent: '#A8772A', accentInk: '#FFF8E8', soft: '#F2E4C2',
    cta: '#A8772A', ctaInk: '#FFF8E8', cta2: '#EFE3C7', cta2Ink: '#4A3714',
    title: '#3B2B0E', sky1: '#F6EBD0', sky2: '#E8CF96', silhouette: '#B4883A', glow: '#FFF4D2',
    display: "'Amiri', serif", displayWeight: 700, radius: 14, tabBg: 'rgba(255,251,240,.94)', pageAuto: 'cream',
  },
  oasis: {
    id: 'oasis', name: 'Athar Oasis', note: 'Your Athar: sand, mosque green, deep brown',
    dark: false,
    bg: '#F2E9D2', bgTop: '#EDE0BE', card: '#FBF6E8', cardSolid: '#FBF6E8', line: '#E1D2AB',
    ink: '#1F2A1E', ink2: '#6F6A55', accent: '#1E8B53', accentInk: '#FFFFFF', soft: '#DCEAD5',
    cta: '#3A2806', ctaInk: '#FFF6E0', cta2: '#E4D7B4', cta2Ink: '#3A2806',
    title: '#7A5C0E', sky1: '#F5ECD3', sky2: '#E3D2A2', silhouette: '#1E8B53', glow: '#F8E7A6',
    display: "'Sora', sans-serif", displayWeight: 700, radius: 22, tabBg: 'rgba(251,246,232,.94)', pageAuto: 'sepia',
  },
  tayiba: {
    id: 'tayiba', name: 'Tayiba Refined', note: 'Your Quran Tayiba: calm white, bronze',
    dark: false,
    bg: '#F3F2EE', bgTop: '#F3F2EE', card: '#FFFFFF', cardSolid: '#FFFFFF', line: '#E8E5DC',
    ink: '#141311', ink2: '#6F6A60', accent: '#8B5A14', accentInk: '#FFFFFF', soft: '#F6ECD9',
    cta: '#8B5A14', ctaInk: '#FFFFFF', cta2: '#EFEBE2', cta2Ink: '#141311',
    title: '#141311', sky1: '#F8F1E3', sky2: '#EEDDBA', silhouette: '#8B5A14', glow: '#FFFFFF',
    display: "'DM Sans', sans-serif", displayWeight: 700, radius: 26, tabBg: 'rgba(255,255,255,.95)', pageAuto: 'white',
  },
};

const PAGE_COLORS = {
  cream: { name: 'Cream', bg: '#FBF5E6', ink: '#1B160E', frame: '#B0832F' },
  white: { name: 'White', bg: '#FFFFFF', ink: '#111111', frame: '#9A6A1E' },
  sepia: { name: 'Sepia', bg: '#F0E2C2', ink: '#3A2A12', frame: '#8E6420' },
  mint:  { name: 'Mint',  bg: '#E8F0E3', ink: '#17251A', frame: '#3F7F52' },
  dusk:  { name: 'Dusk',  bg: '#1D2433', ink: '#E9E4D8', frame: '#C9A55A' },
  night: { name: 'Night', bg: '#060606', ink: '#E4DFD3', frame: '#B89650' },
};

// Dubai, Thu 17 Dec 2026 · 8 Rajab 1448
const PRAYERS = [
  { id: 'fajr', en: 'Fajr', ar: 'الفجر', t: '05:33' },
  { id: 'sunrise', en: 'Sunrise', ar: 'الشروق', t: '06:53', boundary: true },
  { id: 'dhuhr', en: 'Dhuhr', ar: 'الظهر', t: '12:16' },
  { id: 'asr', en: 'Asr', ar: 'العصر', t: '15:14' },
  { id: 'maghrib', en: 'Maghrib', ar: 'المغرب', t: '17:34' },
  { id: 'isha', en: 'Isha', ar: 'العشاء', t: '18:54' },
];
const HIJRI = '8 Rajab 1448';
const CITY = 'Dubai';
const QIBLA_DEG = 258;

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[d]);
const fmt = (n) => n.toLocaleString('en-US');

function useDubaiNow() {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const d = new Date(now + 4 * 3600 * 1000);
  const secs = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
  return { secs, hhmm: String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') };
}

function prayerState(secs) {
  const list = PRAYERS.filter((p) => !p.boundary);
  let next = list.find((p) => toMin(p.t) * 60 > secs);
  let diff;
  if (next) diff = toMin(next.t) * 60 - secs;
  else { next = list[0]; diff = 86400 - secs + toMin(next.t) * 60; }
  const idx = list.indexOf(next);
  const current = list[(idx - 1 + list.length) % list.length];
  const h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60), s = diff % 60;
  return { next, current, countdown: `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, hm: h ? `${h}h ${m}m` : `${m}m` };
}

// ───────────── Quran ─────────────
const SURAHS = [
  { n: 1, en: 'Al-Faatiha', mean: 'The Opening', ar: 'الفاتحة', ayahs: 7, type: 'Meccan', page: 1 },
  { n: 2, en: 'Al-Baqara', mean: 'The Cow', ar: 'البقرة', ayahs: 286, type: 'Medinan', page: 2 },
  { n: 3, en: "Aal-i-Imraan", mean: 'The Family of Imran', ar: 'آل عمران', ayahs: 200, type: 'Medinan', page: 50 },
  { n: 4, en: 'An-Nisaa', mean: 'The Women', ar: 'النساء', ayahs: 176, type: 'Medinan', page: 77 },
  { n: 5, en: "Al-Maaida", mean: 'The Table', ar: 'المائدة', ayahs: 120, type: 'Medinan', page: 106 },
  { n: 18, en: 'Al-Kahf', mean: 'The Cave', ar: 'الكهف', ayahs: 110, type: 'Meccan', page: 293 },
  { n: 36, en: 'Yaseen', mean: 'Ya Sin', ar: 'يس', ayahs: 83, type: 'Meccan', page: 440 },
  { n: 67, en: 'Al-Mulk', mean: 'The Sovereignty', ar: 'الملك', ayahs: 30, type: 'Meccan', page: 562 },
];

const PAGES = [
  {
    page: 1, juz: 1, surah: 'الفاتحة', surahEn: 'Al-Faatiha', sn: 1, header: 'سُورَةُ الفَاتِحَةِ', basmala: false, centered: true,
    ayahs: [
      ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'],
      ['ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', 'All praise is due to Allah, Lord of the worlds.'],
      ['ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'The Entirely Merciful, the Especially Merciful.'],
      ['مَٰلِكِ يَوْمِ ٱلدِّينِ', 'Sovereign of the Day of Recompense.'],
      ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'It is You we worship and You we ask for help.'],
      ['ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', 'Guide us to the straight path —'],
      ['صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', 'The path of those upon whom You have bestowed favour, not of those who have earned anger, nor of those who are astray.'],
    ],
  },
  {
    page: 2, juz: 1, surah: 'البقرة', surahEn: 'Al-Baqara', sn: 2, header: 'سُورَةُ البَقَرَةِ', basmala: true, centered: true,
    ayahs: [
      ['الٓمٓ', 'Alif, Lam, Meem.'],
      ['ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ', 'This is the Book about which there is no doubt, a guidance for those conscious of Allah —'],
      ['ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقْنَٰهُمْ يُنفِقُونَ', 'Who believe in the unseen, establish prayer, and spend out of what We have provided for them,'],
      ['وَٱلَّذِينَ يُؤْمِنُونَ بِمَآ أُنزِلَ إِلَيْكَ وَمَآ أُنزِلَ مِن قَبْلِكَ وَبِٱلْءَاخِرَةِ هُمْ يُوقِنُونَ', 'And who believe in what has been revealed to you and what was revealed before you, and of the Hereafter they are certain.'],
      ['أُو۟لَٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ ۖ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ', 'Those are upon guidance from their Lord, and it is those who are the successful.'],
    ],
  },
  {
    page: 293, juz: 15, surah: 'الكهف', surahEn: 'Al-Kahf', sn: 18, header: 'سُورَةُ الكَهْفِ', basmala: true, centered: false,
    ayahs: [
      ['ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَنزَلَ عَلَىٰ عَبْدِهِ ٱلْكِتَٰبَ وَلَمْ يَجْعَل لَّهُۥ عِوَجَا ۜ', 'All praise is due to Allah, who has sent down upon His Servant the Book and has not made therein any deviance.'],
      ['قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ ٱلْمُؤْمِنِينَ ٱلَّذِينَ يَعْمَلُونَ ٱلصَّٰلِحَٰتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا', 'He has made it straight, to warn of severe punishment from Him and to give good tidings to the believers who do righteous deeds that they will have a good reward,'],
      ['مَّٰكِثِينَ فِيهِ أَبَدًا', 'In which they will remain forever,'],
      ['وَيُنذِرَ ٱلَّذِينَ قَالُوا۟ ٱتَّخَذَ ٱللَّهُ وَلَدًا', 'And to warn those who say, "Allah has taken a son."'],
      ['مَّا لَهُم بِهِۦ مِنْ عِلْمٍ وَلَا لِءَابَآئِهِمْ ۚ كَبُرَتْ كَلِمَةً تَخْرُجُ مِنْ أَفْوَٰهِهِمْ ۚ إِن يَقُولُونَ إِلَّا كَذِبًا', 'They have no knowledge of it, nor had their fathers. Grave is the word that comes out of their mouths; they speak not except a lie.'],
    ],
  },
];

// ───────────── Adhkar ─────────────
const ADHKAR = [
  { id: 'morning', en: 'Morning', ar: 'أذكار الصباح', glyph: 'الصباح', items: [
    ['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', 'We have entered the morning and the dominion belongs to Allah; all praise is for Allah.', 1],
    ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'Glory be to Allah and praise be to Him.', 100]] },
  { id: 'evening', en: 'Evening', ar: 'أذكار المساء', glyph: 'المساء', items: [
    ['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ', 'We have entered the evening and the dominion belongs to Allah; all praise is for Allah.', 1],
    ['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', 'I seek refuge in the perfect words of Allah from the evil of what He has created.', 3]] },
  { id: 'istighfar', en: 'Istighfar', ar: 'الاستغفار', glyph: 'استغفار', items: [
    ['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 'I seek the forgiveness of Allah and repent to Him.', 100]] },
  { id: 'salawat', en: 'Salawat', ar: 'الصلاة على النبي', glyph: 'صلوات', items: [
    ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 'O Allah, send prayers and peace upon our Prophet Muhammad.', 10]] },
  { id: 'prayer', en: 'After prayer', ar: 'بعد الصلاة', glyph: 'الصلاة', items: [
    ['أَسْتَغْفِرُ اللَّهَ', 'I seek the forgiveness of Allah.', 3],
    ['سُبْحَانَ اللَّهِ', 'Glory be to Allah.', 33]] },
  { id: 'sleep', en: 'Before sleep', ar: 'أذكار النوم', glyph: 'النوم', items: [
    ['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'In Your name, O Allah, I die and I live.', 1]] },
  { id: 'distress', en: 'Distress', ar: 'الكرب والهم', glyph: 'الكرب', items: [
    ['لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', 'There is no deity except You; glory be to You. I have been of the wrongdoers.', 1]] },
  { id: 'travel', en: 'Travel', ar: 'دعاء السفر', glyph: 'السفر', items: [
    ['سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ', 'Glory be to the One who has subjected this to us, and we could not have done it ourselves.', 1]] },
  { id: 'ruqyah', en: 'Ruqyah', ar: 'الرقية', glyph: 'الرقية', items: [
    ['أَعُوذُ بِاللَّهِ السَّمِيعِ الْعَلِيمِ مِنَ الشَّيْطَانِ الرَّجِيمِ', 'I seek refuge in Allah, the All-Hearing, the All-Knowing, from the accursed devil.', 1]] },
];

const TASBIH = [
  { ar: 'سُبْحَانَ اللَّهِ', tr: 'SubhanAllah', en: 'Glory be to Allah', target: 33 },
  { ar: 'الْحَمْدُ لِلَّهِ', tr: 'Alhamdulillah', en: 'All praise is due to Allah', target: 33 },
  { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allahu Akbar', en: 'Allah is the Greatest', target: 34 },
];

const ISTIGHFAR_PHRASES = [
  { ar: 'أَسْتَغْفِرُ اللَّهَ', en: 'Astaghfirullah' },
  { ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', en: 'Astaghfirullah wa atubu ilayh' },
  { ar: 'رَبِّ اغْفِرْ لِي', en: 'Rabbi ighfir li' },
];
const MILESTONES = [100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000];

// ───────────── Icons (1.7 stroke, rounded) ─────────────
const ICON_PATHS = {
  home: 'M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z',
  book: 'M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5M12 6.5C14 5 17 4.6 20 5v13c-3-.4-6 0-8 1.5M12 6.5v13',
  drop: 'M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z M9.5 14.5a2.6 2.6 0 0 0 2.5 2.4',
  beads: 'M12 4a2 2 0 1 1 0 .01M6.3 6.8a2 2 0 1 1 0 .01M17.7 6.8a2 2 0 1 1 0 .01M5 13a2 2 0 1 1 0 .01M19 13a2 2 0 1 1 0 .01M8.5 18.6a2 2 0 1 1 0 .01M15.5 18.6a2 2 0 1 1 0 .01',
  grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  menu: 'M4 7h16M4 12h16M4 17h10',
  close: 'M6 6l12 12M18 6 6 18',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M8 5v14M16 5v14',
  bookmark: 'M7 4h10v16l-5-3.5L7 20z',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1-2 3.4-1.8-.7a7 7 0 0 1-2 1.2L15 20h-4l-.3-1.6a7 7 0 0 1-2-1.2l-1.8.7-2-3.4 1.6-1a7 7 0 0 1 0-3l-1.6-1 2-3.4 1.8.7a7 7 0 0 1 2-1.2L11 4h4l.3 1.6a7 7 0 0 1 2 1.2l1.8-.7 2 3.4-1.6 1a7 7 0 0 1 0 3z',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  undo: 'M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  type: 'M5 7V5h14v2M12 5v14M9 19h6',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  calendar: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4',
  heart: 'M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10z',
  next: 'M16 6l-6 6 6 6',
  prev: 'M8 6l6 6-6 6',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3 6',
  gift: 'M4 10h16v4H4zM5 14v6h14v-6M12 10v10M12 10c-2-4-6-4-6-1.5S10 10 12 10zm0 0c2-4 6-4 6-1.5S14 10 12 10z',
  headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
  library: 'M5 4h3v16H5zM10 4h3v16h-3zM15.5 5l2.9-.8 3.1 15.5-2.9.8z',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5a1 1 0 1 0 0-.01',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  repeat: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4',
  coins: 'M12 8c4 0 7-1.3 7-3s-3-3-7-3-7 1.3-7 3 3 3 7 3zM5 5v6c0 1.7 3 3 7 3s7-1.3 7-3V5M5 11v6c0 1.7 3 3 7 3s7-1.3 7-3v-6',
  sparkle: 'M12 3l2 6.5L20.5 12 14 14l-2 7-2-7-6.5-2L10 9.5z',
  layers: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5',
  plus: 'M12 5v14M5 12h14',
  mosque: 'M4 20h16M6 20v-7M18 20v-7M6 10l0-4M18 10V6M8 20v-5a4 4 0 0 1 8 0v5M12 7a4 4 0 0 0-4 4h8a4 4 0 0 0-4-4zM12 4v3',
};
function Icon({ name, size = 22, stroke = 1.7, style, fill }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || 'none'} stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

Object.assign(window, {
  THEMES, PAGE_COLORS, PRAYERS, HIJRI, CITY, QIBLA_DEG, toMin, arNum, fmt, useDubaiNow, prayerState,
  SURAHS, PAGES, ADHKAR, TASBIH, ISTIGHFAR_PHRASES, MILESTONES, Icon,
});
