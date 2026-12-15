import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, SectionTitle, ListRow,
  ProgressBar, Ring, BROWN,
} from '../components/ui';
import { ATHKAR_SETS, HISN_CHAPTERS, MOSQUES, QIBLA_BY_CITY } from '../data/golden';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import {
  searchAthkar, favouriteAthkar, athkarKey, toggleFavourite, wirdSchedule,
} from '../data/batchLogic';
import { PRAYER_CITIES, prayerCity } from '../data/imuslim360';
import { qiblaBearing } from '../services/api';

/** Star toggle shared by hub search results and the counter. */
function StarButton({ item }: { item: { ar: string; tr: string; count: number; src: string } }) {
  const { s, update } = useApp();
  const key = athkarKey(item);
  const starred = (s.athkarFavourites ?? []).includes(key);
  return (
    <TouchableOpacity
      accessibilityLabel={starred ? 'Remove from favourites' : 'Add to favourites'}
      accessibilityState={{ selected: starred }}
      onPress={() => update({
        athkarFavourites: toggleFavourite(s.athkarFavourites ?? [], key) })}
      style={{ width: 44, height: 44, alignItems: 'center',
        justifyContent: 'center', flexShrink: 0 }}>
      <Text style={{ fontSize: 24, color: starred ? '#C29A3B' : '#C9C9CE',
        fontWeight: '800' }}>{starred ? '★' : '☆'}</Text>
    </TouchableOpacity>
  );
}

/** Record one athkar/misbaha count against today (weekly statistics). */
function bumpDaily(s: any, update: any, kind: 'athkar' | 'misbaha') {
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const day = (s.dailyCounts ?? {})[key] ?? { athkar: 0, misbaha: 0 };
  update({ dailyCounts: { ...(s.dailyCounts ?? {}),
    [key]: { ...day, [kind]: day[kind] + 1 } } });
}

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

/** Athkar categories + Hisn al-Muslim chapter list. Search by dhikr
 *  or dua name across sets (6.1); Favourites is the user's starred
 *  items (6.2), honestly empty until something is starred. */
export function Athkar() {
  const { s, go } = useApp();
  const [query, setQuery] = useState('');
  const results = searchAthkar(ATHKAR_SETS, query);
  const favourites = favouriteAthkar(ATHKAR_SETS, s.athkarFavourites ?? []);
  return (
    <Screen title="Athkar" context="Morning, evening and every moment — counted gently, place kept">
      <TextInput value={query} onChangeText={setQuery}
        placeholder="Search by name of dhikr or dua…"
        placeholderTextColor="#9A9AA0"
        accessibilityLabel="Search athkar by name"
        style={[{ backgroundColor: '#FFF', borderRadius: 999,
          paddingHorizontal: 18, minHeight: 52, color: '#111',
          fontSize: 15.5, marginVertical: 6 }, shadow]} />
      {!!query.trim() && (
        <>
          <SectionTitle>{results.length} result{results.length === 1 ? '' : 's'}</SectionTitle>
          {results.length === 0 && (
            <Card><P>No dhikr or dua matches “{query.trim()}” in the
              sets on this device yet. The full sourced corpus lands
              with the licensed import.</P></Card>
          )}
          {results.map((r) => (
            <View key={`${r.setId}-${r.index}`}
              style={[{ flexDirection: 'row', alignItems: 'center',
                backgroundColor: '#FFF', borderRadius: 16, padding: 14,
                marginVertical: 4 }, shadow]}>
              <TouchableOpacity style={{ flex: 1, paddingRight: 6 }}
                accessibilityLabel={`${r.setTitle}, phrase ${r.index + 1}`}
                onPress={() => go('AthkarCounter', { id: r.setId, index: r.index })}>
                <Text numberOfLines={2} style={{ fontFamily: QURAN_FONT,
                  fontSize: 20, lineHeight: 34, color: '#111',
                  writingDirection: 'rtl', textAlign: 'left' }}>{r.item.ar}</Text>
                <Muted numberOfLines={2}>{r.setTitle} · {r.item.tr} · {r.item.src}</Muted>
              </TouchableOpacity>
              <StarButton item={r.item} />
            </View>
          ))}
        </>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {ATHKAR_SETS.map((set) => {
          const isFav = set.id === 'favorites';
          const total = isFav ? favourites.length : set.items.length;
          const done = Math.min(s.athkarDone[set.id] || 0, total);
          return (
            <TouchableOpacity key={set.id} accessibilityLabel={set.title}
              onPress={() => go('AthkarCounter', { id: set.id })}
              style={[{ width: '48%', backgroundColor: '#FFF', borderRadius: 20,
                padding: 16, margin: '1%', minHeight: 142 }, shadow]}>
              <Text style={{ fontSize: 26, color: BROWN, fontWeight: '800' }}>
                {isFav ? '★' : set.glyph}</Text>
              <Text numberOfLines={2} style={{ fontSize: 16.5, lineHeight: 21,
                fontWeight: '800', color: '#111', marginTop: 8 }}>
                {set.title}
              </Text>
              <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                fontSize: 19, lineHeight: 30, color: '#6E6E73',
                writingDirection: 'rtl', textAlign: 'left' }}>{set.ar}</Text>
              <Muted numberOfLines={2}>
                {isFav
                  ? (total ? `${total} starred · tap to count` : 'Star a dhikr to keep it here')
                  : `${set.when} · ${done}/${total} done`}
              </Muted>
              {total > 0 && <ProgressBar pct={(done / total) * 100} height={5} />}
            </TouchableOpacity>
          );
        })}
      </View>
      <SectionTitle>Hisn al-Muslim</SectionTitle>
      <Muted>Fortress of the Muslim — 132 chapters in the native app,
        sourced per chapter. Preview chapters:</Muted>
      {HISN_CHAPTERS.map((c, i) => (
        <ListRow key={c} glyph={String(i + 1)} label={c}
          onPress={() => go('AthkarCounter', { id: 'awrad' })} />
      ))}
      <ListRow glyph="✎" label="Personal duas & custom athkar" value="Private" route="Personal" />
      <ListRow glyph="❋" label="40 Rabbana Duas" value="Quranic" route="Rabbana" />
    </Screen>
  );
}

/** Counter card: Arabic + translation + source, brown circle count, progress. */
export function AthkarCounter({ params }: any) {
  const { s, update, go } = useApp();
  const base = ATHKAR_SETS.find((x) => x.id === params?.id) ?? ATHKAR_SETS[0];
  // Favourites is derived from the user's stars across every set.
  const set = base.id === 'favorites'
    ? { ...base, items: favouriteAthkar(ATHKAR_SETS, s.athkarFavourites ?? [])
        .map((f) => f.item) }
    : base;
  const [i, setI] = useState(
    Math.min(Math.max(0, params?.index ?? 0), Math.max(0, set.items.length - 1)));
  const [c, setC] = useState(0);
  const [done, setDone] = useState(false);
  const item = set.items[Math.min(i, set.items.length - 1)];
  const totalCounts = set.items.reduce((a, x) => a + x.count, 0);
  const doneCounts = set.items.slice(0, i).reduce((a, x) => a + x.count, 0) + c;

  const tap = () => {
    if (done) return;
    bumpDaily(s, update, 'athkar');
    const n = c + 1;
    if (n >= item.count) {
      update({ athkarDone: { ...s.athkarDone,
        [set.id]: Math.max(s.athkarDone[set.id] || 0, i + 1) } });
      if (i >= set.items.length - 1) { setDone(true); setC(item.count); }
      else { setC(0); setI(i + 1); }
    } else setC(n);
  };

  if (set.items.length === 0) {
    return (
      <Screen title={set.title} context="Your starred athkar">
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Text style={{ fontSize: 40, color: '#C9C9CE', fontWeight: '800' }}>☆</Text>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#111', marginTop: 10 }}>
            Nothing starred yet
          </Text>
          <Muted style={{ textAlign: 'center', paddingHorizontal: 12 }}>
            Tap the star on any dhikr — in search or on its counter —
            and it will be kept here for quick counting.
          </Muted>
          <Btn label="Browse athkar" onPress={() => go('Athkar')}
            style={{ marginTop: 14, alignSelf: 'stretch' }} />
        </Card>
      </Screen>
    );
  }
  if (done) {
    return (
      <Screen title={set.title} context={`${set.when} · complete`}>
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Ring pct={100} label="wird complete" />
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#111', marginTop: 16 }}>
            Wird complete
          </Text>
          <Muted style={{ textAlign: 'center' }}>
            {set.title} finished quietly. Nothing is demanded next —
            Tools holds the next due step.
          </Muted>
        </Card>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Btn label="Back to Tools" onPress={() => go('Tools')} style={{ flex: 1 }} />
          <Btn ghost label="Repeat set" onPress={() => { setI(0); setC(0); setDone(false); }} style={{ flex: 1 }} />
          <Btn ghost label="All athkar" onPress={() => go('Athkar')} />
        </Row>
      </Screen>
    );
  }
  return (
    <Screen title={set.title}
      context={`${set.when} · phrase ${i + 1} of ${set.items.length}`}>
      <ProgressBar pct={(doneCounts / totalCounts) * 100} />
      <Card style={{ backgroundColor: '#FDF6E0', borderWidth: 1, borderColor: '#C29A3B',
        paddingVertical: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Ar onCream size={31}>{item.ar}</Ar>
          </View>
          <StarButton item={item} />
        </View>
        <P style={{ color: '#4A4232', marginTop: 10 }}>{item.tr}</P>
        <Muted>Source: {item.src} · star to keep in Favourites</Muted>
      </Card>
      <View style={{ alignItems: 'center', marginVertical: 14 }}>
        <TouchableOpacity onPress={tap} accessibilityLabel={`Count, ${item.count - c} remaining`}
          style={[{ width: 168, height: 168, borderRadius: 84, backgroundColor: BROWN,
            alignItems: 'center', justifyContent: 'center' }, shadow]}>
          <Text style={{ color: '#FFF', fontSize: 58, lineHeight: 64, fontWeight: '800' }}>
            {item.count - c}
          </Text>
          <Text style={{ color: '#F3E2C2', fontSize: 13, fontWeight: '700' }}>
            tap to count · of {item.count}
          </Text>
        </TouchableOpacity>
      </View>
      <Row style={{ justifyContent: 'center', flexWrap: 'nowrap' }}>
        <Btn ghost label="Restart set" onPress={() => { setI(0); setC(0); }}
          style={{ flex: 1, paddingHorizontal: 8 }} />
        <Btn ghost label="Skip phrase" onPress={() => {
          if (i >= set.items.length - 1) setDone(true);
          else { setI(i + 1); setC(0); }
        }} style={{ flex: 1, paddingHorizontal: 8 }} />
        <Btn ghost label="All athkar" onPress={() => go('Athkar')}
          style={{ flex: 1, paddingHorizontal: 8 }} />
      </Row>
    </Screen>
  );
}

/** Misbaha: free counter, private total. */
export function Misbaha() {
  const { s, update } = useApp();
  const [c, setC] = useState(0);
  const phrases = ['SubhanAllah', 'Alhamdulillah', 'Allahu Akbar', 'Astaghfirullah'];
  const [phrase, setPhrase] = useState(phrases[0]);
  return (
    <Screen title="Misbaha" context="A quiet counter — counts stay private, never shared">
      <Row>
        {phrases.map((p) => (
          <Chip key={p} label={p} selected={phrase === p}
            onPress={() => { setPhrase(p); setC(0); }} />
        ))}
      </Row>
      <View style={{ alignItems: 'center', marginVertical: 20 }}>
        <TouchableOpacity accessibilityLabel={`Count ${phrase}`}
          onPress={() => { setC(c + 1); update({ misbaha: s.misbaha + 1 }); bumpDaily(s, update, 'misbaha'); }}
          style={[{ width: 230, height: 230, borderRadius: 115, backgroundColor: BROWN,
            alignItems: 'center', justifyContent: 'center', padding: 20 }, shadow]}>
          <Text style={{ color: '#FFF', fontSize: 66, lineHeight: 72, fontWeight: '800' }}>{c}</Text>
          <Text style={{ color: '#F3E2C2', fontWeight: '700' }}>{phrase}</Text>
        </TouchableOpacity>
      </View>
      <ProgressBar pct={((c % 33) / 33) * 100} />
      <P style={{ textAlign: 'center' }}>
        {c % 33}/33 this round · lifetime {s.misbaha.toLocaleString()}
      </P>
      <Row style={{ justifyContent: 'center' }}>
        <Btn ghost label="Reset session" onPress={() => setC(0)} />
      </Row>
    </Screen>
  );
}

/** Khatmah: empty state / summary. */
export function KhatmahHome() {
  const { s, go } = useApp();
  const k = s.khatmah;
  if (!k) {
    return (
      <Screen title="Khatmah" context="Finish the Quran at a merciful pace">
        <Card style={{ alignItems: 'center', paddingVertical: 36 }}>
          <Text style={{ fontSize: 44, color: BROWN, fontWeight: '800' }}>☰</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#111', marginTop: 12 }}>
            No khatmah yet
          </Text>
          <Muted style={{ textAlign: 'center', paddingHorizontal: 16 }}>
            Choose a duration and a daily wird. Missed days extend the
            plan — never a debt, never shame.
          </Muted>
          <Btn label="+ Add Khatmah" onPress={() => go('KhatmahCreate')}
            style={{ marginTop: 16, alignSelf: 'stretch' }} />
        </Card>
      </Screen>
    );
  }
  return <KhatmahDetails />;
}

/** Create: duration / special / reminder / continuous. */
export function KhatmahCreate() {
  const { s, update, go } = useApp();
  const [days, setDays] = useState(30);
  const [special, setSpecial] = useState('None');
  const [reminder, setReminder] = useState('After Fajr');
  const [continuous, setContinuous] = useState(false);
  const per = Math.ceil(604 / days);
  return (
    <Screen title="New Khatmah" context="Duration, intention, reminder — then today's wird">
      <SectionTitle>Duration</SectionTitle>
      <Row>
        {[7, 10, 15, 30, 60, 90].map((d) => (
          <Chip key={d} label={`${d} days`} selected={days === d} onPress={() => setDays(d)} />
        ))}
      </Row>
      <Card>
        <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>
          {days} days → about {per} pages a day
        </Text>
        <Muted>604-page Mushaf. The plan extends when life happens.</Muted>
      </Card>
      <SectionTitle>Special intention</SectionTitle>
      <Row>
        {['None', 'Ramadan', 'For a loved one', 'Group khatmah'].map((x) => (
          <Chip key={x} label={x} selected={special === x} onPress={() => setSpecial(x)} />
        ))}
      </Row>
      <SectionTitle>Reminder</SectionTitle>
      <Row>
        {['After Fajr', 'Morning', 'Evening', 'After Isha', 'Off'].map((x) => (
          <Chip key={x} label={x} selected={reminder === x} onPress={() => setReminder(x)} />
        ))}
      </Row>
      <SectionTitle>Continuous</SectionTitle>
      <Row>
        <Chip label="Restart automatically on completion" selected={continuous}
          onPress={() => setContinuous(!continuous)} />
      </Row>
      <Btn label="Create khatmah" style={{ marginTop: 20, alignSelf: 'stretch', paddingVertical: 15 }}
        onPress={() => {
          update({ khatmah: {
            days, special, reminder, continuous,
            startPage: s.mushafPositions?.[s.editionId] || 1,
            currentPage: s.mushafPositions?.[s.editionId] || 1,
            createdAt: new Date().toISOString(),
          } });
          go('KhatmahDetails');
        }} />
    </Screen>
  );
}

/** Details: ring, today's wird, continue / mark / add / restart. */
export function KhatmahDetails() {
  const { s, update, go } = useApp();
  const k = s.khatmah;
  if (!k) return <KhatmahHome />;
  const per = Math.ceil(604 / k.days);
  const pct = ((k.currentPage - 1) / 604) * 100;
  const todayEnd = Math.min(604, k.currentPage + per - 1);
  const advance = (pages: number) => {
    const next = Math.min(604, k.currentPage + pages);
    update({
      khatmah: { ...k, currentPage: next },
      mushafPositions: { ...s.mushafPositions, [s.editionId]: next },
    });
  };
  return (
    <Screen title="Khatmah" context={`${k.days} days${k.special !== 'None' ? ` · ${k.special}` : ''} · reminder ${k.reminder}${k.continuous ? ' · continuous' : ''}`}>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Ring pct={pct} size={150} label={`page ${k.currentPage} of 604`} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: '#111', marginTop: 14 }}>
          Today's wird: pages {k.currentPage}–{todayEnd}
        </Text>
        <Muted>About {per} pages today · missed days extend, never escalate</Muted>
      </Card>
      <Btn label={`Continue reading · page ${k.currentPage}`}
        style={{ alignSelf: 'stretch', paddingVertical: 15 }}
        onPress={() => {
          update({ mushafPositions: { ...s.mushafPositions, [s.editionId]: k.currentPage } });
          go('Quran');
        }} />
      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn ghost label="Mark today's wird done" onPress={() => advance(per)}
          style={{ flex: 1.4, paddingHorizontal: 8 }} />
        <Btn ghost label="+1 page" onPress={() => advance(1)}
          style={{ flex: 1, paddingHorizontal: 8 }} />
        <Btn ghost label="+5 pages" onPress={() => advance(5)}
          style={{ flex: 1, paddingHorizontal: 8 }} />
      </Row>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn ghost label="Restart" onPress={() =>
          update({ khatmah: { ...k, currentPage: k.startPage } })}
          style={{ flex: 1, paddingHorizontal: 8 }} />
        <Btn ghost label="New khatmah" onPress={() => go('KhatmahCreate')}
          style={{ flex: 1, paddingHorizontal: 8 }} />
        <Btn ghost label="End khatmah" onPress={() => update({ khatmah: null })}
          style={{ flex: 1, paddingHorizontal: 8 }} />
      </Row>
      <SectionTitle>Daily wird</SectionTitle>
      <Muted>Each wird with its date, from your plan. A missed day
        extends the journey — the current wird simply waits.</Muted>
      {wirdSchedule(k).map((w) => {
        const date = new Date(`${w.dateKey}T12:00:00`);
        const label = date.toLocaleDateString(undefined,
          { weekday: 'short', day: 'numeric', month: 'short' });
        const stateText = w.state === 'done' ? 'Done'
          : w.state === 'current' ? 'Current wird' : 'Upcoming';
        return (
          <TouchableOpacity key={w.n}
            accessibilityLabel={`Wird ${w.n}, ${label}${w.isToday ? ', today' : ''}, pages ${w.from} to ${w.to}, ${stateText}`}
            disabled={w.state !== 'current'}
            onPress={() => {
              update({ mushafPositions: { ...s.mushafPositions,
                [s.editionId]: w.from } });
              go('Quran');
            }}
            style={[{ flexDirection: 'row', alignItems: 'center',
              backgroundColor: '#FFF', borderRadius: 16, padding: 14,
              marginVertical: 4, minHeight: 60,
              borderWidth: w.state === 'current' ? 2 : 0,
              borderColor: BROWN,
              opacity: w.state === 'done' ? 0.62 : 1 }, shadow]}>
            <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800',
              width: 30, textAlign: 'center' }}>
              {w.state === 'done' ? '✓' : w.state === 'current' ? '●' : '○'}
            </Text>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text numberOfLines={1} style={{ fontWeight: '800',
                fontSize: 15.5, color: '#111' }}>
                Wird {w.n}{w.isToday ? ' · Today' : ''}
              </Text>
              <Muted>{label} · pages {w.from}–{w.to}</Muted>
            </View>
            <Text numberOfLines={1} style={{ color: w.state === 'current' ? BROWN : '#6E6E73',
              fontWeight: '800', fontSize: 13, flexShrink: 0 }}>
              {w.state === 'current' ? 'Read ›' : stateText}
            </Text>
          </TouchableOpacity>
        );
      })}
      {k.currentPage >= 604 && (
        <Card style={{ alignItems: 'center' }}>
          <Badge label="KHATMAH COMPLETE" />
          <P style={{ textAlign: 'center', marginTop: 8 }}>
            Dua al-khatm and {k.continuous ? 'your next khatmah begins' : 'a new beginning'} await.
          </P>
        </Card>
      )}
    </Screen>
  );
}

/** Qibla & Mosques: location picker, satellite-style map, compass. */
export function QiblaMosques() {
  const { s, update } = useApp();
  // Same picked city as Prayer (adhan by city); bearing computed
  // from its coordinates, mosque pins only where preview data exists.
  const cityInfo = prayerCity(s.location);
  const city = cityInfo.name;
  const bearing = QIBLA_BY_CITY[city] ??
    qiblaBearing(cityInfo.lat, cityInfo.lon);
  const mosques = MOSQUES[city] ?? [];
  const [picked, setPicked] = useState('');
  return (
    <Screen title="Qibla & Mosques" context={`${city} · qibla ${bearing.toFixed(1)}° from north`}>
      <SectionTitle>Location</SectionTitle>
      <Row>
        {PRAYER_CITIES.map((c) => (
          <Chip key={c.name} label={c.name} selected={city === c.name}
            onPress={() => update({ location: c.name })} />
        ))}
        <Chip label="Use my location" onPress={() => setPicked('Location permission is a native-app surface; preview uses the picked city.')} />
      </Row>
      {!!picked && <Muted>{picked}</Muted>}

      {/* Satellite-style map drawn with Views (original, no map tiles). */}
      <View style={[{ height: 280, borderRadius: 20, overflow: 'hidden',
        backgroundColor: '#2E3B2A', marginVertical: 10 }, shadow]}>
        {[...Array(6)].map((_, i) => (
          <View key={`h${i}`} style={{ position: 'absolute', left: 0, right: 0,
            top: 30 + i * 44, height: 7, backgroundColor: 'rgba(214,198,160,0.55)' }} />
        ))}
        {[...Array(5)].map((_, i) => (
          <View key={`v${i}`} style={{ position: 'absolute', top: 0, bottom: 0,
            left: 40 + i * 78, width: 7, backgroundColor: 'rgba(214,198,160,0.45)' }} />
        ))}
        <View style={{ position: 'absolute', left: '18%', top: '12%', width: 90, height: 60,
          borderRadius: 12, backgroundColor: 'rgba(70,110,70,0.8)' }} />
        <View style={{ position: 'absolute', right: '10%', bottom: '14%', width: 110, height: 70,
          borderRadius: 12, backgroundColor: 'rgba(120,96,64,0.75)' }} />
        <View style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -9, marginTop: -9,
          width: 18, height: 18, borderRadius: 9, backgroundColor: '#2E7CF6',
          borderWidth: 3, borderColor: '#FFF' }} />
        {mosques.map((m) => (
          <TouchableOpacity key={m.name} accessibilityLabel={`${m.name}, ${m.dist}`}
            onPress={() => setPicked(`${m.name} · ${m.dist} — directions open in the native app.`)}
            style={{ position: 'absolute', left: `${m.x}%`, top: `${m.y}%`,
              marginLeft: -15, marginTop: -15, width: 30, height: 30, borderRadius: 15,
              backgroundColor: BROWN, alignItems: 'center', justifyContent: 'center',
              borderWidth: 2, borderColor: '#FFF' }}>
            <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '800' }}>☾</Text>
          </TouchableOpacity>
        ))}
        <View style={{ position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,255,255,0.92)',
          borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
          <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '800', color: '#111' }}>
            SATELLITE · {city.toUpperCase()} (preview map)
          </Text>
        </View>
      </View>

      <SectionTitle>Nearby mosques</SectionTitle>
      {mosques.length === 0 && (
        <Muted>No preview mosque pins for {city} yet — the Qibla
          bearing above is computed for {city}; nearby search opens
          from Tools → Nearby.</Muted>
      )}
      {mosques.map((m) => (
        <ListRow key={m.name} glyph="☾" label={m.name} value={m.dist}
          onPress={() => setPicked(`${m.name} · ${m.dist} — directions open in the native app.`)} />
      ))}

      <SectionTitle>Compass</SectionTitle>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <View style={{ width: 190, height: 190, borderRadius: 95, borderWidth: 2,
          borderColor: '#C29A3B', backgroundColor: '#FBF3DC', alignItems: 'center',
          justifyContent: 'center' }}>
          <Text style={{ position: 'absolute', top: 8, fontWeight: '800', color: BROWN }}>N</Text>
          <View style={{ width: 4, height: 150, alignItems: 'center',
            transform: [{ rotate: `${bearing}deg` }] }}>
            <View style={{ width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11,
              borderBottomWidth: 30, borderLeftColor: 'transparent',
              borderRightColor: 'transparent', borderBottomColor: BROWN }} />
            <View style={{ width: 4, flex: 1, backgroundColor: BROWN }} />
          </View>
          <View style={{ position: 'absolute', width: 44, height: 44, borderRadius: 8,
            backgroundColor: '#111', alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderColor: '#C29A3B' }}>
            <Text style={{ color: '#E8C766', fontSize: 10, fontWeight: '800' }}>QIBLA</Text>
          </View>
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#111', marginTop: 14 }}>
          {bearing.toFixed(1)}° · west-northwest
        </Text>
        <Muted>Calibrate away from metal; live compass is a native surface.</Muted>
      </Card>
    </Screen>
  );
}
