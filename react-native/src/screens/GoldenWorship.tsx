import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, SectionTitle, ListRow,
  ProgressBar, Ring, BROWN,
} from '../components/ui';
import { ATHKAR_SETS, HISN_CHAPTERS, MOSQUES, QIBLA_BY_CITY } from '../data/golden';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

/** Athkar categories + Hisn al-Muslim chapter list. */
export function Athkar() {
  const { s, go } = useApp();
  return (
    <Screen title="Athkar" context="Morning, evening and every moment — counted gently, place kept">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {ATHKAR_SETS.map((set) => {
          const done = Math.min(s.athkarDone[set.id] || 0, set.items.length);
          return (
            <TouchableOpacity key={set.id} accessibilityLabel={set.title}
              onPress={() => go('AthkarCounter', { id: set.id })}
              style={[{ width: '48%', backgroundColor: '#FFF', borderRadius: 20,
                padding: 16, margin: '1%', minHeight: 142 }, shadow]}>
              <Text style={{ fontSize: 26, color: BROWN, fontWeight: '800' }}>{set.glyph}</Text>
              <Text numberOfLines={2} style={{ fontSize: 16.5, lineHeight: 21,
                fontWeight: '800', color: '#111', marginTop: 8 }}>
                {set.title}
              </Text>
              <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                fontSize: 19, lineHeight: 30, color: '#6E6E73',
                writingDirection: 'rtl', textAlign: 'left' }}>{set.ar}</Text>
              <Muted numberOfLines={2}>{set.when} · {done}/{set.items.length} done</Muted>
              <ProgressBar pct={(done / set.items.length) * 100} height={5} />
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
  const set = ATHKAR_SETS.find((x) => x.id === params?.id) ?? ATHKAR_SETS[0];
  const [i, setI] = useState(0);
  const [c, setC] = useState(0);
  const [done, setDone] = useState(false);
  const item = set.items[Math.min(i, set.items.length - 1)];
  const totalCounts = set.items.reduce((a, x) => a + x.count, 0);
  const doneCounts = set.items.slice(0, i).reduce((a, x) => a + x.count, 0) + c;

  const tap = () => {
    if (done) return;
    const n = c + 1;
    if (n >= item.count) {
      update({ athkarDone: { ...s.athkarDone,
        [set.id]: Math.max(s.athkarDone[set.id] || 0, i + 1) } });
      if (i >= set.items.length - 1) { setDone(true); setC(item.count); }
      else { setC(0); setI(i + 1); }
    } else setC(n);
  };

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
        <Ar onCream size={31}>{item.ar}</Ar>
        <P style={{ color: '#4A4232', marginTop: 10 }}>{item.tr}</P>
        <Muted>Source: {item.src}</Muted>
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
          onPress={() => { setC(c + 1); update({ misbaha: s.misbaha + 1 }); }}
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
  const city = MOSQUES[s.location] ? s.location : 'Dubai';
  const bearing = QIBLA_BY_CITY[city] ?? 258.2;
  const mosques = MOSQUES[city];
  const [picked, setPicked] = useState('');
  return (
    <Screen title="Qibla & Mosques" context={`${city} · qibla ${bearing.toFixed(1)}° from north`}>
      <SectionTitle>Location</SectionTitle>
      <Row>
        {Object.keys(MOSQUES).map((c) => (
          <Chip key={c} label={c} selected={city === c}
            onPress={() => update({ location: c })} />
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
