import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp, TABS, Tab } from './src/store/AppContext';
import { PreviewBanner } from './src/components/ui';
import Home from './src/screens/Home';
import { Quran, Reader, Mushaf, Deck, Catalogue } from './src/screens/Quran';
import { Dhikr, AzkarSet, Tasbih, Rabbana, Names, Hadith, Personal } from './src/screens/Dhikr';
import { Prayer, Qibla, Fajr, Ramadan } from './src/screens/Prayer';
import { Me, Tracker, Khatmah, Zakat, Calm, Foundations, Sadaqa, Settings } from './src/screens/Me';
import Designs from './src/screens/Designs';
import { Index, Feature } from './src/screens/FeatureIndex';

/**
 * Web preview shell. Exactly five tabs, forever (blueprint §3.1):
 * Home · Quran · Dhikr · Prayer · Me.
 * Designs is a setting (Me → Look & Feel → Design Packs), not a tab.
 * The Feature Index is internal QA only — its route exists for review and
 * is entered from one labelled door in Me; it is not product navigation.
 * No emoji chrome: one geometric glyph family, gold dot = selected.
 * Native SwiftUI/Kotlin is the product; this preview makes no parity claim.
 */
const TAB_GLYPHS: Record<Tab, string> = {
  Home: '⌂', Quran: '▤', Dhikr: '◉', Prayer: '∩', Me: '○',
};

function Shell() {
  const { route, theme, tab, setTab } = useApp();
  const screen = () => {
    switch (route.name) {
      case 'Quran': return <Quran />;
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
      case 'Khatmah': return <Khatmah />;
      case 'Zakat': return <Zakat />;
      case 'Calm': return <Calm />;
      case 'Foundations': return <Foundations />;
      case 'Sadaqa': return <Sadaqa />;
      case 'Settings': return <Settings />;
      // Me → Look & Feel → Design Packs (never a tab).
      case 'LookFeel':
      case 'Designs': return <Designs />;
      // Internal QA only (never a tab, never a product door).
      case 'Index': return <Index />;
      case 'Feature': return <Feature params={route.params} />;
      default: return <Home />;
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: theme.page }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>{screen()}</View>
      <PreviewBanner />
      <View style={{ flexDirection: 'row', backgroundColor: theme.deep,
        borderTopWidth: 1, borderTopColor: theme.gold,
        paddingTop: 8, paddingBottom: 22 }}>
        {TABS.map((name) => {
          const selected = tab === name;
          return (
            <TouchableOpacity key={name} onPress={() => setTab(name)}
              accessibilityLabel={`${name} tab`} accessibilityState={{ selected }}
              style={{ flex: 1, alignItems: 'center', minHeight: 48 }}>
              <Text style={{ fontSize: 19, lineHeight: 22,
                color: selected ? theme.gold : '#C8D8CC', fontWeight: '800' }}>
                {TAB_GLYPHS[name]}
              </Text>
              <Text style={{ fontSize: 11.5, lineHeight: 14,
                color: selected ? '#FFFFFF' : '#C8D8CC',
                fontWeight: selected ? '800' : '600' }}>
                {name}
              </Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: 3,
                backgroundColor: selected ? theme.gold : 'transparent' }} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
