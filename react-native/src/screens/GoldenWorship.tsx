import React, { useState } from 'react';
import { Text } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, Chip, SectionTitle, BROWN,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { MisbahaV3 } from './video3';
import {
  AthkarHubV4, AthkarReaderV4, KhatmahDetailsV4, QiblaV4,
} from './video4';

/** Athkar hub (video4): categories Morning 24 / Evening 22 /
 *  Sleep / After Salah / Awrad (licence-pending) / Favorites,
 *  sample-first counts, Hisn titles with search, Awrad book cover,
 *  sheet — implemented in video4.tsx. */
export function Athkar() { return <AthkarHubV4 />; }

/** Athkar reader (video4): Arabic, translation, source, counter
 *  circle, bottom progress %, share, labelled play-verses sample,
 *  wird-complete — implemented in video4.tsx. */
export function AthkarCounter({ params }: any) {
  return <AthkarReaderV4 params={params} />;
}

/** Misbaha (video3): beads, tap-anywhere, loops/total, trophy,
 *  daily-goal sheet, dhikr list/search/targets/custom, settings,
 *  simulated competition, progress/badges, statistics, wird —
 *  implemented in video3.tsx, enhanced in place. */
export function Misbaha() { return <MisbahaV3 />; }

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

/** Khatmah details (video4): %, Resume, Mark done, Add pages
 *  read-up-to wheel, Restart confirm, dated Daily Wird with
 *  mark-previous — implemented in video4.tsx. */
export function KhatmahDetails() {
  const { s } = useApp();
  if (!s.khatmah) return <KhatmahHome />;
  return <KhatmahDetailsV4 />;
}

/** Qibla & Mosques (video4): satellite-style sample map with
 *  mosque pins, “200 nearby (sample)”, zoom, globe toggle,
 *  bearing/distance, mosque card with Directions — video4.tsx. */
export function QiblaMosques() { return <QiblaV4 />; }
