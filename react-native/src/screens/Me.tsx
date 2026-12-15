import React, { useState } from 'react';
import { Text, TextInput } from 'react-native';
import {
  Screen, Card, Band, CoreGrid, Tile, ListRow, QuietFooter,
  H, P, Muted, Btn, Row, Badge, PREVIEW_LABEL,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { FOUNDATIONS, CALM, SEERAH } from '../data/content';
import { themeById, RADIUS } from '../theme/themes';

/**
 * Me = my record, my people, my settings (blueprint §4.6) — relationship
 * before configuration, guest-first, no vanity. Four-band hub.
 * Design packs live here: Me → Look & Feel → Design Packs. The Feature
 * Index has exactly one door in the whole preview: the labelled internal
 * QA row in the quiet footer below. It is not product navigation.
 */
export function Me() {
  const { s, go } = useApp();
  const pack = themeById(s.themeId);
  const prayedCount = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((p) => s.prayed[p]).length;
  return (
    <Screen title="Me" context="Guest-first · private by default · sacred content free forever">
      <Band n={1} title="Your record" hint="Descriptive, never a numbers game. Counts hidden when shared." />
      <Card>
        <Row>
          <P style={{ flex: 1 }}>
            Prayers marked today {prayedCount} of 5 · istighfar {s.istighfar.toLocaleString()} ·
            last read {s.lastRead}
          </P>
          <Btn label="Tracker" onPress={() => go('Tracker')} />
        </Row>
      </Card>

      <Band n={2} title="Grow & give" />
      <CoreGrid>
        <Tile glyph="✓" label="Tracker & qada" detail="Mercy first" route="Tracker" />
        <Tile glyph="☰" label="Khatmah" detail="Wird plan" route="Khatmah" />
        <Tile glyph="✦" label="Zakat" detail="Calculator" route="Zakat" />
        <Tile glyph="♡" label="Sadaqa" detail="Private ledger" route="Sadaqa" />
        <Tile glyph="☾" label="Calm" detail="Sleep & grief" route="Calm" />
        <Tile glyph="✎" label="Foundations" detail="Learn & Seerah" route="Foundations" />
      </CoreGrid>

      <Band n={3} title="Look, people & settings" />
      <ListRow glyph="◈" label="Look & Feel — design packs"
        value={pack.main ? 'Golden (main)' : pack.name} route="LookFeel" />
      <ListRow glyph="✎" label="My duas & loved ones" value="Private" route="Personal" />
      <ListRow glyph="⚙" label="Settings" value="Searchable in native app" route="Settings" />
      <ListRow glyph="▤" label="Downloads & offline" value="Native app" route="Settings" />
      <Card>
        <H style={{ marginTop: 0 }}>Companion</H>
        <P>A modest companion with safe zones — it never overlays controls,
          and hides during counting, reading and prayer in the native app.</P>
      </Card>

      <QuietFooter>
        <Muted>{PREVIEW_LABEL}. The native Swift/Kotlin app is the product;
          this preview mirrors its sequence and Golden design for review.</Muted>
        <ListRow glyph="⌕" label="Internal QA — Feature Index"
          value="Not product navigation" route="Index" />
      </QuietFooter>
    </Screen>
  );
}

export function Tracker() {
  const { s, update } = useApp();
  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  return (
    <Screen title="Worship Tracker & Qada"
      context="Honest denominators · mercy for illness, travel, menses, grief">
      {prayers.map((p) => (
        <Card key={p}>
          <Row>
            <Text style={{ fontWeight: '800', fontSize: 16, flex: 1 }}>{p}</Text>
            <Btn ghost={!s.prayed[p]} label={s.prayed[p] ? 'Prayed ✓' : 'Mark prayed'}
              onPress={() => update({ prayed: { ...s.prayed, [p]: !s.prayed[p] } })} />
          </Row>
          <Row>
            <P>Qada owed: {s.qada[p] || 0} — by choice, never as debt-shame.</P>
            <Btn ghost label="+1 owed"
              onPress={() => update({ qada: { ...s.qada, [p]: (s.qada[p] || 0) + 1 } })} />
            <Btn ghost label="Made up"
              onPress={() => update({ qada: { ...s.qada, [p]: Math.max(0, (s.qada[p] || 0) - 1) } })} />
          </Row>
        </Card>
      ))}
      <Card>
        <H style={{ marginTop: 0 }}>Fasting</H>
        <P>Make-up fasts owed: {s.fasts}</P>
        <Row>
          <Btn ghost label="+1 owed" onPress={() => update({ fasts: s.fasts + 1 })} />
          <Btn ghost label="Fasted" onPress={() => update({ fasts: Math.max(0, s.fasts - 1) })} />
        </Row>
      </Card>
    </Screen>
  );
}

export function Khatmah() {
  const { go } = useApp();
  const [days, setDays] = useState(30);
  const per = Math.ceil(604 / days);
  return (
    <Screen title="Khatmah Planner" context="Duration or portion · mercy catch-up · group khatmah in native app">
      <Row>
        {[7, 10, 15, 30, 60, 90].map((d) => (
          <Btn key={d} ghost={days !== d} label={`${d} days`} onPress={() => setDays(d)} />
        ))}
      </Row>
      <Card>
        <H style={{ marginTop: 0 }}>{days} days → about {per} pages a day</H>
        <P>604-page Mushaf. Missed a day? The plan extends by default — it
          never auto-escalates. Ramadan juz alignment and dua al-khatm on
          completion live with the wird in the native app.</P>
        <Row>
          <Btn label="Read today's portion" onPress={() => go('Quran')} />
          <Btn ghost label="Choose edition" onPress={() => go('Mushaf')} />
        </Row>
      </Card>
    </Screen>
  );
}

export function Zakat() {
  const { theme } = useApp();
  const [cash, setCash] = useState('100000');
  const [gold, setGold] = useState('0');
  const [debts, setDebts] = useState('0');
  const total = Math.max(0, (+cash || 0) + (+gold || 0) - (+debts || 0));
  const due = total * 0.025;
  const field = (label: string, v: string, f: (x: string) => void) => (
    <Card key={label}>
      <P>{label}</P>
      <TextInput value={v} onChangeText={f} keyboardType="numeric"
        accessibilityLabel={label}
        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: RADIUS.input,
          backgroundColor: theme.sheet, padding: 12, fontSize: 18, color: theme.text }} />
    </Card>
  );
  return (
    <Screen title="Zakat Calculator" context="2.5% · nisab gold 85g / silver 595g · assumptions shown · not a fatwa">
      {field('Cash & savings (AED)', cash, setCash)}
      {field('Gold, silver & business assets (AED)', gold, setGold)}
      {field('Debts owed (AED)', debts, setDebts)}
      <Card>
        <H style={{ marginTop: 0 }}>
          Zakat due: AED {due.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </H>
        <Muted>Assumes a full hawl above nisab on the net amount. Edge cases
          and zakat-eligible giving require scholarly review.</Muted>
      </Card>
    </Screen>
  );
}

export function Calm() {
  return (
    <Screen title="Calm" context="Meditation · sleep · breathing · grief mercy">
      {CALM.map((c) => (
        <Card key={c}>
          <H style={{ marginTop: 0 }}>{c}</H>
          <Muted>Licensed audio in the native app; nothing here demands a streak.</Muted>
        </Card>
      ))}
    </Screen>
  );
}

export function Foundations() {
  return (
    <Screen title="Foundations & Learn"
      context="New-Muslim pathway · madhhab-aware · reviewer-badged in the native app">
      <Band n={1} title="Foundations" />
      {FOUNDATIONS.map((c) => <ListRow key={c} glyph="✎" label={c} />)}
      <Band n={2} title="Seerah" />
      {SEERAH.map((c) => <Card key={c}><P>{c}</P></Card>)}
    </Screen>
  );
}

export function Sadaqa() {
  const { s, update, theme } = useApp();
  const [amt, setAmt] = useState('');
  return (
    <Screen title="Sadaqa & Giving"
      context="Vetted partners · Quran Tayiba never holds funds · no commission, no dark patterns">
      <Card>
        <H style={{ marginTop: 0 }}>Give via a vetted partner</H>
        <P>External-browser handoff with a scholarly zakat-eligibility gate
          and no donation analytics. Partner list is verified before it
          appears in the native app — absent here rather than a teaser.</P>
      </Card>
      <Card>
        <H style={{ marginTop: 0 }}>Private giving ledger</H>
        {s.ledger.length === 0 && <Muted>No gifts logged yet. This ledger never leaves your device.</Muted>}
        {s.ledger.map((l: any, i: number) => <P key={i}>{l.label}: AED {l.amount.toLocaleString()}</P>)}
        <TextInput value={amt} onChangeText={setAmt} placeholder="Amount (AED)"
          keyboardType="numeric" accessibilityLabel="Gift amount"
          placeholderTextColor={theme.muted}
          style={{ borderWidth: 1, borderColor: theme.border, borderRadius: RADIUS.input,
            backgroundColor: theme.sheet, padding: 12, marginTop: 8, color: theme.text }} />
        <Btn label="Log gift privately" onPress={() => {
          if (+amt) update({ ledger: [...s.ledger, { label: 'Sadaqa', amount: +amt }] });
          setAmt('');
        }} />
      </Card>
    </Screen>
  );
}

export function Settings() {
  const { s, go } = useApp();
  const pack = themeById(s.themeId);
  const rows: [string, string][] = [
    ['Prayer method & reminders', 'UAE method'],
    ['Notifications centre', 'Adhan off in preview'],
    ['Language & RTL', 'English · العربية'],
    ['Downloads & storage', 'Native app'],
    ['Privacy, export & delete', 'Guest-first'],
    ['Accessibility', 'Large text · reduce motion'],
    ['Sources & scholarly review', 'Badged per item'],
    ['Supporter / tips', 'Sacred content free'],
  ];
  return (
    <Screen title="Settings" context="Guest-first · analytics off · exact counts off by default">
      <ListRow glyph="◈" label="Look & Feel — design packs"
        value={pack.main ? 'Golden (main)' : pack.name} route="LookFeel" />
      {rows.map(([label, value]) => (
        <ListRow key={label} glyph="›" label={label} value={value} />
      ))}
      <Card>
        <Badge label="WEB PREVIEW" />
        <P style={{ marginTop: 8 }}>
          Settings above mirror the native app's grouping. In this preview,
          Look &amp; Feel applies live; the rest are native surfaces and are
          labelled as such rather than pretending to work.
        </P>
        <Btn label="Open Look & Feel" onPress={() => go('LookFeel')} />
      </Card>
    </Screen>
  );
}
