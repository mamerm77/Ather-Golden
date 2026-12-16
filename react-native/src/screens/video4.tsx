import React, { useMemo, useState } from 'react';
import {
  Modal, ScrollView, Share, Switch, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, SectionTitle, ListRow,
  Tile, CoreGrid, ProgressBar, Ring, BROWN,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import { ATHKAR_SETS, MOSQUES } from '../data/golden';
import {
  searchAthkar, favouriteAthkar, athkarKey, toggleFavourite,
} from '../data/batchLogic';
import { PRAYER_CITIES, prayerCity } from '../data/imuslim360';
import {
  ATHKAR_CATEGORIES, athkarCategory, DAILY_REMINDER_OPTIONS, reminderLabel,
  HISN_CATEGORIES, searchHisn, AWRAD_SECTIONS, HISN_LICENCE_NOTE,
  AWRAD_LICENCE_NOTE, sampleCountLabel,
  readerProgress, readerTap, athkarShareText, type ReaderItem,
  khatmahPct, khatmahPerDay, readUpToOptions, applyReadUpTo,
  markWirdDonePage, dailyWirdList,
  qiblaBearing4, distanceToKaabaKm, compassPoint, SAMPLE_NEARBY_COUNT,
  sampleMosquePins, mosqueDirectionsNote,
  periodStats, moreInsights, smartReminderSuggestion,
  SMART_REMINDER_PRIVACY, EXPLORE_V4,
  MISBAHA_SHARE_OPTIONS, misbahaShareFor,
  type StatMetric, type StatPeriod,
} from '../data/video4Logic';
import { OSM_ATTRIBUTION } from '../data/video5Logic';
import { DHIKR_DEFAULTS } from '../data/video3Logic';

/**
 * Video4 gaps (Golden Quran recording 4) + Video5 explore door,
 * preview only. Enhances Athkar / AthkarCounter / KhatmahDetails /
 * QiblaMosques / Statistics / Tools Explore in place (GoldenWorship
 * and GoldenTools delegate here; routes unchanged except the new
 * MapPicker door). Counts are sample-first ("10 of 24 sample");
 * Hisn/Awrad show title + licence-pending only (no substitute dua,
 * no invented totals), mosque pins
 * and the “200 nearby” figure are a labelled sample with no live
 * claim, and statistics/insights use on-device records only.
 */
const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;
const input = { backgroundColor: '#FFF', borderRadius: 999,
  paddingHorizontal: 18, minHeight: 52, color: '#111', fontSize: 15.5,
  marginVertical: 6 } as const;
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const shareText = (message: string) => { Share.share({ message }).catch(() => {}); };
function prefJson<T>(s: any, key: string, fallback: T): T {
  try {
    if (typeof s.prefs[key] === 'string') return JSON.parse(s.prefs[key]);
  } catch { /* keep fallback */ }
  return fallback;
}
function Sheet({ visible, onClose, children }: any) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 24,
          borderTopRightRadius: 24, padding: 22, paddingBottom: 34,
          maxHeight: '90%' }}>{children}</View>
      </View>
    </Modal>
  );
}
const SheetTitle = ({ children }: any) => (
  <Text style={{ fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 6 }}>
    {children}
  </Text>
);
function StarButton({ item }: { item: ReaderItem }) {
  const { s, update } = useApp();
  const key = athkarKey(item);
  const starred = (s.athkarFavourites ?? []).includes(key);
  return (
    <TouchableOpacity accessibilityRole="button"
      accessibilityLabel={starred ? 'Remove from favorites' : 'Add to favorites'}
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
function bumpDaily(s: any, update: any, kind: 'athkar' | 'misbaha') {
  const key = todayKey();
  const day = (s.dailyCounts ?? {})[key] ?? { athkar: 0, misbaha: 0 };
  update({ dailyCounts: { ...(s.dailyCounts ?? {}),
    [key]: { ...day, [kind]: day[kind] + 1 } } });
}

/* ================= Daily reminder sheet ================= */
export function DailyReminderSheet({ visible, onClose }: any) {
  const { s, setPref } = useApp();
  const selected = (s.prefs.v4AthkarReminder as string) ?? 'after-fajr';
  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetTitle>Daily athkar reminder</SheetTitle>
      <Muted>When should the day’s athkar gently arrive? Preference saved
        on this device; delivery is a native-app surface — this preview
        does not schedule notifications.</Muted>
      {DAILY_REMINDER_OPTIONS.map((o) => (
        <TouchableOpacity accessibilityRole="button" key={o.id} accessibilityLabel={`Remind me ${o.label}`}
          accessibilityState={{ selected: selected === o.id }}
          onPress={() => setPref('v4AthkarReminder', o.id)}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56,
            borderRadius: 16, paddingHorizontal: 14, marginVertical: 4,
            backgroundColor: selected === o.id ? '#FBF3DC' : '#F2F2F4',
            borderWidth: 1, borderColor: selected === o.id ? '#C29A3B' : '#E6E6EA' }}>
          <Text style={{ fontSize: 19, color: BROWN, width: 32, textAlign: 'center' }}>
            {selected === o.id ? '●' : '○'}
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: '#111', fontSize: 15.5 }}>{o.label}</Text>
            <Muted>{o.detail}</Muted>
          </View>
        </TouchableOpacity>
      ))}
      <Btn label="Done" onPress={onClose} style={{ marginTop: 10 }} />
    </Sheet>
  );
}

/* ================= Athkar hub ================= */
export function AthkarHubV4() {
  const { s, go } = useApp();
  const [query, setQuery] = useState('');
  const [reminder, setReminder] = useState(false);
  const [hisnShownCount, setHisnShownCount] = useState(24);
  const results = searchAthkar(ATHKAR_SETS, query);
  const favourites = favouriteAthkar(ATHKAR_SETS, s.athkarFavourites ?? []);
  const hisn = searchHisn(query);
  const hisnShown = hisn.slice(0, query.trim() ? 48 : hisnShownCount);
  return (
    <Screen title="Athkar"
      context="Morning, evening and every moment — counted gently, place kept">
      <TextInput value={query} onChangeText={setQuery}
        placeholder="Search athkar, duas and Hisn categories…"
        placeholderTextColor="#9A9AA0" accessibilityLabel="Search athkar"
        style={[input, shadow]} />
      {!!query.trim() && (
        <>
          <SectionTitle>{results.length + hisn.length} result
            {results.length + hisn.length === 1 ? '' : 's'}</SectionTitle>
          {results.length + hisn.length === 0 && (
            <Card><P>No dhikr, dua or Hisn category matches “{query.trim()}”
              in the sample on this device yet. The full sourced corpus
              lands with the licensed import.</P></Card>
          )}
          {results.map((r) => (
            <View key={`${r.setId}-${r.index}`}
              style={[{ flexDirection: 'row', alignItems: 'center', gap: 8,
                backgroundColor: '#FFF', borderRadius: 16, padding: 14,
                marginVertical: 4 }, shadow]}>
              <TouchableOpacity accessibilityRole="button" style={{ flex: 1, paddingRight: 6 }}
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
        {ATHKAR_CATEGORIES.map((cat) => {
          const isFav = cat.id === 'favorites';
          const sampleItems = ATHKAR_SETS.find((x) => x.id === cat.id)?.items ?? [];
          const total = isFav ? favourites.length : cat.fullCount;
          const badge = isFav ? `${total} starred`
            : cat.id === 'awrad' ? '7 sections · licence pending'
            : sampleCountLabel(sampleItems.length, cat.fullCount);
          const done = Math.min(s.athkarDone[cat.id] || 0, sampleItems.length);
          return (
            <TouchableOpacity accessibilityRole="button" key={cat.id} accessibilityLabel={cat.title}
              onPress={() => go('AthkarCounter',
                { id: cat.id === 'awrad' ? 'awrad-book' : cat.id })}
              style={[{ width: '47%', backgroundColor: '#FFF', borderRadius: 20,
                padding: 16, margin: '1.5%', minHeight: 150 }, shadow]}>
              <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <Text style={{ fontSize: 26, color: BROWN, fontWeight: '800' }}>
                  {cat.glyph}
                </Text>
                <Badge label={badge} />
              </Row>
              <Text numberOfLines={2} style={{ fontSize: 16.5, lineHeight: 21,
                fontWeight: '800', color: '#111', marginTop: 8 }}>{cat.title}</Text>
              <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                fontSize: 19, lineHeight: 30, color: '#6E6E73',
                writingDirection: 'rtl', textAlign: 'left' }}>{cat.ar}</Text>
              <Muted numberOfLines={2}>
                {isFav
                  ? (total ? 'Tap to count your favorites'
                    : 'Star a dhikr to keep it here')
                  : cat.id === 'awrad'
                    ? `${cat.when} · text licence pending`
                    : `${cat.when} · ${sampleCountLabel(sampleItems.length, cat.fullCount)} on device`}
              </Muted>
              {!isFav && sampleItems.length > 0 && (
                <ProgressBar pct={(done / sampleItems.length) * 100} height={5} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      <Muted>Badges are sample-first: e.g. “10 of 24 sample” means 10
        sourced phrases are on this device from a 24-phrase set. The
        full licensed corpus is pending.</Muted>

      <Card>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Text style={{ fontSize: 24, color: BROWN, width: 40, textAlign: 'center' }}>◷</Text>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
              Daily reminder — {reminderLabel(s.prefs.v4AthkarReminder)}
            </Text>
            <Muted>A gentle nudge for the day’s athkar, at your chosen time.</Muted>
          </View>
          <Btn ghost label="Change" style={{ paddingHorizontal: 12,
            marginHorizontal: 0 }} onPress={() => setReminder(true)} />
        </Row>
      </Card>

      {/* Awrad book cover */}
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Daily Awrad book, 7 sections, text licence pending"
        onPress={() => go('AthkarCounter', { id: 'awrad-book' })}
        style={[{ backgroundColor: '#1B2A4A', borderRadius: 24, padding: 22,
          marginVertical: 10, borderWidth: 1.5, borderColor: '#C29A3B',
          alignItems: 'center' }, shadow]}>
        <Text style={{ fontSize: 34, color: '#E8C766' }}>❋</Text>
        <Text style={{ fontFamily: QURAN_FONT, fontSize: 30, lineHeight: 52,
          color: '#FFF', writingDirection: 'rtl' }}>الأوراد اليومية</Text>
        <Text style={{ fontSize: 21, fontWeight: '800', color: '#FFF' }}>Daily Awrad</Text>
        <Text style={{ color: '#C9D2E4', fontSize: 13.5, marginTop: 4 }}>
          7 sections · text licence pending
        </Text>
        <View style={{ backgroundColor: BROWN, borderRadius: 999,
          paddingHorizontal: 26, paddingVertical: 11, marginTop: 14 }}>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>Open</Text>
        </View>
      </TouchableOpacity>

      <SectionTitle>Hisn al-Muslim</SectionTitle>
      <Muted>Fortress of the Muslim — {HISN_CATEGORIES.length} category
        titles. {HISN_LICENCE_NOTE} Search above filters titles.</Muted>
      {hisnShown.map((c) => (
        <ListRow key={c.id} glyph={String(c.n)} label={c.title}
          value="Title only · licence pending"
          onPress={() => go('AthkarCounter', { id: c.id })} />
      ))}
      {hisnShown.length < hisn.length && (
        <Btn ghost label={`Show more Hisn categories (${hisnShown.length} of ${hisn.length} shown)`}
          onPress={() => setHisnShownCount((v) => v + 24)} />
      )}
      {!!query.trim() && hisn.length === 0 && (
        <Card><P>No Hisn category matches “{query.trim()}”.</P></Card>
      )}
      <ListRow glyph="✎" label="Personal duas & custom athkar" value="Private" route="Personal" />
      <ListRow glyph="❋" label="40 Rabbana Duas" value="Quranic" route="Rabbana" />
      <DailyReminderSheet visible={reminder} onClose={() => setReminder(false)} />
    </Screen>
  );
}

/* ================= Awrad book (cover → sections) ================= */
function AwradBook() {
  const { s, go } = useApp();
  const [open, setOpen] = useState(false);
  const [reminder, setReminder] = useState(false);
  return (
    <Screen title="Daily Awrad" context="7 sections · text licence pending — a book for the day">
      <View style={[{ backgroundColor: '#1B2A4A', borderRadius: 28, padding: 30,
        borderWidth: 2, borderColor: '#C29A3B', alignItems: 'center',
        marginVertical: 10 }, shadow]}>
        <Text style={{ fontSize: 44, color: '#E8C766' }}>❋</Text>
        <Text style={{ fontFamily: QURAN_FONT, fontSize: 38, lineHeight: 66,
          color: '#FFF', writingDirection: 'rtl', textAlign: 'center' }}>
          الأوراد اليومية
        </Text>
        <Text style={{ fontSize: 25, fontWeight: '800', color: '#FFF' }}>Daily Awrad</Text>
        <Text style={{ color: '#C9D2E4', fontSize: 14, marginTop: 6, textAlign: 'center' }}>
          7 sections · {AWRAD_LICENCE_NOTE}
        </Text>
        {!open && (
          <Btn label="Open" onPress={() => setOpen(true)}
            style={{ marginTop: 18, alignSelf: 'stretch', paddingVertical: 15 }} />
        )}
      </View>
      {open && (
        <>
          <SectionTitle>Sections</SectionTitle>
          {AWRAD_SECTIONS.map((sec) => (
            <TouchableOpacity accessibilityRole="button" key={sec.id}
              accessibilityLabel={`Section ${sec.n}, ${sec.title}, text licence pending`}
              onPress={() => go('AthkarCounter', { id: sec.id })}
              style={[{ flexDirection: 'row', alignItems: 'center',
                backgroundColor: '#FFF', borderRadius: 16, padding: 14,
                marginVertical: 4, minHeight: 64 }, shadow]}>
              <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800',
                width: 32, textAlign: 'center' }}>{sec.n}</Text>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
                  {sec.title}
                </Text>
                <Muted>{sec.detail} · title only · licence pending</Muted>
              </View>
              <Badge label="LICENCE PENDING" />
              <Text style={{ color: '#B9B9BE', fontSize: 19, marginLeft: 6 }}>›</Text>
            </TouchableOpacity>
          ))}
          <Card>
            <Row style={{ flexWrap: 'nowrap' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontWeight: '800', color: '#111' }}>
                  Daily reminder — {reminderLabel(s.prefs.v4AthkarReminder)}
                </Text>
                <Muted>Keep the awrad in the day, gently.</Muted>
              </View>
              <Btn ghost label="Change" style={{ paddingHorizontal: 12,
            marginHorizontal: 0 }} onPress={() => setReminder(true)} />
            </Row>
          </Card>
          <Btn ghost label="All athkar" onPress={() => go('Athkar')} />
        </>
      )}
      <DailyReminderSheet visible={reminder} onClose={() => setReminder(false)} />
    </Screen>
  );
}

/* ================= Athkar reader ================= */
type ResolvedSet = {
  id: string; title: string; when: string; items: ReaderItem[];
  fullCount: number | null; sampleNote: string | null;
  licenceOnly?: boolean;
};
function resolveSet(id: string, favourites: ReaderItem[]): ResolvedSet {
  const hisn = HISN_CATEGORIES.find((c) => c.id === id);
  if (hisn) return { id, title: hisn.title, when: `Hisn al-Muslim · category ${hisn.n}`,
    items: [], fullCount: null, licenceOnly: true,
    sampleNote: HISN_LICENCE_NOTE };
  const sec = AWRAD_SECTIONS.find((x) => x.id === id);
  if (sec) return { id, title: sec.title,
    when: `Daily Awrad · section ${sec.n} of 7`,
    items: [], fullCount: null, licenceOnly: true,
    sampleNote: AWRAD_LICENCE_NOTE };
  if (id === 'favorites') return { id, title: 'Favorites',
    when: 'Your starred athkar', items: favourites,
    fullCount: favourites.length, sampleNote: null };
  const cat = athkarCategory(id);
  const base = ATHKAR_SETS.find((x) => x.id === cat.id) ?? ATHKAR_SETS[0];
  return { id: cat.id, title: cat.title, when: cat.when, items: base.items,
    fullCount: cat.fullCount,
    sampleNote: cat.fullCount && cat.fullCount > base.items.length
      ? `${sampleCountLabel(base.items.length, cat.fullCount)} — ` +
        'sourced phrases on this device; full licensed corpus pending.'
      : null };
}

export function AthkarReaderV4({ params }: any) {
  const { s, update, go } = useApp();
  const id = String(params?.id ?? 'morning');
  const favourites = useMemo(
    () => favouriteAthkar(ATHKAR_SETS, s.athkarFavourites ?? []).map((f) => f.item),
    [s.athkarFavourites]);
  const set = resolveSet(id, favourites);
  const [i, setI] = useState(() =>
    Math.min(Math.max(0, params?.index ?? 0), Math.max(0, set.items.length - 1)));
  const [c, setC] = useState(0);
  const [done, setDone] = useState(false);
  const [playNote, setPlayNote] = useState(false);
  const [reminder, setReminder] = useState(false);

  if (id === 'awrad-book') return <AwradBook />;

  if (set.licenceOnly) {
    return (
      <Screen title={set.title} context={`${set.when} · licence pending`}>
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Badge label="LICENCE PENDING" />
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#111',
            marginTop: 12, textAlign: 'center' }}>{set.title}</Text>
          <Muted style={{ textAlign: 'center', paddingHorizontal: 12,
            marginTop: 8 }}>{set.sampleNote}</Muted>
          <Btn label="All athkar" onPress={() => go('Athkar')}
            style={{ marginTop: 14, alignSelf: 'stretch' }} />
        </Card>
      </Screen>
    );
  }
  if (set.items.length === 0) {
    return (
      <Screen title={set.title} context="Your starred athkar">
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Text style={{ fontSize: 40, color: '#C9C9CE', fontWeight: '800' }}>☆</Text>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#111', marginTop: 10 }}>
            Nothing starred yet
          </Text>
          <Muted style={{ textAlign: 'center', paddingHorizontal: 12 }}>
            Tap the star on any dhikr — in search or on its reader — and
            it will be kept in Favorites for quick counting.
          </Muted>
          <Btn label="Browse athkar" onPress={() => go('Athkar')}
            style={{ marginTop: 14, alignSelf: 'stretch' }} />
        </Card>
      </Screen>
    );
  }
  const item = set.items[Math.min(i, set.items.length - 1)];
  const prog = readerProgress(set.items, Math.min(i, set.items.length - 1), c);

  const tap = () => {
    if (done) return;
    bumpDaily(s, update, 'athkar');
    const next = readerTap(set.items, i, c);
    if (next.index !== i || next.finished) {
      update({ athkarDone: { ...s.athkarDone,
        [set.id]: Math.max(s.athkarDone[set.id] || 0, i + 1) } });
    }
    setI(next.index); setC(next.counted); setDone(next.finished);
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
          {!!set.sampleNote && <Muted style={{ textAlign: 'center' }}>{set.sampleNote}</Muted>}
        </Card>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Btn label="Back to Tools" onPress={() => go('Tools')}
            style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }} />
          <Btn ghost label="Repeat set"
            style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
            onPress={() => { setI(0); setC(0); setDone(false); }} />
          <Btn ghost label="All athkar" onPress={() => go('Athkar')}
            style={{ paddingHorizontal: 8, marginHorizontal: 0 }} />
        </Row>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Btn ghost label="⇪ Share"
            style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
            onPress={() => shareText(
              `MashaAllah — I completed ${set.title} today with Quran Tayiba. ` +
              'May Allah accept it from us all.')} />
          <Btn ghost label="◷ Daily reminder"
            style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
            onPress={() => setReminder(true)} />
        </Row>
        <DailyReminderSheet visible={reminder} onClose={() => setReminder(false)} />
      </Screen>
    );
  }
  return (
    <Screen title={set.title}
      context={`${set.when} · phrase ${i + 1} of ${set.items.length}` +
        (set.fullCount && set.fullCount > set.items.length
          ? ` · ${sampleCountLabel(set.items.length, set.fullCount)}` : '')}>
      {!!set.sampleNote && (
        <Card style={{ backgroundColor: '#FBF3DC', borderWidth: 1, borderColor: '#C29A3B' }}>
          <Muted>{set.sampleNote}</Muted>
        </Card>
      )}
      <Card style={{ backgroundColor: '#FDF6E0', borderWidth: 1, borderColor: '#C29A3B',
        paddingVertical: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <View style={{ flex: 1 }}><Ar onCream size={31}>{item.ar}</Ar></View>
          <StarButton item={item} />
        </View>
        <P style={{ color: '#4A4232', marginTop: 10 }}>{item.tr}</P>
        <Muted>Source: {item.src} · star to keep in Favorites</Muted>
        <Row style={{ marginTop: 8 }}>
          <Btn ghost label="⇪ Share phrase"
            onPress={() => shareText(athkarShareText(set.title, item))} />
          <Btn ghost label="▶ Play verses (sample)"
            onPress={() => setPlayNote(!playNote)} />
        </Row>
        {playNote && (
          <Muted>Play verses is a labelled sample in this preview:
            licensed recitation audio will play here in the native app —
            nothing is playing now.</Muted>
        )}
      </Card>

      <View style={{ alignItems: 'center', marginVertical: 14 }}>
        <TouchableOpacity accessibilityRole="button" onPress={tap}
          accessibilityLabel={`Count, ${Math.max(0, item.count - c)} remaining`}
          style={[{ width: 168, height: 168, borderRadius: 84, backgroundColor: BROWN,
            alignItems: 'center', justifyContent: 'center' }, shadow]}>
          <Text style={{ color: '#FFF', fontSize: 58, lineHeight: 64, fontWeight: '800' }}>
            {Math.max(0, item.count - c)}
          </Text>
          <Text style={{ color: '#F3E2C2', fontSize: 13, fontWeight: '700' }}>
            tap to count · of {item.count}
          </Text>
        </TouchableOpacity>
      </View>
      <Row style={{ justifyContent: 'center', flexWrap: 'nowrap' }}>
        <Btn ghost label="‹ Prev" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => { setI(Math.max(0, i - 1)); setC(0); }} />
        <Btn ghost label="Restart set" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => { setI(0); setC(0); }} />
        <Btn ghost label="Skip phrase ›" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => {
            if (i >= set.items.length - 1) setDone(true);
            else { setI(i + 1); setC(0); }
          }} />
      </Row>
      <Btn ghost label="All athkar" onPress={() => go('Athkar')} />

      {/* Bottom progress */}
      <Card>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <Text style={{ fontWeight: '800', color: '#111' }}>
            {Math.floor(prog.pct)}% complete
          </Text>
          <Muted>{prog.done} of {prog.total} counts · {prog.remaining} remaining</Muted>
        </Row>
        <ProgressBar pct={prog.pct} height={8} />
      </Card>
    </Screen>
  );
}

/* ================= Khatmah details ================= */
export function KhatmahDetailsV4() {
  const { s, update, go } = useApp();
  const k = s.khatmah;
  const [wheel, setWheel] = useState(false);
  const [wheelPage, setWheelPage] = useState(1);
  const [restartConfirm, setRestartConfirm] = useState(false);
  if (!k) return null;
  const per = khatmahPerDay(k.days);
  const pct = khatmahPct(k.currentPage);
  const list = dailyWirdList(k);
  const current = list.find((w) => w.state === 'current');
  const todayEnd = current?.to ?? Math.min(604, k.currentPage + per - 1);
  const previous = [...list].reverse().find((w) => w.canMarkPrevious);
  const setPage = (page: number) => update({
    khatmah: { ...k, currentPage: page },
    mushafPositions: { ...s.mushafPositions, [s.editionId]: page },
  });
  const openReader = (page: number) => {
    update({ mushafPositions: { ...s.mushafPositions, [s.editionId]: page } });
    go('Quran');
  };
  return (
    <Screen title="Khatmah"
      context={`${k.days} days${k.special !== 'None' ? ` · ${k.special}` : ''} · reminder ${k.reminder}${k.continuous ? ' · continuous' : ''}`}>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Ring pct={pct} size={150} label={`page ${k.currentPage} of 604`} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: '#111', marginTop: 14 }}>
          {Math.floor(pct)}% · Today's wird: pages {k.currentPage}–{todayEnd}
        </Text>
        <Muted>About {per} pages today · missed days extend, never escalate</Muted>
        <ProgressBar pct={pct} height={8} />
      </Card>
      <Btn label={`Resume reading · page ${k.currentPage}`}
        style={{ alignSelf: 'stretch', paddingVertical: 15 }}
        onPress={() => openReader(k.currentPage)} />
      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn ghost label="Mark done" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => setPage(markWirdDonePage(k.currentPage, todayEnd))} />
        <Btn ghost label="Add pages" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => { setWheelPage(k.currentPage); setWheel(true); }} />
        <Btn ghost label="Restart" style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => setRestartConfirm(true)} />
      </Row>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn ghost label="+1 page"
          style={{ flex: 1, paddingHorizontal: 4, marginHorizontal: 0 }}
          onPress={() => setPage(Math.min(604, k.currentPage + 1))} />
        <Btn ghost label="+5 pages"
          style={{ flex: 1, paddingHorizontal: 4, marginHorizontal: 0 }}
          onPress={() => setPage(Math.min(604, k.currentPage + 5))} />
        <Btn ghost label="New khatmah"
          style={{ flex: 1, paddingHorizontal: 4, marginHorizontal: 0 }}
          onPress={() => go('KhatmahCreate')} />
        <Btn ghost label="End"
          style={{ flex: 1, paddingHorizontal: 4, marginHorizontal: 0 }}
          onPress={() => update({ khatmah: null })} />
      </Row>
      {!!previous && (
        <Card>
          <Text style={{ fontWeight: '800', color: '#111' }}>
            Previous wird waiting — pages {previous.from}–{previous.to}
          </Text>
          <Muted>Read it already? Mark the previous wird done and the
            plan catches up mercifully.</Muted>
          <Btn ghost label="Mark previous wird done"
            onPress={() => setPage(markWirdDonePage(k.currentPage, previous.to))} />
        </Card>
      )}

      <SectionTitle>Daily wird</SectionTitle>
      <Muted>Each wird with its date, from your plan. A missed day
        extends the journey — the current wird simply waits.</Muted>
      {list.map((w) => {
        const label = new Date(`${w.dateKey}T12:00:00`)
          .toLocaleDateString(undefined,
            { weekday: 'short', day: 'numeric', month: 'short' });
        const stateText = w.state === 'done' ? 'Done'
          : w.state === 'current' ? 'Current wird' : 'Upcoming';
        return (
          <View key={w.n}
            style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8,
              alignItems: 'center', backgroundColor: '#FFF',
              borderRadius: 16, padding: 14, marginVertical: 4,
              minHeight: 60,
              borderWidth: w.state === 'current' ? 2 : 0, borderColor: BROWN,
              opacity: w.state === 'done' ? 0.62 : 1 }, shadow]}>
            <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800',
              width: 30, textAlign: 'center' }}>
              {w.state === 'done' ? '✓' : w.state === 'current' ? '●' : '○'}
            </Text>
            <View style={{ flex: 1, minWidth: 140, paddingRight: 8 }}>
              <Text numberOfLines={1} style={{ fontWeight: '800',
                fontSize: 15.5, color: '#111' }}>
                Wird {w.n}{w.isToday ? ' · Today' : ''}
              </Text>
              <Muted>{label} · pages {w.from}–{w.to} · {stateText}</Muted>
            </View>
            {w.state === 'current' && (
              <Btn ghost label="Read ›" onPress={() => openReader(w.from)} />
            )}
            {w.canMarkPrevious && (
              <Btn ghost label="Mark previous done"
                style={{ paddingHorizontal: 12, marginHorizontal: 0 }}
                onPress={() => setPage(markWirdDonePage(k.currentPage, w.to))} />
            )}
          </View>
        );
      })}
      {k.currentPage >= 604 && (
        <Card style={{ alignItems: 'center' }}>
          <Badge label="KHATMAH COMPLETE" />
          <P style={{ textAlign: 'center', marginTop: 8 }}>
            Dua al-khatm and {k.continuous
              ? 'your next khatmah begins' : 'a new beginning'} await.
          </P>
        </Card>
      )}

      {/* Add pages — read-up-to wheel */}
      <Sheet visible={wheel} onClose={() => setWheel(false)}>
        <SheetTitle>Add pages — read up to</SheetTitle>
        <Muted>Scroll the wheel to the last page you have read. The plan
          only moves forward.</Muted>
        <ScrollView style={{ maxHeight: 280, marginVertical: 10 }}
          showsVerticalScrollIndicator={false}>
          {readUpToOptions(k.currentPage, 120).map((p) => (
            <TouchableOpacity accessibilityRole="button" key={p} accessibilityLabel={`Read up to page ${p}`}
              accessibilityState={{ selected: wheelPage === p }}
              onPress={() => setWheelPage(p)}
              style={{ alignItems: 'center', justifyContent: 'center',
                minHeight: 44, paddingVertical: 10, borderRadius: 14,
                marginVertical: 4,
                backgroundColor: wheelPage === p ? '#FBF3DC' : 'transparent',
                borderWidth: wheelPage === p ? 1.5 : 0, borderColor: '#C29A3B' }}>
              <Text style={{ fontSize: wheelPage === p ? 24 : 17,
                fontWeight: '800', color: wheelPage === p ? BROWN : '#6E6E73' }}>
                Page {p}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <Btn label={`Mark read up to page ${wheelPage}`}
          onPress={() => { setPage(applyReadUpTo(k.currentPage, wheelPage)); setWheel(false); }} />
        <Btn ghost label="Cancel" onPress={() => setWheel(false)} />
      </Sheet>

      {/* Restart confirm */}
      <Sheet visible={restartConfirm} onClose={() => setRestartConfirm(false)}>
        <SheetTitle>Restart this khatmah?</SheetTitle>
        <Muted>Progress returns to page {k.startPage}. Your reading
          history and bookmarks are untouched — restarting is a fresh
          intention, never a punishment.</Muted>
        <Btn label="Yes, restart" style={{ marginTop: 12 }}
          onPress={() => { setPage(k.startPage); setRestartConfirm(false); }} />
        <Btn ghost label="Keep my progress" onPress={() => setRestartConfirm(false)} />
      </Sheet>
    </Screen>
  );
}

/* ================= Qibla & Mosques ================= */
export function QiblaV4() {
  const { s, update, go } = useApp();
  const cityInfo = prayerCity(s.location);
  const city = cityInfo.name;
  const bearing = qiblaBearing4(cityInfo.lat, cityInfo.lon);
  const distanceKm = distanceToKaabaKm(cityInfo.lat, cityInfo.lon);
  const named = MOSQUES[city] ?? [];
  const pins = useMemo(() => sampleMosquePins(24), []);
  const [zoom, setZoom] = useState(1);
  const [globe, setGlobe] = useState(false);
  const [selected, setSelected] = useState<{ name: string; dist: string } | null>(null);
  const [note, setNote] = useState('');
  const place = (x: number, y: number) => ({
    left: `${Math.min(96, Math.max(4, 50 + (x - 50) * zoom))}%` as any,
    top: `${Math.min(92, Math.max(8, 50 + (y - 50) * zoom))}%` as any,
  });
  return (
    <Screen title="Qibla & Mosques"
      context={`${city} · qibla ${bearing.toFixed(1)}° (${compassPoint(bearing)}) · ${Math.round(distanceKm).toLocaleString()} km to Makkah`}>
      <SectionTitle>Location</SectionTitle>
      <Row>
        {PRAYER_CITIES.map((c) => (
          <Chip key={c.name} label={c.name} selected={city === c.name}
            onPress={() => update({ location: c.name })} />
        ))}
        <Chip label="Use my location"
          onPress={() => setNote('Location permission is a native-app surface; preview uses the picked city.')} />
      </Row>
      {!!note && <Muted>{note}</Muted>}
      <Row>
        <Chip label="Satellite map (sample)" selected={!globe}
          onPress={() => setGlobe(false)} />
        <Chip label="◎ Globe" selected={globe} onPress={() => setGlobe(true)} />
        <Chip label="− Zoom" onPress={() => setZoom(Math.max(1, zoom - 0.5))} />
        <Chip label="+ Zoom" onPress={() => setZoom(Math.min(3, zoom + 0.5))} />
      </Row>

      {globe ? (
        <View style={[{ height: 300, borderRadius: 20, overflow: 'hidden',
          backgroundColor: '#10233F', marginVertical: 10, alignItems: 'center',
          justifyContent: 'center' }, shadow]}>
          <View style={{ width: 240, height: 240, borderRadius: 120,
            backgroundColor: '#1D4E5F', borderWidth: 2, borderColor: '#7FB3C8',
            overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            {[0.25, 0.5, 0.75].map((f) => (
              <View key={f} style={{ position: 'absolute', left: 0, right: 0,
                top: `${f * 100}%`, height: 1,
                backgroundColor: 'rgba(255,255,255,0.35)' }} />
            ))}
            {[0.25, 0.5, 0.75].map((f) => (
              <View key={f} style={{ position: 'absolute', top: 0, bottom: 0,
                left: `${f * 100}%`, width: 1,
                backgroundColor: 'rgba(255,255,255,0.35)' }} />
            ))}
            <View style={{ position: 'absolute', left: '62%', top: '38%',
              width: 16, height: 16, borderRadius: 4, backgroundColor: '#111',
              borderWidth: 2, borderColor: '#E8C766' }} />
            <View style={{ position: 'absolute', left: '78%', top: '30%',
              width: 14, height: 14, borderRadius: 7, backgroundColor: '#2E7CF6',
              borderWidth: 3, borderColor: '#FFF' }} />
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13,
              textAlign: 'center', paddingHorizontal: 24 }}>
              {city} → Makkah{'\n'}{bearing.toFixed(1)}° · {Math.round(distanceKm).toLocaleString()} km
            </Text>
          </View>
          <Text style={{ color: '#C9D2E4', fontSize: 11.5, marginTop: 8 }}>
            Globe placeholder (sample) — great-circle bearing from {city}
          </Text>
        </View>
      ) : (
        <View style={[{ height: 300, borderRadius: 20, overflow: 'hidden',
          backgroundColor: '#2E3B2A', marginVertical: 10 }, shadow]}>
          {[...Array(6)].map((_, i) => (
            <View key={`h${i}`} style={{ position: 'absolute', left: 0, right: 0,
              top: 24 + i * 46 * zoom, height: 7,
              backgroundColor: 'rgba(214,198,160,0.55)' }} />
          ))}
          {[...Array(5)].map((_, i) => (
            <View key={`v${i}`} style={{ position: 'absolute', top: 0, bottom: 0,
              left: 30 + i * 82 * zoom, width: 7,
              backgroundColor: 'rgba(214,198,160,0.45)' }} />
          ))}
          <View style={{ position: 'absolute', left: '14%', top: '10%',
            width: 90 * zoom, height: 58 * zoom, borderRadius: 12,
            backgroundColor: 'rgba(70,110,70,0.8)' }} />
          <View style={{ position: 'absolute', right: '8%', bottom: '12%',
            width: 110 * zoom, height: 66 * zoom, borderRadius: 12,
            backgroundColor: 'rgba(120,96,64,0.75)' }} />
          <View style={{ position: 'absolute', left: '50%', top: '50%',
            marginLeft: -9, marginTop: -9, width: 18, height: 18,
            borderRadius: 9, backgroundColor: '#2E7CF6', borderWidth: 3,
            borderColor: '#FFF' }} />
          {pins.map((p) => (
            <TouchableOpacity key={p.id} accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${p.distKm} km, sample`}
              onPress={() => setSelected({ name: p.name, dist: `${p.distKm} km (sample)` })}
              style={{ position: 'absolute', ...place(p.x, p.y),
                marginLeft: -22, marginTop: -22, width: 44, height: 44,
                alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 22, height: 22, borderRadius: 11,
                backgroundColor: 'rgba(138,90,18,0.85)',
                alignItems: 'center', justifyContent: 'center',
                borderWidth: 1.5, borderColor: '#FFF' }}>
                <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '800' }}>☾</Text>
              </View>
            </TouchableOpacity>
          ))}
          {named.map((m) => (
            <TouchableOpacity key={m.name} accessibilityRole="button"
              accessibilityLabel={`${m.name}, ${m.dist}`}
              onPress={() => setSelected({ name: m.name, dist: m.dist })}
              style={{ position: 'absolute', ...place(m.x, m.y),
                marginLeft: -22, marginTop: -22, width: 44, height: 44,
                alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 30, height: 30, borderRadius: 15,
                backgroundColor: BROWN, alignItems: 'center',
                justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' }}>
                <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '800' }}>☾</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={{ position: 'absolute', top: 10, left: 10,
            backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999,
            paddingHorizontal: 12, paddingVertical: 5 }}>
            <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '800', color: '#111' }}>
              SATELLITE (SAMPLE) · {city.toUpperCase()} · {SAMPLE_NEARBY_COUNT} nearby (sample)
            </Text>
          </View>
          <View style={{ position: 'absolute', bottom: 10, right: 10,
            backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999,
            paddingHorizontal: 12, paddingVertical: 5 }}>
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#111' }}>
              Zoom {zoom.toFixed(1)}×
            </Text>
          </View>
        </View>
      )}
      <Muted>Satellite-style placeholder with sample mosque pins — no live
        map, no live nearby claim. “{SAMPLE_NEARBY_COUNT} nearby” is a
        sample figure. {OSM_ATTRIBUTION}</Muted>

      {!!selected && (
        <Card>
          <Row style={{ flexWrap: 'nowrap' }}>
            <Text style={{ fontSize: 26, color: BROWN, width: 42, textAlign: 'center' }}>☾</Text>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>
                {selected.name}
              </Text>
              <Muted>{selected.dist} · qibla from {city} {bearing.toFixed(1)}°
                ({compassPoint(bearing)})</Muted>
            </View>
            <Badge label="SAMPLE" />
          </Row>
          <Row style={{ flexWrap: 'nowrap' }}>
            <Btn label="Directions"
              style={{ flex: 1, paddingHorizontal: 6, marginHorizontal: 0 }}
              onPress={() => setNote(mosqueDirectionsNote(selected.name))} />
            <Btn ghost label="⇪ Share"
              style={{ flex: 1, paddingHorizontal: 6, marginHorizontal: 0 }}
              onPress={() => shareText(
                `${selected.name} — ${selected.dist} (sample place shared from Quran Tayiba preview)`)} />
            <Btn ghost label="Close" onPress={() => setSelected(null)}
              style={{ paddingHorizontal: 10, marginHorizontal: 0 }} />
          </Row>
        </Card>
      )}

      <SectionTitle>Nearby mosques</SectionTitle>
      {named.length === 0 && (
        <Muted>No named preview mosques for {city} yet — sample pins above
          stand in, and the map picker searches sample categories.</Muted>
      )}
      {named.map((m) => (
        <ListRow key={m.name} glyph="☾" label={m.name} value={m.dist}
          onPress={() => setSelected({ name: m.name, dist: m.dist })} />
      ))}
      <Btn label="⌖ Open map picker — mosques, schools, halal, shops"
        onPress={() => go('MapPicker')} style={{ marginTop: 10 }} />

      <SectionTitle>Compass</SectionTitle>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <View style={{ width: 190, height: 190, borderRadius: 95, borderWidth: 2,
          borderColor: '#C29A3B', backgroundColor: '#FBF3DC', alignItems: 'center',
          justifyContent: 'center' }}>
          <Text style={{ position: 'absolute', top: 8, fontWeight: '800', color: BROWN }}>N</Text>
          <View style={{ width: 4, height: 150, alignItems: 'center',
            transform: [{ rotate: `${bearing}deg` }] }}>
            <View style={{ width: 0, height: 0, borderLeftWidth: 11,
              borderRightWidth: 11, borderBottomWidth: 30,
              borderLeftColor: 'transparent', borderRightColor: 'transparent',
              borderBottomColor: BROWN }} />
            <View style={{ width: 4, flex: 1, backgroundColor: BROWN }} />
          </View>
          <View style={{ position: 'absolute', width: 44, height: 44,
            borderRadius: 8, backgroundColor: '#111', alignItems: 'center',
            justifyContent: 'center', borderWidth: 2, borderColor: '#C29A3B' }}>
            <Text style={{ color: '#E8C766', fontSize: 10, fontWeight: '800' }}>QIBLA</Text>
          </View>
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#111', marginTop: 14 }}>
          {bearing.toFixed(1)}° · {compassPoint(bearing)}
        </Text>
        <Muted>{Math.round(distanceKm).toLocaleString()} km to Makkah from {city}.
          Calibrate away from metal; live compass is a native surface.</Muted>
      </Card>
    </Screen>
  );
}

/* ================= Statistics + More Insights ================= */
const METRICS: { id: StatMetric; label: string; unit: string }[] = [
  { id: 'reading', label: 'Reading', unit: 'pages' },
  { id: 'athkar', label: 'Athkar', unit: 'counts' },
  { id: 'misbaha', label: 'Misbaha', unit: 'counts' },
];
export function StatisticsV4({ back }: { back?: () => void }) {
  const { s, go, setPref } = useApp();
  const [metric, setMetric] = useState<StatMetric>('reading');
  const [period, setPeriod] = useState<StatPeriod>('week');
  const stats = periodStats(s.readingLog ?? {}, s.dailyCounts ?? {}, period);
  const log = prefJson<{ dhikr: string; count: number; at: string }[]>(
    s, 'v3MisbahaLog', []);
  const perDhikr = prefJson<Record<string, number>>(s, 'v3PerDhikr', {});
  const customDhikr = prefJson<{ id: string; name: string }[]>(
    s, 'v3CustomTasbehas', []);
  const insights = moreInsights(s.readingLog ?? {}, s.dailyCounts ?? {},
    log.map((x) => new Date(x.at).getHours()).filter((h) => !Number.isNaN(h)));
  const max = Math.max(1, ...stats.buckets.map((b) => b[metric]));
  const top = Object.entries(perDhikr).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const prayed = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    .filter((p) => s.prayed?.[p]).length;
  const smartOn = !!s.prefs.v4SmartReminder;
  const insightRow = (glyph: string, label: string, value: string) => (
    <View key={label} style={[{ flexDirection: 'row', alignItems: 'center',
      backgroundColor: '#FFF', borderRadius: 16, padding: 14,
      marginVertical: 4, minHeight: 58 }, shadow]}>
      <Text style={{ color: BROWN, fontSize: 19, fontWeight: '800', width: 34,
        textAlign: 'center' }}>{glyph}</Text>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={{ fontWeight: '800', color: '#111', fontSize: 15 }}>{label}</Text>
        <Muted>{value}</Muted>
      </View>
    </View>
  );
  return (
    <Screen title="Statistics"
      context="Reading, athkar and misbaha — honest, private, descriptive">
      {!!back && <Btn ghost label="‹ Misbaha" onPress={back}
        style={{ alignSelf: 'flex-start' }} />}
      <Row>
        {METRICS.map((m) => (
          <Chip key={m.id} label={m.label} selected={metric === m.id}
            onPress={() => setMetric(m.id)} />
        ))}
      </Row>
      <Row>
        {(['week', 'month', 'year'] as StatPeriod[]).map((p) => (
          <Chip key={p} label={p[0].toUpperCase() + p.slice(1)}
            selected={period === p} onPress={() => setPeriod(p)} />
        ))}
      </Row>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end',
          justifyContent: 'space-between', height: 120 }}>
          {stats.buckets.map((b, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 10.5, fontWeight: '800', color: BROWN }}>
                {b[metric] || ''}
              </Text>
              <View style={{ width: period === 'year' ? 16 : 22, borderRadius: 6,
                marginTop: 3, height: Math.max(4, (b[metric] / max) * 78),
                backgroundColor: b[metric] ? BROWN : '#E6E6EA' }} />
              <Text style={{ fontSize: 11, color: '#6E6E73', marginTop: 5 }}>
                {b.label}
              </Text>
            </View>
          ))}
        </View>
        <Muted>{stats.anyRecorded
          ? `${period === 'week' ? 'This week' : period === 'month' ? 'Last 30 days' : 'Last 12 months'}: ` +
            `${stats.totals.reading} pages read · ${stats.totals.athkar} athkar counts · ` +
            `${stats.totals.misbaha} misbaha counts · ${stats.activeDays} active days.`
          : 'Nothing recorded in this period yet — open the Mushaf, count ' +
            'athkar or use the misbaha and it will be described here, from ' +
            'this device only.'}</Muted>
      </Card>
      <Row style={{ flexWrap: 'nowrap' }}>
        {METRICS.map((m) => (
          <Card key={m.id} style={{ flex: 1, alignItems: 'center',
            marginHorizontal: 3, paddingHorizontal: 8 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#111' }}>
              {stats.totals[m.id].toLocaleString()}
            </Text>
            <Muted>{m.label} {m.unit}</Muted>
          </Card>
        ))}
      </Row>

      <SectionTitle>More Insights</SectionTitle>
      {insightRow('✦', 'Your shine day',
        insights.shineDay
          ? `${new Date(`${insights.shineDay.dateKey}T12:00:00`)
              .toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} — ` +
            `${insights.shineDay.reading} pages · ${insights.shineDay.athkar} athkar · ` +
            `${insights.shineDay.misbaha} misbaha. A day to be grateful for.`
          : 'No recorded day yet — your brightest recent day will shine here.')}
      {insightRow('◎', 'Consistency',
        `${insights.consistencyPct}% of the last 14 days had some ` +
        `remembrance (${insights.activeDays14} of 14). Quiet days take nothing away.`)}
      {insightRow(insights.trendPct >= 0 ? '↗' : '↘', 'Trend',
        insights.priorWeek === 0 && insights.thisWeek === 0
          ? 'Not enough recorded yet to describe a trend.'
          : `${insights.trendPct >= 0 ? '+' : ''}${insights.trendPct}% versus ` +
            `the week before (${insights.thisWeek} vs ${insights.priorWeek} ` +
            'pages + counts). Descriptive only — never a judgement.')}
      {insightRow('◷', 'Preferred time', insights.preferredTime)}
      <Card>
        <Text style={{ fontWeight: '800', color: '#111' }}>Last 14 days</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end',
          justifyContent: 'space-between', height: 76, marginTop: 8 }}>
          {insights.last14.map((d) => {
            const total = d.reading + d.athkar + d.misbaha;
            const peak = Math.max(1, ...insights.last14.map(
              (x) => x.reading + x.athkar + x.misbaha));
            return (
              <View key={d.dateKey} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ width: 13, borderRadius: 5,
                  height: Math.max(4, (total / peak) * 52),
                  backgroundColor: total ? BROWN : '#E6E6EA' }} />
                <Text style={{ fontSize: 9.5, color: '#6E6E73', marginTop: 4 }}>
                  {new Date(`${d.dateKey}T12:00:00`)
                    .toLocaleDateString(undefined, { weekday: 'narrow' })}
                </Text>
              </View>
            );
          })}
        </View>
        <Muted>Pages + athkar + misbaha counts per day, oldest to today.</Muted>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', color: '#111' }}>Weekly report</Text>
        <P style={{ marginTop: 4 }}>{insights.weeklyReport}</P>
        <Btn ghost label="⇪ Share weekly report"
          onPress={() => shareText(`${insights.weeklyReport}\n— Quran Tayiba`)} />
      </Card>

      <SectionTitle>Smart Reminder</SectionTitle>
      <Card>
        <Row style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={{ fontWeight: '800', color: '#111' }}>Smart Reminder</Text>
            <Muted>{smartReminderSuggestion(insights, smartOn)}</Muted>
          </View>
          <Switch value={smartOn} accessibilityLabel="Smart Reminder"
            onValueChange={(v) => setPref('v4SmartReminder', v)}
            trackColor={{ true: BROWN, false: '#D8D8DC' }} />
        </Row>
        {[
          ['v4SmartAthkar', 'Athkar nudges', 'Morning/evening sets when due'],
          ['v4SmartReading', 'Reading nudges', 'Your wird portion, mercifully worded'],
          ['v4SmartMisbaha', 'Misbaha nudges', 'A little dhikr in your usual time'],
        ].map(([key, label, detail]) => (
          <Row key={key} style={{ flexWrap: 'nowrap', alignItems: 'center',
            marginTop: 8, opacity: smartOn ? 1 : 0.5 }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontWeight: '600', color: '#111' }}>{label}</Text>
              <Muted>{detail}</Muted>
            </View>
            <Switch value={!!s.prefs[key]} disabled={!smartOn}
              accessibilityLabel={label}
              onValueChange={(v) => setPref(key, v)}
              trackColor={{ true: BROWN, false: '#D8D8DC' }} />
          </Row>
        ))}
        <Muted style={{ marginTop: 10 }}>{SMART_REMINDER_PRIVACY}</Muted>
        <Muted>Preferences saved on this device; notification delivery is
          a native-app surface.</Muted>
      </Card>

      <SectionTitle>Top dhikr</SectionTitle>
      {top.length === 0
        ? <Card><P>No per-dhikr counts yet — count on the Misbaha and your
            most-remembered phrases will appear here.</P></Card>
        : top.map(([id, n], i) => (
          <Card key={id}>
            <Row style={{ flexWrap: 'nowrap' }}>
              <Text style={{ width: 34, fontWeight: '800', color: BROWN }}>{i + 1}</Text>
              <Text style={{ flex: 1, fontWeight: '700', color: '#111' }}>
                {DHIKR_DEFAULTS.find((d) => d.id === id)?.tr
                  ?? customDhikr.find((c) => c.id === id)?.name ?? id}
              </Text>
              <Text style={{ fontWeight: '800', color: '#111' }}>{n.toLocaleString()}</Text>
            </Row>
            <ProgressBar pct={(n / Math.max(1, top[0][1])) * 100} height={5} />
          </Card>
        ))}
      <SectionTitle>Recent sessions</SectionTitle>
      {log.length === 0
        ? <Card><P>No finished sessions yet. Resetting or switching dhikr
            saves the session here.</P></Card>
        : log.slice(0, 8).map((x, i) => (
          <ListRow key={i} glyph="◉" label={`${x.dhikr} — ${x.count.toLocaleString()}`}
            value={new Date(x.at).toLocaleDateString(undefined,
              { day: 'numeric', month: 'short' })} />
        ))}
      <SectionTitle>Today</SectionTitle>
      <Card>
        <P>Prayers marked today: {prayed} of 5 · Last read {s.lastRead} ·
          lifetime dhikr {s.misbaha.toLocaleString()} ·
          istighfar {s.istighfar.toLocaleString()}.</P>
        <Row>
          <Btn ghost label="Today's wird"
            onPress={() => { setPref('v3Open', 'wird'); go('Misbaha'); }} />
          <Btn ghost label="Progress & badges" onPress={() => go('ProgressLevels')} />
          <Btn ghost label="Open tracker" onPress={() => go('Tracker')} />
        </Row>
      </Card>
    </Screen>
  );
}

/* ================= Explore grid ================= */
export function ToolsExploreV4() {
  const { go, setPref } = useApp();
  return (
    <>
      <SectionTitle>Explore</SectionTitle>
      <CoreGrid>
        {EXPLORE_V4.map((e) => (
          <Tile key={e.label} glyph={e.glyph} label={e.label} detail={e.detail}
            onPress={() => {
              if (e.door) setPref('v3Open', e.door);
              go(e.route, e.params);
            }} />
        ))}
      </CoreGrid>
    </>
  );
}

/* ================= Misbaha completion share sheet =================
 * Generic encouragement only: no personal contacts are read, named
 * or suggested, and no score is shared. */
export function MisbahaShareSheet({ visible, onClose, dhikrName, goal }: any) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Text style={{ fontSize: 44, color: BROWN }}>♛</Text>
        <SheetTitle>MashaAllah — daily goal complete</SheetTitle>
        <Muted style={{ textAlign: 'center' }}>
          {goal ? `You reached ${Number(goal).toLocaleString()} counts today. ` : ''}
          May Allah accept it. Your counts stay private — share only the
          encouragement, never a score. No contacts are suggested.
        </Muted>
      </View>
      {MISBAHA_SHARE_OPTIONS.map((o) => (
        <TouchableOpacity accessibilityRole="button" key={o.id} accessibilityLabel={o.label}
          onPress={() => {
            if (o.id !== 'not-now') shareText(misbahaShareFor(o.id, dhikrName));
            onClose();
          }}
          style={{ minHeight: 58, borderRadius: 16, padding: 14,
            marginVertical: 4, backgroundColor: '#F2F2F4' }}>
          <Text style={{ fontWeight: '800', color: '#111', fontSize: 15.5 }}>
            {o.id === 'not-now' ? o.label : `⇪ ${o.label}`}
          </Text>
          <Muted>{o.detail}</Muted>
        </TouchableOpacity>
      ))}
      <Btn ghost label="Continue counting" onPress={onClose} />
    </Sheet>
  );
}
