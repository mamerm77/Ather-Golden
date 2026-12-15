import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, SectionTitle, ListRow,
  ToggleRow, BROWN, PREVIEW_LABEL,
} from '../components/ui';
import { CoverEditionPicker } from '../components/PhotorealCover';
import { THEMES } from '../theme/themes';
import { MUSHAFS } from '../data/content';
import { useApp } from '../store/AppContext';

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

/** Settings: Account & Sync, Mushaf, Notifications/Progress, Language/Hijri/Storage, Support. */
export function SettingsHome() {
  const { s, setPref, go } = useApp();
  const [msg, setMsg] = useState('');
  return (
    <Screen title="Settings" context="Guest-first · sacred content free forever">
      <SectionTitle>Account & Sync</SectionTitle>
      <ToggleRow glyph="◎" label="Account & sync" pref="accountSync"
        detail={s.prefs.accountSync ? 'Sync on — bookmarks, khatmah, athkar' : 'Guest mode, everything on device'} />
      <ListRow glyph="✎" label="My duas & loved ones" value="Private" route="Personal" />

      <SectionTitle>Mushaf</SectionTitle>
      <ListRow glyph="◈" label="Appearance" value="Colour · font · tajweed" route="Appearance" />
      <ListRow glyph="▤" label="Reading" value="Translation · scroll" route="ReadingSettings" />
      <ListRow glyph="文" label="Translations" value="Choose meaning" route="Translations" />
      <ListRow glyph="▤" label="Tafsir" value="Choose commentary" route="TafsirPicker" />
      <ListRow glyph="◈" label="Themes" value="25 + System" route="TayibaThemes" />
      <ListRow glyph="⇄" label="Quran copy" value="Switch edition" route="Appearance" />
      <ListRow glyph="❋" label="Design packs" value="Golden main" route="Designs" />

      <SectionTitle>Notifications & Progress</SectionTitle>
      <ListRow glyph="♪" label="Notifications" value="Prayer · athkar · hadith" route="NotificationsSettings" />
      <ListRow glyph="◎" label="Statistics" value="Reading · athkar · misbaha" route="Stats" />
      <ListRow glyph="✓" label="Tracker & qada" value="Mercy first" route="Tracker" />

      <SectionTitle>Language, Hijri & Storage</SectionTitle>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>Language</Text>
        <Row style={{ marginTop: 6 }}>
          {['English', 'العربية', 'اردو', 'Bahasa'].map((l) => (
            <Chip key={l} label={l} selected={s.prefs.language === l}
              onPress={() => setPref('language', l)} />
          ))}
        </Row>
        <Muted>Full RTL mirroring ships in the native app.</Muted>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>Hijri adjustment</Text>
        <Row style={{ marginTop: 6 }}>
          {[-2, -1, 0, 1, 2].map((d) => (
            <Chip key={d} label={d === 0 ? 'Auto' : `${d > 0 ? '+' : ''}${d} day`}
              selected={Number(s.prefs.hijriAdjust) === d}
              onPress={() => setPref('hijriAdjust', d)} />
          ))}
        </Row>
      </Card>
      <ListRow glyph="↓" label="Storage & downloads" value={`${s.downloaded.length} copies offline`}
        onPress={() => setMsg('Offline packs with sizes are managed in the native app; preview streams live.')} />
      {!!msg && <Muted>{msg}</Muted>}

      <SectionTitle>Support</SectionTitle>
      <ListRow glyph="♡" label="Supporter / tips" value="Sacred content free"
        onPress={() => setMsg('Supporter options open in the native app — nothing sacred is ever paywalled.')} />
      <ListRow glyph="✦" label="Sources & scholarly review" value="Badged per item" route="Catalogue" />
      <ListRow glyph="⌕" label="Internal QA — Feature Index" value="Not product navigation" route="Index" />
      <Card>
        <P>{PREVIEW_LABEL}. Settings apply live in this preview where
          wired; native-only surfaces are labelled, never faked.</P>
        <Btn ghost label="Open Tools" onPress={() => go('Tools')} />
      </Card>
    </Screen>
  );
}

/** Appearance: colour dots, font size, tajweed, topic markers, transparency. */
export function Appearance() {
  const { s, update, setPref } = useApp();
  const tints = ['#FDF6E0', '#FFFFFF', '#F7ECD2', '#EFE6D0', '#1A1A14'];
  const fontSize = Number(s.prefs.fontSize) || 30;
  const transparency = Number(s.prefs.transparency) || 100;
  return (
    <Screen title="Appearance" context="Mushaf page colour, font and markers — preview is live below">
      <SectionTitle>Page colour</SectionTitle>
      <Card>
        <Row>
          {tints.map((c) => (
            <TouchableOpacity key={c} accessibilityLabel={`Page colour ${c}`}
              onPress={() => setPref('mushafTint', c)}
              style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c,
                borderWidth: s.prefs.mushafTint === c ? 3 : 1,
                borderColor: s.prefs.mushafTint === c ? BROWN : '#D8D8DC',
                marginRight: 10, marginVertical: 4 }} />
          ))}
        </Row>
        <Muted>Cream is for scripture; night page keeps contrast in the native app.</Muted>
      </Card>

      <SectionTitle>Quran cover</SectionTitle>
      <Card>
        <CoverEditionPicker />
        <Muted>Both navy covers are kept — choose either. It applies
          to the front cover, back cover, inside pages and copy
          thumbnails, and your choice is saved.</Muted>
      </Card>

      <SectionTitle>Design pack</SectionTitle>
      <Row>
        {THEMES.filter((t) => t.launch).map((t) => (
          <TouchableOpacity key={t.id} accessibilityLabel={`${t.name} design pack`}
            onPress={() => update({ themeId: t.id })}
            style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
              borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, margin: 4,
              borderWidth: s.themeId === t.id ? 2 : 0, borderColor: BROWN }, shadow]}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: t.primary,
              marginRight: 8 }} />
            <Text style={{ fontWeight: '800', color: '#111' }}>
              {t.name}{t.main ? ' · main' : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </Row>

      <SectionTitle>Mushaf edition</SectionTitle>
      <Card>
        {MUSHAFS.map((m) => {
          const current = s.editionId === m.id;
          return (
            <TouchableOpacity key={m.id}
              accessibilityLabel={`Use ${m.name}`}
              accessibilityState={{ selected: current }}
              onPress={() => update({
                editionId: m.id,
                copies: s.copies.includes(m.id)
                  ? s.copies : [...s.copies, m.id],
              })}
              style={{ flexDirection: 'row', alignItems: 'center',
                paddingVertical: 11, minHeight: 52,
                borderBottomWidth: 1, borderBottomColor: '#F0E9D8' }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 15.5,
                  color: '#111' }}>{m.name}</Text>
                <Muted>{m.riwayah} · {m.pages} pages · saved page {s.mushafPositions?.[m.id] || 1}</Muted>
              </View>
              <Text numberOfLines={1} style={{ color: current ? BROWN : '#9A9AA0',
                fontWeight: '800', fontSize: 13, flexShrink: 0 }}>
                {current ? '● Current' : 'Use'}
              </Text>
            </TouchableOpacity>
          );
        })}
        <Muted>Choosing an edition adds it to your copies and keeps its
          own reading page. Unlicensed editions stay absent from the
          native app — never substituted.</Muted>
      </Card>

      <SectionTitle>Quran font</SectionTitle>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
          KFGQPC Uthmanic Hafs
        </Text>
        <Muted>The exact Madinah Mushaf face, used for every Quran
          word in the app. The face itself is fixed — customise its
          size here; edition and page colour above.</Muted>
        <Row style={{ justifyContent: 'space-between', marginTop: 8, flexWrap: 'nowrap' }}>
          <Btn ghost label="A−" onPress={() => setPref('fontSize', Math.max(22, fontSize - 2))} />
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111' }}>{fontSize} pt</Text>
          <Btn ghost label="A+" onPress={() => setPref('fontSize', Math.min(44, fontSize + 2))} />
        </Row>
      </Card>

      <ToggleRow glyph="✦" label="Tajweed colours" pref="tajweed"
        detail="Colour-coded rules on the Mushaf page" />
      <ToggleRow glyph="◆" label="Topic markers" pref="topicMarkers"
        detail="Margin markers where a topic begins" />

      <SectionTitle>Page transparency</SectionTitle>
      <Card>
        <Row>
          {[60, 80, 100].map((v) => (
            <Chip key={v} label={`${v}%`} selected={transparency === v}
              onPress={() => setPref('transparency', v)} />
          ))}
        </Row>
        <View style={{ opacity: transparency / 100, backgroundColor: String(s.prefs.mushafTint),
          borderWidth: 1, borderColor: '#C29A3B', borderRadius: 14, padding: 16, marginTop: 8 }}>
          <Ar onCream center size={fontSize}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Ar>
        </View>
      </Card>
    </Screen>
  );
}

/** Reading toggles. */
export function ReadingSettings() {
  const { go } = useApp();
  return (
    <Screen title="Reading" context="How the Mushaf page and reader behave">
      <ToggleRow glyph="Aa" label="Show translation" pref="showTranslation"
        detail="Meaning under each ayah" />
      <ToggleRow glyph="✎" label="Transliteration" pref="showTransliteration"
        detail="Pronunciation guide in the reader" />
      <ToggleRow glyph="◆" label="Word by word" pref="wordByWord"
        detail="Tap a word for meaning and grammar" />
      <ToggleRow glyph="↓" label="Auto-scroll" pref="autoScroll"
        detail="Gentle scroll while listening" />
      <ToggleRow glyph="☀" label="Keep screen on" pref="keepScreenOn"
        detail="While reading or counting" />
      <ListRow glyph="▤" label="Open Mushaf page" value="See it live" route="Quran" />
      <ListRow glyph="◈" label="Appearance" value="Colour · font" route="Appearance" />
      <Muted style={{ marginTop: 8 }}>Position is kept by surah:ayah across
        modes and editions.</Muted>
    </Screen>
  );
}

/** Notifications toggles. */
export function NotificationsSettings() {
  return (
    <Screen title="Notifications" context="Gentle reminders only — you choose every one">
      <ToggleRow glyph="☾" label="Prayer reminders" pref="notifPrayer"
        detail="Adhan and iqamah in the native app" />
      <ToggleRow glyph="◉" label="Athkar reminders" pref="notifAthkar"
        detail="Morning and evening sets when due" />
      <ToggleRow glyph="✦" label="Daily hadith" pref="notifHadith"
        detail="One sourced hadith in Alerts" />
      <ToggleRow glyph="☰" label="Khatmah wird" pref="notifKhatmah"
        detail="Today's portion, mercifully worded" />
      <ToggleRow glyph="☾" label="Ramadan" pref="notifRamadan"
        detail="Suhoor, iftar and last ten nights" />
      <Muted style={{ marginTop: 8 }}>No streak-shame, no engagement bait.
        Exact counts stay off by default.</Muted>
    </Screen>
  );
}
