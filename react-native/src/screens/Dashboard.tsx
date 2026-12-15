import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge,
  SectionTitle, Tile, CoreGrid, ProgressBar, QuietFooter, BROWN,
} from '../components/ui';
import { PhotorealCover } from '../components/PhotorealCover';
import { useApp, Tab } from '../store/AppContext';
import { fetchPrayer, fetchDailyAyah } from '../services/api';
import {
  DAY_ORDER, SAVED_DUBAI_TIMINGS, nextPrayer, dueAzkarSetId,
  minutesInTimeZone, CITY_TIME_ZONE,
} from '../services/prayerTime';
import { ATHKAR_SETS } from '../data/golden';
import { wirdPct } from './GoldenTools';

/**
 * Dashboard — the landing page on app open (Mohammed, 2026-12-15):
 * one screen for the whole app. Greeting + Gregorian/Hijri date, next
 * prayer, Continue Reading (photoreal cover thumb → Quran tab's
 * full-screen closed cover), daily ayah, azkar due, khatmah/wird
 * progress, a tile for every tab (Books · Audio · Alerts · Tools ·
 * Quran) and the Home feature tiles. Golden design: light grey
 * ground, white cards, brown/bronze primary, gold for significance,
 * cream for scripture only. It lives as the root of the Tools stack
 * (AppContext), so the five-tab pill stays visible with Tools
 * selected; tapping Tools resets to the Tools root, and the Quran
 * tile/tab still presents the full-screen cover.
 *
 * Honest states, same as Home/Tools: prayer times show nothing while
 * loading; saved Dubai times appear only after a failed live fetch
 * and are labelled saved, never live. Dates are read in Dubai time.
 */
const TAB_TILES: { tab: Tab; glyph: string; detail: string }[] = [
  { tab: 'Books', glyph: '▤', detail: 'Library' },
  { tab: 'Audio', glyph: '♪', detail: 'Listen' },
  { tab: 'Alerts', glyph: '✦', detail: 'Hadith' },
  { tab: 'Tools', glyph: '⚒', detail: 'Worship' },
  { tab: 'Quran', glyph: '❋', detail: 'Mushaf' },
];

const shadow = {
  shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2,
} as const;

export default function Dashboard() {
  const { theme, s, go, setTab } = useApp();
  const [prayer, setPrayer] = useState<any>(null);
  const [prayerFailed, setPrayerFailed] = useState(false);
  const [ayah, setAyah] = useState<any>(null);
  const [ayahFailed, setAyahFailed] = useState(false);
  useEffect(() => {
    fetchPrayer().then(setPrayer).catch(() => setPrayerFailed(true));
    fetchDailyAyah().then(setAyah).catch(() => setAyahFailed(true));
  }, []);

  const now = new Date();
  const dubaiHour = Math.floor(minutesInTimeZone(now) / 60);
  const dayPart = dubaiHour < 12 ? 'morning'
    : dubaiHour < 18 ? 'afternoon' : 'evening';
  const gregorian = new Intl.DateTimeFormat('en-GB', {
    timeZone: CITY_TIME_ZONE, weekday: 'long', day: 'numeric',
    month: 'long', year: 'numeric',
  }).format(now);
  const hijri = prayer
    ? `${prayer.date.hijri.day} ${prayer.date.hijri.month.en} ${prayer.date.hijri.year} AH`
    : prayerFailed ? 'Hijri date unavailable offline' : 'Hijri date loading…';

  const timings: Record<string, string> | null =
    prayer?.timings ?? (prayerFailed ? SAVED_DUBAI_TIMINGS : null);
  const next = timings ? nextPrayer(timings) : null;
  const due = timings
    ? ATHKAR_SETS.find((x) => x.id === dueAzkarSetId(timings)) ?? ATHKAR_SETS[0]
    : null;
  const page = s.mushafPositions?.[s.editionId] ?? 1;
  const k = s.khatmah;
  const khatmahPct = k ? ((k.currentPage - 1) / 604) * 100 : wirdPct(s.lastSurah);

  return (
    <Screen title="Assalamu alaikum"
      context={`Good ${dayPart} · ${gregorian} · ${hijri} · Dubai`}>
      <P style={{ color: theme.muted }}>
        Your day and the whole app, on one page.
      </P>

      {/* Next prayer */}
      <TouchableOpacity accessibilityLabel="Next prayer — open Prayer"
        onPress={() => go('Prayer')}>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Badge label={prayerFailed
              ? 'SAVED DUBAI TIMES · NOT LIVE'
              : next?.tomorrow ? 'NEXT PRAYER · TOMORROW · DUBAI'
              : 'NEXT PRAYER · DUBAI'} />
            <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>
          </Row>
          {timings && next ? (
            <>
              <Text style={{ fontSize: 34, lineHeight: 40, fontWeight: '800',
                color: '#111', marginTop: 10 }}>
                {next.name}{' '}
                <Text style={{ color: BROWN }}>{String(next.time).slice(0, 5)}</Text>
              </Text>
              <Row style={{ marginTop: 8, justifyContent: 'space-between',
                flexWrap: 'nowrap' }}>
                {DAY_ORDER.map((name) => (
                  <View key={name} style={{ flex: 1, alignItems: 'center',
                    paddingHorizontal: 1 }}>
                    <Text numberOfLines={1} style={{ fontSize: 11,
                      fontWeight: '800',
                      color: next.name === name ? BROWN : '#6E6E73' }}>{name}</Text>
                    <Text numberOfLines={1} style={{ fontSize: 13.5,
                      fontWeight: '800',
                      color: next.name === name ? BROWN : '#111' }}>
                      {String(timings[name] || '—').slice(0, 5)}
                    </Text>
                    {name === 'Sunrise' && (
                      <Text numberOfLines={1} style={{ fontSize: 9,
                        color: '#9A9AA0' }}>boundary</Text>
                    )}
                  </View>
                ))}
              </Row>
              <Muted>
                {prayerFailed
                  ? 'Live times unavailable — these are saved Dubai times, not live. Native app calculates on device.'
                  : 'Source: Aladhan, UAE method · Dubai time. Tap for times, Qibla and tracker.'}
              </Muted>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 20, fontWeight: '700', color: '#111',
                marginTop: 12 }}>Loading prayer times…</Text>
              <Muted>Live Dubai times from Aladhan, UAE method.</Muted>
            </>
          )}
        </Card>
      </TouchableOpacity>

      {/* Continue Reading — cover thumb → Quran tab full-screen cover */}
      <SectionTitle>Continue Reading</SectionTitle>
      <TouchableOpacity accessibilityLabel="Continue reading — open the Quran cover"
        onPress={() => setTab('Quran')}>
        <Card>
          <Row style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
            <PhotorealCover width={84} height={120} variant="thumb" radius={10} />
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>
                Quran Tayiba
              </Text>
              <Muted>Last read: {s.lastRead} · Mushaf page {page} of 604</Muted>
              <ProgressBar pct={wirdPct(s.lastSurah)} height={5} />
              <Muted>{wirdPct(s.lastSurah).toFixed(1)}% of the Quran read,
                by last-read surah.</Muted>
              <Btn label="Open the Mushaf" onPress={() => setTab('Quran')}
                style={{ alignSelf: 'flex-start', marginLeft: 0 }} />
            </View>
          </Row>
        </Card>
      </TouchableOpacity>

      {/* Daily ayah — cream, scripture only */}
      <SectionTitle>Daily Ayah</SectionTitle>
      <ScriptureCard frame="half">
        {ayah ? (
          <>
            <Ar onCream size={28}>{ayah.ar}</Ar>
            <P style={{ color: theme.mushafText, marginTop: 8 }}>{ayah.en}</P>
            <Muted>{ayah.ref} · Saheeh International via AlQuran Cloud</Muted>
          </>
        ) : (
          <P style={{ color: theme.mushafText }}>
            {ayahFailed
              ? "Today's ayah could not be loaded — check your connection."
              : "Loading today's ayah…"}
          </P>
        )}
        <Row>
          <Btn label="Read in the Mushaf" onPress={() => setTab('Quran')} />
          <Btn ghost label="Ayah Deck" onPress={() => go('Deck')} />
        </Row>
      </ScriptureCard>

      {/* Azkar due + khatmah progress */}
      <View style={{ flexDirection: 'row', marginHorizontal: -4 }}>
        <TouchableOpacity
          accessibilityLabel={due ? `Azkar due: ${due.title}` : 'Azkar due'}
          onPress={() => (due
            ? go('AthkarCounter', { id: due.id }) : go('Athkar'))}
          style={[{ flex: 1, backgroundColor: '#FFF', borderRadius: 20,
            padding: 16, margin: 4 }, shadow]}>
          <Text style={{ fontSize: 28, color: BROWN, fontWeight: '800' }}>◉</Text>
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#111',
            marginTop: 6 }}>Azkar due</Text>
          <Muted>
            {due
              ? `${due.title} · ${due.when} · ${due.items.length} phrases`
              : 'Loading Dubai prayer times to see which set is due…'}
          </Muted>
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Khatmah progress"
          onPress={() => go('Khatmah')}
          style={[{ flex: 1, backgroundColor: '#FFF', borderRadius: 20,
            padding: 16, margin: 4 }, shadow]}>
          <Text style={{ fontSize: 28, color: BROWN, fontWeight: '800' }}>☰</Text>
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#111',
            marginTop: 6 }}>Khatmah</Text>
          <Muted>
            {k
              ? `Page ${k.currentPage} of 604 · ${k.days}-day plan`
              : `No plan yet — wird ${wirdPct(s.lastSurah).toFixed(1)}% read. Add a plan`}
          </Muted>
          <ProgressBar pct={khatmahPct} height={5} />
        </TouchableOpacity>
      </View>

      {/* Every tab */}
      <SectionTitle>All Tabs</SectionTitle>
      <View style={{ flexDirection: 'row', marginHorizontal: -3 }}>
        {TAB_TILES.map(({ tab, glyph, detail }) => (
          <TouchableOpacity key={tab} accessibilityLabel={`${tab} tab`}
            onPress={() => setTab(tab)}
            style={[{ flex: 1, minHeight: 92, backgroundColor: '#FFF',
              borderRadius: 18, paddingVertical: 12, paddingHorizontal: 2,
              margin: 3, alignItems: 'center', justifyContent: 'center' },
              shadow]}>
            <Text style={{ color: BROWN, fontSize: 24, fontWeight: '800' }}>
              {glyph}
            </Text>
            <Text numberOfLines={1} style={{ color: '#111', fontSize: 12.5,
              fontWeight: '700', marginTop: 6 }}>{tab}</Text>
            <Text numberOfLines={1} style={{ color: '#6E6E73', fontSize: 10.5,
              marginTop: 2 }}>{detail}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Muted>The Quran tile opens the closed Mushaf cover, full screen —
        tap it open to continue on page {page}.</Muted>

      {/* Home features */}
      <SectionTitle>Features</SectionTitle>
      <CoreGrid>
        <Tile glyph="☾" label="Prayer" detail="Times · tracker" route="Prayer" />
        <Tile glyph="➤" label="Qibla" detail="258.2° from Dubai" route="Qibla" />
        <Tile glyph="◉" label="Athkar" detail={due ? `${due.title} due` : 'Morning · evening'} route="Athkar" />
        <Tile glyph="◎" label="Tasbih" detail={`Misbaha · ${s.misbaha.toLocaleString()} counted`} route="Misbaha" />
        <Tile glyph="✦" label="Zakat" detail="Calculator" route="Zakat" />
        <Tile glyph="❋" label="Names" detail="99 Names of Allah" route="Names" />
        <Tile glyph="♡" label="Duas" detail="Quranic duas" route="TayibaDuas" />
        <Tile glyph="⌕" label="Search" detail="Ayah · surah · page" route="Search" />
        <Tile glyph="⚙" label="Settings" detail="Account · Mushaf" route="Settings" />
        <Tile glyph="☰" label="Directory" detail="All features" route="Directory" />
        <Tile glyph="⌂" label="Daily Home" detail="Today, in order" route="Home" />
        <Tile glyph="⚒" label="Tools" detail="All worship tools" route="Tools" />
      </CoreGrid>

      <H>Today, gently</H>
      <Card>
        <P>Prayers marked today:{' '}
          {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
            .filter((p) => s.prayed[p]).length} of 5 — excused counts as
          mercy, not a gap. No streaks, no leaderboards.</P>
        <Row>
          <Btn ghost label="Tracker" onPress={() => go('Tracker')} />
          <Btn ghost label="Statistics" onPress={() => go('Stats')} />
        </Row>
      </Card>

      <QuietFooter>
        <Muted>Golden design: light grey ground, white cards, brown/bronze
          primary, cream for scripture only. Change packs in
          Me → Look &amp; Feel.</Muted>
      </QuietFooter>
    </Screen>
  );
}
