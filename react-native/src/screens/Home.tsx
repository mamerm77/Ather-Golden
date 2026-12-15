import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, ScriptureCard, MihrabArch, Medallion, H, P, Muted, Ar, Btn,
  Row, Badge, ListRow, QuietFooter,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { fetchPrayer, fetchDailyAyah } from '../services/api';
import { AZKAR_SETS } from '../data/content';

/**
 * Home = the worshipper's day, not a directory (blueprint §3–§4.2).
 * Fixed daily spine, in order, no navigational decision required:
 *   Fajr (prayer hero) → azkar due now → today's wird → daily ayah →
 *   istighfar. Then a quiet tracker strip and Continue doors.
 * Arch = prayer; cream = the ayah only; everything else lives on sand.
 * Designs and the Feature Index deliberately have no door here.
 */
const ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const FALLBACK = { Fajr: '05:33', Sunrise: '06:53', Dhuhr: '12:16', Asr: '15:14', Maghrib: '17:34', Isha: '18:54' };

function nextPrayer(t: Record<string, string>) {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const name of ORDER) {
    const [h, m] = (t[name] || '00:00').split(':').map(Number);
    if (h * 60 + m > mins) return { name, time: t[name], tomorrow: false };
  }
  return { name: 'Fajr', time: t.Fajr, tomorrow: true };
}
/** Due-now set follows the day: morning after Fajr, evening after Asr. */
function dueSet(t: Record<string, string>) {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const at = (k: string) => { const [h, m] = (t[k] || '00:00').split(':').map(Number); return h * 60 + m; };
  if (mins >= at('Fajr') && mins < at('Dhuhr')) return AZKAR_SETS.find((s) => s.id === 'morning')!;
  if (mins >= at('Asr') && mins < at('Isha')) return AZKAR_SETS.find((s) => s.id === 'evening')!;
  if (mins >= at('Isha') || mins < at('Fajr')) return AZKAR_SETS.find((s) => s.id === 'sleep')!;
  return AZKAR_SETS.find((s) => s.id === 'after-salah')!;
}

function SpineStep({ n, label, children }: any) {
  const { theme } = useApp();
  return (
    <View style={{ marginTop: 18 }}>
      <Row>
        <Medallion label={String(n)} size={28} />
        <Text style={{ marginLeft: 10, fontSize: 13, fontWeight: '800', letterSpacing: 1,
          color: theme.goldText }}>{label}</Text>
      </Row>
      {children}
    </View>
  );
}

export default function Home() {
  const { theme, s, go } = useApp();
  const [prayer, setPrayer] = useState<any>(null);
  const [ayah, setAyah] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetchPrayer().then(setPrayer).catch(() => setFailed(true));
    fetchDailyAyah().then(setAyah).catch(() => {});
  }, []);
  const t: Record<string, string> = prayer?.timings || FALLBACK;
  const next = nextPrayer(t);
  const due = dueSet(t);
  const hijri = prayer
    ? `${prayer.date.hijri.day} ${prayer.date.hijri.month.en} ${prayer.date.hijri.year} AH`
    : 'Hijri date loading';
  const prayedCount = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((p) => s.prayed[p]).length;

  return (
    <Screen title="ATHAR Golden" context={`${hijri} · Dubai · UAE method`}>
      <P style={{ color: theme.muted }}>
        Today, in order — Fajr, azkar, wird, ayah, istighfar.
      </P>

      {/* 1 · Fajr / next prayer — the mihrab arch, prayer only */}
      <SpineStep n={1} label="PRAYER">
        <TouchableOpacity onPress={() => go('Prayer')} accessibilityLabel="Open Prayer">
          <MihrabArch variant="hero">
            <Badge label={next.tomorrow ? 'NEXT PRAYER · TOMORROW' : 'NEXT PRAYER · DUBAI'} />
            <Text style={{ color: '#FFFFFF', fontSize: 34, lineHeight: 40, fontWeight: '800', marginTop: 10 }}>
              {next.name}{' '}
              <Text style={{ color: theme.gold }}>{next.time}</Text>
            </Text>
            <Text style={{ color: '#C8D8CC', marginTop: 4 }}>
              Fajr {t.Fajr} · {hijri}
            </Text>
            <Row style={{ marginTop: 10 }}>
              {ORDER.map((k) => (
                <Text key={k} style={{ color: k === next.name ? theme.gold : '#FFFFFF',
                  fontWeight: k === next.name ? '800' : '500', marginRight: 14, marginTop: 4 }}>
                  {k} {t[k]}
                </Text>
              ))}
            </Row>
            <Muted style={{ color: '#9FB8A8' }}>
              {failed
                ? 'Live times unavailable in this preview — showing saved Dubai times. Native app calculates on device.'
                : 'Source: Aladhan, UAE method. Tap for times, Qibla and tracker.'}
            </Muted>
          </MihrabArch>
        </TouchableOpacity>
      </SpineStep>

      {/* 2 · Azkar due now */}
      <SpineStep n={2} label="AZKAR DUE NOW">
        <Card>
          <H style={{ marginTop: 0 }}>{due.title}</H>
          <P>{due.when} · {due.items.length} phrases · count inline, exact place kept if interrupted.</P>
          <Row>
            <Btn label={`Begin ${due.title}`} onPress={() => go('AzkarSet', { id: due.id })} />
            <Btn ghost label="All azkar" onPress={() => go('Dhikr')} />
          </Row>
        </Card>
      </SpineStep>

      {/* 3 · Today's wird */}
      <SpineStep n={3} label="TODAY'S WIRD">
        <Card>
          <H style={{ marginTop: 0 }}>Continue where you left off</H>
          <P>Last read: {s.lastRead}. One Resume, honest credit, missed days extend — never a debt.</P>
          <View style={{ height: 3, backgroundColor: theme.border, borderRadius: 2, marginVertical: 12 }}>
            <View style={{ height: 3, width: '38%', backgroundColor: theme.gold, borderRadius: 2 }} />
          </View>
          <Row>
            <Btn label="Resume wird" onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
            <Btn ghost label="Khatmah plan" onPress={() => go('Khatmah')} />
            <Btn ghost label="Mushaf editions" onPress={() => go('Mushaf')} />
          </Row>
        </Card>
      </SpineStep>

      {/* 4 · Daily ayah — cream, half frame, Arabic first */}
      <SpineStep n={4} label="DAILY AYAH">
        <ScriptureCard frame="half">
          {ayah ? (
            <>
              <Ar onCream size={28}>{ayah.ar}</Ar>
              <P style={{ color: theme.mushafText, marginTop: 8 }}>{ayah.en}</P>
              <Muted>{ayah.ref} · Saheeh International via AlQuran Cloud</Muted>
            </>
          ) : (
            <P style={{ color: theme.mushafText }}>Loading today's ayah…</P>
          )}
          <Row>
            <Btn label="Read in context" onPress={() => go('Quran')} />
            <Btn ghost label="Ayah Deck" onPress={() => go('Deck')} />
          </Row>
        </ScriptureCard>
      </SpineStep>

      {/* 5 · Istighfar — Begin in one tap */}
      <SpineStep n={5} label="ISTIGHFAR">
        <Card>
          <Row>
            <View style={{ flex: 1 }}>
              <H style={{ marginTop: 0 }}>Begin istighfar</H>
              <P>Intention first, count second. Counts stay private and hidden in share cards. No streak shame.</P>
            </View>
            <Text style={{ fontSize: 30, fontWeight: '800', color: theme.goldText }}>
              {s.istighfar.toLocaleString()}
            </Text>
          </Row>
          <Btn label="Begin — one tap" onPress={() => go('Tasbih', { dhikr: 'Astaghfirullah' })} />
        </Card>
      </SpineStep>

      {/* Quiet tracker strip + Continue doors (doors, never second copies) */}
      <Card style={{ marginTop: 24 }}>
        <Row>
          <P style={{ flex: 1 }}>Prayers marked today: {prayedCount} of 5 — excused counts as mercy, not a gap.</P>
          <Btn ghost label="Tracker" onPress={() => go('Tracker')} />
        </Row>
      </Card>
      <H>Continue</H>
      <ListRow glyph="∩" label="Qibla" value="258.2° from Dubai" route="Qibla" />
      <ListRow glyph="▤" label="Quran library" value={s.lastRead} route="Quran" />
      <ListRow glyph="◉" label="Dhikr & dua" value={due.title} route="Dhikr" />
      <ListRow glyph="☾" label="Ramadan" value="Expected ~8 Feb 2027" route="Ramadan" />

      <QuietFooter>
        <Muted>Golden design: emerald orients, sand is daily life, cream is
          scripture only, gold marks significance. Change packs in
          Me → Look &amp; Feel.</Muted>
      </QuietFooter>
    </Screen>
  );
}
