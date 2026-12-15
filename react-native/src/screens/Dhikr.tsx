import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, ScriptureCard, MihrabArch, Band, CoreGrid, Tile, ListRow,
  QuietFooter, H, P, Muted, Ar, Btn, Row, BROWN,
} from '../components/ui';
import { AZKAR_SETS, RABBANA, HADITH } from '../data/content';
import { TAYIBA_NAMES } from '../data/tayiba';
import { useApp } from '../store/AppContext';
import { RADIUS } from '../theme/themes';
import { fetchPrayer } from '../services/api';
import { SAVED_DUBAI_TIMINGS, dueAzkarSetId } from '../services/prayerTime';

/**
 * Dhikr = remember now (blueprint §4.5). Four-band hub: due-now set first,
 * core grid, grouped list, quiet footer. Sacred text sits on Mushaf cream;
 * chrome stays on sand. Counter keeps the exact count through interruption
 * and never auto-completes.
 */

export function Dhikr() {
  const { go } = useApp();
  // Due set is anchored to Dubai prayer boundaries in Dubai time —
  // never the viewer's device clock. Loading shows no guessed set;
  // saved times after a failed fetch are labelled as saved.
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetchPrayer().then((d) => setTimings(d.timings))
      .catch(() => { setFailed(true); setTimings(SAVED_DUBAI_TIMINGS); });
  }, []);
  const due = timings
    ? AZKAR_SETS.find((x) => x.id === dueAzkarSetId(timings)) ?? AZKAR_SETS[0]
    : null;
  return (
    <Screen title="Dhikr & Dua" context="Due now first · simplified listing and counting">
      <Band n={1} title="Due now" hint="The set for this part of the day, one tap in." />
      <Card>
        {due ? (
          <>
            <H style={{ marginTop: 0 }}>{due.title}</H>
            <P>{due.when} · {due.items.length} phrases · tap the card to count, place kept exactly.</P>
            {failed && <Muted>Based on saved Dubai times — live fetch unavailable.</Muted>}
            <Btn label={`Begin ${due.title}`} onPress={() => go('AzkarSet', { id: due.id })} />
          </>
        ) : (
          <>
            <H style={{ marginTop: 0 }}>Due now</H>
            <P>Loading Dubai prayer times to see which set is due…</P>
          </>
        )}
      </Card>

      <Band n={2} title="Remember" />
      <CoreGrid>
        <Tile glyph="◉" label="Tasbih" detail="Istighfar counter" route="Tasbih" />
        <Tile glyph="☰" label="After salah" detail="33 · 33 · 33" route="AzkarSet" params={{ id: 'after-salah' }} />
        <Tile glyph="✦" label="Rabbana 40" detail="Quranic duas" route="Rabbana" />
        <Tile glyph="◆" label="99 Names" detail="Searchable" route="Names" />
        <Tile glyph="▤" label="Hadith" detail="Grading shown" route="Hadith" />
        <Tile glyph="◈" label="Ruqyah" detail="Protection" route="AzkarSet" params={{ id: 'ruqyah' }} />
      </CoreGrid>

      <Band n={3} title="Azkar sets" />
      {AZKAR_SETS.map((s) => (
        <ListRow key={s.id} glyph="◉" label={s.title}
          value={`${s.when} · ${s.items.length}`} route="AzkarSet" params={{ id: s.id }} />
      ))}
      <H>Your own</H>
      <ListRow glyph="✎" label="Personal duas, loved ones, custom azkar"
        value="Private" route="Personal" />
      <ListRow glyph="☾" label="Calm, sleep & breathing" value="Mercy first" route="Calm" />

      <QuietFooter>
        <Muted>Hisn al-Muslim's 132 chapters, moments duas and loved-ones
          files are canonical here in the native app, with sourced text on
          cream. This preview wires the sets above live.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function AzkarSet({ params }: any) {
  const { theme, go } = useApp();
  const set = AZKAR_SETS.find((s) => s.id === params?.id) || AZKAR_SETS[0];
  const [i, setI] = useState(0);
  const [c, setC] = useState(0);
  const [done, setDone] = useState(false);
  const item = set.items[Math.min(i, set.items.length - 1)];
  const tap = () => {
    if (done) return;
    const n = c + 1;
    if (n >= item.count) {
      if (i >= set.items.length - 1) { setDone(true); setC(item.count); }
      else { setC(0); setI(i + 1); }
    } else setC(n);
  };
  if (done) {
    return (
      <Screen title={set.title} context={`${set.when} · complete`}>
        <MihrabArch variant="outline">
          <Text style={{ fontSize: 22, fontWeight: '800', color: theme.deep, textAlign: 'center' }}>
            {set.title} complete
          </Text>
          <Muted style={{ textAlign: 'center' }}>
            Quietly done. Nothing is demanded next — Home holds the next due step.
          </Muted>
        </MihrabArch>
        <Row>
          <Btn label="Back to Home" onPress={() => go('Home')} />
          <Btn ghost label="Repeat set" onPress={() => { setI(0); setC(0); setDone(false); }} />
        </Row>
      </Screen>
    );
  }
  return (
    <Screen title={set.title} context={`${set.when} · phrase ${i + 1} of ${set.items.length}`}>
      <TouchableOpacity onPress={tap} accessibilityLabel="Tap to count">
        <ScriptureCard frame="half" style={{ minHeight: 300, justifyContent: 'center' }}>
          <Ar onCream size={31}>{item.ar}</Ar>
          <P style={{ color: theme.mushafText, marginTop: 8 }}>{item.tr}</P>
          <Muted>Source: {item.src}</Muted>
          <Text style={{ fontSize: 52, lineHeight: 60, fontWeight: '800', textAlign: 'center',
            color: theme.goldText, marginTop: 10 }}>
            {item.count - c}
          </Text>
          <Muted style={{ textAlign: 'center' }}>remaining · tap anywhere on the card</Muted>
        </ScriptureCard>
      </TouchableOpacity>
      <Row>
        <Btn ghost label="Restart set" onPress={() => { setI(0); setC(0); }} />
        <Btn ghost label="All azkar" onPress={() => go('Dhikr')} />
      </Row>
    </Screen>
  );
}

const PHRASES = ['Astaghfirullah', 'SubhanAllah', 'Alhamdulillah', 'Allahu Akbar'];
export function Tasbih({ params }: any) {
  const { s, update, theme } = useApp();
  const [c, setC] = useState(0);
  const [dhikr, setDhikr] = useState(params?.dhikr || 'Astaghfirullah');
  const goal = 100;
  return (
    <Screen title="Tasbih & Istighfar" context="Intention first · exact count kept · counts private">
      <Row>
        {PHRASES.map((d) => (
          <Btn key={d} ghost={dhikr !== d} label={d}
            onPress={() => { setDhikr(d); setC(0); }} />
        ))}
      </Row>
      <TouchableOpacity accessibilityLabel={`Count ${dhikr}`}
        onPress={() => {
          setC(c + 1);
          if (dhikr === 'Astaghfirullah') update({ istighfar: s.istighfar + 1 });
        }}
        style={{ alignItems: 'center', marginVertical: 18 }}>
        <View style={{ width: 248, height: 248, borderRadius: 124, backgroundColor: theme.frame,
          borderWidth: 2, borderColor: theme.gold, alignItems: 'center', justifyContent: 'center',
          padding: 20 }}>
          <Text style={{ color: theme.gold, fontSize: 64, lineHeight: 72, fontWeight: '800' }}>{c}</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>{dhikr}</Text>
          <Text style={{ color: '#C8D8CC', fontSize: 12.5, marginTop: 4 }}>
            tap the orb · goal {goal} is a guide, not a judgement
          </Text>
        </View>
      </TouchableOpacity>
      <View style={{ height: 3, backgroundColor: theme.border, borderRadius: 2, marginVertical: 8 }}>
        <View style={{ height: 3, borderRadius: 2, backgroundColor: theme.gold,
          width: `${Math.min(100, (c / goal) * 100)}%` }} />
      </View>
      <P>Lifetime istighfar: {s.istighfar.toLocaleString()} — hidden in share
        cards by default. Walking, focus and car modes are native surfaces.</P>
      <Btn ghost label="Reset this session" onPress={() => setC(0)} />
    </Screen>
  );
}

export function Rabbana() {
  const { theme } = useApp();
  return (
    <Screen title="40 Rabbana Duas" context="Quranic Rabbana supplications · sourced text on cream">
      {RABBANA.slice(0, 10).map((d) => (
        <ScriptureCard key={d.n} frame="half">
          <Ar onCream size={26}>{d.ar}</Ar>
          <P style={{ color: theme.mushafText, marginTop: 6 }}>{d.tr}</P>
          <Muted>{d.src}</Muted>
        </ScriptureCard>
      ))}
      <Muted>Showing 10 of 40 in this preview — the full corpus is licensed
        and source-verified before it ships in the native app.</Muted>
    </Screen>
  );
}

export function Names() {
  const { theme } = useApp();
  const [q, setQ] = useState('');
  const list = TAYIBA_NAMES.filter((n) =>
    !q || n.tr.toLowerCase().includes(q.toLowerCase()) ||
    n.en.toLowerCase().includes(q.toLowerCase()) || n.ar.includes(q.trim()));
  return (
    <Screen title="99 Names of Allah" context="Arabic · transliteration · meaning — search any of them">
      <TextInput value={q} onChangeText={setQ} placeholder="Search name…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search names"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      {list.map((n) => (
        <Card key={n.n}>
          <Row>
            <Text style={{ color: BROWN, fontWeight: '800', width: 34 }}>{n.n}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>{n.tr}</Text>
              <Muted>{n.en}</Muted>
            </View>
            <Ar size={26}>{n.ar}</Ar>
          </Row>
        </Card>
      ))}
      {list.length === 0 && <Card><P>No name matches “{q}”.</P></Card>}
    </Screen>
  );
}

export function Hadith() {
  const { theme } = useApp();
  return (
    <Screen title="Hadith" context="Grading shown per hadith · collections licensed in the native app">
      {HADITH.map((h, i) => (
        <ScriptureCard key={i} frame="half">
          <P style={{ color: theme.mushafText }}>{h.text}</P>
          <Muted>{h.src}</Muted>
        </ScriptureCard>
      ))}
    </Screen>
  );
}

export function Personal() {
  const { s, update, theme } = useApp();
  const [t, setT] = useState('');
  const add = (key: 'personalDuas' | 'lovedOnes' | 'customAzkar') => {
    if (t.trim()) update({ [key]: [...s[key], t.trim()] } as any);
    setT('');
  };
  const section = (title: string, items: string[], empty: string) => (
    <>
      <H>{title}</H>
      {items.length === 0
        ? <Muted>{empty}</Muted>
        : items.map((d, i) => <Card key={i}><P>{d}</P></Card>)}
    </>
  );
  return (
    <Screen title="My Duas & Loved Ones"
      context="Private · on-device in the native app · never endangered by updates">
      <TextInput value={t} onChangeText={setT}
        placeholder="Write a personal dua, a loved one's name, or a custom dhikr…"
        placeholderTextColor={theme.muted} accessibilityLabel="New dua or name"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      <Row>
        <Btn label="Add dua" onPress={() => add('personalDuas')} />
        <Btn ghost label="Add loved one" onPress={() => add('lovedOnes')} />
        <Btn ghost label="Add custom dhikr" onPress={() => add('customAzkar')} />
      </Row>
      {section('Personal duas', s.personalDuas, 'No personal duas yet.')}
      {section('Loved ones', s.lovedOnes, 'No loved ones yet — each gets a dua intention file.')}
      {section('Custom azkar', s.customAzkar, 'No custom azkar yet.')}
    </Screen>
  );
}
