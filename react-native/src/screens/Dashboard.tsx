import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, ScriptureCard, H, P, Muted, Ar, Btn, Row, Badge,
  SectionTitle, Tile, CoreGrid, ProgressBar, QuietFooter,
} from '../components/ui';
import { PhotorealCover } from '../components/PhotorealCover';
import { useApp, Tab } from '../store/AppContext';
import { fetchJson, fetchDailyAyah } from '../services/api';
import {
  DAY_ORDER, SAVED_DUBAI_TIMINGS, nextPrayer, dueAzkarSetId,
  minutesInTimeZone, resolvePrayerMethod, asrSchool,
  aladhanTimingsUrl, applyPrayerOffsets, hasPrayerOffsets,
  todayKeyInTimeZone,
} from '../services/prayerTime';
import { clampHijriAdjust, dayUTC, formatHijri } from '../services/tayiba/hijri';
import { ATHKAR_SETS } from '../data/golden';
import { wirdPct } from './GoldenTools';
import { AzkarOnePlaceCard, HifzKhatmahCard } from './DailyPlan';
import { adhanPrefKey, prayerCity } from '../data/imuslim360';
import { PRAYERS } from '../services/prayerTime';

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
  const { theme, s, go, setTab, t } = useApp();
  // Prayer & adhan by city: same picked city as Prayer/Qibla.
  const city = prayerCity(s.location);
  const [prayer, setPrayer] = useState<any>(null);
  const [prayerFailed, setPrayerFailed] = useState(false);
  const [ayah, setAyah] = useState<any>(null);
  const [ayahFailed, setAyahFailed] = useState(false);
  // H3: the Settings calculation method + Asr school are actually
  // sent to Aladhan; per-prayer offsets are applied below.
  const method = resolvePrayerMethod(
    s.prefs.prayerMethod, city.method, city.methodLabel);
  const school = asrSchool(s.prefs.asrMethod);
  useEffect(() => {
    let live = true;
    setPrayer(null); setPrayerFailed(false);
    fetchJson(aladhanTimingsUrl(city.name, city.country, method, school))
      .then((j) => {
        if (!j?.data?.timings || !j?.data?.date)
          throw new Error('Prayer response missing timings/date');
        if (live) setPrayer(j.data);
      })
      .catch(() => { if (live) setPrayerFailed(true); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.name, city.country, method.method, method.methodSettings, school]);
  useEffect(() => {
    fetchDailyAyah().then(setAyah).catch(() => setAyahFailed(true));
  }, []);
  const adhanOn = PRAYERS.filter((n) => s.prefs[adhanPrefKey(n)]).length;

  const now = new Date();
  const dubaiHour = Math.floor(minutesInTimeZone(now, city.timeZone) / 60);
  const dayPart = dubaiHour < 12 ? 'morning'
    : dubaiHour < 18 ? 'afternoon' : 'evening';
  const gregorian = new Intl.DateTimeFormat('en-GB', {
    timeZone: city.timeZone, weekday: 'long', day: 'numeric',
    month: 'long', year: 'numeric',
  }).format(now);
  // H3: Hijri date computed locally with the Settings adjustment
  // applied, read on the city's calendar day.
  const hijriAdjust = clampHijriAdjust(s.prefs.hijriAdjust);
  const [cy, cm, cd] = todayKeyInTimeZone(now, city.timeZone)
    .split('-').map(Number);
  const hijri = formatHijri(dayUTC(cy, cm - 1, cd), hijriAdjust) +
    (hijriAdjust ? ` (${hijriAdjust > 0 ? '+' : ''}${hijriAdjust} day adj.)` : '');

  const savedFallback = prayerFailed && city.name === 'Dubai';
  const rawTimings: Record<string, string> | null =
    prayer?.timings ?? (savedFallback ? SAVED_DUBAI_TIMINGS : null);
  const timings = rawTimings
    ? applyPrayerOffsets(rawTimings, s.prefs) : null;
  const offsetsOn = hasPrayerOffsets(s.prefs);
  const next = timings ? nextPrayer(timings, new Date(), city.timeZone) : null;
  const due = timings
    ? ATHKAR_SETS.find((x) => x.id ===
        dueAzkarSetId(timings, new Date(), city.timeZone)) ?? ATHKAR_SETS[0]
    : null;
  const page = s.mushafPositions?.[s.editionId] ?? 1;

  return (
    <Screen title="Assalamu alaikum"
      context={`Good ${dayPart} · ${gregorian} · ${hijri} · ${city.name}`}>
      <P style={{ color: theme.muted }}>
        Your day and the whole app, on one page.
      </P>

      {/* Next prayer */}
      <TouchableOpacity accessibilityLabel="Next prayer — open Prayer"
        onPress={() => go('Prayer')}>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Badge label={savedFallback
              ? 'SAVED DUBAI TIMES · NOT LIVE'
              : next?.tomorrow
                ? `NEXT PRAYER · TOMORROW · ${city.name.toUpperCase()}`
                : `NEXT PRAYER · ${city.name.toUpperCase()}`} />
            <Text style={{ color: theme.muted, fontSize: 19 }}>›</Text>
          </Row>
          {timings && next ? (
            <>
              <Text style={{ fontSize: 34, lineHeight: 40, fontWeight: '800',
                color: theme.text, marginTop: 10 }}>
                {next.name}{' '}
                <Text style={{ color: theme.goldText }}>{String(next.time).slice(0, 5)}</Text>
              </Text>
              <Row style={{ marginTop: 8, justifyContent: 'space-between',
                flexWrap: 'nowrap', gap: 2 }}>
                {DAY_ORDER.map((name) => (
                  <View key={name} style={{ flex: 1, alignItems: 'center',
                    paddingHorizontal: 1 }}>
                    <Text numberOfLines={1} adjustsFontSizeToFit
                      minimumFontScale={0.85} style={{ fontSize: 11,
                      fontWeight: '800',
                      color: next.name === name ? theme.goldText : theme.muted }}>{name}</Text>
                    <Text numberOfLines={1} adjustsFontSizeToFit
                      minimumFontScale={0.85} style={{ fontSize: 13.5,
                      fontWeight: '800',
                      color: next.name === name ? theme.goldText : theme.text }}>
                      {String(timings[name] || '—').slice(0, 5)}
                    </Text>
                    {name === 'Sunrise' && (
                      <Text numberOfLines={1} style={{ fontSize: 9,
                        color: theme.muted }}>boundary</Text>
                    )}
                  </View>
                ))}
              </Row>
              <Muted>
                {savedFallback
                  ? 'Live times unavailable — these are saved Dubai times, not live. Native app calculates on device.'
                  : `Source: Aladhan, ${method.label} · Asr ${school === 1 ? 'Hanafi' : 'Standard'}${offsetsOn ? ' · your offsets applied' : ''} · ${city.name} time · adhan reminders on for ${adhanOn} of 5. Tap for city, adhan, Qibla and tracker.`}
              </Muted>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 20, fontWeight: '700', color: theme.text,
                marginTop: 12 }}>
                {prayerFailed
                  ? `Times for ${city.name} unavailable`
                  : 'Loading prayer times…'}
              </Text>
              <Muted>{prayerFailed
                ? 'Live fetch failed; no saved times are held for this city.'
                : `Live ${city.name} times from Aladhan, ${method.label}.`}</Muted>
            </>
          )}
        </Card>
      </TouchableOpacity>

      {/* Continue Reading — cover thumb → Quran tab full-screen cover */}
      <SectionTitle>{t('Continue Reading')}</SectionTitle>
      <Card>
          <Row style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
            <TouchableOpacity
              accessibilityLabel="Continue reading — open the Quran cover"
              onPress={() => setTab('Quran')}>
              <PhotorealCover width={84} height={120} variant="thumb" radius={10} />
            </TouchableOpacity>
            <View style={{ flex: 1, minWidth: 0, marginLeft: 16 }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: theme.text }}>
                Quran Tayiba
              </Text>
              <Muted>Last read: {s.lastRead} · Mushaf page {page} of 604</Muted>
              <ProgressBar pct={wirdPct(s.lastSurah)} height={5} />
              <Muted>{wirdPct(s.lastSurah).toFixed(1)}% of the Quran read,
                by last-read surah.</Muted>
              <Btn label={t('Open the Mushaf')} onPress={() => setTab('Quran')}
                style={{ alignSelf: 'flex-start', marginLeft: 0,
                  marginRight: 0, paddingHorizontal: 14,
                  maxWidth: '100%' }} />
            </View>
          </Row>
      </Card>

      {/* Daily ayah — cream, scripture only */}
      <SectionTitle>{t('Daily Ayah')}</SectionTitle>
      <ScriptureCard frame="half">
        {ayah ? (
          <>
            <Ar onCream size={28}>{ayah.ar}</Ar>
            {!!s.prefs.showTranslation && (
              <P style={{ color: theme.mushafText, marginTop: 8 }}>{ayah.en}</P>
            )}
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

      {/* Morning/evening azkar in one place + hifz/khatmah today */}
      <SectionTitle>{t('Today')}</SectionTitle>
      <AzkarOnePlaceCard dueId={due?.id ?? null} />
      <HifzKhatmahCard />

      {/* Every tab */}
      <SectionTitle>{t('All Tabs')}</SectionTitle>
      <View style={{ flexDirection: 'row', marginHorizontal: -4 }}>
        {TAB_TILES.map(({ tab, glyph, detail }) => (
          <TouchableOpacity key={tab} accessibilityLabel={`${tab} tab`}
            onPress={() => setTab(tab)}
            style={[{ flex: 1, minHeight: 92, backgroundColor: theme.card,
              borderRadius: 18, paddingVertical: 12, paddingHorizontal: 2,
              margin: 4, alignItems: 'center', justifyContent: 'center' },
              shadow]}>
            <Text style={{ color: theme.goldText, fontSize: 24, fontWeight: '800' }}>
              {glyph}
            </Text>
            <Text numberOfLines={1} adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={{ color: theme.text, fontSize: 12.5,
              fontWeight: '700', marginTop: 6 }}>{t(tab)}</Text>
            <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 10.5,
              marginTop: 2 }}>{detail}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Muted>The Quran tile opens the closed Mushaf cover, full screen —
        tap it open to continue on page {page}.</Muted>

      {/* Home features */}
      <SectionTitle>{t('Features')}</SectionTitle>
      <CoreGrid>
        <Tile glyph="☾" label="Prayer" detail={`${city.name} · adhan`} route="Prayer" />
        <Tile glyph="☰" label="Today's Plan" detail="Hifz · khatmah" route="DailyPlan" />
        <Tile glyph="➤" label="Qibla" detail={`From ${city.name}`} route="QiblaMosques" />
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
