import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemePack, themeById } from '../theme/themes';

/**
 * Navigation mirrors the blueprint IA (§3): exactly five tabs forever —
 * Home · Quran · Dhikr · Prayer · Me. Designs is not a tab (Me → Look &
 * Feel → Design Packs); the Feature Index is internal QA only, reachable
 * from one labelled door in Me and never from product surfaces.
 * Every route has one canonical tab; a cross-tab door switches to that tab.
 * This is the web preview shell — native Swift/Kotlin is the product.
 */
export const TABS = ['Home', 'Quran', 'Dhikr', 'Prayer', 'Me'] as const;
export type Tab = (typeof TABS)[number];

export const CANONICAL_TAB: Record<string, Tab> = {
  Home: 'Home',
  Quran: 'Quran', Reader: 'Quran', Mushaf: 'Quran', Deck: 'Quran',
  Catalogue: 'Quran', Khatmah: 'Quran',
  Dhikr: 'Dhikr', AzkarSet: 'Dhikr', Tasbih: 'Dhikr', Rabbana: 'Dhikr',
  Names: 'Dhikr', Hadith: 'Dhikr', Personal: 'Dhikr', Calm: 'Dhikr',
  Prayer: 'Prayer', Qibla: 'Prayer', Fajr: 'Prayer', Ramadan: 'Prayer',
  Tracker: 'Prayer',
  Me: 'Me', LookFeel: 'Me', Designs: 'Me', Settings: 'Me', Zakat: 'Me',
  Sadaqa: 'Me', Foundations: 'Me',
  // Internal QA only — not product navigation.
  Index: 'Me', Feature: 'Me',
};
export const TAB_ROOTS: Record<Tab, string> = {
  Home: 'Home', Quran: 'Quran', Dhikr: 'Dhikr', Prayer: 'Prayer', Me: 'Me',
};

export type Route = { name: string; params?: any };
type State = {
  themeId: string; editionId: string;
  bookmarks: string[]; notes: Record<string, string>;
  marks: Record<string, string>; prayed: Record<string, boolean>;
  qada: Record<string, number>; fasts: number; istighfar: number;
  personalDuas: string[]; customAzkar: string[]; lovedOnes: string[];
  ledger: { label: string; amount: number }[]; lastRead: string;
  lastSurah: number; playlist: string[];
  mushafPositions: Record<string, number>; journal: string[];
};
const init: State = {
  themeId: 'golden', editionId: 'hafs', bookmarks: [], notes: {}, marks: {},
  prayed: {}, qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
  fasts: 0, istighfar: 0, personalDuas: [], customAzkar: [], lovedOnes: [],
  ledger: [], lastRead: 'Al-Faatiha 1:1', lastSurah: 1, playlist: [],
  mushafPositions: { hafs: 28, warsh: 18, fahd: 1, qaloon: 1, indopak: 1 },
  journal: [],
};
const Ctx = createContext<any>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(init);
  // One stack per tab, preserved on switch; re-tapping a tab pops to root.
  const [stacks, setStacks] = useState<Record<Tab, Route[]>>({
    Home: [{ name: 'Home' }], Quran: [{ name: 'Quran' }],
    Dhikr: [{ name: 'Dhikr' }], Prayer: [{ name: 'Prayer' }],
    Me: [{ name: 'Me' }],
  });
  const [tab, setTabState] = useState<Tab>('Home');

  useEffect(() => {
    AsyncStorage.getItem('athar-golden')
      .then((v) => { if (v) setS({ ...init, ...JSON.parse(v) }); })
      .catch(() => {});
  }, []);
  const update = (p: Partial<State>) =>
    setS((prev) => {
      const n = { ...prev, ...p };
      AsyncStorage.setItem('athar-golden', JSON.stringify(n)).catch(() => {});
      return n;
    });

  const route = stacks[tab][stacks[tab].length - 1];
  const canGoBack = stacks[tab].length > 1;

  /** Push within the route's canonical tab (cross-tab door switches tab). */
  const go = (name: string, params?: any) => {
    const dest = CANONICAL_TAB[name] ?? tab;
    setStacks((prev) => {
      const stack = prev[dest];
      const top = stack[stack.length - 1];
      if (top.name === name && !params) return prev;
      return { ...prev, [dest]: [...stack, { name, params }] };
    });
    setTabState(dest);
  };
  /** Back: one push at a time; never deletes, resets or completes anything. */
  const back = () => {
    if (!canGoBack) return;
    setStacks((prev) => ({ ...prev, [tab]: prev[tab].slice(0, -1) }));
  };
  /** Tab tap switches (stack preserved); re-tap pops to the tab root. */
  const setTab = (next: Tab) => {
    if (next === tab) {
      setStacks((prev) => ({ ...prev, [tab]: [{ name: TAB_ROOTS[tab] }] }));
    } else {
      setTabState(next);
    }
  };

  return (
    <Ctx.Provider
      value={{
        s, update, theme: themeById(s.themeId) as ThemePack,
        route, go, back, canGoBack, tab, setTab,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
export const useApp = () => useContext(Ctx);
