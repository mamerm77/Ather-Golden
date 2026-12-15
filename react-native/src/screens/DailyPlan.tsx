import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Badge, SectionTitle, ListRow,
  ProgressBar, Ring, BROWN,
} from '../components/ui';
import { ATHKAR_SETS } from '../data/golden';
import { SURAHS } from '../data/surahs';
import { khatmahBar } from '../data/batchLogic';
import { hifzToday, prayerCity } from '../data/imuslim360';
import { useApp } from '../store/AppContext';

/**
 * iMuslim360-style daily doors, original layout/wording: morning +
 * evening azkar in one place, and one daily-progress screen joining
 * the hifz plan (Memorise passages) with the khatmah plan (daily
 * wird). The two cards are shared by Dashboard and Tools so both
 * surfaces open the same real screens — no duplicate state.
 */
const shadow = {
  shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2,
} as const;

const setProgress = (done: Record<string, number>, id: string) => {
  const set = ATHKAR_SETS.find((x) => x.id === id);
  const total = set?.items.length ?? 0;
  const got = Math.min(done[id] || 0, total);
  return { set, total, got, pct: total ? (got / total) * 100 : 0 };
};

/** Morning + evening azkar, one card, each half its own door. */
export function AzkarOnePlaceCard({ dueId }: { dueId?: string | null }) {
  const { s, go } = useApp();
  const halves = ['morning', 'evening'].map((id) => ({
    id, ...setProgress(s.athkarDone, id),
  }));
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
          Morning &amp; evening azkar
        </Text>
        <Badge label="ONE PLACE" />
      </Row>
      <View style={{ flexDirection: 'row', marginHorizontal: -4, marginTop: 8 }}>
        {halves.map(({ id, set, total, got, pct }) => (
          <TouchableOpacity key={id}
            accessibilityLabel={`${set?.title ?? id}, ${got} of ${total} phrases done${dueId === id ? ', due now' : ''}`}
            onPress={() => go('AthkarCounter', { id })}
            style={[{ flex: 1, borderRadius: 16, padding: 14, margin: 4,
              backgroundColor: dueId === id ? '#FBF3DC' : '#F7F7F9',
              borderWidth: dueId === id ? 1.5 : 0,
              borderColor: '#C29A3B' }, shadow]}>
            <Text style={{ fontSize: 24, color: BROWN, fontWeight: '800' }}>
              {set?.glyph}
            </Text>
            <Text style={{ fontSize: 15.5, fontWeight: '800', color: '#111',
              marginTop: 4 }}>
              {id === 'morning' ? 'Morning' : 'Evening'}
              {dueId === id ? ' · due' : ''}
            </Text>
            <Muted>{set?.when} · {got}/{total} phrases</Muted>
            <ProgressBar pct={pct} height={5} />
          </TouchableOpacity>
        ))}
      </View>
      <Btn ghost label="All athkar sets" onPress={() => go('Athkar')} />
    </Card>
  );
}

/** Hifz + khatmah daily progress summary card → DailyPlan screen. */
export function HifzKhatmahCard() {
  const { s, go } = useApp();
  const hifz = hifzToday(s.memo ?? []);
  const bar = khatmahBar(s.khatmah);
  return (
    <TouchableOpacity accessibilityLabel="Today's plan — hifz and khatmah daily progress"
      onPress={() => go('DailyPlan')}>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
            Today&apos;s plan
          </Text>
          <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>
        </Row>
        <Muted>
          Hifz: {hifz.total === 0
            ? 'no passages yet — start a plan'
            : `${hifz.due} due · ${hifz.reviewedToday} reviewed today · ${hifz.memorised} memorised`}
        </Muted>
        <ProgressBar pct={hifz.pct} height={5} />
        <Muted>
          Khatmah: {bar
            ? `wird ${bar.wirdNumber} · pages ${bar.wirdFrom}–${bar.wirdTo} · ${Math.round(bar.pct)}%`
            : 'no plan yet — add a daily wird'}
        </Muted>
        <ProgressBar pct={bar?.pct ?? 0} height={5} />
      </Card>
    </TouchableOpacity>
  );
}

/** Daily progress screen: azkar, hifz plan, khatmah plan, doors. */
export function DailyPlan() {
  const { s, update, go } = useApp();
  const hifz = hifzToday(s.memo ?? []);
  const bar = khatmahBar(s.khatmah);
  const city = prayerCity(s.location);
  const duePassages = (s.memo ?? []).filter((m: any) =>
    !m.nextReview || new Date(m.nextReview).getTime() <= Date.now());
  const advanceKhatmah = () => {
    if (!s.khatmah || !bar) return;
    const next = Math.min(604, bar.wirdTo + 1);
    update({
      khatmah: { ...s.khatmah, currentPage: next },
      mushafPositions: { ...s.mushafPositions, [s.editionId]: next },
    });
  };

  return (
    <Screen title="Today's Plan"
      context="Azkar, hifz and khatmah — today's progress in one place, gently">
      <AzkarOnePlaceCard />

      <SectionTitle>Hifz plan</SectionTitle>
      <Card>
        <Row>
          <Ring pct={hifz.pct} size={92} label="today" />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
              {hifz.total === 0
                ? 'No hifz passages yet'
                : `${hifz.due} due · ${hifz.reviewedToday} reviewed today`}
            </Text>
            <Muted>
              {hifz.total === 0
                ? 'Add a passage and it joins a gentle spaced-review plan.'
                : `${hifz.total} passages · ${hifz.memorised} memorised. A slip brings a passage back to daily — never shame.`}
            </Muted>
          </View>
        </Row>
        {duePassages.slice(0, 5).map((m: any) => (
          <ListRow key={m.id} glyph="↺"
            label={`${SURAHS[m.surah - 1]?.name ?? `Surah ${m.surah}`} ${m.surah}:${m.from}${m.to !== m.from ? `–${m.to}` : ''}`}
            value={m.nextReview ? 'Review due' : 'Start today'}
            route="Memorise" />
        ))}
        <Row>
          <Btn label={hifz.total ? 'Practise in Memorise' : 'Start hifz plan'}
            onPress={() => go('Memorise')} />
        </Row>
      </Card>

      <SectionTitle>Khatmah plan</SectionTitle>
      <Card>
        {bar && s.khatmah ? (
          <>
            <Row>
              <Ring pct={bar.pct} size={92}
                label={`page ${bar.currentPage} of 604`} />
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={{ fontSize: 17, fontWeight: '800',
                  color: '#111' }}>
                  Today&apos;s wird: pages {bar.wirdFrom}–{bar.wirdTo}
                </Text>
                <Muted>
                  Wird {bar.wirdNumber} of {s.khatmah.days} · about{' '}
                  {bar.perDay} pages a day · {Math.round(bar.pct)}% of the
                  Mushaf. Missed days extend the plan.
                </Muted>
              </View>
            </Row>
            <Row>
              <Btn label={`Read pages ${bar.wirdFrom}–${bar.wirdTo}`}
                onPress={() => {
                  update({ mushafPositions: {
                    ...s.mushafPositions, [s.editionId]: bar.wirdFrom } });
                  go('Quran');
                }} />
              <Btn ghost label="Mark today's wird done"
                onPress={advanceKhatmah} />
            </Row>
          </>
        ) : (
          <>
            <P>No khatmah plan yet. Choose a duration and a daily wird —
              missed days extend it, never a debt.</P>
            <Btn label="+ Add khatmah plan"
              onPress={() => go('KhatmahCreate')}
              style={{ alignSelf: 'stretch' }} />
          </>
        )}
        <Btn ghost label="Khatmah details" onPress={() => go('Khatmah')} />
      </Card>

      <SectionTitle>Doors</SectionTitle>
      <ListRow glyph="☾" label="Prayer & adhan by city"
        value={`${city.name} · ${city.methodLabel}`} route="Prayer" />
      <ListRow glyph="➤" label="Qibla" value={city.name}
        route="QiblaMosques" />
      <ListRow glyph="◉" label="Morning azkar" value="After Fajr"
        route="AthkarCounter" params={{ id: 'morning' }} />
      <ListRow glyph="☾" label="Evening azkar" value="After Asr"
        route="AthkarCounter" params={{ id: 'evening' }} />
    </Screen>
  );
}
