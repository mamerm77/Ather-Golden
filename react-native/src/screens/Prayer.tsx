import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  Screen, Card, MihrabArch, Band, CoreGrid, Tile, ListRow, QuietFooter,
  H, P, Muted, Btn, Row, Badge, Chip, ToggleRow, SectionTitle,
} from '../components/ui';
import { fetchPrayer, qiblaBearing } from '../services/api';
import {
  DAY_ORDER, PRAYERS, SAVED_DUBAI_TIMINGS, nextPrayer,
} from '../services/prayerTime';
import {
  PRAYER_CITIES, adhanPrefKey, prayerCity,
} from '../data/imuslim360';
import { useApp } from '../store/AppContext';

/**
 * Prayer = when, where, which direction (blueprint §4.4). Four-band hub:
 * next-prayer arch hero (mark current) → core grid → grouped times/method
 * → quiet provenance footer. The arch belongs to prayer and Qibla only.
 */
export function Prayer() {
  const { go, theme, s, update } = useApp();
  // Prayer & adhan by city (iMuslim360-style door): the picked city
  // is shared with Qibla (s.location), drives the live fetch, the
  // calculation method and the timezone "now" is read in.
  const city = prayerCity(s.location);
  const [d, setD] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setD(null); setFailed(false);
    fetchPrayer(city.name, city.country, city.method)
      .then((v) => { if (live) setD(v); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [city.name, city.country, city.method]);
  // Loading shows no times; saved times only after failure and only
  // for Dubai (the city they belong to), always labelled not-live.
  const savedFallback = failed && city.name === 'Dubai';
  const t: Record<string, string> | null =
    d?.timings ?? (savedFallback ? SAVED_DUBAI_TIMINGS : null);
  const next = t ? nextPrayer(t, new Date(), city.timeZone) : null;
  const bearing = qiblaBearing(city.lat, city.lon);
  const hijri = d
    ? `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year} AH`
    : 'Hijri date loading';
  const markable = next?.name ?? null; // Sunrise is never next/markable

  return (
    <Screen title="Prayer"
      context={`${city.name} · ${city.methodLabel} · ${hijri}`}>
      <Band n={1} title="Next prayer" hint="Mark it here; the day continues on Home." />
      <MihrabArch variant="hero">
        {next && markable ? (
          <>
            <Badge center onDark label={failed ? 'SAVED DUBAI TIMES · NOT LIVE'
              : next.tomorrow ? `NEXT PRAYER · TOMORROW · ${city.name.toUpperCase()}`
              : `NEXT PRAYER · ${city.name.toUpperCase()}`} />
            <Text style={{ color: '#FFFFFF', fontSize: 34, lineHeight: 40, fontWeight: '800',
              marginTop: 10, textAlign: 'center' }}>
              {next.name} <Text style={{ color: theme.gold }}>{next.time}</Text>
            </Text>
            <Text style={{ color: '#C8D8CC', marginTop: 4, textAlign: 'center' }}>
              {savedFallback
                ? 'Saved Dubai times — not live (fetch unavailable)'
                : `Aladhan · ${city.methodLabel} · ${city.name} time`}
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
            <Badge center onDark
              label={`PRAYER · ${city.name.toUpperCase()}`} />
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700',
              marginTop: 12, textAlign: 'center' }}>
              {failed
                ? `Times for ${city.name} unavailable`
                : 'Loading prayer times…'}
            </Text>
            <Text style={{ color: '#C8D8CC', marginTop: 4, textAlign: 'center' }}>
              {failed
                ? 'Live fetch failed and no saved times are held for this city — none are shown rather than wrong ones.'
                : `Live ${city.name} times from Aladhan, ${city.methodLabel}.`}
            </Text>
          </>
        )}
      </MihrabArch>

      <SectionTitle>City</SectionTitle>
      <Card>
        <Row>
          {PRAYER_CITIES.map((c) => (
            <Chip key={c.name} label={c.name}
              selected={city.name === c.name}
              onPress={() => update({ location: c.name })} />
          ))}
        </Row>
        <Muted>
          {city.name}, {city.country} · {city.methodLabel} · times read
          in {city.timeZone}. The same city drives Qibla.
        </Muted>
      </Card>

      <SectionTitle>Adhan reminders</SectionTitle>
      {PRAYERS.map((name) => (
        <ToggleRow key={name} glyph="◐" label={`${name} adhan`}
          detail={t?.[name]
            ? `${String(t[name]).slice(0, 5)} · ${city.name}`
            : city.name}
          pref={adhanPrefKey(name)} />
      ))}
      <Muted>
        Preferences are saved on this device. Adhan sound and scheduled
        notifications are native-app surfaces — this preview does not
        play or schedule the adhan, and never claims it has.
      </Muted>

      <Band n={2} title="Direction, alarm, season" />
      <CoreGrid>
        <Tile glyph="∩" label="Qibla" detail={`${bearing.toFixed(1)}° from ${city.name}`} route="Qibla" />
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
        <Card><P>{failed
          ? `Today's ${city.name} times could not be loaded.`
          : `Loading today's ${city.name} times…`}</P></Card>
      )}
      {savedFallback && (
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
        <Muted>Source: Aladhan, per-city method in this preview. The native
          app calculates on device with authority-verified provenance;
          mosques, halal places and Hijri events join this hub there —
          unbuilt features stay absent, not greyed teasers.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function Qibla() {
  const { theme, s, update } = useApp();
  const [mode, setMode] = useState('Compass');
  const city = prayerCity(s.location);
  const bearing = Math.round(qiblaBearing(city.lat, city.lon) * 10) / 10;
  return (
    <Screen title="Qibla" context={`${city.name} · ${bearing}° from north`}>
      <Row>
        {PRAYER_CITIES.map((c) => (
          <Chip key={c.name} label={c.name}
            selected={city.name === c.name}
            onPress={() => update({ location: c.name })} />
        ))}
      </Row>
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
            {bearing}°
          </Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 16, textAlign: 'center' }}>
          Qibla from {city.name}
        </Text>
        <Text style={{ color: '#C8D8CC', textAlign: 'center', marginTop: 4 }}>
          {bearing}° from north · {mode} mode
        </Text>
      </MihrabArch>
      <Card>
        <P>Live compass, satellite, AR, globe and blind audio/haptic modes are
          native surfaces. In this preview the bearing is computed from
          the picked city's coordinates; location never leaves the device
          by design.</P>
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
