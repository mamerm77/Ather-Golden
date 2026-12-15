import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking, Platform, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { Audio } from 'expo-av';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, SectionTitle,
  ListRow, ProgressBar, Ring, BROWN,
} from '../components/ui';
import { SURAHS } from '../data/surahs';
import {
  TAYIBA_CITIES, TAYIBA_DUAS, TAYIBA_NAMES, TAYIBA_RECITERS,
  TAYIBA_TAFSIRS, TAYIBA_THEMES, TAYIBA_TRANSLATIONS,
} from '../data/tayiba';
import { LESSONS } from '../services/tayiba/qaida';
import {
  HIJRI_MONTHS, eventOn, hijriMonthDays, hijriParts, shiftMonth,
  todayUTC, upcoming,
} from '../services/tayiba/hijri';
import {
  dayKey, khatm, pagesInLastDays,
} from '../services/tayiba/progress';
import { nearby, type Kind, type Place } from '../services/tayiba/overpass';
import { ayahAudioUrl, fetchAyahText } from '../services/mushafPage';
import { useApp, type MemoPassage } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';

/**
 * Quran Tayiba merged surfaces, inside the Golden Books/Audio/Alerts/
 * Tools/Quran flow (never extra tabs): Memorise with repeat ranges,
 * Qaida lessons, Hijri calendar, Nearby mosques/halal, Bookmarks,
 * Progress/khatm, the 25+System themes list, Quranic duas by topic,
 * and translation/tafsir pickers — data catalogs from Tayiba's
 * src/data (see src/data/tayiba.ts), logic from its src/lib
 * (src/services/tayiba/).
 */
const input = {
  backgroundColor: '#FFF', borderRadius: 14, padding: 14, minHeight: 50,
  color: '#111', fontSize: 15, borderWidth: 1, borderColor: '#E6E6EA',
} as const;
const surahName = (n: number) => SURAHS[n - 1]?.name ?? `Surah ${n}`;
const globalAyah = (surah: number, ayah: number) =>
  SURAHS.slice(0, surah - 1).reduce((a, s) => a + s.ayahs, 0) + ayah;
const openPage = (s: any, update: any, go: any, page: number) => {
  const p = Math.min(604, Math.max(1, page));
  update({ mushafPositions: { ...s.mushafPositions, [s.editionId]: p } });
  go('Quran');
};

/* ---------------- Memorise (repeat ranges + spaced review) -------- */
const REVIEW_DAYS = { learning: 1, revising: 3, memorised: 14 } as const;
const STATUS = { learning: 'Learning', revising: 'Revising',
  memorised: 'Memorised' } as const;

export function Memorise() {
  const { s, update, go } = useApp();
  const [surah, setSurah] = useState('78');
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('10');
  const [repeat, setRepeat] = useState(3);
  const [error, setError] = useState('');
  const [playingId, setPlayingId] = useState('');
  const soundRef = useRef<Audio.Sound | null>(null);
  const runRef = useRef(0);

  const stop = async () => {
    runRef.current++;
    setPlayingId('');
    const snd = soundRef.current; soundRef.current = null;
    if (snd) { try { await snd.stopAsync(); await snd.unloadAsync(); } catch {} }
  };
  useEffect(() => () => { void stop(); }, []);

  /** Play the passage: each ayah repeated `repeat` times, then on. */
  const practise = async (m: MemoPassage) => {
    if (playingId === m.id) { await stop(); return; }
    await stop();
    const run = ++runRef.current;
    setPlayingId(m.id);
    const queue: number[] = [];
    for (let a = m.from; a <= m.to; a++)
      for (let r = 0; r < Math.max(1, m.repeat || 1); r++)
        queue.push(globalAyah(m.surah, a));
    const playAt = async (i: number) => {
      if (run !== runRef.current) return;
      if (i >= queue.length) { setPlayingId(''); return; }
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: ayahAudioUrl(queue[i]) }, { shouldPlay: true });
        if (run !== runRef.current) { await sound.unloadAsync(); return; }
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((st: any) => {
          if (st?.didJustFinish) void playAt(i + 1);
        });
      } catch { setPlayingId(''); }
    };
    void playAt(0);
  };

  const add = () => {
    const sn = Number(surah), a = Number(from), b = Number(to);
    const max = SURAHS[sn - 1]?.ayahs ?? 0;
    if (!max || !Number.isInteger(a) || !Number.isInteger(b) ||
        a < 1 || b < a || b > max) {
      setError(`Choose a surah 1–114 and verses between 1 and ${max || '—'}, first not after last.`);
      return;
    }
    setError('');
    update({ memo: [...(s.memo ?? []), {
      id: `${Date.now()}`, surah: sn, from: a, to: b,
      status: 'learning' as const, lastReviewed: null, nextReview: null,
      repeat,
    }] });
  };
  const review = (m: MemoPassage, remembered: boolean) => {
    const status = remembered
      ? (m.status === 'learning' ? 'revising' : 'memorised') as MemoPassage['status']
      : 'learning' as const;
    const next = new Date(Date.now() +
      (remembered ? REVIEW_DAYS[status] : 1) * 86400000).toISOString();
    update({ memo: s.memo.map((x: MemoPassage) => x.id === m.id
      ? { ...x, status, lastReviewed: new Date().toISOString(),
          nextReview: next } : x) });
  };
  const dueLabel = (m: MemoPassage) => {
    if (!m.nextReview) return 'Not started — review today';
    const d = Math.round(
      (new Date(m.nextReview).getTime() - Date.now()) / 86400000);
    return d <= 0 ? (d < 0 ? `Review was due ${-d} day${d === -1 ? '' : 's'} ago`
      : 'Review today')
      : `Next review in ${d} day${d === 1 ? '' : 's'}`;
  };

  return (
    <Screen title="Memorise"
      context="Passages with repeat playback and gentle spaced review — a slip brings it back to daily, never shame">
      <SectionTitle>Add a passage</SectionTitle>
      <Card>
        <Row>
          <View style={{ flex: 2, marginRight: 8 }}>
            <Muted>Surah (1–114)</Muted>
            <TextInput value={surah} onChangeText={setSurah}
              keyboardType="numeric" accessibilityLabel="Surah number"
              style={input} />
          </View>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Muted>From verse</Muted>
            <TextInput value={from} onChangeText={setFrom}
              keyboardType="numeric" accessibilityLabel="From verse"
              style={input} />
          </View>
          <View style={{ flex: 1 }}>
            <Muted>To verse</Muted>
            <TextInput value={to} onChangeText={setTo}
              keyboardType="numeric" accessibilityLabel="To verse"
              style={input} />
          </View>
        </Row>
        <Muted>{surahName(Number(surah) || 0)} · {SURAHS[Number(surah) - 1]?.ayahs ?? '—'} ayahs</Muted>
        <Muted style={{ marginTop: 8 }}>Repeat each ayah</Muted>
        <Row>
          {[1, 3, 5, 10].map((r) => (
            <Chip key={r} label={`${r}×`} selected={repeat === r}
              onPress={() => setRepeat(r)} />
          ))}
        </Row>
        {!!error && <Text style={{ color: '#B3261E', marginTop: 6 }}>{error}</Text>}
        <Btn label="Add passage" onPress={add}
          style={{ marginTop: 10, alignSelf: 'stretch' }} />
      </Card>

      <SectionTitle>Your passages</SectionTitle>
      {(s.memo ?? []).length === 0 && (
        <Card><P>Nothing here yet. Many people start with Juz ʿAmma,
          beginning at An-Naba (78).</P></Card>
      )}
      {(s.memo ?? []).map((m: MemoPassage) => (
        <Card key={m.id}>
          <Row>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16.5, fontWeight: '800', color: '#111' }}>
                {surahName(m.surah)} {m.surah}:{m.from}
                {m.to !== m.from ? `–${m.to}` : ''}
              </Text>
              <Muted>{STATUS[m.status]} · repeat {m.repeat || 1}× · {dueLabel(m)}</Muted>
            </View>
            <Badge label={STATUS[m.status].toUpperCase()} />
          </Row>
          <Row style={{ marginTop: 6 }}>
            <Btn label={playingId === m.id ? '⏸ Stop' : '▶ Practise (repeat)'}
              onPress={() => void practise(m)} />
            <Btn ghost label="Open in Mushaf" onPress={() =>
              openPage(s, update, go, SURAHS[m.surah - 1].page)} />
          </Row>
          <Row>
            <Btn ghost label="✓ I remembered it"
              onPress={() => review(m, true)} />
            <Btn ghost label="↺ I slipped" onPress={() => review(m, false)} />
            <Btn ghost label="Remove" onPress={() => update({
              memo: s.memo.filter((x: MemoPassage) => x.id !== m.id) })} />
          </Row>
        </Card>
      ))}
      <Muted>Reviews push out {REVIEW_DAYS.learning}, {REVIEW_DAYS.revising},
        then {REVIEW_DAYS.memorised} days as a passage settles. Saved on
        this device.</Muted>
    </Screen>
  );
}

/* ---------------- Qaida ------------------------------------------- */
export function Qaida() {
  return (
    <Screen title="Qaida"
      context="Beginner Arabic reading, in the spirit of a Noorani Qaida — letters to the words of Al-Fatihah">
      {LESSONS.map((l, i) => (
        <ListRow key={l.title} glyph={String(i + 1)} label={l.title}
          value={`${l.tiles.length} tiles`} route="QaidaLesson"
          params={{ i }} />
      ))}
      <Muted style={{ marginTop: 10 }}>Original lesson text from Quran
        Tayiba. Read right to left, slowly, out loud.</Muted>
    </Screen>
  );
}

export function QaidaLesson({ params }: any) {
  const lesson = LESSONS[params?.i ?? 0] ?? LESSONS[0];
  const cols = lesson.columns ?? 4;
  return (
    <Screen title={lesson.title} context={lesson.intro}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap',
        marginHorizontal: -4 }}>
        {lesson.tiles.map((t, i) => (
          <View key={i} style={{ width: `${100 / cols}%`, padding: 4 }}>
            <View style={{ backgroundColor: '#FFFDF4', borderRadius: 16,
              borderWidth: 1, borderColor: '#EAD9AC', minHeight: 84,
              alignItems: 'center', justifyContent: 'center', padding: 8 }}>
              <Text style={{ fontFamily: QURAN_FONT, fontSize: 34,
                lineHeight: 52, color: '#1A1508', writingDirection: 'rtl',
                textAlign: 'center' }}>{t.ar}</Text>
              {!!t.tr && <Muted style={{ textAlign: 'center' }}>{t.tr}</Muted>}
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

/* ---------------- Hijri calendar ---------------------------------- */
export function Hijri() {
  const [anchor, setAnchor] = useState(() => todayUTC(new Date()));
  const days = useMemo(() => hijriMonthDays(anchor), [anchor]);
  const head = hijriParts(days[0]);
  const today = dayKey();
  const events = useMemo(() => upcoming(todayUTC(new Date())), []);
  const firstDow = days[0].getUTCDay();
  return (
    <Screen title="Hijri Calendar"
      context="Umm al-Qura calendar — moon-sighting may shift a day locally">
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Btn ghost label="‹ Prev" onPress={() =>
            setAnchor(shiftMonth(days, -1))} />
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111' }}>
            {HIJRI_MONTHS[head.month - 1]} {head.year} AH
          </Text>
          <Btn ghost label="Next ›" onPress={() =>
            setAnchor(shiftMonth(days, 1))} />
        </Row>
        <Row style={{ marginTop: 10 }}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <Text key={d} style={{ width: '14.28%', textAlign: 'center',
              fontWeight: '800', color: '#6E6E73', fontSize: 12 }}>{d}</Text>
          ))}
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: firstDow }, (_, i) => (
            <View key={`blank-${i}`} style={{ width: '14.28%', height: 52 }} />
          ))}
          {days.map((d) => {
            const h = hijriParts(d);
            const ev = eventOn(h);
            const isToday = dayKey(d) === today;
            return (
              <View key={d.toISOString()} style={{ width: '14.28%',
                height: 52, alignItems: 'center', justifyContent: 'center',
                borderRadius: 12,
                backgroundColor: isToday ? '#FBF3DC' : 'transparent',
                borderWidth: isToday ? 1.5 : 0, borderColor: BROWN }}>
                <Text style={{ fontWeight: '800', fontSize: 15,
                  color: isToday ? BROWN : '#111' }}>{h.day}</Text>
                <Text style={{ fontSize: 10, color: '#9A9AA0' }}>
                  {d.getUTCDate()}/{d.getUTCMonth() + 1}
                </Text>
                {!!ev && <View style={{ width: 6, height: 6, borderRadius: 3,
                  backgroundColor: BROWN, marginTop: 2 }} />}
              </View>
            );
          })}
        </View>
        {days.filter((d) => eventOn(hijriParts(d))).map((d) => {
          const h = hijriParts(d); const ev = eventOn(h)!;
          return (
            <Muted key={ev.name} style={{ marginTop: 6 }}>
              ● {h.day} {HIJRI_MONTHS[h.month - 1]} — {ev.name}
              {ev.note ? ` · ${ev.note}` : ''}
            </Muted>
          );
        })}
      </Card>
      <SectionTitle>Upcoming</SectionTitle>
      {events.slice(0, 8).map((e) => (
        <ListRow key={`${e.name}-${e.date.toISOString()}`} glyph="☾"
          label={e.name}
          value={`${e.hijri.day} ${HIJRI_MONTHS[e.hijri.month - 1]} ${e.hijri.year} · ${e.date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`} />
      ))}
    </Screen>
  );
}

/* ---------------- Nearby mosques & halal -------------------------- */
export function Nearby() {
  const [city, setCity] = useState(TAYIBA_CITIES[0]);
  const [at, setAt] = useState<{ name: string; lat: number; lng: number }>(
    TAYIBA_CITIES[0]);
  const [kind, setKind] = useState<Kind>('mosque');
  const [radius, setRadius] = useState(5);
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error' | 'busy'>('idle');
  const [geoErr, setGeoErr] = useState('');

  useEffect(() => {
    let live = true;
    setStatus('loading');
    nearby(kind, at, radius)
      .then((res) => { if (live) { setPlaces(res); setStatus('done'); } })
      .catch((e: Error) => {
        if (live) setStatus(e.message === 'busy' ? 'busy' : 'error');
      });
    return () => { live = false; };
  }, [kind, at, radius]);

  const locate = () => {
    setGeoErr('');
    const geo = (globalThis as any).navigator?.geolocation;
    if (Platform.OS !== 'web' || !geo) {
      setGeoErr('Location is a native-app surface here — pick a city below.');
      return;
    }
    geo.getCurrentPosition(
      (pos: any) => setAt({ name: 'Your location',
        lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoErr('Location access is off. Allow it, or pick a city.'),
      { timeout: 10000 });
  };
  const fmt = (km: number) =>
    km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

  return (
    <Screen title="Nearby"
      context="Mosques and halal food from OpenStreetMap — places can be missing or out of date">
      <Row>
        <Chip label="Mosques" selected={kind === 'mosque'}
          onPress={() => setKind('mosque')} />
        <Chip label="Halal food" selected={kind === 'halal'}
          onPress={() => setKind('halal')} />
        {[2, 5, 10].map((r) => (
          <Chip key={r} label={`${r} km`} selected={radius === r}
            onPress={() => setRadius(r)} />
        ))}
      </Row>
      <Row style={{ marginTop: 4 }}>
        {TAYIBA_CITIES.map((c) => (
          <Chip key={c.name} label={c.name}
            selected={at.name === c.name}
            onPress={() => { setCity(c); setAt(c); }} />
        ))}
        <Chip label="◎ My location" selected={at.name === 'Your location'}
          onPress={locate} />
      </Row>
      <Muted>Searching near {at.name} · within {radius} km</Muted>
      {!!geoErr && <Text style={{ color: '#B3261E', marginTop: 4 }}>{geoErr}</Text>}
      {status === 'loading' && <Card><P>Searching OpenStreetMap…</P></Card>}
      {(status === 'error' || status === 'busy') && (
        <Card><P>{status === 'busy'
          ? 'The map service is busy right now.'
          : "We couldn't reach the map service."} Change city or radius
          to try again.</P></Card>
      )}
      {status === 'done' && places.length === 0 && (
        <Card><P>Nothing mapped within {radius} km of {at.name}. Try a
          wider radius.</P></Card>
      )}
      {status === 'done' && places.length > 0 && (
        <>
          <SectionTitle>{places.length} found, nearest first</SectionTitle>
          {places.map((pl) => (
            <ListRow key={pl.id} glyph={kind === 'mosque' ? '☾' : '✦'}
              label={pl.name}
              value={[fmt(pl.km), pl.detail, pl.address]
                .filter(Boolean).join(' · ')}
              onPress={() => Linking.openURL(
                `https://www.google.com/maps/dir/?api=1&destination=${pl.lat},${pl.lng}`)
                .catch(() => {})} />
          ))}
        </>
      )}
      <Muted style={{ marginTop: 10 }}>Map data © OpenStreetMap
        contributors, ODbL. “Halal” is as tagged by mappers — check with
        the place. {city.name} is the preview default.</Muted>
    </Screen>
  );
}

/* ---------------- Bookmarks --------------------------------------- */
export function Bookmarks() {
  const { s, update, go } = useApp();
  const pages = s.bookmarks.filter((b: string) => b.startsWith('page:'));
  const ayahs = s.bookmarks.filter((b: string) => b.startsWith('ayah:'));
  const other = s.bookmarks.filter((b: string) =>
    !b.startsWith('page:') && !b.startsWith('ayah:'));
  const marks = Object.keys(s.marks ?? {});
  const remove = (key: string) => update({
    bookmarks: s.bookmarks.filter((b: string) => b !== key) });
  return (
    <Screen title="Bookmarks"
      context="Pages and ayahs you marked — kept on this device, counts never shared">
      <SectionTitle>Bookmarked pages</SectionTitle>
      {pages.length === 0 && <Card><P>No page bookmarks yet — tap the
        ribbon or the Juz’ pill in the Mushaf.</P></Card>}
      {pages.map((b: string) => {
        const page = Number(b.slice(5));
        return (
          <Card key={b}><Row>
            <Text style={{ flex: 1, fontWeight: '800', fontSize: 15.5,
              color: '#111' }}>Mushaf page {page}</Text>
            <Btn label="Open" onPress={() => openPage(s, update, go, page)} />
            <Btn ghost label="Remove" onPress={() => remove(b)} />
          </Row></Card>
        );
      })}
      <SectionTitle>Bookmarked ayahs</SectionTitle>
      {ayahs.length === 0 && <Card><P>No ayah bookmarks yet — tap an ayah
        on the printed page.</P></Card>}
      {ayahs.map((b: string) => {
        const ref = b.slice(5);
        const [sn] = ref.split(':').map(Number);
        return (
          <Card key={b}><Row>
            <Text style={{ flex: 1, fontWeight: '800', fontSize: 15.5,
              color: '#111' }}>{surahName(sn)} · {ref}</Text>
            <Btn label="Read" onPress={() => go('Reader', { surah: sn })} />
            <Btn ghost label="Remove" onPress={() => remove(b)} />
          </Row></Card>
        );
      })}
      {marks.length > 0 && (
        <>
          <SectionTitle>Marked ayahs</SectionTitle>
          <Row>{marks.map((ref) => <Chip key={ref} label={ref} />)}</Row>
        </>
      )}
      {other.length > 0 && (
        <>
          <SectionTitle>Saved</SectionTitle>
          {other.map((b: string) => (
            <Card key={b}><Row>
              <Text style={{ flex: 1, fontWeight: '700', color: '#111' }}>{b}</Text>
              <Btn ghost label="Remove" onPress={() => remove(b)} />
            </Row></Card>
          ))}
        </>
      )}
    </Screen>
  );
}

/* ---------------- Progress & khatm -------------------------------- */
export function Progress() {
  const { s, update, go } = useApp();
  const log = s.readingLog ?? {};
  const readPages = new Set(Object.values(log).flat()).size;
  const k = s.khatmah;
  const plan = k ? khatm(
    { start: String(k.createdAt).slice(0, 10), days: k.days,
      startPage: k.startPage }, log) : null;
  return (
    <Screen title="Progress"
      context="Pages read and your khatm plan — descriptive only, worship is never a numbers game">
      <Card>
        <Row style={{ justifyContent: 'space-around' }}>
          <View style={{ alignItems: 'center' }}>
            <Ring pct={(readPages / 604) * 100} size={92} />
            <Text style={{ fontWeight: '800', color: '#111', marginTop: 6 }}>
              {readPages} pages read</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <P>Last 7 days: {pagesInLastDays(log, 7)} pages</P>
            <P>Last 30 days: {pagesInLastDays(log, 30)} pages</P>
            <Muted>Last read {s.lastRead} · {s.bookmarks.length} bookmarks</Muted>
            <ProgressBar pct={(readPages / 604) * 100} />
          </View>
        </Row>
      </Card>
      <SectionTitle>Khatm plan</SectionTitle>
      {plan && k ? (
        <Card>
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
            Day {plan.dayNumber} of {k.days} · {plan.percent}% of the Mushaf
          </Text>
          <Muted>Today's portion: pages {plan.todayFrom}–{plan.todayTo}
            {' '}({plan.perDay} pages/day) · read today {plan.todayRead}
            {plan.behindBy > 0
              ? ` · ${plan.behindBy} pages behind — the plan extends, never escalates`
              : ' · on pace'}</Muted>
          <ProgressBar pct={plan.percent} />
          <Row>
            <Btn label={`Continue · page ${k.currentPage}`} onPress={() =>
              openPage(s, update, go, k.currentPage)} />
            <Btn ghost label="Khatmah details"
              onPress={() => go('KhatmahDetails')} />
          </Row>
        </Card>
      ) : (
        <Card>
          <P>No khatm plan yet. Choose a duration and a daily wird —
            missed days extend the plan, never a debt.</P>
          <Btn label="Start a khatmah" onPress={() => go('KhatmahCreate')} />
        </Card>
      )}
      <SectionTitle>Recent reading</SectionTitle>
      {(s.history ?? []).length === 0 && (
        <Card><P>Open the Mushaf and your recent pages will appear here.</P></Card>
      )}
      {(s.history ?? []).slice(0, 10).map((h: any, i: number) => (
        <ListRow key={`${h.at}-${i}`} glyph="▤"
          label={`${surahName(h.surah)} ${h.surah}:${h.ayah}`}
          value={`page ${h.page}`}
          onPress={() => openPage(s, update, go, h.page)} />
      ))}
    </Screen>
  );
}

/* ---------------- Themes (25 + System) ---------------------------- */
export function TayibaThemes() {
  const { s, setPref, go } = useApp();
  const current = String(s.prefs.tayibaThemeId || 'system');
  const picked = TAYIBA_THEMES.find((t) => t.id === current);
  return (
    <Screen title="Themes"
      context="Quran Tayiba's 25 themes plus System — Golden remains the main design; a theme tints accents and grounds">
      <Card style={picked ? { backgroundColor: picked.bg,
        borderWidth: 1, borderColor: picked.border } : undefined}>
        <Text style={{ fontSize: 17, fontWeight: '800',
          color: picked?.text ?? '#111' }}>
          {picked ? picked.label : 'System'}
        </Text>
        <Text style={{ color: picked?.accent ?? BROWN, fontWeight: '700',
          marginTop: 4 }}>
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </Text>
        <Muted>Preview tint. The Mushaf page itself is never re-coloured —
          the printed Madinah artwork stays exact.</Muted>
      </Card>
      <Row>
        <Chip label="System" selected={current === 'system'}
          onPress={() => setPref('tayibaThemeId', 'system')} />
      </Row>
      {TAYIBA_THEMES.map((t) => (
        <TouchableOpacity key={t.id} accessibilityLabel={`${t.label} theme`}
          accessibilityState={{ selected: current === t.id }}
          onPress={() => setPref('tayibaThemeId', t.id)}
          style={{ flexDirection: 'row', alignItems: 'center',
            backgroundColor: t.bg, borderRadius: 16, padding: 14,
            marginVertical: 4, borderWidth: current === t.id ? 2 : 1,
            borderColor: current === t.id ? BROWN : t.border }}>
          <View style={{ width: 26, height: 26, borderRadius: 13,
            backgroundColor: t.accent, marginRight: 12 }} />
          <Text style={{ flex: 1, fontWeight: '800', fontSize: 15.5,
            color: t.text }}>{t.label}</Text>
          <Text style={{ color: t.text, fontSize: 12.5 }}>
            {t.dark ? 'Dark' : 'Light'}{current === t.id ? ' · ● Current' : ''}
          </Text>
        </TouchableOpacity>
      ))}
      <ListRow glyph="◈" label="Design packs" value="Golden main"
        route="Designs" />
      <Btn ghost label="Appearance settings"
        onPress={() => go('Appearance')} />
    </Screen>
  );
}

/* ---------------- Quranic duas by topic --------------------------- */
export function TayibaDuas() {
  const { s, update, go } = useApp();
  const topics = useMemo(
    () => [...new Set(TAYIBA_DUAS.map((d) => d.topic))], []);
  const [topic, setTopic] = useState(topics[0] ?? '');
  return (
    <Screen title="Quranic Duas"
      context="Duas from the Quran itself, by topic — tap one to read it in context">
      <Row>
        {topics.map((t) => (
          <Chip key={t} label={t} selected={topic === t}
            onPress={() => setTopic(t)} />
        ))}
      </Row>
      {TAYIBA_DUAS.filter((d) => d.topic === topic).map((d) => {
        const sn = Number(d.ref.split(':')[0]);
        return (
          <Card key={`${d.ref}-${d.title}`}>
            <Badge label={`QURAN ${d.ref}`} />
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#111',
              marginTop: 8 }}>{d.title}</Text>
            <Muted>{surahName(sn)} · {d.ref}</Muted>
            <Row style={{ marginTop: 4 }}>
              <Btn label="Read in Mushaf" onPress={() =>
                openPage(s, update, go, SURAHS[sn - 1].page)} />
              <Btn ghost label="Reader" onPress={() =>
                go('Reader', { surah: sn })} />
            </Row>
          </Card>
        );
      })}
      <ListRow glyph="❋" label="40 Rabbana duas" value="Quranic duas"
        route="Rabbana" />
      <ListRow glyph="✎" label="My duas & loved ones" value="Private"
        route="Personal" />
    </Screen>
  );
}

/* ---------------- Translation / tafsir pickers -------------------- */
function PickerSample({ edition, rtl, label }: {
  edition: string; rtl?: boolean; label: string;
}) {
  const [text, setText] = useState('Loading Ayat al-Kursi (2:255)…');
  useEffect(() => {
    let live = true;
    setText('Loading Ayat al-Kursi (2:255)…');
    fetchAyahText(globalAyah(2, 255), edition)
      .then((t) => { if (live) setText(t); })
      .catch(() => {
        if (live) setText('Could not load — check connection and try again.');
      });
    return () => { live = false; };
  }, [edition]);
  return (
    <Card style={{ backgroundColor: '#FDF6E0', borderWidth: 1,
      borderColor: '#C29A3B' }}>
      <Badge label={label} />
      {rtl
        ? <Ar onCream size={21} style={{ marginTop: 8 }}>{text}</Ar>
        : <P style={{ marginTop: 8 }}>{text}</P>}
    </Card>
  );
}

export function Translations() {
  const { s, setPref } = useApp();
  const current = String(s.prefs.translationId || 'en.sahih');
  const picked = TAYIBA_TRANSLATIONS.find((t) => t.id === current);
  return (
    <Screen title="Translations"
      context="Choose the meaning shown under each ayah and in the ayah sheet">
      {picked && (
        <PickerSample edition={picked.id} rtl={picked.direction === 'rtl'}
          label={`${picked.language.toUpperCase()} · ${picked.author.toUpperCase()}`} />
      )}
      {TAYIBA_TRANSLATIONS.map((t) => (
        <ListRow key={t.id} glyph="文"
          label={`${t.language} — ${t.author}`}
          value={current === t.id ? '● Current' : t.direction.toUpperCase()}
          onPress={() => setPref('translationId', t.id)} />
      ))}
      <Muted style={{ marginTop: 8 }}>Texts stream from AlQuran Cloud in
        this preview; licensed, source-badged editions ship in the native
        app.</Muted>
    </Screen>
  );
}

export function TafsirPicker() {
  const { s, setPref } = useApp();
  const current = String(s.prefs.tafsirId || 'ar.muyassar');
  const picked = TAYIBA_TAFSIRS.find((t) => t.id === current);
  return (
    <Screen title="Tafsir"
      context="Choose the commentary opened from an ayah on the printed page">
      {picked && (
        <PickerSample edition={picked.id} rtl
          label={`TAFSIR · ${picked.name.toUpperCase()}`} />
      )}
      {TAYIBA_TAFSIRS.map((t) => (
        <Card key={t.id}>
          <Row>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16.5, fontWeight: '800',
                color: '#111' }}>{t.name}</Text>
              <Muted>{t.about}</Muted>
            </View>
            <Text style={{ fontFamily: QURAN_FONT, fontSize: 22,
              color: '#1A1508', writingDirection: 'rtl' }}>{t.nameAr}</Text>
          </Row>
          <Btn ghost={current !== t.id}
            label={current === t.id ? '● Current tafsir' : 'Use this tafsir'}
            onPress={() => setPref('tafsirId', t.id)} />
        </Card>
      ))}
      <Muted>Every tafsir carries its source and scholarly-review badge
        in the native app.</Muted>
    </Screen>
  );
}

/** Reciters screen (Tayiba) — door from Audio, Books and Directory. */
export function Reciters() {
  return (
    <Screen title="Reciters"
      context="Choose your reciter — saved on device, used by reader and Audio">
      <ReciterList />
      <Muted style={{ marginTop: 10 }}>Reciter catalogue is licensed in the
        native app; choosing here sets the preview preference.</Muted>
    </Screen>
  );
}

/** Reciter catalogue rows (Tayiba). */
export function ReciterList() {
  const { s, setPref, go } = useApp();
  const current = String(s.prefs.reciterId || 'ar.alafasy');
  return (
    <View>
      {TAYIBA_RECITERS.map((r) => (
        <ListRow key={r.id} glyph="♪" label={r.name}
          value={current === r.id ? '● Current'
            : `${r.style} · ${r.bitrate} kbps`}
          onPress={() => { setPref('reciterId', r.id); go('Audio'); }} />
      ))}
    </View>
  );
}

export { TAYIBA_NAMES };
