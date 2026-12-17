// v2 data: extra themes, artwork, printed mushaf editions, library (tafsir/hadith), reciters, tab sets
Object.assign(THEMES.night, { pattern: 'star8', heroArt: 'svg', body: "'Manrope', sans-serif" });
Object.assign(THEMES.golden, { pattern: 'star8', heroArt: 'palace', body: "'Manrope', sans-serif" });
Object.assign(THEMES.oasis, { pattern: 'hex', heroArt: 'svg', body: "'DM Sans', sans-serif" });
Object.assign(THEMES.tayiba, { pattern: 'star8', heroArt: 'svg', body: "'DM Sans', sans-serif" });
Object.assign(THEMES, {
  fiveskies: {
    id: 'fiveskies', name: 'Five Skies', note: 'Exact match to your recording: indigo night, serif clock, gold pills',
    dark: true, stars: true, pattern: 'star8', heroArt: 'svg', body: "'Manrope', sans-serif",
    bg: '#1A2150', bgTop: '#1A2150', card: 'rgba(52,62,120,.55)', cardSolid: '#2A3370', line: 'rgba(170,180,230,.16)',
    ink: '#F5F3EE', ink2: '#A6ACD0', accent: '#EFC873', accentInk: '#1A1A2E', soft: 'rgba(239,200,115,.16)',
    cta: '#EFC873', ctaInk: '#1A1A2E', cta2: '#2F3878', cta2Ink: '#F5F3EE',
    title: '#F5F3EE', sky1: '#161C45', sky2: '#2F3A7C', silhouette: '#1B2152', glow: '#F6C86A',
    display: "'Newsreader', serif", displayWeight: 400, radius: 22, tabBg: 'rgba(36,44,96,.92)', pageAuto: 'dusk',
  },
  illuminated: {
    id: 'illuminated', name: 'Illuminated', note: 'New: lapis & gold-leaf manuscript, arabesque',
    dark: true, stars: false, pattern: 'arabesque', heroArt: 'manuscript', body: "'Manrope', sans-serif",
    bg: '#0E1A3A', bgTop: '#12224A', card: 'rgba(22,40,86,.82)', cardSolid: '#172A58', line: 'rgba(217,178,95,.22)',
    ink: '#F4EAD2', ink2: '#B5A985', accent: '#D9B25F', accentInk: '#0E1A3A', soft: 'rgba(217,178,95,.14)',
    cta: '#D9B25F', ctaInk: '#0E1A3A', cta2: '#1C3166', cta2Ink: '#F4EAD2',
    title: '#F1D58E', sky1: '#0E1A3A', sky2: '#1E3570', silhouette: '#0A1430', glow: '#E9C779',
    display: "'Amiri', serif", displayWeight: 700, radius: 16, tabBg: 'rgba(14,26,58,.92)', pageAuto: 'cream',
  },
  andalus: {
    id: 'andalus', name: 'Andalus', note: 'New: emerald zellige, ivory, terracotta',
    dark: false, pattern: 'zellige', heroArt: 'svg', body: "'DM Sans', sans-serif",
    bg: '#F4EFE5', bgTop: '#E9F0E8', card: '#FFFDF8', cardSolid: '#FFFDF8', line: '#DCE3D6',
    ink: '#14231E', ink2: '#5F6B64', accent: '#0F6B57', accentInk: '#FFFFFF', soft: '#DDEDE5',
    cta: '#0F6B57', ctaInk: '#FFFFFF', cta2: '#F1E3D6', cta2Ink: '#8A3A22',
    title: '#0E4A3C', sky1: '#E5F0EA', sky2: '#C9DED2', silhouette: '#0F6B57', glow: '#F6E3B4',
    display: "'Newsreader', serif", displayWeight: 600, radius: 18, tabBg: 'rgba(255,253,248,.94)', pageAuto: 'mint',
  },
});

// ── Glass + gradient themes ──
Object.assign(THEMES, {
  aurora: {
    id: 'aurora', name: 'Aurora Glass', note: 'Glass: teal–violet aurora, frosted cards', glass: true,
    dark: true, stars: true, pattern: 'star8', heroArt: 'svg', body: "'Manrope', sans-serif",
    bg: '#0A1630', bgTop: '#0A1630', card: 'rgba(255,255,255,.09)', cardSolid: '#182A55', line: 'rgba(255,255,255,.16)',
    ink: '#F2F6FF', ink2: '#AAB7D8', accent: '#7EE6CF', accentInk: '#06221C', soft: 'rgba(126,230,207,.16)',
    cta: 'linear-gradient(135deg,#8DF2DA,#9DB4FF 55%,#C59BFF)', ctaInk: '#0A1630', cta2: 'rgba(255,255,255,.1)', cta2Ink: '#F2F6FF',
    title: '#F2F6FF', sky1: '#0B1F45', sky2: '#3A2A7A', silhouette: '#08122A', glow: '#9FF5E0',
    mesh: 'radial-gradient(60% 40% at 10% 8%, rgba(46,196,170,.55), transparent 70%), radial-gradient(55% 40% at 95% 25%, rgba(124,82,230,.55), transparent 70%), radial-gradient(70% 45% at 50% 95%, rgba(214,80,170,.35), transparent 70%), linear-gradient(180deg,#0A1630,#0D1838)',
    display: "'Newsreader', serif", displayWeight: 400, radius: 24, tabBg: 'rgba(30,44,90,.42)', pageAuto: 'dusk',
  },
  rosedusk: {
    id: 'rosedusk', name: 'Rose Dusk Glass', note: 'Glass: peach → lilac Maghrib sky', glass: true,
    dark: false, pattern: 'arabesque', heroArt: 'svg', body: "'Manrope', sans-serif",
    bg: '#F6E9EE', bgTop: '#F6E9EE', card: 'rgba(255,255,255,.5)', cardSolid: '#FFF7FA', line: 'rgba(255,255,255,.75)',
    ink: '#2B1A2A', ink2: '#7A6175', accent: '#B24D7E', accentInk: '#FFFFFF', soft: 'rgba(178,77,126,.13)',
    cta: 'linear-gradient(135deg,#D0627F,#8E5BC9)', ctaInk: '#FFFFFF', cta2: 'rgba(255,255,255,.6)', cta2Ink: '#4A2A44',
    title: '#5A2350', sky1: '#FFD3BE', sky2: '#D5C2F7', silhouette: '#8C5A9A', glow: '#FFF1D8',
    mesh: 'radial-gradient(60% 40% at 0% 0%, #FFD2B8, transparent 70%), radial-gradient(55% 40% at 100% 18%, #D8C6FF, transparent 70%), radial-gradient(70% 50% at 40% 100%, #FFC6DA, transparent 70%), linear-gradient(180deg,#FBEFEF,#F3E6F2)',
    display: "'Newsreader', serif", displayWeight: 500, radius: 24, tabBg: 'rgba(255,255,255,.5)', pageAuto: 'white',
  },
  emeraldglass: {
    id: 'emeraldglass', name: 'Emerald Glass', note: 'Glass: deep emerald with gold leaf', glass: true,
    dark: true, stars: true, pattern: 'zellige', heroArt: 'svg', body: "'Manrope', sans-serif",
    bg: '#06221D', bgTop: '#06221D', card: 'rgba(255,255,255,.08)', cardSolid: '#0E3A31', line: 'rgba(230,195,106,.2)',
    ink: '#F3EEDD', ink2: '#9FB8AC', accent: '#E6C36A', accentInk: '#10241E', soft: 'rgba(230,195,106,.15)',
    cta: 'linear-gradient(135deg,#F5DD92,#C9963B)', ctaInk: '#10241E', cta2: 'rgba(255,255,255,.09)', cta2Ink: '#F3EEDD',
    title: '#F3E3B5', sky1: '#04201B', sky2: '#11594A', silhouette: '#031612', glow: '#F5D98A',
    mesh: 'radial-gradient(60% 40% at 5% 5%, rgba(20,140,110,.6), transparent 70%), radial-gradient(50% 35% at 100% 30%, rgba(200,160,60,.32), transparent 70%), radial-gradient(70% 45% at 40% 100%, rgba(10,90,80,.6), transparent 70%), linear-gradient(180deg,#06221D,#041A16)',
    display: "'Amiri', serif", displayWeight: 700, radius: 22, tabBg: 'rgba(10,50,42,.45)', pageAuto: 'night',
  },
  sapphire: {
    id: 'sapphire', name: 'Sapphire Glass', note: 'Glass: icy blue, airy and bright', glass: true,
    dark: false, pattern: 'hex', heroArt: 'svg', body: "'DM Sans', sans-serif",
    bg: '#E8F0FB', bgTop: '#E8F0FB', card: 'rgba(255,255,255,.52)', cardSolid: '#F6FAFF', line: 'rgba(255,255,255,.8)',
    ink: '#0F1B33', ink2: '#5B6A88', accent: '#2A5BD7', accentInk: '#FFFFFF', soft: 'rgba(42,91,215,.12)',
    cta: 'linear-gradient(135deg,#3A7BF2,#5B4BD8)', ctaInk: '#FFFFFF', cta2: 'rgba(255,255,255,.6)', cta2Ink: '#1B2B55',
    title: '#13265A', sky1: '#C9DEFF', sky2: '#A9C4F4', silhouette: '#3A5FB8', glow: '#FFFFFF',
    mesh: 'radial-gradient(60% 40% at 0% 0%, #BFD8FF, transparent 70%), radial-gradient(55% 40% at 100% 25%, #C2F0EE, transparent 70%), radial-gradient(70% 45% at 40% 100%, #D7D2FF, transparent 70%), linear-gradient(180deg,#EEF4FD,#E6EEFA)',
    display: "'DM Sans', sans-serif", displayWeight: 700, radius: 24, tabBg: 'rgba(255,255,255,.5)', pageAuto: 'white',
  },
  fajr: {
    id: 'fajr', name: 'Fajr Glow', note: 'Glass: dawn gradient — apricot, coral, sky', glass: true,
    dark: false, pattern: 'star8', heroArt: 'svg', body: "'Manrope', sans-serif",
    bg: '#FDF1E4', bgTop: '#FDF1E4', card: 'rgba(255,255,255,.5)', cardSolid: '#FFF9F2', line: 'rgba(255,255,255,.8)',
    ink: '#2A1A10', ink2: '#80634F', accent: '#C2611F', accentInk: '#FFFFFF', soft: 'rgba(194,97,31,.12)',
    cta: 'linear-gradient(135deg,#F2A34E,#D9546A)', ctaInk: '#FFFFFF', cta2: 'rgba(255,255,255,.6)', cta2Ink: '#5A3015',
    title: '#6B2E10', sky1: '#BFD3FF', sky2: '#FFC9A3', silhouette: '#A0543A', glow: '#FFF3D6',
    mesh: 'radial-gradient(60% 40% at 0% 0%, #FFD0A0, transparent 70%), radial-gradient(55% 40% at 100% 20%, #FFB7B0, transparent 70%), radial-gradient(70% 45% at 50% 100%, #C4D8FF, transparent 70%), linear-gradient(180deg,#FFF3E6,#FBEFEA)',
    display: "'Newsreader', serif", displayWeight: 500, radius: 24, tabBg: 'rgba(255,255,255,.5)', pageAuto: 'sepia',
  },
});

// Sky by current prayer (gradual / time-aware)
const PRAYER_SKY = {
  fajr:    { sky1: '#283070', sky2: '#E8928A', dark: true },
  dhuhr:   { sky1: '#4E9BEA', sky2: '#CDE6FF', dark: false },
  asr:     { sky1: '#E2AE5E', sky2: '#FBE6BC', dark: false },
  maghrib: { sky1: '#3D2A6E', sky2: '#F28B5E', dark: true },
  isha:    { sky1: '#0A1330', sky2: '#2B3B7C', dark: true },
};

const ARTS = {
  svg:        { name: 'Illustrated skyline', by: 'Drawn in-app · adapts to theme', src: null },
  silhouette: { name: 'Crescent Night', by: 'Flat illustration', src: 'assets/art/mosque-silhouette.jpg', pos: '50% 80%' },
  palace:     { name: 'Lantern Mosque', by: 'Digital painting', src: 'assets/art/mosque-starry.jpg', pos: '50% 55%' },
  city:       { name: 'Night of Rajab', by: 'Digital illustration', src: 'assets/art/mosque-city-night.jpg', pos: '50% 45%' },
  dusk:       { name: 'Full Moon Domes', by: 'Flat illustration', src: 'assets/art/ramadan-moon.jpg', pos: '50% 70%' },
  manuscript: { name: 'Illuminated Folio', by: "Qur'an manuscript · The Met", src: 'assets/art/met-quran-manuscript.jpg', pos: '78% 40%' },
  pattern:    { name: 'Geometric Field', by: 'Generated pattern · theme colours', src: null, pattern: true },
};

const PATTERNS = { star8: 'Eight-point star', hex: 'Six-point girih', arabesque: 'Arabesque circles', zellige: 'Kufic zellige', none: 'None' };

// Printed (scanned) mushaf editions
const EDITIONS = {
  madani: { name: 'Madinah Mushaf', ar: 'مصحف المدينة', sub: 'King Fahd Complex · Hafs · 15 lines', dir: 'madani', pages: [1, 2, 3, 4, 50, 77, 106, 293, 294, 440, 562, 604], cover: ['#0E2244', '#C9A24E'], ok: true },
  warsh:  { name: 'Warsh Mushaf', ar: 'مصحف ورش', sub: 'Riwayat Warsh ʿan Nafiʿ · Maghribi', dir: 'warsh', pages: [1], cover: ['#5A1420', '#D7B46A'], ok: true },
  qaloon: { name: 'Qaloon Mushaf', ar: 'مصحف قالون', sub: 'Riwayat Qalun ʿan Nafiʿ', dir: 'qaloon', pages: [1], cover: ['#0E3B2E', '#CDAE63'], ok: true },
  tajweed:{ name: 'Tajweed Mushaf', ar: 'مصحف التجويد', sub: 'Colour-coded rules · Hafs', pages: [], cover: ['#3A2A10', '#E4C27A'], ok: false },
  indopak:{ name: 'Indo-Pak 13-line', ar: 'المصحف الهندي', sub: 'Naskh-Nastaʿliq · 13 lines', pages: [], cover: ['#14141A', '#C7A55B'], ok: false },
  shamarly:{ name: 'Shamarly Mushaf', ar: 'مصحف الشمرلي', sub: 'Egyptian print · Hafs', pages: [], cover: ['#3B1F48', '#D2B370'], ok: false },
};
const PAGE_META = {
  1: ['الفاتحة', 'Al-Faatiha', 1, 1], 2: ['البقرة', 'Al-Baqara', 1, 2], 3: ['البقرة', 'Al-Baqara', 1, 2], 4: ['البقرة', 'Al-Baqara', 1, 2],
  50: ['آل عمران', "Aal-i-Imraan", 3, 3], 77: ['النساء', 'An-Nisaa', 4, 4], 106: ['المائدة', "Al-Maaida", 6, 5],
  293: ['الكهف', 'Al-Kahf', 15, 18], 294: ['الكهف', 'Al-Kahf', 15, 18], 440: ['يس', 'Yaseen', 22, 36], 562: ['الملك', 'Al-Mulk', 29, 67], 604: ['الناس', 'An-Naas', 30, 114],
};

const TAFSIR_BOOKS = [
  { id: 'muyassar', ar: 'التفسير الميسر', en: 'Al-Tafsir al-Muyassar', author: 'King Fahd Complex', size: '4 MB', have: true },
  { id: 'kathir', ar: 'تفسير ابن كثير', en: 'Tafsir Ibn Kathir', author: 'Ismaʿil ibn Kathir (d. 774 AH)', size: '28 MB', have: true },
  { id: 'tabari', ar: 'جامع البيان', en: 'Jamiʿ al-Bayan', author: 'Al-Tabari (d. 310 AH)', size: '61 MB', have: false },
  { id: 'saadi', ar: 'تيسير الكريم الرحمن', en: 'Tafsir al-Saʿdi', author: 'ʿAbd al-Rahman al-Saʿdi', size: '9 MB', have: true },
  { id: 'jalalayn', ar: 'تفسير الجلالين', en: 'Tafsir al-Jalalayn', author: 'Al-Mahalli & Al-Suyuti', size: '5 MB', have: false },
  { id: 'qurtubi', ar: 'الجامع لأحكام القرآن', en: 'Tafsir al-Qurtubi', author: 'Al-Qurtubi (d. 671 AH)', size: '48 MB', have: false },
  { id: 'baghawi', ar: 'معالم التنزيل', en: 'Tafsir al-Baghawi', author: 'Al-Baghawi (d. 516 AH)', size: '17 MB', have: false },
  { id: 'kathir-en', ar: 'ابن كثير (مختصر)', en: 'Ibn Kathir — English abridged', author: 'Darussalam', size: '12 MB', have: false },
];
const TAFSIR_SAMPLE = {
  1: 'Al-Fatiha opens the Book and is recited in every rakʿah. It gathers praise of Allah, affirmation of His lordship and mercy, the Day of Judgement, sincere worship, and the request for guidance.',
  2: '"Al-hamd" is complete praise joined with love and reverence; Allah alone deserves it. "Rabb al-ʿalamin": the Creator, Owner and Sustainer of everything other than Him.',
  3: 'Two names derived from mercy: Al-Rahman — mercy encompassing all creation; Al-Rahim — mercy specific to the believers.',
};

const HADITH_BOOKS = [
  { id: 'bukhari', en: 'Sahih al-Bukhari', ar: 'صحيح البخاري', n: 7563, grade: 'Sahih' },
  { id: 'muslim', en: 'Sahih Muslim', ar: 'صحيح مسلم', n: 7470, grade: 'Sahih' },
  { id: 'abudawud', en: 'Sunan Abi Dawud', ar: 'سنن أبي داود', n: 5274, grade: 'Sunan' },
  { id: 'tirmidhi', en: "Jamiʿ at-Tirmidhi", ar: 'جامع الترمذي', n: 3956, grade: 'Sunan' },
  { id: 'nasai', en: "Sunan an-Nasa'i", ar: 'سنن النسائي', n: 5758, grade: 'Sunan' },
  { id: 'ibnmajah', en: 'Sunan Ibn Majah', ar: 'سنن ابن ماجه', n: 4341, grade: 'Sunan' },
  { id: 'malik', en: 'Muwatta Malik', ar: 'موطأ الإمام مالك', n: 1858, grade: 'Muwatta' },
  { id: 'ahmad', en: 'Musnad Ahmad', ar: 'مسند الإمام أحمد', n: 27647, grade: 'Musnad' },
  { id: 'darimi', en: 'Sunan ad-Darimi', ar: 'سنن الدارمي', n: 3503, grade: 'Sunan' },
  { id: 'nawawi', en: 'Forty Hadith an-Nawawi', ar: 'الأربعون النووية', n: 42, grade: 'Arbaʿin' },
  { id: 'qudsi', en: 'Forty Hadith Qudsi', ar: 'الأحاديث القدسية', n: 40, grade: 'Qudsi' },
  { id: 'riyad', en: 'Riyad as-Salihin', ar: 'رياض الصالحين', n: 1896, grade: 'Collection' },
];
const HADITH_SAMPLE = [
  { ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', en: 'Actions are only by intentions, and every person shall have only what they intended.', ref: 'Bukhari 1 · Muslim 1907', narr: 'ʿUmar ibn al-Khattab', ch: 'Revelation' },
  { ar: 'الدِّينُ النَّصِيحَةُ', en: 'The religion is sincere counsel.', ref: 'Muslim 55', narr: 'Tamim al-Dari', ch: 'Faith' },
  { ar: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', en: 'None of you truly believes until he loves for his brother what he loves for himself.', ref: 'Bukhari 13 · Muslim 45', narr: 'Anas ibn Malik', ch: 'Faith' },
  { ar: 'مِنْ حُسْنِ إِسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ', en: 'Part of the excellence of a person’s Islam is leaving what does not concern him.', ref: 'Tirmidhi 2317', narr: 'Abu Hurayrah', ch: 'Character' },
];

const RECITERS = [
  { en: 'Mishary Rashid Alafasy', ar: 'مشاري العفاسي', style: 'Murattal' },
  { en: 'Abdul Basit Abdul Samad', ar: 'عبد الباسط عبد الصمد', style: 'Mujawwad' },
  { en: 'Abdul Rahman Al-Sudais', ar: 'عبد الرحمن السديس', style: 'Murattal' },
  { en: 'Maher Al-Muaiqly', ar: 'ماهر المعيقلي', style: 'Murattal' },
  { en: 'Mahmoud Khalil Al-Husary', ar: 'محمود خليل الحصري', style: 'Muallim' },
  { en: 'Mohamed Siddiq Al-Minshawi', ar: 'محمد صديق المنشاوي', style: 'Mujawwad' },
  { en: 'Saad Al-Ghamdi', ar: 'سعد الغامدي', style: 'Murattal' },
];

// Navigation presets taken from each app
const TAB_SETS = {
  athar:  { name: 'Athar', tabs: [['home', 'Today', 'home'], ['quran', 'Quran', 'book'], ['athar', 'Athar', 'drop'], ['library', 'Library', 'library'], ['more', 'More', 'menu']] },
  skies:  { name: 'Five Skies', tabs: [['home', 'Today', 'sun'], ['prayers', 'Prayers', 'check'], ['community', 'Community', 'users'], ['quran', 'Quran', 'book'], ['charity', 'Charity', 'gift']] },
  tayiba: { name: 'Tayiba', tabs: [['home', 'Home', 'home'], ['library', 'Books', 'library'], ['audio', 'Audio', 'headphones'], ['alerts', 'Alerts', 'bell'], ['tools', 'Tools', 'grid'], ['quran', 'Quran', 'book']] },
};

// One-tap presets reproduce each reference app
const PRESETS = {
  athar:     { label: 'Athar أثر', theme: 'oasis', homeLayout: 'hero', nav: 'floating', tabSet: 'athar', heroArt: 'svg', readMode: 'printed', frame: 'ornate', pageColor: 'auto' },
  fiveskies: { label: 'Five Skies', theme: 'fiveskies', homeLayout: 'skies', nav: 'skies', tabSet: 'skies', heroArt: 'svg', readMode: 'text', frame: 'minimal', pageColor: 'auto' },
  golden:    { label: 'Golden Quran', theme: 'golden', homeLayout: 'hero', nav: 'drawer', tabSet: 'athar', heroArt: 'palace', readMode: 'printed', frame: 'classic', pageColor: 'cream' },
  tayiba:    { label: 'Quran Tayiba', theme: 'tayiba', homeLayout: 'dashboard', nav: 'classic', tabSet: 'tayiba', heroArt: 'svg', readMode: 'printed', frame: 'classic', pageColor: 'white' },
  illuminated:{ label: 'Illuminated', theme: 'illuminated', homeLayout: 'hero', nav: 'floating', tabSet: 'athar', heroArt: 'manuscript', readMode: 'printed', frame: 'ornate', pageColor: 'cream' },
};

Object.assign(PRESETS, {
  glass:     { label: 'Aurora Glass', theme: 'aurora', homeLayout: 'skies', nav: 'skies', tabSet: 'athar', heroArt: 'svg', readMode: 'printed', frame: 'ornate', pageColor: 'auto' },
});
Object.assign(window, { PRAYER_SKY, ARTS, PATTERNS, EDITIONS, PAGE_META, TAFSIR_BOOKS, TAFSIR_SAMPLE, HADITH_BOOKS, HADITH_SAMPLE, RECITERS, TAB_SETS, PRESETS });
