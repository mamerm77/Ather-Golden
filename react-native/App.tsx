import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { AppProvider, useApp, TABS, Tab } from './src/store/AppContext';
import { PreviewBanner, SafeInsets } from './src/components/ui';
import { TAB_GAP, TAB_INNER_PAD, TAB_OUTER_PAD } from './src/components/layout';
import { QURAN_FONT } from './src/theme/themes';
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
  ProgressLevels, Credits, Contact, Follow,
} from './src/screens/GoldenSettings';
import Home from './src/screens/Home';
import Dashboard from './src/screens/Dashboard';
import { DailyPlan } from './src/screens/DailyPlan';
import { Reader, Mushaf, Deck, Catalogue } from './src/screens/Quran';
import { Dhikr, AzkarSet, Tasbih, Rabbana, Names, Hadith, Personal } from './src/screens/Dhikr';
import { Prayer, Qibla, Fajr, Ramadan } from './src/screens/Prayer';
import { Me, Tracker, Zakat, Calm, Foundations, Sadaqa } from './src/screens/Me';
import Designs from './src/screens/Designs';
import {
  Memorise, Qaida, QaidaLesson, Hijri, Nearby, Bookmarks, Progress,
  TayibaThemes, TayibaDuas, Translations, TafsirPicker, Reciters,
} from './src/screens/Tayiba';
import { Index, Feature } from './src/screens/FeatureIndex';
import { Directory } from './src/screens/Directory';
import { GenerationsScreen, PlayerScreen } from './src/screens/video2';
import { MapPickerV5 } from './src/screens/video5';
import { MushafDownloads } from './src/screens/MushafDownloads';
import { BookReader } from './src/screens/BookReader';
import { AudioSettings, LanguageSettings, AboutPremium, PrayerSettings, LocationSettings } from './src/screens/video6';

/**
 * Quran Tayiba shell: Golden Quran flow (screen recording, 2026-12-15)
 * — floating pill tab bar Books · Audio · Alerts · Tools · Quran
 * (Quran rightmost) on a light grey ground — with the Quran Tayiba
 * printed-Madinah Mushaf and tools merged inside Tools/Books. Labelled
 * web preview; native SwiftUI/Kotlin is the product, no parity claim.
 */
const TAB_GLYPHS: Record<Tab, string> = {
  Dashboard: '⌂', Books: '▤', Audio: '♪', Alerts: '✦', Tools: '⚒', Quran: '❋',
};

function Shell() {
  const { route, tab, setTab, theme, t, rtl } = useApp();
  const screen = () => {
    switch (route.name) {
      // Golden flow roots
      case 'Quran': return <MushafPage />;
      case 'Cover': return <Cover />;
      case 'SurahIndex': return <SurahIndex />;
      case 'Search': return <Search params={route.params} />;
      case 'Books': return <Books />;
      case 'MushafDownloads': return <MushafDownloads />;
      case 'BookCategory': return <BookCategory params={route.params} />;
      case 'BookReader': return <BookReader params={route.params} />;
      case 'Audio': return <AudioScreen />;
      case 'Alerts': return <Alerts />;
      case 'Tools': return <Tools />;
      case 'Dashboard': return <Dashboard />;
      case 'DailyPlan': return <DailyPlan />;
      case 'Stats': return <Stats />;
      case 'Athkar': return <Athkar />;
      case 'AthkarCounter': return <AthkarCounter params={route.params} />;
      case 'Misbaha': return <Misbaha />;
      case 'Khatmah': return <KhatmahHome />;
      case 'KhatmahCreate': return <KhatmahCreate />;
      case 'KhatmahDetails': return <KhatmahDetails />;
      case 'QiblaMosques': return <QiblaMosques />;
      case 'MapPicker': return <MapPickerV5 />;
      case 'Settings': return <SettingsHome />;
      case 'Appearance': return <Appearance />;
      case 'ReadingSettings': return <ReadingSettings />;
      case 'NotificationsSettings': return <NotificationsSettings />;
      case 'ProgressLevels': return <ProgressLevels />;
      case 'Credits': return <Credits />;
      case 'Contact': return <Contact />;
      case 'Follow': return <Follow />;
      case 'AudioSettings': return <AudioSettings />;
      case 'LanguageSettings': return <LanguageSettings />;
      case 'AboutPremium': return <AboutPremium />;
      case 'PrayerSettings': return <PrayerSettings />;
      case 'LocationSettings': return <LocationSettings />;
      // Extras (inside Tools/Books)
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
      // Quran Tayiba merged surfaces
      case 'Memorise': return <Memorise />;
      case 'Qaida': return <Qaida />;
      case 'QaidaLesson': return <QaidaLesson params={route.params} />;
      case 'Hijri': return <Hijri />;
      case 'Nearby': return <Nearby />;
      case 'Bookmarks': return <Bookmarks />;
      case 'Progress': return <Progress />;
      case 'TayibaThemes': return <TayibaThemes />;
      case 'TayibaDuas': return <TayibaDuas />;
      case 'Translations': return <Translations />;
      case 'TafsirPicker': return <TafsirPicker />;
      case 'Reciters': return <Reciters />;
      case 'Directory': return <Directory />;
      case 'Player': return <PlayerScreen params={route.params} />;
      case 'Generations': return <GenerationsScreen />;
      // Internal QA only — not product navigation.
      case 'Index': return <Index />;
      case 'Feature': return <Feature params={route.params} />;
      default: return <MushafPage />;
    }
  };
  // The closed cover and the reader are the physical book: full-screen
  // edge-to-edge with NO pill tab bar, NO header and NO preview banner
  // over them. The cover carries a minimal close back to the tabs; the
  // reader exits via its tap-toolbar (Tools/Cover). Selecting the
  // Quran tab always lands on the closed cover (AppContext.setTab).
  const immersive = route.name === 'Quran' || route.name === 'Cover';
  return (
    <View style={{ flex: 1, alignItems: 'center',
      backgroundColor: route.name === 'Cover' ? '#131F38'
        : route.name === 'Quran' ? PAGE_CREAM : theme.page }}>
      <StatusBar style={route.name === 'Cover' || theme.dark ? 'light' : 'dark'} />
      {/* H8: insets outside the chrome. Immersive Cover/Quran handle
          their own safe areas over edge-to-edge artwork, so the
          shell inset applies only to the tabbed screens. */}
      <ShellInsets immersive={immersive}>
      {/* Preview label in normal layout flow at the top, above the
          screen: always clearly visible, never overlaying content or
          buttons. (It previously floated above the tab bar and
          obscured Dashboard buttons at initial scroll.) Immersive
          Quran/Cover routes stay banner-free, as before. The strip
          also provides the status-bar inset TopBar relies on. */}
      {!immersive && (
      <View style={{ width: '100%', maxWidth: 560, paddingHorizontal: 16,
        paddingTop: 10 }}>
        <PreviewBanner />
      </View>
      )}
      <View style={{ flex: 1, width: '100%',
        maxWidth: immersive ? undefined : 560 }}>{screen()}</View>
      {/* Floating pill tab bar over the page foot. Scrollable screens
          carry TAB_BAR_CLEARANCE bottom padding (ui.tsx Screen, and
          SurahIndex) so final content scrolls clear of it. */}
      {!immersive && (
      <View style={{ position: 'absolute', bottom: 18, width: '100%', maxWidth: 560,
        paddingHorizontal: TAB_OUTER_PAD, alignItems: 'center' }} pointerEvents="box-none">
        <View style={{ flexDirection: 'row', direction: rtl ? 'rtl' : 'ltr',
          width: '100%', backgroundColor: theme.card, gap: TAB_GAP,
          borderRadius: 999, padding: TAB_INNER_PAD,
          shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
          {TABS.map((name) => {
            const selected = tab === name;
            return (
              <TouchableOpacity key={name} onPress={() => setTab(name)}
                accessibilityLabel={`${name} tab`} accessibilityState={{ selected }}
                style={{ flex: 1, minWidth: 44, alignItems: 'center', minHeight: 54,
                  justifyContent: 'center', borderRadius: 999, paddingHorizontal: 2,
                  backgroundColor: selected ? theme.mushaf : 'transparent' }}>
                <Text style={{ fontSize: 20, lineHeight: 23, fontWeight: '800',
                  color: selected ? theme.goldText : theme.muted }}>{TAB_GLYPHS[name]}</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}
                  style={{ fontSize: 11.5, lineHeight: 14,
                  color: selected ? theme.goldText : theme.muted,
                  fontWeight: selected ? '800' : '600' }}>{t(name)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      )}
      </ShellInsets>
    </View>
  );
}

/** Safe-area wrapper for tabbed screens; immersive Cover/Quran
 *  manage their own insets over edge-to-edge artwork. */
function ShellInsets({ immersive, children }: any) {
  const style = { flex: 1, width: '100%', alignItems: 'center',
    position: 'relative' } as const;
  if (immersive) return <View style={style}>{children}</View>;
  return <SafeInsets style={style}>{children}</SafeInsets>;
}

/**
 * Font gate: first paint is held until KFGQPC Uthmanic Hafs V22 is
 * actually loaded, so Quran text never flashes — or settles — in a
 * substitute-font fallback. If the font fails to load we stay on the
 * hold screen with a retry instead of rendering scripture in the
 * wrong face. The hold screen carries no Arabic text (it would
 * itself render in the fallback). Bundled locally in native;
 * woff2/ttf mirror fonts.quran.ws in this preview. Licence: verify
 * KFGQPC EULA before release.
 */
function FontGate({ onRetry }: { onRetry: () => void }) {
  const [fontsLoaded, fontError] = useFonts({
    [QURAN_FONT]: {
      uri: 'https://fonts.quran.ws/assets/fonts/uthmanic-hafs-v22.ttf',
    },
  });
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#131F38',
        alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <StatusBar style="light" />
        <Text style={{ color: '#E8C766', fontSize: 22, fontWeight: '800',
          letterSpacing: 0.4 }}>Quran Tayiba</Text>
        <Text style={{ color: '#C9D2E4', fontSize: 13, marginTop: 10,
          textAlign: 'center', lineHeight: 19 }}>
          {fontError
            ? 'The Mushaf font (KFGQPC Uthmanic Hafs) could not be loaded, so the Quran is not shown in a substitute face. Check your connection and try again.'
            : 'Loading the Mushaf font…'}
        </Text>
        {!!fontError && (
          <TouchableOpacity accessibilityLabel="Retry loading the Mushaf font"
            onPress={onRetry}
            style={{ marginTop: 20, borderWidth: 1,
              borderColor: 'rgba(232,199,102,0.7)', borderRadius: 999,
              paddingHorizontal: 24, paddingVertical: 12 }}>
            <Text style={{ color: '#E8C766', fontSize: 15,
              fontWeight: '700' }}>Retry</Text>
          </TouchableOpacity>
        )}
        <Text style={{ color: 'rgba(201,210,228,0.65)', fontSize: 11.5,
          marginTop: 26 }}>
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

export default function App() {
  const [attempt, setAttempt] = useState(0);
  // Remounting the gate re-runs useFonts for a genuine retry.
  return (
    <FontGate key={attempt} onRetry={() => setAttempt((a) => a + 1)} />
  );
}
