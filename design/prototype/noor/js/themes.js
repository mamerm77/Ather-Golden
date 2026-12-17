// Noor — Style system. Each style = palette + type + "layout DNA".
// Layout DNA drives structural changes: navigation pattern, home layout,
// card treatment, header, pattern, radius, density, Quran default view.
window.NOOR_THEMES = [
  {
    id: 'minimal', name: 'Noor Minimal', nameAr: 'نور البسيط', tag: 'Clean · Airy',
    dark: false,
    c: { bg: '#F6F5F1', surface: '#FFFFFF', surface2: '#EFEEE8', ink: '#16171A', ink2: '#6E6F73', line: '#E4E2DB',
      accent: '#0F7A5C', accentInk: '#FFFFFF', accent2: '#C9A24A', hero: '#16171A', heroInk: '#F6F5F1', page: '#FFFFFF', quranInk: '#16171A' },
    f: { ui: "'Plus Jakarta Sans', sans-serif", display: "'Plus Jakarta Sans', sans-serif", ar: "'Amiri', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 600, displayTrack: '-0.03em' },
    dna: { nav: 'tab', home: 'hero', card: 'flat', header: 'large', pattern: 'none', radius: 18, density: 1, quran: 'verse', icon: 1.6, upper: false },
  },
  {
    id: 'mushaf', name: 'Mushaf Classic', nameAr: 'المصحف الكلاسيكي', tag: 'Ottoman · Ornate',
    dark: false,
    c: { bg: '#F3EAD7', surface: '#FBF5E8', surface2: '#EADDC2', ink: '#3A2614', ink2: '#86705A', line: '#D9C7A3',
      accent: '#8C2F1C', accentInk: '#FBF5E8', accent2: '#B08A3E', hero: '#2C4A3E', heroInk: '#F3EAD7', page: '#FBF4E2', quranInk: '#2A1A0C' },
    f: { ui: "'EB Garamond', serif", display: "'Cormorant Garamond', serif", ar: "'Amiri', serif", arUi: "'Amiri', serif", displayWeight: 600, displayTrack: '0' },
    dna: { nav: 'tab', home: 'list', card: 'ornate', header: 'center', pattern: 'ornament', radius: 4, density: 1.05, quran: 'page', icon: 1.3, upper: true },
  },
  {
    id: 'emerald', name: 'Emerald Royale', nameAr: 'الزمرد الملكي', tag: 'Luxury · Gold',
    dark: true,
    c: { bg: '#0B2A22', surface: '#103629', surface2: '#164534', ink: '#F2E9D0', ink2: '#9FB5A6', line: '#245640',
      accent: '#D4AF5F', accentInk: '#0B2A22', accent2: '#E8D49A', hero: '#071E18', heroInk: '#F2E9D0', page: '#0E3127', quranInk: '#F2E9D0' },
    f: { ui: "'Jost', sans-serif", display: "'Marcellus', serif", ar: "'Amiri', serif", arUi: "'Noto Kufi Arabic', sans-serif", displayWeight: 400, displayTrack: '0.02em' },
    dna: { nav: 'dock', home: 'hero', card: 'outline', header: 'center', pattern: 'star8', radius: 22, density: 1.05, quran: 'verse', icon: 1.4, upper: true },
  },
  {
    id: 'midnight', name: 'Midnight Qiyam', nameAr: 'قيام الليل', tag: 'Night · Calm',
    dark: true,
    c: { bg: '#0A0E1F', surface: '#131A33', surface2: '#1B2445', ink: '#E8ECFA', ink2: '#8C95B8', line: '#232D52',
      accent: '#9DB4FF', accentInk: '#0A0E1F', accent2: '#F5D98B', hero: '#121A3A', heroInk: '#E8ECFA', page: '#0F1530', quranInk: '#E8ECFA' },
    f: { ui: "'Outfit', sans-serif", display: "'Outfit', sans-serif", ar: "'Scheherazade New', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 300, displayTrack: '-0.02em' },
    dna: { nav: 'dock', home: 'timeline', card: 'glass', header: 'large', pattern: 'stars', radius: 24, density: 1, quran: 'verse', icon: 1.5, upper: false },
  },
  {
    id: 'andalus', name: 'Andalus', nameAr: 'الأندلس', tag: 'Zellige · Moroccan',
    dark: false,
    c: { bg: '#F4ECE1', surface: '#FFF9F1', surface2: '#EBDDCB', ink: '#2B1E17', ink2: '#86705F', line: '#E2D2BD',
      accent: '#B5532E', accentInk: '#FFF9F1', accent2: '#1F6E70', hero: '#1F6E70', heroInk: '#FFF9F1', page: '#FFF9F1', quranInk: '#2B1E17' },
    f: { ui: "'Work Sans', sans-serif", display: "'Gloock', serif", ar: "'Noto Naskh Arabic', serif", arUi: "'Noto Kufi Arabic', sans-serif", displayWeight: 400, displayTrack: '-0.01em' },
    dna: { nav: 'top', home: 'grid', card: 'solid', header: 'large', pattern: 'zellige', radius: 0, density: 1, quran: 'verse', icon: 1.8, upper: false, arch: true },
  },
  {
    id: 'desert', name: 'Desert Dune', nameAr: 'كثبان الصحراء', tag: 'Warm · Soft',
    dark: false,
    c: { bg: '#EFE6DA', surface: '#F8F2EA', surface2: '#E5D8C7', ink: '#3B2F26', ink2: '#8F7E6E', line: '#DDCFBD',
      accent: '#C2763E', accentInk: '#FFF8EF', accent2: '#6F7D5C', hero: '#D9B48A', heroInk: '#3B2F26', page: '#F8F2EA', quranInk: '#3B2F26' },
    f: { ui: "'DM Sans', sans-serif", display: "'Fraunces', serif", ar: "'Amiri', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 500, displayTrack: '-0.02em' },
    dna: { nav: 'tab', home: 'bento', card: 'shadow', header: 'large', pattern: 'dunes', radius: 28, density: 1, quran: 'verse', icon: 1.6, upper: false },
  },
  {
    id: 'aurora', name: 'Glass Aurora', nameAr: 'الشفق الزجاجي', tag: 'Futuristic · Glass',
    dark: true,
    c: { bg: '#0E0B1A', surface: 'rgba(255,255,255,0.07)', surface2: 'rgba(255,255,255,0.12)', ink: '#FFFFFF', ink2: 'rgba(255,255,255,0.6)', line: 'rgba(255,255,255,0.14)',
      accent: '#7CF0D0', accentInk: '#0E0B1A', accent2: '#C9A8FF', hero: 'rgba(255,255,255,0.08)', heroInk: '#FFFFFF', page: 'rgba(255,255,255,0.05)', quranInk: '#FFFFFF' },
    f: { ui: "'Space Grotesk', sans-serif", display: "'Space Grotesk', sans-serif", ar: "'Noto Naskh Arabic', serif", arUi: "'Noto Kufi Arabic', sans-serif", displayWeight: 500, displayTrack: '-0.04em' },
    dna: { nav: 'dock', home: 'bento', card: 'glass', header: 'large', pattern: 'aurora', radius: 26, density: 1, quran: 'verse', icon: 1.5, upper: false },
  },
  {
    id: 'bloom', name: 'Little Bloom', nameAr: 'براعم', tag: 'Kids · Playful',
    dark: false,
    c: { bg: '#FFF6EC', surface: '#FFFFFF', surface2: '#FFE9D2', ink: '#2D2350', ink2: '#7A70A0', line: '#F3E2CE',
      accent: '#FF7A59', accentInk: '#FFFFFF', accent2: '#4DB6AC', hero: '#7B6CF6', heroInk: '#FFFFFF', page: '#FFFFFF', quranInk: '#2D2350' },
    f: { ui: "'Nunito', sans-serif", display: "'Baloo 2', sans-serif", ar: "'Noto Naskh Arabic', serif", arUi: "'Baloo Bhaijaan 2', sans-serif", displayWeight: 800, displayTrack: '-0.01em' },
    dna: { nav: 'fab', home: 'grid', card: 'chunky', header: 'large', pattern: 'dots', radius: 30, density: 1.08, quran: 'verse', icon: 2.2, upper: false, playful: true },
  },
  {
    id: 'contrast', name: 'High Contrast', nameAr: 'تباين عالٍ', tag: 'Accessible · Bold',
    dark: true,
    c: { bg: '#000000', surface: '#0D0D0D', surface2: '#1C1C1C', ink: '#FFFFFF', ink2: '#D0D0D0', line: '#FFFFFF',
      accent: '#FFE14D', accentInk: '#000000', accent2: '#FFFFFF', hero: '#FFE14D', heroInk: '#000000', page: '#000000', quranInk: '#FFFFFF' },
    f: { ui: "'Atkinson Hyperlegible', sans-serif", display: "'Atkinson Hyperlegible', sans-serif", ar: "'Scheherazade New', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 700, displayTrack: '-0.01em' },
    dna: { nav: 'tab', home: 'list', card: 'outline', header: 'large', pattern: 'none', radius: 10, density: 1.18, quran: 'verse', icon: 2.4, upper: false },
  },
  /* ---------- v2: innovative concepts ---------- */
  {
    id: 'sky', name: 'Living Sky', nameAr: 'السماء الحية', tag: 'Adaptive · Follows the sun', group: 'Concept',
    dark: true, living: true,
    c: { bg: '#10213F', surface: 'rgba(255,255,255,0.1)', surface2: 'rgba(255,255,255,0.16)', ink: '#FFFFFF', ink2: 'rgba(255,255,255,0.68)', line: 'rgba(255,255,255,0.18)',
      accent: '#FFD27A', accentInk: '#1A1530', accent2: '#FFE7B0', hero: 'rgba(255,255,255,0.12)', heroInk: '#FFFFFF', page: 'rgba(255,255,255,0.08)', quranInk: '#FFFFFF' },
    f: { ui: "'Manrope', sans-serif", display: "'Manrope', sans-serif", ar: "'Amiri', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 300, displayTrack: '-0.04em' },
    dna: { nav: 'pill', home: 'sky', card: 'glass', header: 'large', pattern: 'sky', radius: 26, density: 1, quran: 'verse', icon: 1.5, upper: false },
  },
  {
    id: 'folio', name: 'Folio Editorial', nameAr: 'فوليو', tag: 'Magazine · Swiss grid', group: 'Concept',
    dark: false,
    c: { bg: '#F2F0EB', surface: '#F2F0EB', surface2: '#E4E1D9', ink: '#111111', ink2: '#6B6862', line: '#111111',
      accent: '#E2462B', accentInk: '#FFFFFF', accent2: '#111111', hero: '#111111', heroInk: '#F2F0EB', page: '#F2F0EB', quranInk: '#111111' },
    f: { ui: "'Inter Tight', sans-serif", display: "'Instrument Serif', serif", ar: "'Amiri', serif", arUi: "'Noto Kufi Arabic', sans-serif", displayWeight: 400, displayTrack: '-0.02em' },
    dna: { nav: 'top', home: 'editorial', card: 'rule', header: 'mast', pattern: 'none', radius: 0, density: 1, quran: 'page', icon: 1.4, upper: true },
  },
  {
    id: 'kufic', name: 'Square Kufic', nameAr: 'الكوفي المربع', tag: 'Brutalist · Geometric', group: 'Concept',
    dark: false,
    c: { bg: '#FFFFFF', surface: '#FFFFFF', surface2: '#F0F0F0', ink: '#000000', ink2: '#555555', line: '#000000',
      accent: '#D7261E', accentInk: '#FFFFFF', accent2: '#000000', hero: '#000000', heroInk: '#FFFFFF', page: '#FFFFFF', quranInk: '#000000' },
    f: { ui: "'Space Mono', monospace", display: "'Archivo Black', sans-serif", ar: "'Noto Naskh Arabic', serif", arUi: "'Reem Kufi', sans-serif", displayWeight: 400, displayTrack: '-0.03em' },
    dna: { nav: 'tab', home: 'widgets', card: 'block', header: 'large', pattern: 'kufic', radius: 0, density: 1, quran: 'verse', icon: 2.2, upper: true },
  },
  {
    id: 'mihrab', name: 'Mihrab', nameAr: 'المحراب', tag: 'Lapis · Arches', group: 'Heritage',
    dark: true,
    c: { bg: '#0F2347', surface: '#16305D', surface2: '#1E3C70', ink: '#F4EBD6', ink2: '#A8B4CF', line: '#2B4A82',
      accent: '#E0B653', accentInk: '#0F2347', accent2: '#5EC4D6', hero: '#0A1A38', heroInk: '#F4EBD6', page: '#132A55', quranInk: '#F4EBD6' },
    f: { ui: "'Figtree', sans-serif", display: "'Cinzel', serif", ar: "'Amiri', serif", arUi: "'Noto Kufi Arabic', sans-serif", displayWeight: 500, displayTrack: '0.04em' },
    dna: { nav: 'dock', home: 'dial', card: 'solid', header: 'center', pattern: 'star8', radius: 16, density: 1.02, quran: 'page', icon: 1.4, upper: true, arch: true },
  },
  {
    id: 'clay', name: 'Soft Clay', nameAr: 'الطين الناعم', tag: 'Tactile · Neumorphic', group: 'Modern',
    dark: false,
    c: { bg: '#E7E3DE', surface: '#E7E3DE', surface2: '#DCD7D0', ink: '#3A3631', ink2: '#8A847C', line: 'transparent',
      accent: '#5B8A72', accentInk: '#FFFFFF', accent2: '#C99A5B', hero: '#E7E3DE', heroInk: '#3A3631', page: '#ECE9E4', quranInk: '#3A3631' },
    f: { ui: "'Manrope', sans-serif", display: "'Manrope', sans-serif", ar: "'Noto Naskh Arabic', serif", arUi: "'IBM Plex Sans Arabic', sans-serif", displayWeight: 700, displayTrack: '-0.03em' },
    dna: { nav: 'pill', home: 'widgets', card: 'clay', header: 'large', pattern: 'none', radius: 28, density: 1.04, quran: 'verse', icon: 1.8, upper: false },
  },
  {
    id: 'qalam', name: 'Qalam & Ink', nameAr: 'القلم والحبر', tag: 'Calligraphic · Paper', group: 'Heritage',
    dark: false,
    c: { bg: '#F5F0E6', surface: '#FBF8F1', surface2: '#ECE4D3', ink: '#1E1B16', ink2: '#7C7364', line: '#D8CDB8',
      accent: '#1E1B16', accentInk: '#F5F0E6', accent2: '#A2352A', hero: '#1E1B16', heroInk: '#F5F0E6', page: '#FBF8F1', quranInk: '#1E1B16' },
    f: { ui: "'Newsreader', serif", display: "'Newsreader', serif", ar: "'Aref Ruqaa', serif", arUi: "'Amiri', serif", displayWeight: 400, displayTrack: '-0.02em' },
    dna: { nav: 'tab', home: 'stories', card: 'flat', header: 'large', pattern: 'paper', radius: 6, density: 1.02, quran: 'page', icon: 1.2, upper: false },
  },
  {
    id: 'ramadan', name: 'Ramadan Nights', nameAr: 'ليالي رمضان', tag: 'Seasonal · Lanterns', group: 'Seasonal',
    dark: true,
    c: { bg: '#1A0F2E', surface: '#26173F', surface2: '#331F52', ink: '#FCEFD6', ink2: '#B7A6CF', line: '#3C2761',
      accent: '#FFB547', accentInk: '#1A0F2E', accent2: '#FF7A8A', hero: '#3A1F63', heroInk: '#FCEFD6', page: '#211436', quranInk: '#FCEFD6' },
    f: { ui: "'Lexend', sans-serif", display: "'Lexend', sans-serif", ar: "'Amiri', serif", arUi: "'Lalezar', sans-serif", displayWeight: 600, displayTrack: '-0.03em' },
    dna: { nav: 'fab', home: 'stories', card: 'shadow', header: 'large', pattern: 'stars', radius: 22, density: 1, quran: 'verse', icon: 1.6, upper: false, ramadan: true },
  },
];
// grouping for the presenter
const NOOR_GROUP = { minimal: 'Modern', aurora: 'Modern', desert: 'Modern', bloom: 'Modern', contrast: 'Modern', mushaf: 'Heritage', emerald: 'Heritage', andalus: 'Heritage', midnight: 'Modern' };
window.NOOR_THEMES.forEach(t => { if (!t.group) t.group = NOOR_GROUP[t.id] || 'Modern'; });

// Living Sky: palette driven by time of day (minutes since midnight)
window.NOOR_SKY = function (min) {
  const stops = [
    { m: 0, top: '#060B1E', bot: '#14214A', ink: '#FFFFFF', accent: '#B9C8FF', name: 'night' },
    { m: 300, top: '#1D2552', bot: '#C86B6B', ink: '#FFFFFF', accent: '#FFC59A', name: 'fajr' },
    { m: 420, top: '#5FA4E0', bot: '#F6C08B', ink: '#10213F', accent: '#FF8A3D', name: 'sunrise' },
    { m: 740, top: '#2F86D8', bot: '#A8D8F5', ink: '#0B2240', accent: '#FFB020', name: 'dhuhr' },
    { m: 920, top: '#3C7CC4', bot: '#F2C88A', ink: '#0F1E36', accent: '#E3672E', name: 'asr' },
    { m: 1063, top: '#3A2D6B', bot: '#F2735A', ink: '#FFFFFF', accent: '#FFD27A', name: 'maghrib' },
    { m: 1143, top: '#141A40', bot: '#3E3170', ink: '#FFFFFF', accent: '#C8B6FF', name: 'isha' },
    { m: 1440, top: '#060B1E', bot: '#14214A', ink: '#FFFFFF', accent: '#B9C8FF', name: 'night' },
  ];
  let a = stops[0], b = stops[1];
  for (let i = 0; i < stops.length - 1; i++) if (min >= stops[i].m && min < stops[i + 1].m) { a = stops[i]; b = stops[i + 1]; }
  const k = (min - a.m) / (b.m - a.m);
  const pick = k < 0.5 ? a : b;
  const mix = (x, y) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(x), B = p(y); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  return { top: mix(a.top, b.top), bot: mix(a.bot, b.bot), ink: pick.ink, accent: pick.accent, dark: pick.ink === '#FFFFFF' };
};
