/**
 * Quran Tayiba — design packs for the WEB PREVIEW.
 * This React Native / Expo codebase is a labelled web preview/catalogue only.
 * The product is native SwiftUI (iOS) + Jetpack Compose (Android); no parity
 * promise is made here. See README.md.
 *
 * Golden is a design language, not a palette swap (blueprint §2). Three
 * fields, one job each:
 *   emerald depth  frame / header / prayer hero / orientation ("act here")
 *   warm sand      page #F3EAD3, card #FFFFFF — daily life: Home, hubs,
 *                  lists, azkar chrome, settings
 *   Mushaf cream   #FBF3DC — SCRIPTURE ONLY: reader page, ayah cards,
 *                  Hisn/dua text, share cards. Never a page ground:
 *                  if everywhere is paper, nowhere is the Mushaf.
 * Gold #C9A227 = significance only (medallion rings, selected indicator,
 * large numerals, completion), never body text; small gold text #755C08.
 * Mihrab arch = prayer only. Gold frame = Mushaf only (full reader,
 * half ayah blocks, none hubs/lists/settings). Ornament L1 sacred /
 * L2 devotional / L3 functional calm is enforced in components/ui.tsx.
 *
 * Packs change appearance only — order, targets, sequence and the Mushaf
 * are invariant. Five launch packs first (Golden, Emerald Majeed, ATHAR
 * Emerald, Deen Black, NihAyet Night); remaining definitions retained as
 * data. All packs are original interpretations; no other app's name,
 * artwork, calligraphy, page images, translations, tafsir or audio copied.
 */
export type ThemePack = {
  id: string; name: string; source: string;
  main?: boolean; launch?: boolean; dark?: boolean;
  frame: string;        // emerald frame: header band, prayer hero, arch
  deep: string;         // deep emerald: headings on sand, tab bar
  page: string;         // sand ground, daily life (Golden #F3EAD3)
  card: string;         // card on sand (Golden #FBF6E9)
  sheet: string;        // opaque sheet ground
  mushaf: string;       // Mushaf cream, scripture only (Golden #FBF3DC)
  mushafText: string;   // ink on Mushaf cream
  primary: string; primaryPressed: string; onPrimary: string;
  gold: string;         // significance only
  goldText: string;     // text-safe gold, small text
  text: string; muted: string;
  border: string;       // hairline on sand
  mushafBorder: string; // hairline on cream
  // Back-compat aliases; prefer the named fields above.
  bg: string; surface: string; accent: string; mushafBg: string;
};

// Golden Quran design language (Mohammed's screen recording, 2026-12-15):
// light grey ground, white rounded cards, brown/bronze primary, black bold
// titles, gold/brown iconography. Cream is reserved for the Mushaf page.
export const GOLDEN = {
  frame: '#8A5A12', deep: '#111111', page: '#F2F2F4', card: '#FFFFFF',
  sheet: '#FFFFFF', mushaf: '#FDF6E0', mushafText: '#1A1A14',
  primary: '#8A5A12', primaryPressed: '#744A0E', onPrimary: '#FFFFFF',
  gold: '#C29A3B', goldText: '#8A5A12', text: '#111111', muted: '#6E6E73',
  border: '#E6E6EA', mushafBorder: '#E8D9AE',
} as const;

/**
 * The one Quran face: KFGQPC Uthmanic Hafs V22 (Uthman Taha Madinah
 * Mushaf face), loaded in App.tsx and held before first paint so Quran
 * text never flashes in a substitute-font fallback. Every Quran/Arabic
 * scripture render uses this constant — never a literal, never a
 * fallback family. Licence: verify KFGQPC EULA before release.
 */
export const QURAN_FONT = 'UthmanicHafs';

/** Radius family (§2.6): sheet 24, card 20, tile 18, button 16, input 14. */
export const RADIUS = { sheet: 24, card: 20, tile: 18, button: 16, input: 14 } as const;
/** Inline page padding 20, card padding 16–20, tile gap 12, section 24–32. */
export const SPACE = { page: 20, card: 18, tileGap: 12, section: 28 } as const;

type Seed = Partial<ThemePack> & Pick<ThemePack, 'id' | 'name' | 'source'>;
// Every pack inherits the three-field discipline; a pack may re-tint the
// fields but may not move cream off scripture or gold into body text.
const pack = (s: Seed): ThemePack => {
  const night = s.dark
    ? { page: '#0A1510', card: '#12261B', sheet: '#101613', mushaf: '#141A12',
        mushafText: '#E8E3D0', text: '#E8E3D0', muted: '#A9B8AC',
        border: '#24382B', mushafBorder: '#2A3324', gold: '#D9B84A', goldText: '#D9B84A' }
    : {};
  const t = { ...GOLDEN, ...night, ...s } as ThemePack;
  return { ...t, bg: t.page, surface: t.card, accent: t.gold, mushafBg: t.mushaf };
};

export const THEMES: ThemePack[] = [
  // Launch five — executed completely first.
  pack({ id: 'golden', name: 'Golden', source: 'Golden Mushaf language — MAIN DESIGN', main: true, launch: true }),
  pack({ id: 'majeed', name: 'Emerald Majeed', source: 'Quran Majeed — original interpretation', launch: true,
    frame: '#004D40', deep: '#00695C', page: '#E4F0E7', card: '#F7FBF6', sheet: '#FBFDF9',
    primary: '#00796B', primaryPressed: '#00695C', text: '#12312B', muted: '#4E6B62', border: '#C4DEC9' }),
  pack({ id: 'athar', name: 'ATHAR Emerald', source: 'ATHAR', launch: true,
    page: '#E2F0E5', card: '#F4FBF6', sheet: '#F8FDF9', text: '#14231B', muted: '#4E6659', border: '#C2DFCC' }),
  pack({ id: 'deen', name: 'Deen Black', source: 'Deen — original interpretation', launch: true, dark: true,
    frame: '#000000', deep: '#0A0F0D', primary: '#E8E3D0', primaryPressed: '#D8D2C0', onPrimary: '#0A1510' }),
  pack({ id: 'nihayet', name: 'NihAyet Night', source: 'NihAyet — original interpretation', launch: true, dark: true,
    frame: '#081B15', deep: '#0E2A23', primary: '#C9A227', primaryPressed: '#B9974A', onPrimary: '#1E2A24',
    text: '#F0EBD8', border: '#245544' }),
  // Retained definitions — same discipline, polish after the launch five.
  pack({ id: 'huzur', name: 'Huzur Calm', source: 'Huzur — original interpretation',
    frame: '#2E4A38', deep: '#2E4A38', page: '#EEF2EA', card: '#FBFCF8', sheet: '#FDFEFB',
    primary: '#4A7C59', primaryPressed: '#3D6A4B', gold: '#B9975B', goldText: '#6E5626',
    text: '#22301F', muted: '#5C6E5A', border: '#D5E0D2' }),
  pack({ id: 'khatmah', name: 'Khatmah Noir', source: 'Khatmah — original interpretation', dark: true,
    frame: '#000000', deep: '#0A0F0D', page: '#0C120E', card: '#16211A',
    primary: '#7FC97F', primaryPressed: '#66B366', onPrimary: '#0A1510', gold: '#C9A227' }),
  pack({ id: 'imuslim', name: 'iMuslim Teal', source: 'iMuslim360 — original interpretation',
    frame: '#004D5A', deep: '#004D5A', page: '#DDEEEC', card: '#F6FBFA', sheet: '#FAFDFC',
    primary: '#00838F', primaryPressed: '#006D78', text: '#0F2E33', muted: '#4C6B70', border: '#B9D9D5' }),
  pack({ id: 'ayahdeck', name: 'AyahDeck Royal', source: 'AyahDeck — original interpretation', dark: true,
    frame: '#07281E', deep: '#0B3D2E', page: '#0A2018', card: '#123528',
    mushaf: '#FBF3DC', mushafText: '#1A1A14', mushafBorder: '#EFE3CC',
    primary: '#C9A227', primaryPressed: '#B9974A', onPrimary: '#1E2A24',
    gold: '#E8C766', goldText: '#E8C766', text: '#FFF8E1', border: '#1E6B4F' }),
  pack({ id: 'ihsan', name: 'Ihsan Navy', source: 'Ihsan Flow — original interpretation',
    frame: '#0E2142', deep: '#1B3A6B', page: '#E2EAF4', card: '#F8FAFD', sheet: '#FBFCFE',
    primary: '#1B3A6B', primaryPressed: '#152E55', text: '#12233F', muted: '#4E6179', border: '#C0D0E4' }),
  pack({ id: 'tarteel', name: 'Tarteel Fresh', source: 'Tarteel — original interpretation',
    frame: '#00796B', deep: '#00695C', page: '#DDF5EC', card: '#F5FCF9', sheet: '#FAFDFC',
    primary: '#00997F', primaryPressed: '#00806A', text: '#0C2E2A', muted: '#4C6E69', border: '#AEE3D6' }),
  pack({ id: 'islambook', name: 'Islambook Bright', source: 'Islambook — original interpretation',
    frame: '#6D1B4E', deep: '#880E4F', page: '#FBEEDF', card: '#FFFBF5', sheet: '#FFFCF8',
    primary: '#AD1457', primaryPressed: '#880E4F', text: '#33131F', muted: '#6E4E5C', border: '#F0C9D6' }),
  pack({ id: 'muslimapp', name: 'Muslim App Green', source: 'Muslim App — original interpretation',
    frame: '#14532D', deep: '#14532D', page: '#E0F0E2', card: '#F6FBF6', sheet: '#FAFDF9',
    primary: '#1F7A43', primaryPressed: '#196637', text: '#14301E', muted: '#4E6B58', border: '#BCDCC2' }),
  pack({ id: 'athkar', name: 'Athkar Sky', source: 'Athkar — original interpretation',
    frame: '#01579B', deep: '#01579B', page: '#DCEEF8', card: '#F5FAFD', sheet: '#FAFCFE',
    primary: '#0277BD', primaryPressed: '#01579B', text: '#0C2B3E', muted: '#4C6779', border: '#B3D9EE' }),
  pack({ id: 'duaazkar', name: 'Dua & Azkar Sand', source: 'Dua & Azkar — original interpretation',
    frame: '#3E2723', deep: '#3E2723', primary: '#6D4C41', primaryPressed: '#5D4037',
    text: '#2E211C', muted: '#6B5A50', border: '#E0D2B8' }),
  pack({ id: 'muna', name: 'Muslim Muna Green', source: 'Muslim Muna — original interpretation',
    frame: '#005C3A', deep: '#005C3A', page: '#DFF3E6', card: '#F5FBF7', sheet: '#FAFDF9',
    primary: '#00875A', primaryPressed: '#00704B', text: '#0E2E1F', muted: '#4E6E5E', border: '#AEE0C6' }),
];

export const themeById = (id: string): ThemePack =>
  THEMES.find((t) => t.id === id) ?? THEMES[0];

/**
 * Auto-dark-by-device variant of a light pack: page/cards/text go
 * warm-dark, the pack's primary/gold identity stays, and the
 * Mushaf cream is untouched — scripture never darkens with chrome.
 * Already-dark packs pass through unchanged.
 */
export const darkVariantOf = (t: ThemePack): ThemePack => {
  if (t.dark) return t;
  const d: ThemePack = {
    ...t, dark: true,
    page: '#171410', card: '#242019', sheet: '#1E1A14',
    text: '#F2EAD8', muted: '#B8AE99', border: '#3D362A',
    deep: '#F2EAD8', goldText: '#E8C766',
  };
  return { ...d, bg: d.page, surface: d.card, accent: d.gold, mushafBg: d.mushaf };
};
export const LAUNCH_PACKS = THEMES.filter((t) => t.launch);
export const RETAINED_PACKS = THEMES.filter((t) => !t.launch);

/* ------------------------------------------------------------------ */
/* Audit fixes 2026-12-16 (H1/H2): colour-scheme + dark-mode          */
/* resolution and core-label localisation. Pure logic, unit-tested    */
/* in src/components/auditFix.test.mjs. Kept in this module because   */
/* it is resolved together with the theme pack in AppContext.         */
/* ------------------------------------------------------------------ */

/**
 * Colour schemes (Settings → Appearance, video6): each re-tints the
 * pack's primary/gold identity. The Mushaf cream and scripture ink
 * are never re-tinted. `beige` is the Golden default (no change).
 * Accents are darkened variants of the swatch colours so small text
 * stays legible on light cards; on dark packs the lighter `dark`
 * variant is used.
 */
export const COLOR_SCHEME_ACCENTS: Record<string,
  { primary: string; goldText: string; dark: string }> = {
  beige: { primary: '#8A5A12', goldText: '#8A5A12', dark: '#E8C766' },
  grey: { primary: '#4B4B52', goldText: '#4B4B52', dark: '#C9C9D1' },
  green: { primary: '#1E7A4C', goldText: '#17603C', dark: '#7FC97F' },
  turquoise: { primary: '#0E7C7E', goldText: '#0B6365', dark: '#5FD3D0' },
  red: { primary: '#B33A3A', goldText: '#93302F', dark: '#F09A9A' },
  blue: { primary: '#2B5EA7', goldText: '#244E8A', dark: '#9DBFE8' },
  purple: { primary: '#6C4AB6', goldText: '#573B96', dark: '#C4AEEF' },
};

export function applyColorScheme(t: ThemePack, schemeId: unknown): ThemePack {
  const id = String(schemeId ?? 'beige');
  const accent = COLOR_SCHEME_ACCENTS[id];
  if (!accent || id === 'beige') return t;
  const primary = t.dark ? accent.dark : accent.primary;
  return {
    ...t,
    primary,
    primaryPressed: primary,
    gold: primary,
    goldText: t.dark ? accent.dark : accent.goldText,
    accent: primary,
  };
}

/**
 * Dark-mode resolution (Settings → Appearance `darkMode`, plus the
 * older `autoDarkByDevice` opt-in). 'Auto at sunset' is approximated
 * in this preview as 18:00–06:00 local time; the native app uses the
 * city's Maghrib (labelled as such in Settings).
 */
export function resolveDark(prefs: Record<string, unknown>,
  deviceScheme: unknown, localHour: number): boolean {
  const mode = String(prefs?.darkMode ?? 'Off');
  if (mode === 'Always dark') return true;
  if (mode === 'Auto by device') return deviceScheme === 'dark';
  if (mode === 'Auto at sunset') return localHour >= 18 || localHour < 6;
  return prefs?.autoDarkByDevice === true && deviceScheme === 'dark';
}

/** Languages whose UI mirrors right-to-left. */
export const RTL_LANGUAGES = ['العربية', 'اردو', 'فارسی', 'עברית', 'کوردی'] as const;
export const isRtlLanguage = (language: unknown): boolean =>
  (RTL_LANGUAGES as readonly string[]).includes(String(language ?? ''));

/**
 * Core-label localisation (H1): tabs and the main Settings/Dashboard
 * headings are translated for Arabic, Urdu, Persian and Hebrew, and
 * those languages (plus Sorani Kurdish) mirror the layout RTL.
 * Every other language is labelled in Settings as not applied in
 * this preview — labels stay English rather than pretending.
 * Keys are the English label; missing keys fall back to English.
 */
export const CORE_LABELS: Record<string, Record<string, string>> = {
  'العربية': {
    Dashboard: 'الرئيسية', Books: 'الكتب', Audio: 'الصوتيات',
    Alerts: 'التنبيهات', Tools: 'الأدوات', Quran: 'القرآن',
    Settings: 'الإعدادات', Appearance: 'المظهر', Reading: 'القراءة',
    Language: 'اللغة', Notifications: 'الإشعارات',
    'Prayer settings': 'إعدادات الصلاة', Location: 'الموقع',
    'Continue Reading': 'متابعة القراءة', 'Daily Ayah': 'آية اليوم',
    Today: 'اليوم', 'All Tabs': 'كل الأقسام', Features: 'المزايا',
    'Open the Mushaf': 'افتح المصحف', Copies: 'النسخ',
    'Account & Sync': 'الحساب والمزامنة', Display: 'العرض',
    Mushaf: 'المصحف', Support: 'الدعم',
    'Language, Hijri & Storage': 'اللغة والهجري والتخزين',
    'Notifications & Progress': 'الإشعارات والتقدم',
  },
  'اردو': {
    Dashboard: 'ہوم', Books: 'کتابیں', Audio: 'آڈیو',
    Alerts: 'اطلاعات', Tools: 'اوزار', Quran: 'قرآن',
    Settings: 'ترتیبات', Appearance: 'ظاہری شکل', Reading: 'مطالعہ',
    Language: 'زبان', Notifications: 'اطلاعات',
    'Prayer settings': 'نماز کی ترتیبات', Location: 'مقام',
    'Continue Reading': 'مطالعہ جاری رکھیں', 'Daily Ayah': 'آج کی آیت',
    Today: 'آج', 'All Tabs': 'تمام حصے', Features: 'خصوصیات',
    'Open the Mushaf': 'مصحف کھولیں', Copies: 'نسخے',
    'Account & Sync': 'اکاؤنٹ اور ہم آہنگی', Display: 'ڈسپلے',
    Mushaf: 'مصحف', Support: 'مدد',
    'Language, Hijri & Storage': 'زبان، ہجری اور اسٹوریج',
    'Notifications & Progress': 'اطلاعات اور پیش رفت',
  },
  'فارسی': {
    Dashboard: 'خانه', Books: 'کتاب‌ها', Audio: 'صوتی',
    Alerts: 'اعلان‌ها', Tools: 'ابزارها', Quran: 'قرآن',
    Settings: 'تنظیمات', Appearance: 'ظاهر', Reading: 'خواندن',
    Language: 'زبان', Notifications: 'اعلان‌ها',
    'Prayer settings': 'تنظیمات نماز', Location: 'موقعیت',
    'Continue Reading': 'ادامه خواندن', 'Daily Ayah': 'آیه امروز',
    Today: 'امروز', 'All Tabs': 'همه بخش‌ها', Features: 'امکانات',
    'Open the Mushaf': 'باز کردن مصحف', Copies: 'نسخه‌ها',
    'Account & Sync': 'حساب و همگام‌سازی', Display: 'نمایش',
    Mushaf: 'مصحف', Support: 'پشتیبانی',
    'Language, Hijri & Storage': 'زبان، هجری و ذخیره‌سازی',
    'Notifications & Progress': 'اعلان‌ها و پیشرفت',
  },
  'עברית': {
    Dashboard: 'בית', Books: 'ספרים', Audio: 'שמע',
    Alerts: 'התראות', Tools: 'כלים', Quran: 'קוראן',
    Settings: 'הגדרות', Appearance: 'מראה', Reading: 'קריאה',
    Language: 'שפה', Notifications: 'התראות',
    'Prayer settings': 'הגדרות תפילה', Location: 'מיקום',
    'Continue Reading': 'המשך קריאה', 'Daily Ayah': 'פסוק היום',
    Today: 'היום', 'All Tabs': 'כל הלשוניות', Features: 'תכונות',
    'Open the Mushaf': 'פתח את המוסחף', Copies: 'עותקים',
    'Account & Sync': 'חשבון וסנכרון', Display: 'תצוגה',
    Mushaf: 'מוסחף', Support: 'תמיכה',
    'Language, Hijri & Storage': 'שפה, היג׳רי ואחסון',
    'Notifications & Progress': 'התראות והתקדמות',
  },
};

/** Languages with core labels translated in this preview. */
export const LOCALISED_LANGUAGES = Object.keys(CORE_LABELS);

export function translateCore(language: unknown, english: string): string {
  return CORE_LABELS[String(language ?? '')]?.[english] ?? english;
}
