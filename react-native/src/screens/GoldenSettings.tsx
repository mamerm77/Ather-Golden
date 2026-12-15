import React, { useState } from 'react';
import { Platform, Share, Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, SectionTitle, ListRow,
  ToggleRow, PREVIEW_LABEL, FontScaleSlider,
} from '../components/ui';
import { LANGUAGES } from '../components/goldenGaps';
import { CoverEditionPicker } from '../components/PhotorealCover';
import {
  CHROME_IDS, CHROME_POS_RESET, chromePrefKey, parseChromePos,
} from '../components/chromeLayout';
import { THEMES } from '../theme/themes';
import { MUSHAFS } from '../data/content';
import { useApp } from '../store/AppContext';
import {
  NOTIFICATION_KINDS, notificationsOnCount,
} from '../data/batchLogic';
import { ProgressBadges } from './video3';
import { SettingsSearchGuest, AppearanceVideo6, ReadingVideo6 } from './video6';

/** Share the app: native share sheet, clipboard fallback on web.
 *  No store link is invented — the native listing link joins the
 *  message once the app is published. */
export async function shareApp(): Promise<string> {
  const message = 'Quran Tayiba — the printed Madinah Mushaf, athkar, ' +
    'prayer times and a gentle khatmah, with sacred content free forever.';
  try {
    await Share.share({ message });
    return 'Share sheet opened.';
  } catch {
    const nav: any = (globalThis as any).navigator;
    if (Platform.OS === 'web' && nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(message);
      return 'Share text copied to the clipboard.';
    }
    return 'Sharing is unavailable here; the native app shares from this row.';
  }
}

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

/** Settings: Account & Sync, Mushaf, Notifications/Progress, Language/Hijri/Storage, Support. */
export function SettingsHome() {
  const { s, setPref, go, theme, t, rtl } = useApp();
  const [msg, setMsg] = useState('');
  return (
    <Screen title={t('Settings')} context="Guest-first · sacred content free forever">
      <SettingsSearchGuest />
      <SectionTitle>{t('Account & Sync')}</SectionTitle>
      <ToggleRow glyph="◎" label="Account & sync" pref="accountSync"
        detail={s.prefs.accountSync ? 'Sync preference on — no account/backend yet, data stays on device' : 'Guest mode, everything on device'} />
      <ListRow glyph="✎" label="My duas & loved ones" value="Private" route="Personal" />

      <SectionTitle>{t('Display')}</SectionTitle>
      <ToggleRow glyph="◐" label="Auto dark by device" pref="autoDarkByDevice"
        detail="Follow your device's light/dark appearance. Off (default): always the chosen design pack. The Mushaf page stays cream either way" />
      <Card>
        <FontScaleSlider />
        <Muted>Info-card text across the app — this card included.
          Quran/Mushaf type keeps its own size in Appearance.</Muted>
        <P style={{ marginTop: 8 }}>Sample: Continue reading · Juz’ 1 · page 1</P>
      </Card>

      <SectionTitle>{t('Mushaf')}</SectionTitle>
      <ListRow glyph="◈" label={t('Appearance')} value="Colour · font · tajweed" route="Appearance" />
      <ListRow glyph="▤" label={t('Reading')} value="Translation · scroll" route="ReadingSettings" />
      <ListRow glyph="文" label="Translations" value="Choose meaning" route="Translations" />
      <ListRow glyph="▤" label="Tafsir" value="Choose commentary" route="TafsirPicker" />
      <ListRow glyph="◈" label="Themes" value="25 + System" route="TayibaThemes" />
      <ListRow glyph="⇄" label="Quran copy" value="Switch edition" route="Appearance" />
      <ListRow glyph="❋" label="Design packs" value="Golden main" route="Designs" />

      <SectionTitle>{t('Notifications & Progress')}</SectionTitle>
      <ListRow glyph="♪" label={t('Notifications')}
        value={`${notificationsOnCount(s.prefs)} on`} route="NotificationsSettings" />
      <ListRow glyph="◎" label="Progress Levels" value="As it changes" route="ProgressLevels" />
      <ListRow glyph="◎" label="Statistics" value="Reading · athkar · misbaha" route="Stats" />
      <ListRow glyph="✓" label="Tracker & qada" value="Mercy first" route="Tracker" />

      <SectionTitle>{t('Language, Hijri & Storage')}</SectionTitle>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text }}>Language</Text>
        <Row style={{ marginTop: 6 }}>
          {LANGUAGES.map((l) => (
            <Chip key={l} label={l} selected={s.prefs.language === l}
              onPress={() => setPref('language', l)} />
          ))}
        </Row>
        <Muted>{rtl
          ? 'Core labels are translated and the layout mirrors right-to-left in this preview; remaining screens stay English until full localisation.'
          : 'Arabic, Urdu, Persian and Hebrew translate core labels and mirror right-to-left in this preview. Other languages are not applied in preview — labels stay English.'}</Muted>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text }}>Hijri adjustment</Text>
        <Row style={{ marginTop: 6 }}>
          {[-2, -1, 0, 1, 2].map((d) => (
            <Chip key={d} label={d === 0 ? 'Auto' : `${d > 0 ? '+' : ''}${d} day`}
              selected={Number(s.prefs.hijriAdjust) === d}
              onPress={() => setPref('hijriAdjust', d)} />
          ))}
        </Row>
        <Muted>Applied to the Hijri date on the Dashboard and in
          calendar calculations.</Muted>
      </Card>
      <ListRow glyph="↓" label="Storage & downloads" value={`${s.downloaded.length} copies offline`} route="AudioSettings" />
      <ListRow glyph="文" label="Language (18)" value={String(s.prefs.language)} route="LanguageSettings" />
      <ListRow glyph="☾" label={t('Prayer settings')} value="Method · Asr · offsets" route="PrayerSettings" />
      <ListRow glyph="◎" label={t('Location')} value={s.location} route="LocationSettings" />
      <ListRow glyph="♡" label="About & Premium" value="Sacred free forever" route="AboutPremium" />
      {!!msg && <Muted>{msg}</Muted>}

      <SectionTitle>{t('Support')}</SectionTitle>
      <ListRow glyph="♡" label="Supporter / tips" value="Sacred content free"
        onPress={() => setMsg('Supporter options open in the native app — nothing sacred is ever paywalled.')} />
      <ListRow glyph="✎" label="Contact us" value="Feedback" route="Contact" />
      <ListRow glyph="⇪" label="Share the app" value="Invite someone"
        onPress={() => { shareApp().then(setMsg); }} />
      <ListRow glyph="♡" label="Follow us" value="Channels" route="Follow" />
      <ListRow glyph="✦" label="Credits & sources" value="Attributions" route="Credits" />
      <ListRow glyph="✦" label="Sources & scholarly review" value="Badged per item" route="Catalogue" />
      <ListRow glyph="⌕" label="Internal QA — Feature Index" value="Not product navigation" route="Index" />
      <Card>
        <P>{PREVIEW_LABEL}. Settings apply live in this preview where
          wired; anything else is labelled “not applied in preview”,
          never faked.</P>
        <Btn ghost label="Open Tools" onPress={() => go('Tools')} />
      </Card>
    </Screen>
  );
}

/** Appearance: colour dots, font size, tajweed, topic markers, transparency. */
export function Appearance() {
  const { s, update, setPref, theme } = useApp();
  const tints = ['#FDF6E0', '#FFFFFF', '#F7ECD2', '#EFE6D0', '#1A1A14'];
  const fontSize = Number(s.prefs.fontSize) || 30;
  const transparency = Number(s.prefs.transparency) || 100;
  return (
    <Screen title="Appearance" context="Mushaf page colour, font and markers — preview is live below">
      <AppearanceVideo6 />
      <SectionTitle>Page colour</SectionTitle>
      <Card>
        <Row>
          {tints.map((c) => (
            <TouchableOpacity key={c} accessibilityLabel={`Page colour ${c}`}
              onPress={() => setPref('mushafTint', c)}
              style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c,
                borderWidth: s.prefs.mushafTint === c ? 3 : 1,
                borderColor: s.prefs.mushafTint === c ? theme.primary : theme.border,
                marginRight: 10, marginVertical: 4 }} />
          ))}
        </Row>
        <Muted>Applies to the reader ground and text fallback; the
          printed page artwork keeps its printed cream. Night page
          flips fallback ink for contrast.</Muted>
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
            style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.card,
              borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, margin: 4,
              borderWidth: s.themeId === t.id ? 2 : 0, borderColor: theme.primary }, shadow]}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: t.primary,
              marginRight: 8 }} />
            <Text style={{ fontWeight: '800', color: theme.text }}>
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
                borderBottomWidth: 1, borderBottomColor: theme.mushafBorder }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 15.5,
                  color: theme.text }}>{m.name}</Text>
                <Muted>{m.riwayah} · {m.pages} pages · saved page {s.mushafPositions?.[m.id] || 1}</Muted>
              </View>
              <Text numberOfLines={1} style={{ color: current ? theme.goldText : theme.muted,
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
        <Text style={{ fontWeight: '800', fontSize: 15.5, color: theme.text }}>
          KFGQPC Uthmanic Hafs
        </Text>
        <Muted>The exact Madinah Mushaf face, used for every Quran
          word in the app. The face itself is fixed — customise its
          size here; edition and page colour above.</Muted>
        <Row style={{ justifyContent: 'space-between', marginTop: 8, flexWrap: 'nowrap' }}>
          <Btn ghost label="A−" onPress={() => setPref('fontSize', Math.max(22, fontSize - 2))} />
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.text }}>{fontSize} pt</Text>
          <Btn ghost label="A+" onPress={() => setPref('fontSize', Math.min(44, fontSize + 2))} />
        </Row>
      </Card>

      <ToggleRow glyph="✦" label="Tajweed colours" pref="tajweed"
        detail="Not applied in preview — needs licensed tajweed data; the printed page is never recoloured by guesswork" />
      <ToggleRow glyph="◆" label="Topic markers" pref="topicMarkers"
        detail="Not applied in preview — margin markers arrive with the licensed topic dataset" />

      <SectionTitle>Page transparency</SectionTitle>
      <Card>
        <Row>
          {[60, 80, 100].map((v) => (
            <Chip key={v} label={`${v}%`} selected={transparency === v}
              onPress={() => setPref('transparency', v)} />
          ))}
        </Row>
        <View style={{ opacity: transparency / 100, backgroundColor: String(s.prefs.mushafTint),
          borderWidth: 1, borderColor: theme.gold, borderRadius: 14, padding: 16, marginTop: 8 }}>
          <Ar onCream center size={fontSize}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Ar>
        </View>
      </Card>
    </Screen>
  );
}

/** Reading toggles. */
export function ReadingSettings() {
  const { s, setPref, theme } = useApp();
  const autoHideBars = s.prefs.autoHideBarsV4 === true;
  const autoHideDelaySec = Number(s.prefs.autoHideDelaySec) || 4;
  // Movable reader chrome: how many bars / the page number have a
  // remembered (long-press dragged) position.
  const movedBars = CHROME_IDS.filter(
    (id) => parseChromePos(s.prefs[chromePrefKey(id)])).length;
  const resetBarPositions = () => {
    for (const id of CHROME_IDS) setPref(chromePrefKey(id), CHROME_POS_RESET);
  };
  return (
    <Screen title="Reading" context="How the Mushaf page and reader behave">
      <ReadingVideo6 />
      <ToggleRow glyph="▤" label="Auto-hide page bars" pref="autoHideBarsV4"
        detail="Off (default): header, footer, hizb and toolbar always show. On: they hide while reading — tap the centre or swipe from the top/bottom edge to show them. The page number always stays visible either way" />
      <Card style={{ opacity: autoHideBars ? 1 : 0.45 }}>
        <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text }}>
          Hide bars after</Text>
        <View pointerEvents={autoHideBars ? 'auto' : 'none'}
          accessibilityState={{ disabled: !autoHideBars }}>
          <Row style={{ marginTop: 6 }}>
            {[2, 4, 6, 10].map((d) => (
              <Chip key={d} label={`${d}s`}
                selected={autoHideDelaySec === d}
                onPress={() => { if (autoHideBars) setPref('autoHideDelaySec', d); }} />
            ))}
          </Row>
        </View>
        <Muted>{autoHideBars
          ? 'Page turns never pop the bars up; a centre tap or edge swipe shows them, then they fade again. The page number never fades.'
          : 'Auto-hide is off, so the bars always show. Turn it on to choose a delay.'}</Muted>
      </Card>
      <ListRow glyph="✥" label="Reset bar positions"
        value={movedBars ? `${movedBars} moved` : 'Default'}
        onPress={resetBarPositions} />
      <Muted style={{ marginTop: 2, marginBottom: 6 }}>
        Long-press any header/footer bar or the page number, drag to
        move it; position is remembered.
      </Muted>
      <ToggleRow glyph="Aa" label="Show translation" pref="showTranslation"
        detail="Daily-ayah meaning, and the ayah sheet opens on its translation" />
      <ToggleRow glyph="✎" label="Transliteration" pref="showTransliteration"
        detail="Not applied in preview — needs a licensed transliteration dataset" />
      <ToggleRow glyph="◆" label="Word by word" pref="wordByWord"
        detail="The ayah sheet opens on the word-by-word i'rab panel" />
      <ToggleRow glyph="↓" label="Auto-scroll" pref="autoScroll"
        detail="Not applied in preview — the reader is a physical book; follow-along already seats each page" />
      <ToggleRow glyph="☀" label="Keep screen on" pref="keepScreenOn"
        detail="While reading. Web preview uses the browser Wake Lock where allowed; native applies it in the app" />
      <ToggleRow glyph="◷" label="Visible clock" pref="visibleClock"
        detail="Show the time in the Mushaf reader header" />
      <ListRow glyph="▤" label="Open Mushaf page" value="See it live" route="Quran" />
      <ListRow glyph="◈" label="Appearance" value="Colour · font" route="Appearance" />
      <Muted style={{ marginTop: 8 }}>Position is kept by surah:ayah across
        modes and editions. Vertical page scrolling and the landscape
        two-page spread from the recording are native work still to
        come — no toggle is shown until they truly work.</Muted>
    </Screen>
  );
}

/** Notifications toggles: the recording's full set (1:22), persisted.
 *  This preview stores the choices; real scheduling is native. */
export function NotificationsSettings() {
  const { s, theme } = useApp();
  return (
    <Screen title="Notifications"
      context={`Gentle reminders only — ${notificationsOnCount(s.prefs)} of ${NOTIFICATION_KINDS.length} on`}>
      <ToggleRow glyph="♪" label="All notifications" pref="notifMaster" detail="Master switch — off silences every category below" />
      <ToggleRow glyph="✦" label="Daily verse" pref="notifDailyVerse" detail="One ayah each morning" />
      {NOTIFICATION_KINDS.map((k) => (
        <ToggleRow key={k.key} glyph={k.glyph} label={k.label}
          pref={k.key} detail={k.detail} />
      ))}
      <Muted style={{ marginTop: 8 }}>Choices are saved on this device.
        Not applied in preview: real scheduling — prayer alerts,
        fasting eves, weekly summary — runs in the native app; this
        web preview never sends notifications. No streak-shame, no
        engagement bait.</Muted>
    </Screen>
  );
}

/** Progress Levels (video3): levels + 75 badges in categories,
 *  descriptive only — video3.tsx. */
export function ProgressLevels() { return <ProgressBadges />; }

/** Credits & sources (5.11): real attributions for what the app
 *  actually uses, with licence-verification flags kept honest. */
export function Credits() {
  const { theme } = useApp();
  const rows: [string, string][] = [
    ['Printed Mushaf pages',
      'KFQC Hafs vector SVG pages (604) via quran-ws (cdn.quran.ws), ' +
      'from the Quran Tayiba merge. Licence terms to verify before release.'],
    ['Quran typeface',
      'KFGQPC Uthmanic Hafs V22 — the Madinah Mushaf face, used for ' +
      'every Quran word. KFGQPC licence/EULA to verify before release.'],
    ['Mushaf page text (fallback)',
      'Quran.com API (Quran Foundation), QPC Hafs text, paired with ' +
      'the KFGQPC face when printed artwork is unavailable.'],
    ['Surah text & translation (preview)',
      'AlQuran Cloud (quran-uthmani; en.sahih sample). Licensed ' +
      'translations ship in the native app, badged per item.'],
    ['Sample recitation audio',
      'Islamic Network CDN (cdn.islamic.network), one sample ayah per ' +
      'row in the preview. Licensed reciter catalogue in the native app.'],
    ['Prayer times & Hijri date',
      'Aladhan API (UAE method for Dubai); saved times are labelled ' +
      'as saved when a live fetch is unavailable.'],
    ['Nearby mosques & halal food',
      'OpenStreetMap contributors via the Overpass API, © OpenStreetMap ' +
      'contributors, ODbL. Places can be missing or out of date.'],
    ['Athkar, duas & hadith',
      'Each item shows its source and grading in place. The preview ' +
      'sets are sourced samples; the full reviewed corpus and ' +
      'scholarly-review badges land with the licensed import.'],
    ['Design & artwork',
      'Original Quran Tayiba artwork and layout language. No other ' +
      "app's name, artwork, translations, tafsir or audio is copied."],
  ];
  return (
    <Screen title="Credits & Sources"
      context="What the app actually uses, attributed — licences flagged until verified">
      {rows.map(([label, detail]) => (
        <Card key={label}>
          <Text style={{ fontWeight: '800', fontSize: 15.5, color: theme.text }}>{label}</Text>
          <Muted>{detail}</Muted>
        </Card>
      ))}
    </Screen>
  );
}

/** Contact (5.1): honest until a real channel is published — no
 *  invented address. Feedback text can be copied and sent anywhere. */
export function Contact() {
  const [msg, setMsg] = useState('');
  const template = 'Quran Tayiba feedback\n\nWhat I was doing:\n\n' +
    'What happened:\n\nWhat I expected:\n';
  const copy = async () => {
    const nav: any = (globalThis as any).navigator;
    if (Platform.OS === 'web' && nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(template);
      setMsg('Feedback template copied — paste it wherever you reach us.');
    } else {
      Share.share({ message: template }).catch(() => {});
      setMsg('Share sheet opened with the feedback template.');
    }
  };
  return (
    <Screen title="Contact Us" context="We would rather hear it than guess">
      <Card>
        <P>A published contact address is not set yet, so none is shown
          here — this screen will carry the real channel the moment it
          exists, and nothing invented in the meantime.</P>
        <Muted>Until then, copy the feedback template and send it
          through whoever shared the app with you.</Muted>
        <Btn label="Copy feedback template" onPress={copy}
          style={{ marginTop: 12, alignSelf: 'stretch' }} />
        {!!msg && <Muted>{msg}</Muted>}
      </Card>
    </Screen>
  );
}

/** Follow (5.11): honest empty state — no invented accounts. */
export function Follow() {
  const [msg, setMsg] = useState('');
  return (
    <Screen title="Follow Us" context="Channels, once they exist">
      <Card>
        <P>Quran Tayiba has no published social channels yet, so there
          are no accounts to follow here — and none will be invented
          to fill the screen.</P>
        <Muted>When official channels open, they will be listed on
          this screen. Sharing the app with someone is the kindest
          follow there is:</Muted>
        <Btn label="Share the app" onPress={() => { shareApp().then(setMsg); }}
          style={{ marginTop: 12, alignSelf: 'stretch' }} />
        {!!msg && <Muted>{msg}</Muted>}
      </Card>
    </Screen>
  );
}
