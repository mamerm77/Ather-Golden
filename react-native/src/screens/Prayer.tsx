import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  Screen, Card, MihrabArch, Band, CoreGrid, Tile, ListRow, QuietFooter,
  H, P, Muted, Btn, Row, Badge,
} from '../components/ui';
import { fetchPrayer, QIBLA_DUBAI } from '../services/api';
import { DAY_ORDER, SAVED_DUBAI_TIMINGS, nextPrayer } from '../services/prayerTime';
import { useApp } from '../store/AppContext';

/**
 * Prayer = when, where, which direction (blueprint §4.4). Four-band hub:
 * next-prayer arch hero (mark current) → core grid → grouped times/method
 * → quiet provenance footer. The arch belongs to prayer and Qibla only.
 */
export function Prayer() {
  const { go, theme, s, update } = useApp();
  const [d, setD] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { fetchPrayer().then(setD).catch(() => setFailed(true)); }, []);
  // Loading shows no times; saved times only after failure, labelled.
  const t: Record<string, string> | null =
    d?.timings ?? (failed ? SAVED_DUBAI_TIMINGS : null);
  const next = t ? nextPrayer(t) : null;
  const hijri = d
    ? `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year} AH`
    : 'Hijri date loading';
  const markable = next?.name ?? null; // Sunrise is never next/markable

  return (
    <Screen title="Prayer" context={`Dubai · UAE method · ${hijri}`}>
      <Band n={1} title="Next prayer" hint="Mark it here; the day continues on Home." />
      <MihrabArch variant="hero">
        {next && markable ? (
          <>
            <Badge center onDark label={failed ? 'SAVED DUBAI TIMES · NOT LIVE'
              : next.tomorrow ? 'NEXT PRAYER · TOMORROW · DUBAI' : 'NEXT PRAYER · DUBAI'} />
            <Text style={{ color: '#FFFFFF', fontSize: 34, lineHeight: 40, fontWeight: '800',
              marginTop: 10, textAlign: 'center' }}>
              {next.name} <Text style={{ color: theme.gold }}>{next.time}</Text>
            </Text>
            <Text style={{ color: '#C8D8CC', marginTop: 4, textAlign: 'center' }}>
              {failed ? 'Saved Dubai times — not live (fetch unavailable)'
                : 'Aladhan · UAE method · Dubai time'}
            </Text>
            <Row style={{ marginTop: 10, justifyContent: 'center' }}>
              <Btn label={s.prayed[markable] ? `${markable} marked ✓` : `Mark ${markable} prayed`}
                onPress={() => update({ prayed: { ...s.prayed, [markable]: !s.prayed[markable] } })} />
              <Btn ghost onDark label="After-salah azkar"
                onPress={() => go('AzkarSet', { id: 'after-salah' })} />
            </Row>
          </>
        ) : (
          <>
            <Badge center onDark label="PRAYER · DUBAI" />
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700',
              marginTop: 12, textAlign: 'center' }}>
              Loading prayer times…
            </Text>
            <Text style={{ color: '#C8D8CC', marginTop: 4, textAlign: 'center' }}>
              Live Dubai times from Aladhan, UAE method.
            </Text>
          </>
        )}
      </MihrabArch>

      <Band n={2} title="Direction, alarm, season" />
      <CoreGrid>
        <Tile glyph="∩" label="Qibla" detail={`${QIBLA_DUBAI.bearing}° from Dubai`} route="Qibla" />
        <Tile glyph="◐" label="Fajr Alarm" detail="Mercy snooze" route="Fajr" />
        <Tile glyph="☾" label="Ramadan" detail="Suhoor · iftar" route="Ramadan" />
        <Tile glyph="✓" label="Tracker & qada" detail="Mercy denominators" route="Tracker" />
        <Tile glyph="◉" label="Azkar after salah" detail="33 · 33 · 33" route="AzkarSet" params={{ id: 'after-salah' }} />
        <Tile glyph="▤" label="Today's wird" detail={s.lastRead} route="Quran" />
      </CoreGrid>

      <Band n={3} title="Today's times" hint="One engine everywhere in the native app: method, Asr, high latitude, city." />
      {t && next ? DAY_ORDER.map((k) => (
        <Card key={k} style={k === next.name
          ? { borderColor: theme.gold, borderWidth: 2, paddingVertical: 12 }
          : { paddingVertical: 12 }}>
          <Row>
            <Text style={{ fontWeight: '800', fontSize: 17, color: theme.text, flex: 1 }}>
              {k}{k === next.name ? '  · next' : k === 'Sunrise' ? '  · boundary' : ''}
            </Text>
            {!!s.prayed[k] && <Badge label="PRAYED ✓" />}
            <Text style={{ fontSize: 17, color: theme.text, marginLeft: 12 }}>{t[k]}</Text>
          </Row>
        </Card>
      )) : (
        <Card><P>Loading today's Dubai times…</P></Card>
      )}
      {failed && (
        <Muted>Times above are saved Dubai times, shown because the live
          fetch failed — they are not live.</Muted>
      )}
      <Card>
        <H style={{ marginTop: 0 }}>Forbidden prayer windows</H>
        <P>After Fajr until sunrise + 15 minutes · at the zenith · after Asr
          until Maghrib. Sourced explainer with exceptions in the native app;
          day rows there carry the forbidden bands.</P>
      </Card>
      <ListRow glyph="◐" label="Fajr alarm & adhan reminders" value="Native notifications" route="Fajr" />
      <ListRow glyph="☾" label="Ramadan, fasting & taraweeh" value="Seasonal" route="Ramadan" />
      <ListRow glyph="✓" label="Tracker, qada & fasting" value="Private" route="Tracker" />

      <QuietFooter>
        <Muted>Source: Aladhan, UAE method default in this preview. The native
          app calculates on device with authority-verified provenance;
          mosques, halal places and Hijri events join this hub there —
          unbuilt features stay absent, not greyed teasers.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function Qibla() {
  const { theme } = useApp();
  const [mode, setMode] = useState('Compass');
  return (
    <Screen title="Qibla" context={`Dubai · ${QIBLA_DUBAI.bearing}° · ${QIBLA_DUBAI.distanceKm.toLocaleString()} km to the Kaaba`}>
      <Row>
        {['Compass', 'Satellite', 'AR', 'Globe', 'Blind'].map((m) => (
          <Btn key={m} ghost={mode !== m} label={m} onPress={() => setMode(m)} />
        ))}
      </Row>
      <MihrabArch variant="hero" style={{ alignItems: 'center', minHeight: 340 }}>
        <View style={{ width: 150, height: 150, borderRadius: 75, borderWidth: 2,
          borderColor: theme.gold, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
          <Text style={{ color: theme.gold, fontSize: 40, fontWeight: '800' }}>↑</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '800' }}>
            {QIBLA_DUBAI.bearing}°
          </Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 16, textAlign: 'center' }}>
          Qibla from Dubai
        </Text>
        <Text style={{ color: '#C8D8CC', textAlign: 'center', marginTop: 4 }}>
          {QIBLA_DUBAI.distanceKm.toLocaleString()} km to the Kaaba · {mode} mode
        </Text>
      </MihrabArch>
      <Card>
        <P>Live compass, satellite, AR, globe and blind audio/haptic modes are
          native surfaces. In this preview the bearing is the verified Dubai
          value; location never leaves the device by design.</P>
      </Card>
    </Screen>
  );
}

export function Fajr() {
  const [challenge, setChallenge] = useState('Dhikr tap');
  return (
    <Screen title="Fajr Alarm" context="Honest reminder vs alarm labelling under platform limits">
      <Band n={1} title="Wake gently, wake truly" />
      <Card>
        <H style={{ marginTop: 0 }}>Wake before Fajr · repeat daily · mercy snooze</H>
        <P>Challenge: {challenge}. Accessible equivalents are always offered;
          Ramadan suhoor mode and a sleep-side routine join in the native app.
          Progress is shown without shame.</P>
      </Card>
      <Band n={2} title="Dismiss challenge" />
      <Row>
        {['Dhikr tap', 'Daily ayah', 'Type phrase', 'Shake', 'Maths', 'None'].map((c) => (
          <Btn key={c} ghost={challenge !== c} label={c} onPress={() => setChallenge(c)} />
        ))}
      </Row>
      <QuietFooter>
        <Muted>Adhan and alarm scheduling need native notification permission;
          this preview does not schedule anything. The native app verifies
          “Fajr adhan scheduled ✓” before claiming it.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function Ramadan() {
  const { go } = useApp();
  return (
    <Screen title="Ramadan" context="Countdown · suhoor/iftar · fast & taraweeh · last ten nights">
      <MihrabArch variant="band">
        <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }}>
          Ramadan expected ~8 February 2027 (UAE)
        </Text>
        <Text style={{ color: '#C8D8CC', marginTop: 4 }}>
          Freeze target 5 February 2027. In season this card rises on Home;
          out of season it rests here — seasonal displaces, never accumulates.
        </Text>
      </MihrabArch>
      <Band n={1} title="Prepare" />
      <ListRow glyph="☰" label="Khatmah plan for the month" value="Juz-aligned" route="Khatmah" />
      <ListRow glyph="◐" label="Suhoor alarm" value="Fajr Alarm" route="Fajr" />
      <ListRow glyph="✓" label="Make-up fasts" value="Tracker" route="Tracker" />
      <ListRow glyph="✦" label="Giving & zakat" value="Me" route="Zakat" />
      <Card>
        <H style={{ marginTop: 0 }}>In the month</H>
        <P>Imsakiyah, suhoor/iftar countdowns, taraweeh and Laylat al-Qadr
          duas, and an Eid countdown — wired to the same prayer engine and
          wird in the native app.</P>
        <Btn label="Open Prayer" onPress={() => go('Prayer')} />
      </Card>
    </Screen>
  );
}
