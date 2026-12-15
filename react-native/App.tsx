import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { AppProvider, useApp, TABS, Tab } from './src/store/AppContext';
import { PreviewBanner, BROWN } from './src/components/ui';
import { MushafPage, Cover, SurahIndex, PAGE_CREAM } from './src/screens/MushafReader';
import { Search } from './src/screens/GoldenQuran';
import { Books, BookCategory, AudioScreen, Alerts } from './src/screens/GoldenLibrary';
import { Tools, Stats } from './src/screens/GoldenTools';
import {
  Athkar, AthkarCounter, Misbaha, KhatmahHome, KhatmahCreate,
  KhatmahDetails, QiblaMosques,
} from './src/screens/GoldenWorship';
import {
  SettingsHome, Appearance, ReadingSettings, NotificationsSettings,
} from './src/screens/GoldenSettings';
import Home from './src/screens/Home';
import { Reader, Mushaf, Deck, Catalogue } from './src/screens/Quran';
import { Dhikr, AzkarSet, Tasbih, Rabbana, Names, Hadith, Personal } from './src/screens/Dhikr';
import { Prayer, Qibla, Fajr, Ramadan } from './src/screens/Prayer';
import { Me, Tracker, Zakat, Calm, Foundations, Sadaqa } from './src/screens/Me';
import Designs from './src/screens/Designs';
import { Index, Feature } from './src/screens/FeatureIndex';

/**
 * Golden Quran flow shell (screen recording, 2026-12-15): floating pill tab
 * bar — Books · Audio · Alerts · Tools · Quran (Quran rightmost) — on a
 * light grey ground. ATHAR extras live inside Tools/Books. Labelled web
 * preview; native SwiftUI/Kotlin is the product, no parity claim.
 */
const TAB_GLYPHS: Record<Tab, string> = {
  Books: '▤', Audio: '♪', Alerts: '✦', Tools: '⚒', Quran: '❋',
};

function Shell() {
  const { route, tab, setTab } = useApp();
  const screen = () => {
    switch (route.name) {
      // Golden flow roots
      case 'Quran': return <MushafPage />;
      case 'Cover': return <Cover />;
      case 'SurahIndex': return <SurahIndex />;
      case 'Search': return <Search params={route.params} />;
      case 'Books': return <Books />;
      case 'BookCategory': return <BookCategory params={route.params} />;
      case 'Audio': return <AudioScreen />;
      case 'Alerts': return <Alerts />;
      case 'Tools': return <Tools />;
      case 'Stats': return <Stats />;
      case 'Athkar': return <Athkar />;
      case 'AthkarCounter': return <AthkarCounter params={route.params} />;
      case 'Misbaha': return <Misbaha />;
      case 'Khatmah': return <KhatmahHome />;
      case 'KhatmahCreate': return <KhatmahCreate />;
      case 'KhatmahDetails': return <KhatmahDetails />;
      case 'QiblaMosques': return <QiblaMosques />;
      case 'Settings': return <SettingsHome />;
      case 'Appearance': return <Appearance />;
      case 'ReadingSettings': return <ReadingSettings />;
      case 'NotificationsSettings': return <NotificationsSettings />;
      // ATHAR extras (inside Tools/Books)
      case 'Home': return <Home />;
      case 'Reader': return <Reader params={route.params} />;
      case 'Mushaf': return <Mushaf params={route.params} />;
      case 'Deck': return <Deck />;
      case 'Catalogue': return <Catalogue />;
      case 'Dhikr': return <Dhikr />;
      case 'AzkarSet': return <AzkarSet params={route.params} />;
      case 'Tasbih': return <Tasbih params={route.params} />;
      case 'Rabbana': return <Rabbana />;
      case 'Names': return <Names />;
      case 'Hadith': return <Hadith />;
      case 'Personal': return <Personal />;
      case 'Prayer': return <Prayer />;
      case 'Qibla': return <Qibla />;
      case 'Fajr': return <Fajr />;
      case 'Ramadan': return <Ramadan />;
      case 'Me': return <Me />;
      case 'Tracker': return <Tracker />;
      case 'Zakat': return <Zakat />;
      case 'Calm': return <Calm />;
      case 'Foundations': return <Foundations />;
      case 'Sadaqa': return <Sadaqa />;
      case 'LookFeel':
      case 'Designs': return <Designs />;
      // Internal QA only — not product navigation.
      case 'Index': return <Index />;
      case 'Feature': return <Feature params={route.params} />;
      default: return <MushafPage />;
    }
  };
  // Only the reader is full-bleed with NO app header/tab bar; exit is via
  // its tap-toolbar (Tools/Cover). The cover is the opening screen and
  // keeps the floating pill tabs visible over it.
  const immersive = route.name === 'Quran';
  return (
    <View style={{ flex: 1, alignItems: 'center',
      backgroundColor: route.name === 'Quran' ? PAGE_CREAM : '#F2F2F4' }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, width: '100%', maxWidth: 560 }}>{screen()}</View>
      {/* Floating pill tab bar + preview label, over the page foot. */}
      {!immersive && (
      <View style={{ position: 'absolute', bottom: 14, width: '100%', maxWidth: 560,
        paddingHorizontal: 16, alignItems: 'center' }} pointerEvents="box-none">
        <PreviewBanner />
        <View style={{ flexDirection: 'row', width: '100%', backgroundColor: '#FFFFFF',
          borderRadius: 999, padding: 6, marginTop: 4,
          shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
          {TABS.map((name) => {
            const selected = tab === name;
            return (
              <TouchableOpacity key={name} onPress={() => setTab(name)}
                accessibilityLabel={`${name} tab`} accessibilityState={{ selected }}
                style={{ flex: 1, alignItems: 'center', minHeight: 54,
                  justifyContent: 'center', borderRadius: 999,
                  backgroundColor: selected ? '#FBF3DC' : 'transparent' }}>
                <Text style={{ fontSize: 20, lineHeight: 23, fontWeight: '800',
                  color: selected ? BROWN : '#8E8E93' }}>{TAB_GLYPHS[name]}</Text>
                <Text style={{ fontSize: 11.5, lineHeight: 14,
                  color: selected ? BROWN : '#8E8E93',
                  fontWeight: selected ? '800' : '600' }}>{name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      )}
    </View>
  );
}

export default function App() {
  // KFGQPC Uthmanic Hafs V22 — the Madinah Mushaf face (Uthman Taha),
  // bundled locally; woff2 mirror: fonts.quran.ws. Licence: verify
  // KFGQPC EULA before release. Hold first paint until loaded.
  const [fontsLoaded, fontError] = useFonts({
    UthmanicHafs: { uri: 'https://fonts.quran.ws/assets/fonts/uthmanic-hafs-v22.ttf' },
  });
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F2F2F4', alignItems: 'center',
        justifyContent: 'center' }}>
        <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800' }}>ATHAR Golden…</Text>
        <Text style={{ color: '#6E6E73', fontSize: 12, marginTop: 6 }}>
          Web preview — native app in development
        </Text>
      </View>
    );
  }
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
