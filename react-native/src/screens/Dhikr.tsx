import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, ScriptureCard, MihrabArch, Band, CoreGrid, Tile, ListRow,
  QuietFooter, H, P, Muted, Ar, Btn, Row, BROWN, Chip, Badge,
} from '../components/ui';
import { AZKAR_SETS, RABBANA, HADITH } from '../data/content';
import { useApp } from '../store/AppContext';
import { RADIUS } from '../theme/themes';
import { fetchPrayer } from '../services/api';
import { SURAHS } from '../data/surahs';
import { fetchAyahText } from '../services/mushafPage';
import { SAVED_DUBAI_TIMINGS, dueAzkarSetId } from '../services/prayerTime';
import { MisbahaV3, NamesV3 } from './video3';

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
        <Muted>Hisn al-Muslim's 114 categories (full text licence pending), moments duas and loved-ones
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

/** Tasbih (video3): the Misbaha hub, opened on the requested dhikr. */
export function Tasbih({ params }: any) {
  return <MisbahaV3 initialDhikr={params?.dhikr} />;
}

export function Rabbana() {
  const { theme, s, update, go } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  const [texts, setTexts] = useState<Record<number, string>>({});
  const [q, setQ] = useState('');
  const list = RABBANA.filter((d) => !q.trim()
    || d.title.toLowerCase().includes(q.trim().toLowerCase())
    || d.ref.includes(q.trim()));
  const load = (d: typeof RABBANA[number]) => {
    setOpen(open === d.n ? null : d.n);
    if (texts[d.n]) return;
    const [sn, an] = d.ref.split(':').map(Number);
    const global = SURAHS.slice(0, sn - 1).reduce((a, x) => a + x.ayahs, 0) + an;
    setTexts((v) => ({ ...v, [d.n]: 'Loading Arabic and meaning…' }));
    Promise.all([fetchAyahText(global, 'quran-uthmani'),
      fetchAyahText(global, String(s.prefs.translationId || 'en.sahih'))])
      .then(([ar, tr]) => setTexts((v) => ({ ...v, [d.n]: `${ar}\n${tr}` })))
      .catch(() => setTexts((v) => ({ ...v,
        [d.n]: 'Could not load — check connection, or read it in the Mushaf.' })));
  };
  return (
    <Screen title="40 Rabbana Duas"
      context="40 distinct Quranic Rabbana supplications — tap one to load its Arabic and meaning">
      <TextInput value={q} onChangeText={setQ}
        placeholder="Search title or reference, e.g. patience or 2:201…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search Rabbana duas"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      <Muted>{list.length} of 40 loaded</Muted>
      {list.map((d) => (
        <ScriptureCard key={d.n} frame="half">
          <Badge label={`QURAN ${d.ref}`} />
          <H style={{ marginTop: 6 }}>{d.n}. {d.title}</H>
          {open === d.n && (texts[d.n] || '').split('\n').map((line, i) => i === 0
            ? <Ar key={i} onCream size={26}>{line}</Ar>
            : <P key={i} style={{ color: theme.mushafText, marginTop: 6 }}>{line}</P>)}
          <Row style={{ marginTop: 6 }}>
            <Btn ghost label={open === d.n ? 'Hide' : 'Load Arabic & meaning'}
              onPress={() => load(d)} />
            <Btn ghost label="Read in Mushaf" onPress={() => {
              const sn = Number(d.ref.split(':')[0]);
              update({ mushafPositions: { ...s.mushafPositions,
                [s.editionId]: SURAHS[sn - 1].page } });
              go('Quran');
            }} />
          </Row>
          <Muted>{d.src}</Muted>
        </ScriptureCard>
      ))}
      {list.length === 0 && <Card><P>No Rabbana dua matches “{q}”.</P></Card>}
    </Screen>
  );
}

/** 99 Names (video3): grid, expand detail, share, Dorar source label. */
export function Names() { return <NamesV3 />; }

export function Hadith() {
  const { theme } = useApp();
  const [q, setQ] = useState('');
  const [collection, setCollection] = useState('All');
  const collections = ['All', ...new Set(HADITH.map((h) => h.collection))];
  const list = HADITH.filter((h) =>
    (collection === 'All' || h.collection === collection)
    && (!q.trim() || `${h.text} ${h.src} ${h.collection}`
      .toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <Screen title="Hadith"
      context={`${HADITH.length} sourced hadith loaded · grading shown per hadith · full collections in Books`}>
      <TextInput value={q} onChangeText={setQ}
        placeholder="Search hadith, source or collection…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search hadith"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      <Row style={{ flexWrap: 'wrap' }}>
        {collections.map((c) => (
          <Chip key={c} label={c} selected={collection === c}
            onPress={() => setCollection(c)} />
        ))}
      </Row>
      <Muted>{list.length} shown</Muted>
      {list.map((h, i) => (
        <ScriptureCard key={`${h.src}-${i}`} frame="half">
          <Badge label={`${h.grade.toUpperCase()} · ${h.collection.toUpperCase()}`} />
          <Ar onCream size={24} style={{ marginTop: 8 }}>{h.ar}</Ar>
          <P style={{ color: theme.mushafText, marginTop: 6 }}>{h.text}</P>
          <Muted>{h.src}</Muted>
        </ScriptureCard>
      ))}
      {list.length === 0 && <Card><P>No hadith matches. Try “intentions” or “Bukhari”.</P></Card>}
      <ListRow glyph="▤" label="Hadith collections in Books"
        value="12 collections" route="BookCategory" params={{ id: 'hadith' }} />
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
