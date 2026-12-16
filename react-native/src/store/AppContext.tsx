import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ThemePack, applyColorScheme, darkVariantOf, isRtlLanguage,
  resolveDark, themeById, translateCore,
} from '../theme/themes';
import { rolloverTodayState, todayKeyInTimeZone } from '../services/prayerTime';
import { isAutoDark } from '../components/goldenGaps';
import { notificationDefaultPrefs } from '../data/batchLogic';
import { prayerCity } from '../data/imuslim360';

/**
 * Quran Tayiba (user-facing product name; Golden Quran design language,
 * Mohammed's screen recording, 2026-12-15, with the Quran Tayiba Mushaf
 * artwork and tools merged in): five tabs in a floating pill —
 * Books · Audio · Alerts · Tools · Quran (Quran rightmost, home of the
 * Mushaf). Extras live inside Tools/Books, never as extra tabs. Original
 * layout/flow/behaviour only. Web preview; native is product.
 *
 * Landing (Mohammed, 2026-12-15): the app opens on the Dashboard —
 * greeting/date, next prayer, Continue Reading, daily ayah, azkar
 * due, khatmah, and tiles for every tab and Home feature. Dashboard
 * is the root of the Tools stack (initial tab Tools, stack
 * [Dashboard]), so the pill tab bar stays visible with Tools
 * selected; go('Tools') / re-tapping Tools resets to the Tools root,
 * go('Dashboard') resets back to the landing, and selecting Quran
 * still presents the full-screen closed cover.
 */
export const TABS = ['Dashboard', 'Books', 'Audio', 'Alerts', 'Tools', 'Quran'] as const;
export type Tab = (typeof TABS)[number];

export const CANONICAL_TAB: Record<string, Tab> = {
  Quran: 'Quran', Cover: 'Quran', Search: 'Quran', SurahIndex: 'Quran', Reader: 'Quran',
  Mushaf: 'Quran', Deck: 'Quran', Catalogue: 'Books',
  Books: 'Books', BookCategory: 'Books', Foundations: 'Books',
  Audio: 'Audio', Alerts: 'Alerts', Hadith: 'Alerts',
  Tools: 'Tools', Dashboard: 'Dashboard', Home: 'Tools', Dhikr: 'Tools', Athkar: 'Tools',
  AthkarCounter: 'Tools', AzkarSet: 'Tools', Tasbih: 'Tools',
  Rabbana: 'Tools', Names: 'Tools', Personal: 'Tools', Calm: 'Tools',
  Prayer: 'Tools', Qibla: 'Tools', QiblaMosques: 'Tools', MapPicker: 'Tools', Fajr: 'Tools',
  Ramadan: 'Tools', Tracker: 'Tools', Khatmah: 'Tools',
  KhatmahCreate: 'Tools', KhatmahDetails: 'Tools', Zakat: 'Tools',
  Sadaqa: 'Tools', Me: 'Tools', Stats: 'Tools',
  Settings: 'Tools', Appearance: 'Tools', ReadingSettings: 'Tools',
  NotificationsSettings: 'Tools', LookFeel: 'Tools', Designs: 'Tools',
  Index: 'Tools', Feature: 'Tools',
  // Quran Tayiba merged surfaces (inside Tools/Books, never extra tabs)
  Memorise: 'Tools', Hijri: 'Tools', Nearby: 'Tools', Progress: 'Tools',
  TayibaThemes: 'Tools', TayibaDuas: 'Tools',
  Qaida: 'Books', QaidaLesson: 'Books', Bookmarks: 'Books',
  Directory: 'Tools', Reciters: 'Audio', Misbaha: 'Tools', DailyPlan: 'Tools',
  ProgressLevels: 'Tools', Credits: 'Tools', Contact: 'Tools', Follow: 'Tools',
  Translations: 'Books', TafsirPicker: 'Books',
  Player: 'Audio', Generations: 'Books',
  AudioSettings: 'Audio', LanguageSettings: 'Tools',
  AboutPremium: 'Tools', PrayerSettings: 'Tools',
  LocationSettings: 'Tools', MushafDownloads: 'Books', BookReader: 'Books',
};
export const TAB_ROOTS: Record<Tab, string> = {
  Dashboard: 'Dashboard', Books: 'Books', Audio: 'Audio', Alerts: 'Alerts', Tools: 'Tools',
  // Quran tab root is the closed cover, full-screen edge-to-edge
  // (no pill tabs/header/banner over it); the reader ('Quran') is
  // pushed on top when the cover is tapped open.
  Quran: 'Cover',
};

export type Route = { name: string; params?: any };
export type MemoPassage = {
  id: string; surah: number; from: number; to: number;
  status: 'learning' | 'revising' | 'memorised';
  lastReviewed: string | null; nextReview: string | null;
  repeat: number;
};
export type KhatmahPlan = {
  days: number; special: string; reminder: string; continuous: boolean;
  startPage: number; currentPage: number; createdAt: string;
} | null;
type State = {
  themeId: string; editionId: string;
  bookmarks: string[]; notes: Record<string, string>;
  marks: Record<string, string>; prayed: Record<string, boolean>;
  qada: Record<string, number>; fasts: number; istighfar: number;
  personalDuas: string[]; customAzkar: string[]; lovedOnes: string[];
  ledger: { label: string; amount: number }[]; lastRead: string;
  lastSurah: number; playlist: string[];
  mushafPositions: Record<string, number>; journal: string[];
  prefs: Record<string, boolean | string | number>;
  copies: string[]; downloaded: string[]; favorites: string[];
  khatmah: KhatmahPlan;
  athkarDone: Record<string, number>;
  // H4: the calendar day `prayed` / `athkarDone` belong to
  // (YYYY-MM-DD, city timezone); stale days reset on load/rollover.
  prayedDate: string; athkarDate: string;
  misbaha: number; alertsRead: string[];
  playlists: { name: string; items: string[] }[];
  location: string;
  // Quran Tayiba merged state
  memo: MemoPassage[];
  readingLog: Record<string, number[]>;
  // Video-features batch (2026-12-15): starred athkar (content keys),
  // suggested-book dismiss/save, per-day athkar/misbaha counts.
  athkarFavourites: string[];
  dismissedBooks: string[]; savedBooks: string[];
  dailyCounts: Record<string, { athkar: number; misbaha: number }>;
  history: { surah: number; ayah: number; page: number; at: string }[];
};
const init: State = {
  themeId: 'golden', editionId: 'hafs', bookmarks: [], notes: {}, marks: {},
  prayed: {}, qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
  fasts: 0, istighfar: 0, personalDuas: [], customAzkar: [], lovedOnes: [],
  ledger: [], lastRead: 'Al-Faatiha 1:1', lastSurah: 1, playlist: [],
  mushafPositions: { hafs: 1, warsh: 1, fahd: 1, qaloon: 1, indopak: 1 },
  journal: [],
  prefs: {
    fontSize: 30, tajweed: true, topicMarkers: false, transparency: 100,
    mushafTint: '#FDF6E0', showTranslation: true, showTransliteration: false,
    wordByWord: false, autoScroll: false, keepScreenOn: true,
    // Reader chrome overlays the full-screen page and is always
    // shown by default — header, footer, hizb and toolbar, and
    // the page-number pill, which always stays visible either
    // way. Auto-hide is opt-in only: it activates solely when
    // enabled in Settings → Reading (Mohammed 2026-12-15).
    // Fresh key V4: the previous autoHideBarsV3 stored value
    // (auto-hide-on default era) is ignored, so everyone gets
    // the new off default; enabling it then sticks under V4.
    // autoHideDelaySec keeps its key, so a chosen delay carries
    // over and applies whenever auto-hide is enabled.
    autoHideBarsV4: false, autoHideDelaySec: 4,
    ...notificationDefaultPrefs(),
    visibleClock: false, language: 'English',
    hijriAdjust: 0, accountSync: false,
    translationId: 'en.sahih', tafsirId: 'ar.muyassar',
    // iMuslim360-style reader enhancements (persisted preferences):
    // one-touch font zoom level %, follow-along scope/speed/repeat.
    mushafFontZoom: 100, recitationScope: 'page',
    recitationSpeed: 1, recitationRepeat: 1,
    reciterId: 'ar.alafasy', tayibaThemeId: 'system',
    coverEdition: 'classic',
    // Golden gaps: auto-dark follows the device only when opted
    // in (Settings); appFontScale (%) sizes info-card text
    // app-wide (Mushaf/Quran type keeps its own fontSize pref).
    // Per-copy renames live under copyName_<editionId> prefs.
    autoDarkByDevice: false, appFontScale: 100,
    // Video6 settings defaults (audit H2/H3: wired in AppContext /
    // Dashboard / reader, or labelled not-applied in Settings).
    darkMode: 'Off', colorScheme: 'beige', appIconColor: 'beige',
    readingLayout: 'Pages', pageColor: 'cream', verseMarks: true,
    autoNextPage: false, offlineRecitation: false,
    wifiOnlyDownloads: true, prayerMethod: '',
    asrMethod: 'Standard (Shafi‘i)',
  },
  copies: ['hafs'], downloaded: ['hafs'], favorites: [],
  khatmah: null, athkarDone: {}, prayedDate: '', athkarDate: '',
  misbaha: 0, alertsRead: [],
  playlists: [{ name: 'Morning listening', items: ['Al-Faatiha', 'Ya-Seen'] }],
  location: 'Dubai',
  memo: [], readingLog: {}, history: [],
  athkarFavourites: [], dismissedBooks: [], savedBooks: [], dailyCounts: {},
};
const Ctx = createContext<any>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(init);
  const [stacks, setStacks] = useState<Record<Tab, Route[]>>({
    Dashboard: [{ name: 'Dashboard' }], Books: [{ name: 'Books' }],
    Audio: [{ name: 'Audio' }], Alerts: [{ name: 'Alerts' }],
    Tools: [{ name: 'Tools' }],
    Quran: [{ name: 'Cover' }],
  });
  const [tab, setTabState] = useState<Tab>('Dashboard');
  const deviceScheme = useColorScheme();
  // Audit fix 2026-12-16 (C2): hydration gate. No write may happen
  // before stored state has loaded, or an early tap would overwrite
  // the user's data with init+change; a corrupt blob is backed up
  // and the legacy key tried instead of being destroyed.
  const hydrated = useRef(false);
  const [hydratedUi, setHydratedUi] = useState(false);
  const persist = (n: State) => {
    if (!hydrated.current) return;
    AsyncStorage.setItem('quran-tayiba', JSON.stringify(n)).catch(() => {});
  };

  useEffect(() => {
    const load = async () => {
      let v = await AsyncStorage.getItem('quran-tayiba');
      let parsed: any = null;
      if (v) {
        try { parsed = JSON.parse(v); } catch {
          await AsyncStorage.setItem('quran-tayiba-corrupt-backup', v).catch(() => {});
          v = null;
        }
      }
      if (!parsed) {
        const legacy = await AsyncStorage.getItem('athar-golden');
        if (legacy) { try { parsed = JSON.parse(legacy); } catch { parsed = null; } }
      }
      if (parsed && typeof parsed === 'object') {
        // No auto-hide migration needed here: autoHideBarsV4 is a
        // fresh key absent from older stored prefs, so the init
        // default (off — all bars always shown) applies until the
        // user enables it in Settings → Reading. Any stored
        // autoHideBarsV3 value is simply never read again; the
        // stored autoHideDelaySec merges in as before.
        const prefs = { ...init.prefs, ...(parsed.prefs || {}) };
        // Shape-sanitise: wrong-typed fields fall back to init so a
        // damaged blob can never crash .includes/.map callers.
        const clean: any = { ...init, prefs };
        for (const k of Object.keys(init) as (keyof State)[]) {
          const val = parsed[k];
          if (val === undefined) continue;
          if (Array.isArray(init[k])) clean[k] = Array.isArray(val) ? val : init[k];
          else if (init[k] && typeof init[k] === 'object')
            clean[k] = val && typeof val === 'object' && !Array.isArray(val) ? val : init[k];
          else if (typeof val === typeof init[k] || init[k] === null) clean[k] = val;
        }
        clean.prefs = prefs;
        // H4: yesterday's prayed/athkar marks never leak into today.
        setS(rolloverTodayState(clean,
          todayKeyInTimeZone(new Date(), prayerCity(clean.location).timeZone)));
      }
      hydrated.current = true;
      setHydratedUi(true);
    };
    load().catch(() => { hydrated.current = true; setHydratedUi(true); });
  }, []);
  const update = (p: Partial<State>) =>
    setS((prev) => {
      // H4: writing today-state stamps it with today's date key;
      // writing after midnight first rolls the stale day over.
      const base = (p.prayed || p.athkarDone)
        ? rolloverTodayState(prev,
            todayKeyInTimeZone(new Date(), prayerCity(prev.location).timeZone))
        : prev;
      const n = { ...base, ...p };
      persist(n);
      return n;
    });
  // H4: an app left open across midnight resets today-state too.
  useEffect(() => {
    const id = setInterval(() => {
      setS((prev) => {
        const n = rolloverTodayState(prev,
          todayKeyInTimeZone(new Date(), prayerCity(prev.location).timeZone));
        if (n !== prev) persist(n);
        return n;
      });
    }, 60000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setPref = (k: string, v: boolean | string | number) =>
    setS((prev) => {
      const n = { ...prev, prefs: { ...prev.prefs, [k]: v } };
      persist(n);
      return n;
    });

  const route = stacks[tab][stacks[tab].length - 1];
  const canGoBack = stacks[tab].length > 1;

  const go = (name: string, params?: any) => {
    // Dashboard is the landing root of the Tools stack: returning to
    // it resets that stack rather than stacking copies of it.
    if (name === 'Dashboard' && !params) {
      setStacks((prev) => ({ ...prev, Dashboard: [{ name: 'Dashboard' }] }));
      setTabState('Dashboard');
      return;
    }
    const dest = CANONICAL_TAB[name] ?? tab;
    setStacks((prev) => {
      const stack = prev[dest];
      const top = stack[stack.length - 1];
      if (top.name === name && !params) return prev;
      if (TAB_ROOTS[dest] === name && !params)
        return { ...prev, [dest]: [{ name }] };
      return { ...prev, [dest]: [...stack, { name, params }] };
    });
    setTabState(dest);
  };
  const back = () => {
    if (!canGoBack) return;
    setStacks((prev) => ({ ...prev, [tab]: prev[tab].slice(0, -1) }));
  };
  const setTab = (next: Tab) => {
    // Selecting Quran always presents the closed book: the full-screen
    // cover, from any tab and even mid-reading. The saved page is kept
    // per edition, so tapping the cover continues exactly there.
    if (next === 'Quran') {
      setStacks((prev) => ({ ...prev, Quran: [{ name: 'Cover' }] }));
      setTabState('Quran');
    } else if (next === tab) {
      setStacks((prev) => ({ ...prev, [tab]: [{ name: TAB_ROOTS[tab] }] }));
    } else setTabState(next);
  };

  // Auto-dark-by-device (Settings opt-in, default off): a dark
  // device scheme swaps the chosen pack for its warm-dark variant;
  // the Mushaf cream/scripture is never darkened (themes.ts).
  const baseTheme = themeById(s.themeId) as ThemePack;
  // H2: darkMode (Off / Auto by device / Auto at sunset / Always
  // dark) and the colour scheme actually resolve into the theme;
  // the Mushaf cream/scripture is never darkened or re-tinted.
  const dark = resolveDark(s.prefs, deviceScheme, new Date().getHours()) ||
    isAutoDark(s.prefs.autoDarkByDevice, deviceScheme);
  const theme = applyColorScheme(
    dark ? darkVariantOf(baseTheme) : baseTheme, s.prefs.colorScheme);
  // H1: core-label localisation + RTL mirroring for ar/ur/fa/he
  // (and Sorani Kurdish direction); other languages stay English
  // and are labelled as not applied in Settings.
  const language = String(s.prefs.language || 'English');
  const rtl = isRtlLanguage(language);
  const t = (english: string) => translateCore(language, english);
  return (
    <Ctx.Provider value={{
      s, update, setPref, theme, dark: !!theme.dark, deviceScheme,
      route, go, back, canGoBack, tab, setTab, language, rtl, t,
    }}>{hydratedUi ? children : null}</Ctx.Provider>
  );
}
export const useApp = () => useContext(Ctx);
