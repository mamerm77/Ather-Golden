import React, { useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Band, QuietFooter, H, P, Muted, Btn, Row, Badge, Medallion,
} from '../components/ui';
import { FEATURES, APPS } from '../data/features';
import { useApp } from '../store/AppContext';
import { RADIUS } from '../theme/themes';

/**
 * INTERNAL QA / DEV ONLY — not product navigation (M12: no product
 * door links here; reachable only by direct dev route).
 * The Feature Index is an audit tool: it proves coverage of the 144
 * consolidated features against the registry. It has no tab and no door
 * on any product surface; its single entry is the labelled QA row in
 * Me's quiet footer. In the native app it sits behind an internal flag
 * and unbuilt/gated/unlicensed features are absent from production
 * navigation entirely — placement is not completion.
 * Status honesty: working / ui / placeholder counts are computed, never
 * asserted. Canonical home follows the blueprint placement matrix (§6):
 * organised by the worshipper's day, not by source app.
 */
function canonicalHome(name: string): string {
  const n = name.toLowerCase();
  if (/quran|mushaf|surah|ayah|tafseer|tajweed|hifz|khatmah|wird|recit|root galaxy|word by word|linguistic|mutashabihat|qaida|deck/.test(n)) return 'Quran';
  if (/azkar|athkar|dhikr|tasbih|dua|hisn|rabbana|ruqyah|names|hadith|istighfar|calm|sleep|breathing/.test(n)) return 'Dhikr';
  if (/prayer|adhan|fajr|qibla|masjid|mosque|ramadan|hijri|tracker|qada|fasting|halal/.test(n)) return 'Prayer';
  if (/zakat|sadaqa|giving|legacy|journal|companion|theme|design|language|offline|download|settings|progress|stats|family|majlis/.test(n)) return 'Me';
  if (/widget|watch|live activit|car mode|search|share|onboarding|notification|reminder/.test(n)) return 'System / contextual';
  return 'Home';
}

export function Index() {
  const { go, theme } = useApp();
  const [app, setApp] = useState('All');
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(40);
  const lastNav = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const counts = {
    working: FEATURES.filter((f) => f.status === 'working').length,
    ui: FEATURES.filter((f) => f.status === 'ui').length,
    placeholder: FEATURES.filter((f) => f.status === 'placeholder').length,
  };
  const list = FEATURES.filter(
    (f) => (app === 'All' || f.app === app) &&
      (status === 'All' || f.status === status) &&
      f.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Screen title="Feature Index — Internal QA"
      context="Audit tool only · not a tab · not product navigation">
      <Card style={{ borderColor: theme.gold, borderWidth: 2 }}>
        <Badge label="INTERNAL QA" />
        <H>Coverage registry, {FEATURES.length} features</H>
        <P>
          {counts.working} working · {counts.ui} ui · {counts.placeholder} placeholder
          {' '}— computed from the registry. A feature is “included” only when
          it is working, licensed and QA-passed in the native app. This index
          exists so coverage is checked, not claimed.
        </P>
      </Card>

      <Band n={1} title="Filter the registry" />
      <TextInput value={q} onChangeText={setQ} placeholder="Search features…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search features"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      <Row>
        {['All', 'working', 'ui', 'placeholder'].map((st) => (
          <Btn key={st} ghost={status !== st} label={st} onPress={() => setStatus(st)} />
        ))}
      </Row>
      <Row>
        {['All', ...APPS].map((a) => (
          <Btn key={a} ghost={app !== a} label={a} onPress={() => setApp(a)} />
        ))}
      </Row>

      <Band n={2} title={`${Math.min(shown, list.length)} of ${list.length} shown`} hint="Canonical home = where the feature lives in the five tabs." />
      {list.slice(0, shown).map((f, i) => (
        <TouchableOpacity key={`${f.app}-${f.name}-${i}`}
          accessibilityRole="button"
          onPress={() => {
            const key = `${f.app}-${f.name}`; const now = Date.now();
            if (lastNav.current.key === key &&
                now - lastNav.current.at < 700) return;
            lastNav.current = { key, at: now };
            go('Feature', { name: f.name, app: f.app, status: f.status });
          }}
          accessibilityLabel={`${f.name}, ${f.status}`}>
          <Card style={{ paddingVertical: 12 }}>
            <Row>
              <Medallion label={canonicalHome(f.name).slice(0, 1)} size={34} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: '700', fontSize: 15 }}>{f.name}</Text>
                <Muted>Source: {f.app} · canonical home: {canonicalHome(f.name)}</Muted>
              </View>
              <Badge label={f.status.toUpperCase()} />
            </Row>
          </Card>
        </TouchableOpacity>
      ))}
      {shown < list.length && (
        <Btn ghost label={`Show more (${shown} of ${list.length} shown)`}
          onPress={() => setShown((v) => v + 40)} />
      )}
      {list.length === 0 && <Card><P>No features match these filters.</P></Card>}

      <QuietFooter>
        <Muted>Production rule: placeholder, gated and unlicensed features do
          not appear in native navigation. They live here, in QA, until they
          are working and licensed.</Muted>
      </QuietFooter>
    </Screen>
  );
}

const NOTES: Record<string, string> = {
  'AI hifz mistake detection': 'Spike-gated: accuracy across accents/riwayat + scholarly sign-off before build. Ephemeral audio, no training without consent, false-positive mercy.',
  'Imam Live scholar Q&A': 'Governance-first: vetted scholars, moderated anonymous queue, no DM, safeguarding owner, reviewed archive. Severable.',
  'Dreams (gated)': 'Etiquette-first sourced teaching only. Never fortune-telling, never generative-AI interpretation. Defer/exclude unless a named reviewer owns the corpus.',
  'Widgets & Live Activities': 'Native shell (WidgetKit/ActivityKit, Glance) — four intents: prayer, wird, ayah, counter. Same engine and ledgers as the app.',
  'Apple Watch': 'watchOS companion — prayer, Qibla, tasbih complications. Native target required.',
  'QuranTV / Live': 'Authorised streams only (Makkah/Madinah), licensing required. Absent until authorised.',
  'Halal food finder': 'Claim levels Certified / Owner-declared / Community / Disputed, expiry downgrade, no pay-to-rank. Canonical home: Prayer places.',
};

export function Feature({ params }: any) {
  const name = params?.name || 'Feature';
  const app = params?.app || 'ATHAR';
  const status = params?.status || 'ui';
  const viaDirectory = params?.via === 'directory';
  return (
    <Screen title={name}
      context={`${viaDirectory ? 'All Features' : 'Internal QA'} · source ${app} · status ${status}`}>
      <Card>
        <Badge label={viaDirectory
          ? 'STATUS & PLAN — NO SCREEN YET, NOTHING FAKED'
          : 'INTERNAL QA — NOT A PRODUCT SCREEN'} />
        <H>Canonical home: {canonicalHome(name)}</H>
        <P>{NOTES[name] ||
          'Specified in the consolidated documents with screen design, rules, states and acceptance tests, and placed by the blueprint matrix in its canonical tab. This QA page is the registry record — the shipped native app has no generic detail screens.'}</P>
      </Card>
      <Card>
        <H style={{ marginTop: 0 }}>Design & guardrails</H>
        <P>Golden main design; packs re-tint appearance only. Arabic shaping
          and RTL are release blockers. Sincerity · Presence · Mercy — no
          ads, no tracking, no streak shame, no leaderboards, no virtual
          currency, no premium-locking sacred content.</P>
      </Card>
      <Card>
        <H style={{ marginTop: 0 }}>Honest status</H>
        <P>Status “{status}” is registry truth, not a completeness claim.
          Licensed content, backends and native surfaces are labelled
          placeholders until they are working, licensed and QA-passed.</P>
      </Card>
    </Screen>
  );
}
