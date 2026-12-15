import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, SectionTitle, ListRow, Tile, CoreGrid,
  ProgressBar, Ring, BROWN,
} from '../components/ui';
import { SURAHS } from '../data/surahs';
import { ATHKAR_SETS } from '../data/golden';
import { fetchPrayer } from '../services/api';
import {
  DAY_ORDER, SAVED_DUBAI_TIMINGS, nextPrayer, dueAzkarSetId,
} from '../services/prayerTime';
import { useApp } from '../store/AppContext';
import { weeklyStats } from '../data/batchLogic';

/** Real wird: ayahs before the last-read surah / 6,236 — never hard-coded. */
export function wirdPct(lastSurah: number) {
  const read = SURAHS.slice(0, Math.max(0, lastSurah - 1))
    .reduce((a, s) => a + s.ayahs, 0);
  return Math.min(100, (read / 6236) * 100);
}
export function athkarPct(done: Record<string, number>) {
  // Favourites is derived from stars, not a fixed set — excluded.
  const sets = ATHKAR_SETS.filter((s) => s.id !== 'favorites');
  const total = sets.reduce((a, s) => a + s.items.length, 0);
  const got = sets.reduce(
    (a, s) => a + Math.min(done[s.id] || 0, s.items.length), 0);
  return total ? (got / total) * 100 : 0;
}

/**
 * Tools tab: Today's Worship (Athkar/Khatmah), Hijri/prayer strip,
 * Qibla & Mosques, Statistics, Explore, and the merged Quran Tayiba
 * tools (Memorise, Hijri, Nearby, Progress, Duas, Themes) — inside
 * Tools, never extra tabs.
 * Prayer: Dubai-timezone arithmetic, Sunrise is a boundary (never next
 * prayer), saved times labelled as saved after a failed live fetch.
 */
export function Tools() {
  const { s, go } = useApp();
  const [prayer, setPrayer] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetchPrayer().then(setPrayer).catch(() => setFailed(true));
  }, []);
  const timings: Record<string, string> | null =
    prayer?.timings ?? (failed ? SAVED_DUBAI_TIMINGS : null);
  const next = timings ? nextPrayer(timings) : null;
  const dueId = timings ? dueAzkarSetId(timings) : null;
  const due = ATHKAR_SETS.find((x) => x.id === dueId) ?? ATHKAR_SETS[0];
  const hijri = prayer
    ? `${prayer.date.hijri.day} ${prayer.date.hijri.month.en} ${prayer.date.hijri.year} AH`
    : failed ? 'Hijri date unavailable offline' : 'Hijri date loading…';
  const ramadanDays = Math.max(0,
    Math.ceil((new Date('2027-02-08T00:00:00+04:00').getTime() - Date.now()) / 86400000));
  const k = s.khatmah;

  return (
    <Screen title="Tools" context="Today's worship first — everything else one tap in">
      <ListRow glyph="▦" label="Dashboard" value="Landing · all tabs · today"
        route="Dashboard" />
      {/* ATHAR daily home + full feature map: first doors, never buried. */}
      <TouchableOpacity accessibilityLabel="ATHAR Daily Home"
        onPress={() => go('Home')}
        style={{ backgroundColor: '#1B2A4A', borderRadius: 20, padding: 18,
          marginTop: 10, borderWidth: 1.5, borderColor: '#C29A3B',
          flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ fontSize: 30, color: '#E8C766', fontWeight: '800',
          marginRight: 14 }}>⌂</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 19, fontWeight: '800', color: '#FFF' }}>
            ATHAR Daily Home
          </Text>
          <Text style={{ color: '#C9D2E4', fontSize: 13, lineHeight: 18,
            marginTop: 2 }}>
            Prayer hero · azkar due · wird · daily ayah · istighfar
          </Text>
        </View>
        <Text style={{ color: '#E8C766', fontSize: 22, fontWeight: '800' }}>›</Text>
      </TouchableOpacity>
      <ListRow glyph="☰" label="All Features" value="144 + Tayiba doors"
        route="Directory" />
      <SectionTitle>Today's Worship</SectionTitle>
      <View style={{ flexDirection: 'row', marginHorizontal: -4 }}>
        <TouchableOpacity accessibilityLabel={`Athkar, ${due.title} due`}
          onPress={() => go('Athkar')}
          style={{ flex: 1, backgroundColor: '#FFF', borderRadius: 20, padding: 16, margin: 4,
            shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
            shadowOffset: { width: 0, height: 3 }, elevation: 2 }}>
          <Text style={{ fontSize: 28, color: BROWN, fontWeight: '800' }}>◉</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111', marginTop: 6 }}>Athkar</Text>
          <Muted>{timings ? `${due.title} due · ${due.when}` : 'Loading due set…'}</Muted>
          <ProgressBar pct={athkarPct(s.athkarDone)} height={5} />
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Khatmah"
          onPress={() => go('Khatmah')}
          style={{ flex: 1, backgroundColor: '#FFF', borderRadius: 20, padding: 16, margin: 4,
            shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
            shadowOffset: { width: 0, height: 3 }, elevation: 2 }}>
          <Text style={{ fontSize: 28, color: BROWN, fontWeight: '800' }}>☰</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111', marginTop: 6 }}>Khatmah</Text>
          <Muted>{k ? `Page ${k.currentPage} of 604 · ${k.days} days` : 'No plan yet — add one'}</Muted>
          <ProgressBar pct={k ? ((k.currentPage - 1) / 604) * 100 : wirdPct(s.lastSurah)} height={5} />
        </TouchableOpacity>
      </View>

      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16.5, fontWeight: '800', color: '#111' }}>{hijri}</Text>
            <Muted>Dubai · UAE method{failed ? ' · saved times (live fetch unavailable)' : ''}</Muted>
          </View>
          {next && (
            <View style={{ alignItems: 'flex-end', flexShrink: 0, marginLeft: 10 }}>
              <Text style={{ color: BROWN, fontWeight: '800', fontSize: 13 }}>
                NEXT{next.tomorrow ? ' · TOMORROW' : ''}
              </Text>
              <Text style={{ fontSize: 20, fontWeight: '800', color: '#111' }}>
                {next.name} {String(next.time).slice(0, 5)}
              </Text>
            </View>
          )}
        </Row>
        {timings ? (
          <Row style={{ marginTop: 10, justifyContent: 'space-between',
            flexWrap: 'nowrap' }}>
            {DAY_ORDER.map((name) => (
              <View key={name} style={{ flex: 1, alignItems: 'center',
                paddingHorizontal: 1 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800',
                  color: next?.name === name ? BROWN : '#6E6E73' }}>{name}</Text>
                <Text numberOfLines={1} style={{ fontSize: 13.5, fontWeight: '800',
                  color: next?.name === name ? BROWN : '#111' }}>
                  {String(timings[name] || '—').slice(0, 5)}
                </Text>
                {name === 'Sunrise' && <Text numberOfLines={1} style={{ fontSize: 9, color: '#9A9AA0' }}>boundary</Text>}
              </View>
            ))}
          </Row>
        ) : (
          <Muted>Loading Dubai prayer times…</Muted>
        )}
        <Btn ghost label="Prayer times & tracker" onPress={() => go('Prayer')} />
      </Card>

      <ListRow glyph="➤" label="Qibla & Mosques" value={s.location} route="QiblaMosques" />

      <SectionTitle action="Details" onAction={() => go('Stats')}>Statistics</SectionTitle>
      <Card>
        <Row style={{ justifyContent: 'space-around' }}>
          {[
            { label: 'Reading', pct: wirdPct(s.lastSurah) },
            { label: 'Athkar', pct: athkarPct(s.athkarDone) },
            { label: 'Misbaha', pct: Math.min(100, (s.misbaha % 100)) },
          ].map((x) => (
            <View key={x.label} style={{ alignItems: 'center' }}>
              <Ring pct={x.pct} size={86} />
              <Text style={{ fontWeight: '800', color: '#111', marginTop: 6 }}>{x.label}</Text>
            </View>
          ))}
        </Row>
        <Muted style={{ textAlign: 'center' }}>
          Descriptive only — worship is never a numbers game. Last read {s.lastRead}.
        </Muted>
      </Card>

      <SectionTitle>Explore</SectionTitle>
      <CoreGrid>
        <Tile glyph="◉" label="Misbaha" detail={`${s.misbaha.toLocaleString()} counted`} route="Misbaha" />
        <Tile glyph="✦" label="Islamic" detail="Names · Rabbana · Hadith" route="Names" />
        <Tile glyph="☾" label="Ramadan" detail={`${ramadanDays} days · expected`} route="Ramadan" />
        <Tile glyph="❋" label="40 Rabbana" detail="Quranic duas" route="Rabbana" />
        <Tile glyph="♡" label="Calm" detail="Sleep & grief" route="Calm" />
        <Tile glyph="✎" label="Foundations" detail="Learn & Seerah" route="Foundations" />
      </CoreGrid>
      <Card>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
          Ramadan countdown — {ramadanDays} days
        </Text>
        <Muted>Expected around 8 February 2027 in the UAE (moon-sighting
          dependent). Freeze target 5 February 2027.</Muted>
        <Btn ghost label="Ramadan mode" onPress={() => go('Ramadan')} />
      </Card>

      <SectionTitle>Quran Tayiba Tools</SectionTitle>
      <CoreGrid>
        <Tile glyph="↺" label="Memorise" detail="Repeat ranges · review" route="Memorise" />
        <Tile glyph="☾" label="Hijri Calendar" detail="Month · events" route="Hijri" />
        <Tile glyph="➤" label="Nearby" detail="Mosques · halal food" route="Nearby" />
        <Tile glyph="◎" label="Progress" detail="Pages · khatm plan" route="Progress" />
        <Tile glyph="♡" label="Quranic Duas" detail="By topic" route="TayibaDuas" />
        <Tile glyph="◈" label="Themes" detail="25 + System" route="TayibaThemes" />
      </CoreGrid>
      <ListRow glyph="☆" label="Bookmarks" value="Pages · ayahs" route="Bookmarks" />
      <ListRow glyph="⌕" label="Search the Quran" value="Ayah text · surah · page" route="Search" />

      <SectionTitle>More</SectionTitle>
      <CoreGrid>
        <Tile glyph="☾" label="Prayer" detail="Times · adhan" route="Prayer" />
        <Tile glyph="✓" label="Tracker" detail="Prayers & qada" route="Tracker" />
        <Tile glyph="✦" label="Zakat" detail="Calculator" route="Zakat" />
        <Tile glyph="♡" label="Sadaqa" detail="Private ledger" route="Sadaqa" />
        <Tile glyph="✎" label="My Duas" detail="Loved ones" route="Personal" />
        <Tile glyph="◈" label="Design Packs" detail="Golden main" route="Designs" />
        <Tile glyph="♡" label="Me" detail="Record · people · look" route="Me" />
        <Tile glyph="☰" label="All Features" detail="144 + Tayiba" route="Directory" />
      </CoreGrid>
      <ListRow glyph="⚙" label="Settings" value="Account · Mushaf · alerts" route="Settings" />
      <ListRow glyph="⌕" label="Internal QA — Feature Index" value="Not product navigation" route="Index" />
    </Screen>
  );
}

export function Stats() {
  const { s, go } = useApp();
  const prayed = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    .filter((p) => s.prayed[p]).length;
  const week = weeklyStats(s.readingLog ?? {}, s.dailyCounts ?? {});
  const maxPages = Math.max(1, ...week.days.map((d) => d.pages));
  const dayLabel = (key: string) => new Date(`${key}T12:00:00`)
    .toLocaleDateString(undefined, { weekday: 'narrow' });
  const avg = (n: number) => (Math.round(n * 10) / 10).toString();
  return (
    <Screen title="Statistics" context="Reading, athkar and misbaha — honest, private, descriptive">
      <SectionTitle>This week</SectionTitle>
      {!week.anyRecorded ? (
        <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
          <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>
            Nothing recorded this week
          </Text>
          <Muted style={{ textAlign: 'center', paddingHorizontal: 12 }}>
            Open the Mushaf, count athkar or use the misbaha and your
            week will be described here — from records on this device
            only, never scored.
          </Muted>
          <Btn label="Open the Mushaf" onPress={() => go('Quran')}
            style={{ marginTop: 12, alignSelf: 'stretch' }} />
        </Card>
      ) : (
        <Card>
          <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
            Pages read each day
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end',
            justifyContent: 'space-between', height: 110, marginTop: 12 }}>
            {week.days.map((d) => (
              <View key={d.dateKey} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: BROWN }}>
                  {d.pages || ''}
                </Text>
                <View style={{ width: 22, borderRadius: 6, marginTop: 3,
                  height: Math.max(4, (d.pages / maxPages) * 72),
                  backgroundColor: d.pages ? BROWN : '#E6E6EA' }} />
                <Text style={{ fontSize: 11.5, color: '#6E6E73', marginTop: 5 }}>
                  {dayLabel(d.dateKey)}
                </Text>
              </View>
            ))}
          </View>
          <Muted>
            This week: {week.totals.pages} pages · {week.totals.athkar} athkar
            counts · {week.totals.misbaha} misbaha counts.
          </Muted>
          <Muted>
            Daily averages: {avg(week.averages.pages)} pages ·{' '}
            {avg(week.averages.athkar)} athkar · {avg(week.averages.misbaha)} misbaha.
          </Muted>
        </Card>
      )}
      {[
        { label: 'Reading', pct: wirdPct(s.lastSurah),
          detail: `Last read ${s.lastRead} · ${s.bookmarks.length} bookmarks` },
        { label: 'Athkar', pct: athkarPct(s.athkarDone),
          detail: ATHKAR_SETS.filter((x) => x.id !== 'favorites').map((x) =>
            `${x.title.replace(' Athkar', '')} ${Math.min(s.athkarDone[x.id] || 0, x.items.length)}/${x.items.length}`).join(' · ') },
        { label: 'Misbaha', pct: Math.min(100, s.misbaha % 100),
          detail: `${s.misbaha.toLocaleString()} lifetime · istighfar ${s.istighfar.toLocaleString()}` },
      ].map((x) => (
        <Card key={x.label}>
          <Row>
            <Ring pct={x.pct} size={92} />
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>{x.label}</Text>
              <Muted>{x.detail}</Muted>
            </View>
          </Row>
        </Card>
      ))}
      <Card>
        <P>Prayers marked today: {prayed} of 5. No streaks, no leaderboards,
          counts hidden when shared.</P>
        <Btn ghost label="Open tracker" onPress={() => go('Tracker')} />
        <Btn ghost label="Progress Levels" onPress={() => go('ProgressLevels')} />
      </Card>
    </Screen>
  );
}
