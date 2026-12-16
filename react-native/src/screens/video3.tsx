import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal, Platform, Share, Switch, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, SectionTitle, ListRow,
  Tile, CoreGrid, ProgressBar, Ring, ToggleRow, BROWN,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import { TAYIBA_NAMES } from '../data/tayiba';
import { SURAHS } from '../data/surahs';
import { ATHKAR_SETS } from '../data/golden';
import { weeklyStats, wirdSchedule } from '../data/batchLogic';
import { LESSONS, LETTERS, forms } from '../services/tayiba/qaida';
import {
  HIJRI_MONTHS, EVENTS, hijriMonthDays, hijriParts, shiftMonth,
  todayUTC, upcoming,
} from '../services/tayiba/hijri';
import {
  DHIKR_DEFAULTS, loopsFor, inLoopFor, sampleCompetition, rankOf,
  badges75, levelFor, zakatCalc, KARATS, ramadanTotals, ramadanRemaining,
  isWhiteDay, CALENDAR_EVENTS_EXTRA, QAIDA_EXTRA_LESSONS, KIDS_WORLDS,
  KIDS_XP_PER_LESSON, type CompScope, type CompPeriod, type Metrics,
  type RamadanYear,
} from '../data/video3Logic';
import { MisbahaShareSheet, StatisticsV4 } from './video4';

/**
 * Video3 gaps (Golden Quran recording 3), preview only. Enhances the
 * existing Misbaha / Names / Zakat / Ramadan / Qaida / Hijri / Stats /
 * ProgressLevels screens in place (App.tsx routes unchanged — it sits
 * outside src/). Sub-screens (competition, misbaha settings, kids…)
 * are internal views reached from Tools' Explore grid via a one-shot
 * `v3Open` pref door, since those routes take no params.
 * Persistence: existing store — prefs (scalars + JSON strings),
 * s.misbaha, s.dailyCounts, s.customAzkar. Simulated/sample and
 * licence-gated content is labelled where it appears; original
 * Qaida/Kids content only.
 */
const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;
const input = { backgroundColor: '#FFF', borderRadius: 14, padding: 14,
  minHeight: 50, color: '#111', fontSize: 15, borderWidth: 1,
  borderColor: '#E6E6EA', marginVertical: 4 } as const;
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function usePrefJson<T>(key: string, fallback: T): [T, (v: T) => void] {
  const { s, setPref } = useApp();
  let value = fallback;
  try { if (typeof s.prefs[key] === 'string') value = JSON.parse(s.prefs[key] as string); } catch { /* keep fallback */ }
  return [value, (v: T) => setPref(key, JSON.stringify(v))];
}
const shareText = (message: string) => { Share.share({ message }).catch(() => {}); };
function Sheet({ visible, onClose, children }: any) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 24,
          borderTopRightRadius: 24, padding: 22, paddingBottom: 34,
          maxHeight: '88%' }}>{children}</View>
      </View>
    </Modal>
  );
}
const SheetTitle = ({ children }: any) => (
  <Text style={{ fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 6 }}>{children}</Text>
);
function Stepper({ label, value, onChange, min = 0, max = 99999 }: any) {
  const btn = (t: string, d: number) => (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${label} ${d > 0 ? 'increase' : 'decrease'}`}
      onPress={() => onChange(Math.min(max, Math.max(min, value + d)))}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#F2F2F4',
        alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: BROWN }}>{t}</Text>
    </TouchableOpacity>
  );
  return (
    <Row style={{ flexWrap: 'nowrap', marginVertical: 5 }}>
      <Text style={{ flex: 1, minWidth: 0, fontSize: 15.5, fontWeight: '600', color: '#111' }}>{label}</Text>
      {btn('−', -1)}
      <Text style={{ minWidth: 44, textAlign: 'center', fontSize: 17,
        fontWeight: '800', color: '#111' }}>{value}</Text>
      {btn('+', 1)}
    </Row>
  );
}

/* ================= Misbaha hub ================= */
type MisbahaView = 'counter' | 'dhikr' | 'settings' | 'competition'
  | 'progress' | 'statistics' | 'wird' | 'custom';
type CustomTasbeha = { id: string; name: string; target: number };
type SessionLog = { dhikr: string; count: number; at: string };

export function MisbahaV3({ initialDhikr }: { initialDhikr?: string }) {
  const { s, update, setPref, go } = useApp();
  const [view, setView] = useState<MisbahaView>('counter');
  useEffect(() => {
    const door = s.prefs.v3Open as string;
    if (door && ['competition', 'progress', 'statistics', 'wird', 'custom', 'settings'].includes(door)) {
      setView(door as MisbahaView); setPref('v3Open', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [custom, setCustom] = usePrefJson<CustomTasbeha[]>('v3CustomTasbehas', []);
  const [targets, setTargets] = usePrefJson<Record<string, number>>('v3DhikrTargets', {});
  const [perDhikr, setPerDhikr] = usePrefJson<Record<string, number>>('v3PerDhikr', {});
  const [log, setLog] = usePrefJson<SessionLog[]>('v3MisbahaLog', []);
  const allDhikr = [
    ...DHIKR_DEFAULTS.map((d) => ({ ...d, target: targets[d.id] ?? d.target })),
    ...custom.map((c) => ({ id: c.id, ar: '', tr: c.name, meaning: 'Your custom tasbeha',
      target: targets[c.id] ?? c.target, src: 'Added by you' })),
    ...(s.customAzkar ?? []).map((name: string, i: number) => ({
      id: `personal-${i}`, ar: '', tr: name, meaning: 'From My Duas & custom athkar',
      target: targets[`personal-${i}`] ?? 100, src: 'Added by you' })),
  ];
  const startId = allDhikr.find((d) =>
    d.tr.toLowerCase() === String(initialDhikr ?? '').toLowerCase())?.id
    ?? (s.prefs.v3Dhikr as string) ?? 'subhanallah';
  const [dhikrId, setDhikrId] = useState(startId);
  const dhikr = allDhikr.find((d) => d.id === dhikrId) ?? allDhikr[0];
  const [session, setSession] = useState(0);
  const [goalSheet, setGoalSheet] = useState(false);
  const dailyGoal = Number(s.prefs.v3DailyGoal ?? 300);
  const todayCount = (s.dailyCounts ?? {})[todayKey()]?.misbaha ?? 0;

  const endSession = (count = session, name = dhikr.tr) => {
    if (count > 0) setLog([{ dhikr: name, count, at: new Date().toISOString() },
      ...log].slice(0, 30));
  };
  const pick = (id: string) => {
    endSession(); setSession(0); setDhikrId(id); setPref('v3Dhikr', id); setView('counter');
  };
  const tap = () => {
    const key = todayKey();
    const day = (s.dailyCounts ?? {})[key] ?? { athkar: 0, misbaha: 0 };
    const nextToday = day.misbaha + 1;
    update({ misbaha: s.misbaha + 1,
      dailyCounts: { ...(s.dailyCounts ?? {}), [key]: { ...day, misbaha: nextToday } } });
    setPerDhikr({ ...perDhikr, [dhikr.id]: (perDhikr[dhikr.id] ?? 0) + 1 });
    setSession(session + 1);
    if (s.prefs.v3Vibrate !== false && Platform.OS === 'web') {
      try { (navigator as any).vibrate?.(session + 1 >= dhikr.target && (session + 1) % dhikr.target === 0 ? [60, 40, 60] : 12); } catch { /* no-op */ }
    }
    if (nextToday === dailyGoal && s.prefs.v3GoalDoneDay !== key) {
      setPref('v3GoalDoneDay', key); setGoalSheet(true);
    }
  };

  if (view === 'settings') return <MisbahaSettings back={() => setView('counter')} />;
  if (view === 'competition') return <Competition back={() => setView('counter')} />;
  if (view === 'progress') return <ProgressBadges back={() => setView('counter')} />;
  if (view === 'statistics') return <StatisticsV4 back={() => setView('counter')} />;
  if (view === 'wird') return <WirdToday back={() => setView('counter')} />;
  if (view === 'custom') return (
    <CustomTasbehas back={() => setView('counter')} custom={custom}
      setCustom={setCustom} pick={pick} />);
  if (view === 'dhikr') return (
    <DhikrList back={() => setView('counter')} all={allDhikr} current={dhikr.id}
      pick={pick} targets={targets} setTargets={setTargets}
      custom={custom} setCustom={setCustom} />);

  const loops = loopsFor(session, dhikr.target);
  const inLoop = inLoopFor(session, dhikr.target);
  const beads = 33;
  const beadFilled = Math.round((inLoop / Math.max(1, dhikr.target)) * beads);
  return (
    <Screen title="Misbaha" context="Tap anywhere on the beads to count — counts stay private">
      <Row>
        {allDhikr.slice(0, 6).map((d) => (
          <Chip key={d.id} label={d.tr} selected={d.id === dhikr.id}
            onPress={() => pick(d.id)} />
        ))}
        <Chip label="All dhikr ›" onPress={() => setView('dhikr')} />
      </Row>

      {/* Tap-anywhere counting surface with the bead ring. */}
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Count ${dhikr.tr}, ${session} this session`}
        activeOpacity={0.92} onPress={tap}
        style={[{ backgroundColor: '#FFF', borderRadius: 24, padding: 18,
          marginVertical: 10, alignItems: 'center' }, shadow]}>
        {!!dhikr.ar && <Ar size={34} center>{dhikr.ar}</Ar>}
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>{dhikr.tr}</Text>
        <Muted style={{ textAlign: 'center' }}>{dhikr.meaning} · {dhikr.src}</Muted>
        <View style={{ width: 252, height: 252, marginVertical: 12 }}>
          {Array.from({ length: beads }, (_, i) => {
            const a = (i / beads) * Math.PI * 2 - Math.PI / 2;
            const r = 112;
            return (
              <View key={i} style={{ position: 'absolute',
                left: 126 + r * Math.cos(a) - 11, top: 126 + r * Math.sin(a) - 11,
                width: 22, height: 22, borderRadius: 11,
                backgroundColor: i < beadFilled ? BROWN : '#EADFC2',
                borderWidth: 1.5, borderColor: i < beadFilled ? '#6E470D' : '#C29A3B' }} />
            );
          })}
          <View style={{ position: 'absolute', left: 51, top: 51, width: 150,
            height: 150, borderRadius: 75, backgroundColor: BROWN,
            alignItems: 'center', justifyContent: 'center', padding: 12 }}>
            <Text style={{ color: '#FFF', fontSize: 52, lineHeight: 58, fontWeight: '800' }}>
              {inLoop}
            </Text>
            <Text style={{ color: '#F3E2C2', fontWeight: '700', fontSize: 12.5 }}>
              of {dhikr.target} · tap anywhere
            </Text>
          </View>
        </View>
        <Row style={{ justifyContent: 'space-around', alignSelf: 'stretch' }}>
          {[['Loops', loops], ['Session', session], ['Today', todayCount],
            ['Lifetime', s.misbaha]].map(([label, v]) => (
            <View key={label as string} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>
                {Number(v).toLocaleString()}
              </Text>
              <Muted>{label}</Muted>
            </View>
          ))}
        </Row>
      </TouchableOpacity>

      <Card>
        <Row style={{ flexWrap: 'nowrap' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
              Daily goal — {todayCount.toLocaleString()} / {dailyGoal.toLocaleString()}
            </Text>
            <Muted>{todayCount >= dailyGoal
              ? 'Goal reached today, MashaAllah. Anything more is a gift.'
              : `${(dailyGoal - todayCount).toLocaleString()} to today’s goal — a guide, not a judgement.`}</Muted>
          </View>
          <Ring pct={(todayCount / Math.max(1, dailyGoal)) * 100} size={64} />
        </Row>
        <ProgressBar pct={(todayCount / Math.max(1, dailyGoal)) * 100} />
        <Row>
          {[100, 300, 500, 1000].map((g) => (
            <Chip key={g} label={`${g}/day`} selected={dailyGoal === g}
              onPress={() => setPref('v3DailyGoal', g)} />
          ))}
        </Row>
        <Row style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
          <Text style={{ flex: 1, fontWeight: '600', color: '#111', paddingRight: 8 }}>
            Remind me after each prayer
          </Text>
          <Switch value={!!s.prefs.v3RemindAfterPrayer}
            onValueChange={(v) => setPref('v3RemindAfterPrayer', v)}
            accessibilityLabel="Remind me after each prayer"
            trackColor={{ true: BROWN, false: '#D8D8DC' }} />
        </Row>
        <Muted>Preference saved. Prayer-time notifications are delivered by the
          native app; this preview does not schedule them.</Muted>
      </Card>

      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn ghost label="↺ Reset session"
          style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => { endSession(); setSession(0); }} />
        <Btn ghost label="♛ Trophy"
          style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => setView('competition')} />
        <Btn ghost label="⚙ Settings"
          style={{ flex: 1, paddingHorizontal: 8, marginHorizontal: 0 }}
          onPress={() => setView('settings')} />
      </Row>
      <SectionTitle>Your remembrance</SectionTitle>
      <CoreGrid>
        <Tile glyph="◎" label="Progress & badges" detail="Levels · 75 badges"
          onPress={() => setView('progress')} />
        <Tile glyph="▦" label="Statistics" detail="Week · top · recent"
          onPress={() => setView('statistics')} />
        <Tile glyph="☀" label="Today's wird" detail="Portion & athkar"
          onPress={() => setView('wird')} />
        <Tile glyph="✎" label="Custom tasbehas" detail={`${custom.length} saved`}
          onPress={() => setView('custom')} />
        <Tile glyph="✦" label="Athkar sets" detail="Morning · evening"
          onPress={() => go('Athkar')} />
        <Tile glyph="♛" label="Competition" detail="Simulated sample"
          onPress={() => setView('competition')} />
      </CoreGrid>

      <MisbahaShareSheet visible={goalSheet} dhikrName={dhikr.tr}
        goal={dailyGoal} onClose={() => setGoalSheet(false)} />
    </Screen>
  );
}

function DhikrList({ back, all, current, pick, targets, setTargets, custom, setCustom }: any) {
  const [q, setQ] = useState('');
  const [name, setName] = useState('');
  const [newTarget, setNewTarget] = useState('100');
  const [editing, setEditing] = useState<any>(null);
  const [editTarget, setEditTarget] = useState('33');
  const list = all.filter((d: any) => !q
    || d.tr.toLowerCase().includes(q.toLowerCase())
    || d.meaning.toLowerCase().includes(q.toLowerCase()) || d.ar.includes(q.trim()));
  return (
    <Screen title="Choose dhikr" context="Search, set a target, or add your own">
      <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />
      <TextInput value={q} onChangeText={setQ} placeholder="Search dhikr…"
        placeholderTextColor="#9A9AA0" accessibilityLabel="Search dhikr" style={input} />
      {list.map((d: any) => (
        <Card key={d.id}>
          <Row style={{ flexWrap: 'nowrap' }}>
            <TouchableOpacity accessibilityRole="button" style={{ flex: 1, paddingRight: 8 }}
              accessibilityLabel={`Count ${d.tr}`} onPress={() => pick(d.id)}>
              {!!d.ar && <Ar size={24}>{d.ar}</Ar>}
              <Text style={{ fontWeight: '800', fontSize: 15.5, color: '#111' }}>
                {d.tr}{d.id === current ? ' · counting' : ''}
              </Text>
              <Muted>{d.meaning} · target {d.target} · {d.src}</Muted>
            </TouchableOpacity>
            <Btn ghost label="Target" style={{ paddingHorizontal: 12,
              marginHorizontal: 0 }} onPress={() => {
              setEditing(d); setEditTarget(String(d.target)); }} />
          </Row>
        </Card>
      ))}
      {list.length === 0 && <Card><P>No dhikr matches “{q}”.</P></Card>}
      <SectionTitle>Add custom dhikr</SectionTitle>
      <Card>
        <TextInput value={name} onChangeText={setName} placeholder="Dhikr name (e.g. Ya Lateef)"
          placeholderTextColor="#9A9AA0" accessibilityLabel="Custom dhikr name" style={input} />
        <TextInput value={newTarget} onChangeText={setNewTarget} keyboardType="numeric"
          placeholder="Target" placeholderTextColor="#9A9AA0"
          accessibilityLabel="Custom dhikr target" style={input} />
        <Btn label="Add custom dhikr" onPress={() => {
          if (!name.trim()) return;
          setCustom([...custom, { id: `custom-${Date.now()}`, name: name.trim(),
            target: Math.max(1, parseInt(newTarget, 10) || 100) }]);
          setName('');
        }} />
      </Card>
      <Sheet visible={!!editing} onClose={() => setEditing(null)}>
        <SheetTitle>Target — {editing?.tr}</SheetTitle>
        <Row>
          {[33, 100, 500, 1000].map((t) => (
            <Chip key={t} label={String(t)} selected={editTarget === String(t)}
              onPress={() => setEditTarget(String(t))} />
          ))}
        </Row>
        <TextInput value={editTarget} onChangeText={setEditTarget} keyboardType="numeric"
          accessibilityLabel="Target count" style={input} />
        <Btn label="Save target" onPress={() => {
          setTargets({ ...targets,
            [editing.id]: Math.max(1, parseInt(editTarget, 10) || editing.target) });
          setEditing(null);
        }} />
        <Btn ghost label="Cancel" onPress={() => setEditing(null)} />
      </Sheet>
    </Screen>
  );
}

function CustomTasbehas({ back, custom, setCustom, pick }: any) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('100');
  return (
    <Screen title="Custom tasbehas" context="Your own phrases and targets, kept on this device">
      <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />
      {custom.length === 0 && (
        <Card><P>No custom tasbehas yet. Add one below — for example a Name of
          Allah you are reflecting on this week.</P></Card>)}
      {custom.map((c: CustomTasbeha) => (
        <Card key={c.id}>
          <Row>
            <View style={{ flex: 1, minWidth: 120 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>{c.name}</Text>
              <Muted>Target {c.target}</Muted>
            </View>
            <Btn label="Count" onPress={() => pick(c.id)} />
            <Btn ghost label="Delete" onPress={() =>
              setCustom(custom.filter((x: CustomTasbeha) => x.id !== c.id))} />
          </Row>
        </Card>
      ))}
      <SectionTitle>New tasbeha</SectionTitle>
      <Card>
        <TextInput value={name} onChangeText={setName} placeholder="Name"
          placeholderTextColor="#9A9AA0" accessibilityLabel="Tasbeha name" style={input} />
        <TextInput value={target} onChangeText={setTarget} keyboardType="numeric"
          placeholder="Target" placeholderTextColor="#9A9AA0"
          accessibilityLabel="Tasbeha target" style={input} />
        <Btn label="Add tasbeha" onPress={() => {
          if (!name.trim()) return;
          setCustom([...custom, { id: `custom-${Date.now()}`, name: name.trim(),
            target: Math.max(1, parseInt(target, 10) || 100) }]);
          setName('');
        }} />
      </Card>
    </Screen>
  );
}

function MisbahaSettings({ back }: any) {
  const { s, update, setPref } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState('');
  return (
    <Screen title="Misbaha settings" context="General · counter · sound · your data">
      <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />
      <SectionTitle>General</SectionTitle>
      <ToggleRow glyph="☾" label="Remind after each prayer"
        detail="Preference saved; native app delivers the reminder"
        pref="v3RemindAfterPrayer" />
      <Card>
        <Text style={{ fontWeight: '800', color: '#111' }}>Daily goal</Text>
        <Row>
          {[100, 300, 500, 1000].map((g) => (
            <Chip key={g} label={`${g}/day`}
              selected={Number(s.prefs.v3DailyGoal ?? 300) === g}
              onPress={() => setPref('v3DailyGoal', g)} />
          ))}
        </Row>
        <Text style={{ fontWeight: '800', color: '#111', marginTop: 8 }}>
          Display name (competition)
        </Text>
        <TextInput value={String(s.prefs.v3DisplayName ?? '')}
          onChangeText={(v) => setPref('v3DisplayName', v)}
          placeholder="e.g. Abu Maryam (optional)"
          placeholderTextColor="#9A9AA0" accessibilityLabel="Display name" style={input} />
      </Card>
      <SectionTitle>Counter</SectionTitle>
      <ToggleRow glyph="◉" label="Vibrate on each count"
        detail="Web preview vibrates where the device supports it" pref="v3Vibrate" />
      <ToggleRow glyph="◎" label="Stronger pulse at target"
        detail="A double pulse when a loop completes" pref="v3TargetPulse" />
      <ToggleRow glyph="☀" label="Keep screen awake while counting"
        detail="Native surface; preference saved here" pref="keepScreenOn" />
      <SectionTitle>Sound</SectionTitle>
      <ToggleRow glyph="♪" label="Count click sound"
        detail="Licensed sound pack in the native app — silent in preview"
        pref="v3CountSound" />
      <ToggleRow glyph="✦" label="Loop-complete chime"
        detail="Licensed sound pack in the native app — silent in preview"
        pref="v3LoopChime" />
      <Card>
        <Text style={{ fontWeight: '800', color: '#111' }}>Sound volume</Text>
        <Row>
          {[0, 25, 50, 75, 100].map((v) => (
            <Chip key={v} label={`${v}%`}
              selected={Number(s.prefs.v3SoundVolume ?? 50) === v}
              onPress={() => setPref('v3SoundVolume', v)} />
          ))}
        </Row>
      </Card>
      <SectionTitle>Your data</SectionTitle>
      <Card>
        <P>Lifetime counts: {s.misbaha.toLocaleString()}. Data lives on this
          device (preview storage); export before clearing anything.</P>
        {!!msg && <Muted>{msg}</Muted>}
        <Btn ghost label="Export misbaha data" onPress={() => shareText(JSON.stringify({
          exportedAt: new Date().toISOString(), lifetime: s.misbaha,
          dailyCounts: s.dailyCounts, perDhikr: s.prefs.v3PerDhikr ?? '{}',
          customTasbehas: s.prefs.v3CustomTasbehas ?? '[]',
        }, null, 2))} />
        {!confirmDelete
          ? <Btn ghost label="Delete misbaha data…" onPress={() => setConfirmDelete(true)} />
          : (
            <>
              <P>Delete lifetime count, daily counts, per-dhikr totals, sessions
                and custom tasbehas? This cannot be undone.</P>
              <Btn label="Yes, delete misbaha data" onPress={() => {
                update({ misbaha: 0, dailyCounts: {} });
                ['v3PerDhikr', 'v3MisbahaLog', 'v3CustomTasbehas', 'v3DhikrTargets']
                  .forEach((k) => setPref(k, k === 'v3MisbahaLog' || k === 'v3CustomTasbehas' ? '[]' : '{}'));
                setConfirmDelete(false); setMsg('Misbaha data deleted from this device.');
              }} />
              <Btn ghost label="Keep my data" onPress={() => setConfirmDelete(false)} />
            </>
          )}
      </Card>
    </Screen>
  );
}

function Competition({ back }: any) {
  const { s, setPref } = useApp();
  const [scope, setScope] = useState<CompScope>('individuals');
  const [period, setPeriod] = useState<CompPeriod>('week');
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(String(s.prefs.v3DisplayName ?? ''));
  const rows = sampleCompetition(scope, period);
  const week = weeklyStats({}, s.dailyCounts ?? {});
  const yourCount = period === 'today'
    ? (s.dailyCounts ?? {})[todayKey()]?.misbaha ?? 0
    : period === 'week' ? week.totals.misbaha : s.misbaha;
  const yourRank = rankOf(yourCount, rows);
  const podium = rows.slice(0, 3);
  const heights = [86, 118, 64];
  const order = [1, 0, 2];
  return (
    <Screen title="Competition" context="Simulated sample — no real people, nothing uploaded">
      <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />
      <Card style={{ backgroundColor: '#FBF3DC', borderWidth: 1, borderColor: '#C29A3B' }}>
        <Badge label="SIMULATED · SAMPLE DATA" />
        <Muted>Every row below except “You” is a clearly-labelled sample
          (“Sample — City A” and similar). There is no live leaderboard in
          this preview and your counts never leave this device. Worship is
          not a numbers game — this screen only previews the layout.</Muted>
      </Card>
      <Row>
        {(['individuals', 'cities', 'countries'] as CompScope[]).map((x) => (
          <Chip key={x} label={x[0].toUpperCase() + x.slice(1)}
            selected={scope === x} onPress={() => setScope(x)} />
        ))}
      </Row>
      <Row>
        {([['today', 'Today'], ['week', 'Week'], ['month', 'Month'], ['all', 'All time']] as [CompPeriod, string][]).map(([x, label]) => (
          <Chip key={x} label={label} selected={period === x}
            onPress={() => setPeriod(x)} />
        ))}
      </Row>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end',
          justifyContent: 'center', marginTop: 6 }}>
          {order.map((idx) => podium[idx] && (
            <View key={idx} style={{ width: '30%', alignItems: 'center', marginHorizontal: 4 }}>
              <Text style={{ fontSize: idx === 0 ? 34 : 26, color: BROWN }}>
                {idx === 0 ? '♛' : '♟'}
              </Text>
              <Text numberOfLines={2} style={{ fontWeight: '800', color: '#111',
                textAlign: 'center', fontSize: 12.5 }}>{podium[idx].name}</Text>
              <Muted>{podium[idx].count.toLocaleString()}</Muted>
              <View style={{ width: '100%', height: heights[idx], marginTop: 6,
                borderTopLeftRadius: 10, borderTopRightRadius: 10,
                backgroundColor: idx === 0 ? BROWN : '#EADFC2',
                alignItems: 'center', paddingTop: 8 }}>
                <Text style={{ fontWeight: '800', fontSize: 20,
                  color: idx === 0 ? '#FFF' : BROWN }}>{idx + 1}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>
      <Card style={{ borderWidth: 1.5, borderColor: BROWN }}>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Text style={{ width: 44, fontWeight: '800', fontSize: 17, color: BROWN }}>
            #{yourRank}
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: '#111' }}>
              You{String(s.prefs.v3DisplayName ?? '') ? ` — ${s.prefs.v3DisplayName}` : ''} (this device)
            </Text>
            <Muted>{yourCount.toLocaleString()} counted
              {period === 'month' ? ' · month shows lifetime in preview' : ''}</Muted>
          </View>
          <Btn ghost label="Edit name" onPress={() => setEditingName(true)} />
        </Row>
      </Card>
      {rows.map((r, i) => (
        <ListRow key={r.name} glyph={String(i + 1)} label={r.name}
          value={r.count.toLocaleString()} />
      ))}
      <Sheet visible={editingName} onClose={() => setEditingName(false)}>
        <SheetTitle>Your display name</SheetTitle>
        <Muted>Stored only on this device in the preview.</Muted>
        <TextInput value={name} onChangeText={setName} placeholder="Display name"
          placeholderTextColor="#9A9AA0" accessibilityLabel="Display name" style={input} />
        <Btn label="Save name" onPress={() => {
          setPref('v3DisplayName', name.trim()); setEditingName(false); }} />
        <Btn ghost label="Cancel" onPress={() => setEditingName(false)} />
      </Sheet>
    </Screen>
  );
}

/* ================= Progress levels + 75 badges / Statistics / Wird ================= */
function metricsOf(s: any): Metrics {
  const athkar = ATHKAR_SETS.filter((x) => x.id !== 'favorites')
    .reduce((a, x) => a + Math.min(s.athkarDone?.[x.id] || 0, x.items.length), 0);
  let qaida = 0; let kidsXp = 0;
  try { qaida = (JSON.parse(s.prefs.v3QaidaDone ?? '[]') as number[]).length; } catch { /* */ }
  try { kidsXp = Number(JSON.parse(s.prefs.v3Kids ?? '{}').xp ?? 0); } catch { /* */ }
  return {
    pages: new Set(Object.values(s.readingLog ?? {}).flat()).size,
    athkar, misbaha: s.misbaha ?? 0,
    prayers: Object.values(s.prayed ?? {}).filter(Boolean).length,
    fasts: s.fasts ?? 0, bookmarks: (s.bookmarks ?? []).length,
    qaida, kidsXp, giving: (s.ledger ?? []).length,
  };
}
export function ProgressBadges({ back }: { back?: () => void }) {
  const { s } = useApp();
  const [cat, setCat] = useState('All');
  const m = metricsOf(s);
  const points = m.pages * 10 + m.athkar * 5 + Math.floor(m.misbaha / 10)
    + m.prayers * 5 + m.fasts * 20 + m.qaida * 30 + m.kidsXp;
  const level = levelFor(points);
  const badges = badges75(m);
  const earned = badges.filter((b) => b.earned).length;
  const cats = ['All', ...Array.from(new Set(badges.map((b) => b.cat)))];
  const shown = cat === 'All' ? badges : badges.filter((b) => b.cat === cat);
  return (
    <Screen title="Progress & badges"
      context="Descriptive only — levels describe the journey, never score it">
      {!!back && <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />}
      <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
        <Text style={{ fontSize: 30, color: BROWN }}>◎</Text>
        <Text style={{ fontSize: 25, fontWeight: '800', color: '#111' }}>{level.name}</Text>
        <Muted style={{ textAlign: 'center' }}>
          Level {level.index + 1} of 7 · {points.toLocaleString()} journey points
          from your on-device record
          {level.next ? ` · next: ${level.next.name}` : ' · highest level'}
        </Muted>
        <View style={{ alignSelf: 'stretch' }}><ProgressBar pct={level.pct} /></View>
        <Muted>{m.pages} pages · {m.athkar} athkar · {m.misbaha.toLocaleString()} dhikr
          · {earned}/75 badges earned</Muted>
      </Card>
      <SectionTitle>Levels</SectionTitle>
      {['Beginning', 'Settling in', 'Growing roots', 'Steady light', 'Deepening',
        'Flourishing', 'A life of remembrance'].map((name, i) => (
        <ListRow key={name} glyph={i === level.index ? '●' : i < level.index ? '✓' : '○'}
          label={name} value={i === level.index ? 'You are here' : undefined} />
      ))}
      <SectionTitle>Badges — {earned} of 75</SectionTitle>
      <Row>
        {cats.map((c) => (
          <Chip key={c} label={c} selected={cat === c} onPress={() => setCat(c)} />
        ))}
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {shown.map((b) => (
          <View key={b.id} style={[{ width: '30%', margin: '1.5%', borderRadius: 16,
            padding: 12, alignItems: 'center', minHeight: 118,
            backgroundColor: b.earned ? '#FBF3DC' : '#FFF',
            borderWidth: 1, borderColor: b.earned ? '#C29A3B' : '#E6E6EA',
            opacity: b.earned ? 1 : 0.72 }, shadow]}>
            <Text style={{ fontSize: 24, color: b.earned ? BROWN : '#B9B9BE',
              fontWeight: '800' }}>{b.earned ? b.glyph : '🔒'}</Text>
            <Text style={{ fontSize: 10, fontWeight: '800', color: BROWN,
              letterSpacing: 0.5, marginTop: 4 }}>{b.cat.toUpperCase()}</Text>
            <Text numberOfLines={3} style={{ fontSize: 11.5, lineHeight: 15,
              textAlign: 'center', color: '#111', fontWeight: '600', marginTop: 2 }}>
              {b.label}
            </Text>
            <Muted>{b.earned ? 'Earned ✓'
              : `${Math.min(b.have, b.need).toLocaleString()} / ${b.need.toLocaleString()}`}</Muted>
          </View>
        ))}
      </View>
      <Muted style={{ marginTop: 10 }}>A quiet week takes nothing away. There are
        no streaks to break — badges only ever describe what has been done.</Muted>
    </Screen>
  );
}

export function StatisticsV3({ back }: { back?: () => void }) {
  const { s, go, setPref } = useApp();
  const [perDhikr] = usePrefJson<Record<string, number>>('v3PerDhikr', {});
  const [log] = usePrefJson<SessionLog[]>('v3MisbahaLog', []);
  const [custom] = usePrefJson<CustomTasbeha[]>('v3CustomTasbehas', []);
  const week = weeklyStats(s.readingLog ?? {}, s.dailyCounts ?? {});
  const maxPages = Math.max(1, ...week.days.map((d) => d.pages));
  const nameOf = (id: string) => DHIKR_DEFAULTS.find((d) => d.id === id)?.tr
    ?? custom.find((c) => c.id === id)?.name ?? id;
  const top = Object.entries(perDhikr).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const prayed = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    .filter((p) => s.prayed?.[p]).length;
  return (
    <Screen title="Statistics"
      context="Reading, athkar and misbaha — honest, private, descriptive">
      {!!back && <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />}
      <SectionTitle>This week</SectionTitle>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end',
          justifyContent: 'space-between', height: 110 }}>
          {week.days.map((d) => (
            <View key={d.dateKey} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: BROWN }}>
                {d.pages || ''}
              </Text>
              <View style={{ width: 22, borderRadius: 6, marginTop: 3,
                height: Math.max(4, (d.pages / maxPages) * 72),
                backgroundColor: d.pages ? BROWN : '#E6E6EA' }} />
              <Text style={{ fontSize: 11.5, color: '#6E6E73', marginTop: 5 }}>
                {new Date(`${d.dateKey}T12:00:00`)
                  .toLocaleDateString(undefined, { weekday: 'narrow' })}
              </Text>
            </View>
          ))}
        </View>
        <Muted>{week.anyRecorded
          ? `This week: ${week.totals.pages} pages · ${week.totals.athkar} athkar counts · ${week.totals.misbaha} misbaha counts. Daily averages: ${(week.averages.pages).toFixed(1)} pages · ${(week.averages.athkar).toFixed(1)} athkar · ${(week.averages.misbaha).toFixed(1)} misbaha.`
          : 'Nothing recorded this week yet — open the Mushaf, count athkar or use the misbaha and your week will be described here, from this device only.'}</Muted>
      </Card>
      <SectionTitle>Top dhikr</SectionTitle>
      {top.length === 0
        ? <Card><P>No per-dhikr counts yet — count on the Misbaha and your most-remembered phrases will appear here.</P></Card>
        : top.map(([id, n], i) => (
          <Card key={id}>
            <Row style={{ flexWrap: 'nowrap' }}>
              <Text style={{ width: 34, fontWeight: '800', color: BROWN }}>{i + 1}</Text>
              <Text style={{ flex: 1, fontWeight: '700', color: '#111' }}>{nameOf(id)}</Text>
              <Text style={{ fontWeight: '800', color: '#111' }}>{n.toLocaleString()}</Text>
            </Row>
            <ProgressBar pct={(n / Math.max(1, top[0][1])) * 100} height={5} />
          </Card>
        ))}
      <SectionTitle>Recent sessions</SectionTitle>
      {log.length === 0
        ? <Card><P>No finished sessions yet. Resetting or switching dhikr saves the session here.</P></Card>
        : log.slice(0, 8).map((x, i) => (
          <ListRow key={i} glyph="◉" label={`${x.dhikr} — ${x.count.toLocaleString()}`}
            value={new Date(x.at).toLocaleDateString(undefined,
              { day: 'numeric', month: 'short' })} />
        ))}
      <SectionTitle>Today</SectionTitle>
      <Card>
        <P>Prayers marked today: {prayed} of 5 · Last read {s.lastRead} ·
          lifetime dhikr {s.misbaha.toLocaleString()} · istighfar {s.istighfar.toLocaleString()}.</P>
        <Row>
          <Btn ghost label="Today's wird" onPress={() => { setPref('v3Open', 'wird'); go('Misbaha'); }} />
          <Btn ghost label="Progress & badges" onPress={() => go('ProgressLevels')} />
          <Btn ghost label="Open tracker" onPress={() => go('Tracker')} />
        </Row>
      </Card>
    </Screen>
  );
}

export function WirdToday({ back }: { back?: () => void }) {
  const { s, go, update } = useApp();
  const schedule = s.khatmah ? wirdSchedule(s.khatmah) : [];
  const today = schedule.find((x) => x.isToday)
    ?? schedule.find((x) => x.state === 'current');
  const read = SURAHS.slice(0, Math.max(0, s.lastSurah - 1))
    .reduce((a, x) => a + x.ayahs, 0);
  const openPage = (page: number) => {
    update({ mushafPositions: { ...s.mushafPositions,
      [s.editionId]: Math.min(604, Math.max(1, page)) } });
    go('Quran');
  };
  return (
    <Screen title="Today's wird" context="Your portion for today — mercy catch-up, never escalation">
      {!!back && <Btn ghost label="‹ Misbaha" onPress={back} style={{ alignSelf: 'flex-start' }} />}
      <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
        <Ring pct={(read / 6236) * 100} size={104} label="of the Quran" />
        <Muted style={{ textAlign: 'center' }}>Last read {s.lastRead}</Muted>
      </Card>
      {today ? (
        <Card>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111' }}>
            Day {today.n} — pages {today.from}–{today.to}
          </Text>
          <Muted>{today.isToday ? 'Today’s portion' : 'Current portion'} in your
            {s.khatmah ? ` ${s.khatmah.days}-day` : ''} khatmah plan. Missed a day?
            The plan extends — it never auto-escalates.</Muted>
          <Btn label={`Read from page ${today.from}`}
            onPress={() => openPage(today.from)} />
          <Btn ghost label="Khatmah details" onPress={() => go('KhatmahDetails')} />
        </Card>
      ) : (
        <Card>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#111' }}>No khatmah plan yet</Text>
          <Muted>Start a gentle plan and today’s portion will live here.</Muted>
          <Btn label="Plan a khatmah" onPress={() => go('KhatmahCreate')} />
          <Btn ghost label="Continue reading" onPress={() => go('Quran')} />
        </Card>
      )}
      <SectionTitle>Athkar today</SectionTitle>
      {ATHKAR_SETS.filter((x) => x.id !== 'favorites').map((set) => {
        const done = Math.min(s.athkarDone?.[set.id] || 0, set.items.length);
        return (
          <Card key={set.id}>
            <Row style={{ flexWrap: 'nowrap' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: '#111' }}>{set.title}</Text>
                <Muted>{set.when} · {done}/{set.items.length} done</Muted>
                <ProgressBar pct={(done / set.items.length) * 100} height={5} />
              </View>
              <Btn ghost label={done >= set.items.length ? 'Repeat' : 'Count'}
                onPress={() => go('AthkarCounter', { id: set.id })} />
            </Row>
          </Card>
        );
      })}
      <ListRow glyph="◉" label="Misbaha daily goal"
        value={`${(s.dailyCounts ?? {})[todayKey()]?.misbaha ?? 0} / ${Number(s.prefs.v3DailyGoal ?? 300)}`}
        onPress={() => go('Misbaha')} />
    </Screen>
  );
}

/** Tools Explore grid (video3): doors into the enhanced screens. */
export function ToolsExploreV3() {
  const { go, setPref } = useApp();
  const door = (view: string, route: string) => () => {
    setPref('v3Open', view); go(route);
  };
  return (
    <>
      <SectionTitle>Explore</SectionTitle>
      <CoreGrid>
        <Tile glyph="◉" label="Misbaha" detail="Beads · tap anywhere" route="Misbaha" />
        <Tile glyph="♛" label="Competition" detail="Simulated sample"
          onPress={door('competition', 'Misbaha')} />
        <Tile glyph="◎" label="Progress" detail="Levels · 75 badges" route="ProgressLevels" />
        <Tile glyph="▦" label="Statistics" detail="Week · top · recent" route="Stats" />
        <Tile glyph="☀" label="Today's wird" detail="Portion & athkar"
          onPress={door('wird', 'Misbaha')} />
        <Tile glyph="✎" label="Custom tasbehas" detail="Your phrases"
          onPress={door('custom', 'Misbaha')} />
        <Tile glyph="✦" label="99 Names" detail="Grid · meanings" route="Names" />
        <Tile glyph="☾" label="Islamic Calendar" detail="Events · white days" route="Hijri" />
        <Tile glyph="✧" label="Zakat" detail="Simple & advanced" route="Zakat" />
        <Tile glyph="☪" label="Ramadan" detail="Make-up tracker" route="Ramadan" />
        <Tile glyph="ا" label="Qaida Nooraniyah" detail="17 lessons" route="Qaida" />
        <Tile glyph="❀" label="Quran Kids" detail="10 worlds"
          onPress={door('kids', 'Qaida')} />
      </CoreGrid>
    </>
  );
}

/* ================= Islamic calendar ================= */
export function CalendarV3() {
  const { s, setPref } = useApp();
  const [anchor, setAnchor] = useState(() => todayUTC(new Date()));
  const [filter, setFilter] = useState('All');
  const days = useMemo(() => hijriMonthDays(anchor), [anchor]);
  const head = hijriParts(days[0]);
  const todayH = hijriParts(todayUTC(new Date()));
  const allEvents = [...EVENTS, ...CALENDAR_EVENTS_EXTRA];
  const eventFor = (h: { month: number; day: number }) =>
    allEvents.find((e) => e.month === h.month && e.day === h.day);
  const remind = (name: string) => !!s.prefs[`v3CalRemind:${name}`];
  const upcomingList = useMemo(() => upcoming(todayUTC(new Date())), []);
  const extraUpcoming = useMemo(() => {
    const out: { name: string; note?: string; date: Date; hijri: any }[] = [];
    for (let i = 0; i < 400 && out.length < 6; i++) {
      const d = new Date(todayUTC(new Date()).getTime() + i * 86400000);
      const h = hijriParts(d);
      const e = CALENDAR_EVENTS_EXTRA.find((x) => x.month === h.month && x.day === h.day);
      if (e) out.push({ ...e, date: d, hijri: h });
    }
    return out;
  }, []);
  const merged = [...upcomingList.slice(0, 8).map((e) => ({ ...e })),
    ...extraUpcoming].sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 10);
  const shown = merged.filter((e) => filter === 'All'
    || (filter === 'Ramadan & Eid' && /Ramadan|Eid|Laylat|Shawwal/.test(e.name))
    || (filter === 'White days' && false));
  const whiteUpcoming = useMemo(() => {
    const out: { date: Date; hijri: any }[] = [];
    for (let i = 0; i < 62 && out.length < 3; i++) {
      const d = new Date(todayUTC(new Date()).getTime() + i * 86400000);
      const h = hijriParts(d);
      if (h.day === 13) out.push({ date: d, hijri: h });
    }
    return out;
  }, []);
  const fmt = (d: Date) => d.toLocaleDateString(undefined,
    { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const eventRow = (name: string, value: string, note?: string) => (
    <Card key={`${name}-${value}`}>
      <Row style={{ flexWrap: 'nowrap' }}>
        <Text style={{ fontSize: 20, color: BROWN, width: 34, textAlign: 'center' }}>☾</Text>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ fontWeight: '800', color: '#111' }}>{name}</Text>
          <Muted>{value}{note ? ` · ${note}` : ''}</Muted>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Switch value={remind(name)}
            onValueChange={(v) => setPref(`v3CalRemind:${name}`, v)}
            accessibilityLabel={`Remind me: ${name}`}
            trackColor={{ true: BROWN, false: '#D8D8DC' }} />
          <Muted>Remind</Muted>
        </View>
      </Row>
    </Card>
  );
  return (
    <Screen title="Islamic Calendar"
      context="Umm al-Qura — moon-sighting may shift a day locally">
      <Card>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <Btn ghost label="‹ Prev" style={{ paddingHorizontal: 12,
            marginHorizontal: 0 }}
            onPress={() => setAnchor(shiftMonth(days, -1))} />
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#111', flex: 1,
            textAlign: 'center' }}>
            {HIJRI_MONTHS[head.month - 1]} {head.year} AH
          </Text>
          <Btn ghost label="Next ›" style={{ paddingHorizontal: 12,
            marginHorizontal: 0 }}
            onPress={() => setAnchor(shiftMonth(days, 1))} />
        </Row>
        <Muted style={{ textAlign: 'center' }}>
          Today: {todayH.day} {HIJRI_MONTHS[todayH.month - 1]} {todayH.year} AH
          {isWhiteDay(todayH.day) ? ' · a white day (13–15) — fasting recommended' : ''}
        </Muted>
        <Row style={{ marginTop: 10 }}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <Text key={d} style={{ width: '14.28%', textAlign: 'center',
              fontWeight: '800', color: '#6E6E73', fontSize: 12 }}>{d}</Text>
          ))}
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: days[0].getUTCDay() }, (_, i) => (
            <View key={`b${i}`} style={{ width: '14.28%', height: 54 }} />
          ))}
          {days.map((d) => {
            const h = hijriParts(d);
            const ev = eventFor(h);
            const isToday = h.day === todayH.day && h.month === todayH.month
              && h.year === todayH.year;
            const special = h.month === 9 || (h.month === 10 && h.day === 1)
              || (h.month === 12 && h.day === 10);
            return (
              <View key={d.toISOString()} style={{ width: '14.28%', height: 54,
                alignItems: 'center', justifyContent: 'center', borderRadius: 12,
                backgroundColor: isToday ? '#FBF3DC' : special ? '#F7ECD2' : 'transparent',
                borderWidth: isToday ? 1.5 : 0, borderColor: BROWN }}>
                <Text style={{ fontWeight: '800', fontSize: 15,
                  color: isToday ? BROWN : '#111' }}>{h.day}</Text>
                <Text style={{ fontSize: 10, color: '#9A9AA0' }}>
                  {d.getUTCDate()}/{d.getUTCMonth() + 1}
                </Text>
                {!!ev && <View style={{ width: 6, height: 6, borderRadius: 3,
                  backgroundColor: BROWN, marginTop: 2 }} />}
                {isWhiteDay(h.day) && !ev && (
                  <View style={{ width: 6, height: 6, borderRadius: 3,
                    backgroundColor: '#C9C9CE', marginTop: 2 }} />)}
              </View>
            );
          })}
        </View>
        <Muted>● event · ○ white day (13, 14, 15 — “fast three days each month”,
          Al-Bukhari 1981) · shaded: Ramadan & Eid days</Muted>
        {days.filter((d) => eventFor(hijriParts(d))).map((d) => {
          const h = hijriParts(d); const ev = eventFor(h)!;
          return <Muted key={ev.name} style={{ marginTop: 4 }}>
            ● {h.day} {HIJRI_MONTHS[h.month - 1]} — {ev.name}
            {ev.note ? ` · ${ev.note}` : ''}</Muted>;
        })}
      </Card>
      <Row>
        {['All', 'Ramadan & Eid', 'White days'].map((f) => (
          <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </Row>
      {filter === 'White days' ? (
        <>
          <SectionTitle>White days ahead</SectionTitle>
          {whiteUpcoming.map(({ date, hijri }) => eventRow(
            `White days — 13–15 ${HIJRI_MONTHS[hijri.month - 1]}`,
            `from ${fmt(date)}`, 'Fast the 13th, 14th and 15th'))}
        </>
      ) : (
        <>
          <SectionTitle>Upcoming events</SectionTitle>
          {shown.map((e) => eventRow(e.name,
            `${e.hijri.day} ${HIJRI_MONTHS[e.hijri.month - 1]} ${e.hijri.year} AH · ${fmt(e.date)}`,
            (e as any).note))}
        </>
      )}
      <Muted style={{ marginTop: 8 }}>Remind toggles are saved preferences; the
        native app delivers the notifications. Dates follow Umm al-Qura and
        may differ by a day with local moon-sighting.</Muted>
    </Screen>
  );
}

/* ================= 99 Names ================= */
export function NamesV3() {
  const { go } = useApp();
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(33);
  const [open, setOpen] = useState<number | null>(null);
  const list = TAYIBA_NAMES.filter((n) => !q
    || n.tr.toLowerCase().includes(q.toLowerCase())
    || n.en.toLowerCase().includes(q.toLowerCase()) || n.ar.includes(q.trim()));
  const selected = TAYIBA_NAMES.find((n) => n.n === open);
  return (
    <Screen title="99 Names of Allah"
      context="Arabic · transliteration · meaning — tap a name to expand">
      <TextInput value={q} onChangeText={setQ} placeholder="Search name or meaning…"
        placeholderTextColor="#9A9AA0" accessibilityLabel="Search names" style={input} />
      <Muted>{list.length} of 99 names</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {list.slice(0, shown).map((n) => (
          <TouchableOpacity accessibilityRole="button" key={n.n} accessibilityLabel={`${n.tr}, ${n.en}`}
            accessibilityState={{ selected: open === n.n }}
            onPress={() => setOpen(open === n.n ? null : n.n)}
            style={[{ width: '30%', margin: '1.5%', borderRadius: 16, padding: 12,
              alignItems: 'center', minHeight: 118, backgroundColor: '#FFF',
              borderWidth: open === n.n ? 2 : 1,
              borderColor: open === n.n ? BROWN : '#E6E6EA' }, shadow]}>
            <Text style={{ color: BROWN, fontWeight: '800', fontSize: 12 }}>{n.n}</Text>
            <Text style={{ fontFamily: QURAN_FONT, fontSize: 24, lineHeight: 40,
              color: '#111', writingDirection: 'rtl', textAlign: 'center' }}>{n.ar}</Text>
            <Text numberOfLines={2} style={{ fontWeight: '700', fontSize: 12,
              textAlign: 'center', color: '#111' }}>{n.tr}</Text>
            <Muted>{n.en}</Muted>
          </TouchableOpacity>
        ))}
      </View>
      {shown < list.length && (
        <Btn ghost label={`Show more names (${Math.min(shown, list.length)} of ${list.length} shown)`}
          onPress={() => setShown((v) => v + 33)} />
      )}
      {list.length === 0 && <Card><P>No name matches “{q}”.</P></Card>}
      {!!selected && (
        <Card style={{ backgroundColor: '#FDF6E0', borderWidth: 1, borderColor: '#C29A3B' }}>
          <Badge label={`NAME ${selected.n} OF 99`} />
          <Ar onCream size={44} center>{selected.ar}</Ar>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#111',
            textAlign: 'center' }}>{selected.tr}</Text>
          <P style={{ textAlign: 'center', marginTop: 4 }}>{selected.en}</P>
          <Muted style={{ textAlign: 'center' }}>
            “Allah has ninety-nine names; whoever memorises them will enter
            Paradise.” — Al-Bukhari 2736. Call upon Allah by this name in dua
            (Quran 7:180).
          </Muted>
          <Row style={{ justifyContent: 'center' }}>
            <Btn label="Share name" onPress={() => shareText(
              `${selected.ar} — ${selected.tr}: ${selected.en} (${selected.n} of the 99 Names of Allah) · Quran Tayiba`)} />
            <Btn ghost label="Count in Misbaha" onPress={() => go('Misbaha')} />
          </Row>
          <Muted style={{ textAlign: 'center' }}>
            Source: {selected.source}
          </Muted>
        </Card>
      )}
    </Screen>
  );
}

/* ================= Zakat ================= */
export function ZakatV3() {
  // M13: no prefilled example figures. Inputs start empty and are
  // persisted on device (prefs JSON) so they survive leaving.
  const [saved, setSaved] = usePrefJson<Record<string, string>>(
    'v3ZakatInputs', {});
  const fieldState = (key: string) => [
    saved[key] ?? '',
    (v: string) => setSaved({ ...saved, [key]: v }),
  ] as const;
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const [cash, setCash] = fieldState('cash');
  const [goldGrams, setGoldGrams] = fieldState('goldGrams');
  const [karat, setKarat] = useState(24);
  const [goldPrice, setGoldPrice] = fieldState('goldPrice');
  const [silverGrams, setSilverGrams] = fieldState('silverGrams');
  const [silverPrice, setSilverPrice] = fieldState('silverPrice');
  const [business, setBusiness] = fieldState('business');
  const [receivables, setReceivables] = fieldState('receivables');
  const [debts, setDebts] = fieldState('debts');
  const [basis, setBasis] = useState<'gold' | 'silver'>('gold');
  const num = (v: string) => Math.max(0, parseFloat(v) || 0);
  const z = zakatCalc({
    cash: num(cash), goldGrams: num(goldGrams), karat,
    goldPrice24: num(goldPrice), silverGrams: num(silverGrams),
    silverPrice: num(silverPrice), business: num(business),
    receivables: num(receivables), debts: num(debts), nisabBasis: basis,
  });
  const money = (v: number) => `AED ${v.toLocaleString(undefined,
    { maximumFractionDigits: 2 })}`;
  const field = (label: string, v: string, f: (x: string) => void, hint?: string) => (
    <Card key={label}>
      <Text style={{ fontWeight: '700', color: '#111' }}>{label}</Text>
      {!!hint && <Muted>{hint}</Muted>}
      <TextInput value={v} onChangeText={f} keyboardType="numeric"
        placeholder="0" placeholderTextColor="#9A9AA0"
        accessibilityLabel={label} style={input} />
    </Card>
  );
  return (
    <Screen title="Zakat Calculator"
      context="2.5% · nisab 85g gold / 595g silver · assumptions shown · not a fatwa">
      <Row>
        <Chip label="Simple" selected={mode === 'simple'} onPress={() => setMode('simple')} />
        <Chip label="Advanced" selected={mode === 'advanced'} onPress={() => setMode('advanced')} />
      </Row>
      <Muted>Enter your own figures — nothing is prefilled. Inputs are
        saved on this device only.</Muted>
      {field('Cash & savings (AED)', cash, setCash)}
      {mode === 'simple' && field('Gold, silver & business assets (AED)', business,
        setBusiness, 'Simple mode: enter their combined value directly.')}
      {mode === 'advanced' && (
        <>
          <SectionTitle>Gold</SectionTitle>
          {field('Gold owned (grams)', goldGrams, setGoldGrams)}
          <Card>
            <Text style={{ fontWeight: '700', color: '#111' }}>Karat</Text>
            <Row>
              {KARATS.map((k) => (
                <Chip key={k} label={`${k}k`} selected={karat === k}
                  onPress={() => setKarat(k)} />
              ))}
            </Row>
            <Muted>Value = grams × karat/24 × 24k price per gram.</Muted>
          </Card>
          {field('Gold price, 24k (AED per gram)', goldPrice, setGoldPrice,
            'Enter today’s price from a trusted source — no live price API is connected, and no sample price is prefilled.')}
          <SectionTitle>Silver & other assets</SectionTitle>
          {field('Silver owned (grams)', silverGrams, setSilverGrams)}
          {field('Silver price (AED per gram)', silverPrice, setSilverPrice,
            'Enter today’s price from a trusted source — no live price API is connected, and no sample price is prefilled.')}
          {field('Business & trade goods (AED)', business, setBusiness)}
          {field('Money owed to you, expected back (AED)', receivables, setReceivables)}
        </>
      )}
      {field('Debts you owe, due now (AED)', debts, setDebts)}
      <Card>
        <Text style={{ fontWeight: '700', color: '#111' }}>Nisab basis</Text>
        <Row>
          <Chip label="Gold — 85g" selected={basis === 'gold'} onPress={() => setBasis('gold')} />
          <Chip label="Silver — 595g" selected={basis === 'silver'} onPress={() => setBasis('silver')} />
        </Row>
        <Muted>{z.nisab > 0
          ? `Nisab (${basis}): ${money(z.nisab)}`
          : `Enter the ${basis} price in Advanced to compute the nisab — no sample price is used.`}</Muted>
      </Card>
      <Card style={{ backgroundColor: '#FBF3DC', borderWidth: 1, borderColor: '#C29A3B' }}>
        <SectionTitle>Summary</SectionTitle>
        {[
          ['Cash & savings', num(cash)],
          ...(mode === 'advanced'
            ? [[`Gold (${num(goldGrams)}g, ${karat}k)`, z.goldValue],
               [`Silver (${num(silverGrams)}g)`, z.silverValue],
               ['Business & trade goods', num(business)],
               ['Receivables', num(receivables)]] as [string, number][]
            : [['Gold, silver & business', num(business)]] as [string, number][]),
          ['Total assets', z.assets],
          ['Less debts', -num(debts)],
          ['Net zakatable wealth', z.net],
          [`Nisab (${basis})`, z.nisab],
        ].map(([label, v]) => (
          <Row key={label as string} style={{ flexWrap: 'nowrap', marginVertical: 3 }}>
            <Text style={{ flex: 1, color: '#111',
              fontWeight: label === 'Net zakatable wealth' ? '800' : '500' }}>{label}</Text>
            <Text style={{ fontWeight: '700', color: '#111' }}>{money(v as number)}</Text>
          </Row>
        ))}
        <Text style={{ fontSize: 24, fontWeight: '800', color: BROWN, marginTop: 12 }}>
          {z.nisab <= 0
            ? 'Enter a metal price to see the result'
            : z.aboveNisab ? `Zakat due: ${money(z.due)}`
            : 'Below nisab — no zakat due on this amount'}
        </Text>
        <Muted>Assumes the wealth has been held a full lunar year (hawl) above
          nisab. Prices are the ones you entered — a live price feed is
          licence-gated for the native app. Edge cases
          (jewellery, pensions, shares) need scholarly review; this is a
          calculator, not a fatwa.</Muted>
        <Btn ghost label="Share summary" onPress={() => shareText(
          `Zakat summary (Quran Tayiba preview): net ${money(z.net)}, nisab (${basis}) ${money(z.nisab)}, zakat due ${money(z.due)}.`)} />
      </Card>
    </Screen>
  );
}

/* ================= Ramadan + make-up tracker ================= */
export function RamadanV3() {
  const { go } = useApp();
  const [years, setYears] = usePrefJson<RamadanYear[]>('v3RamadanYears', [
    { year: 1447, fasted: 0, missed: 0, madeUp: 0 },
  ]);
  const [editing, setEditing] = useState<RamadanYear | null>(null);
  const totals = ramadanTotals(years);
  const days = Math.max(0, Math.ceil(
    (new Date('2027-02-08T00:00:00+04:00').getTime() - Date.now()) / 86400000));
  const saveYear = (y: RamadanYear) =>
    setYears(years.map((x) => (x.year === y.year ? y : x))
      .sort((a, b) => b.year - a.year));
  return (
    <Screen title="Ramadan"
      context="Countdown · make-up fasts · suhoor/iftar · last ten nights">
      <Card style={{ backgroundColor: '#1B2A4A', borderWidth: 1.5, borderColor: '#C29A3B' }}>
        <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '800' }}>
          Ramadan expected ~8 February 2027 (UAE) — {days} days
        </Text>
        <Text style={{ color: '#C9D2E4', marginTop: 4, lineHeight: 19 }}>
          Moon-sighting dependent. Freeze target 5 February 2027. In season
          this rises on the Dashboard; out of season it rests here.
        </Text>
      </Card>
      <SectionTitle>Make-up fasts tracker</SectionTitle>
      <Card>
        <Row style={{ justifyContent: 'space-around' }}>
          {[['Fasted', totals.fasted], ['Missed', totals.missed],
            ['Made up', totals.madeUp], ['Remaining', totals.remaining]].map(([l, v]) => (
            <View key={l as string} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 24, fontWeight: '800',
                color: l === 'Remaining' && Number(v) > 0 ? BROWN : '#111' }}>{v}</Text>
              <Muted>{l}</Muted>
            </View>
          ))}
        </Row>
        <Muted style={{ textAlign: 'center' }}>
          {totals.remaining === 0
            ? 'Nothing outstanding, Alhamdulillah.'
            : `${totals.remaining} make-up fast${totals.remaining === 1 ? '' : 's'} remaining — one gentle day at a time (Mondays & Thursdays are beloved days to fast).`}
        </Muted>
      </Card>
      {years.map((y) => (
        <Card key={y.year}>
          <Row style={{ flexWrap: 'nowrap' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>
                Ramadan {y.year} AH
              </Text>
              <Muted>Fasted {y.fasted} · missed {y.missed} · made up {y.madeUp}
                · remaining {ramadanRemaining(y)}</Muted>
              <ProgressBar height={5}
                pct={y.missed ? (Math.min(y.madeUp, y.missed) / y.missed) * 100 : 100} />
            </View>
            <Btn ghost label="Edit" onPress={() => setEditing({ ...y })} />
          </Row>
          {ramadanRemaining(y) > 0 && (
            <Btn label="I fasted a make-up day ✓" onPress={() =>
              saveYear({ ...y, madeUp: Math.min(y.missed, y.madeUp + 1) })} />
          )}
        </Card>
      ))}
      <Btn ghost label="Add an earlier Ramadan" onPress={() => {
        const next = Math.min(...years.map((y) => y.year)) - 1;
        setYears([...years, { year: next, fasted: 0, missed: 0, madeUp: 0 }]
          .sort((a, b) => b.year - a.year));
      }} />
      <Muted>Saved on this device. If fasting is not possible for health
        reasons, fidya (feeding a poor person per day, Quran 2:184) may apply —
        ask a qualified scholar for your situation.</Muted>
      <SectionTitle>Prepare</SectionTitle>
      <ListRow glyph="☰" label="Khatmah plan for the month" value="Juz-aligned" route="Khatmah" />
      <ListRow glyph="◐" label="Suhoor alarm" value="Fajr Alarm" route="Fajr" />
      <ListRow glyph="✓" label="Prayer & fast tracker" value="Tracker" route="Tracker" />
      <ListRow glyph="✦" label="Giving & zakat" value="Calculator" route="Zakat" />
      <Card>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#111' }}>In the month</Text>
        <P>Imsakiyah, suhoor/iftar countdowns, taraweeh and Laylat al-Qadr
          duas, and an Eid countdown — wired to the same prayer engine and
          wird in the native app.</P>
        <Btn label="Open Prayer" onPress={() => go('Prayer')} />
      </Card>
      <Sheet visible={!!editing} onClose={() => setEditing(null)}>
        <SheetTitle>Ramadan {editing?.year} AH</SheetTitle>
        {!!editing && (
          <>
            <Stepper label="Days fasted" value={editing.fasted} max={30}
              onChange={(v: number) => setEditing({ ...editing, fasted: v })} />
            <Stepper label="Days missed" value={editing.missed} max={30}
              onChange={(v: number) => setEditing({ ...editing, missed: v })} />
            <Stepper label="Days made up" value={editing.madeUp} max={30}
              onChange={(v: number) => setEditing({ ...editing, madeUp: v })} />
            <Muted>Remaining: {ramadanRemaining(editing)}</Muted>
            <Btn label="Save" onPress={() => { saveYear(editing); setEditing(null); }} />
            <Btn ghost label="Remove this year" onPress={() => {
              setYears(years.filter((y) => y.year !== editing.year));
              setEditing(null);
            }} />
          </>
        )}
      </Sheet>
    </Screen>
  );
}

/* ================= Qaida Nooraniyah (17 lessons) + Quran Kids ================= */
const ALL_QAIDA = [...LESSONS, ...QAIDA_EXTRA_LESSONS];
export function QaidaV3() {
  const { s, setPref, go } = useApp();
  const [tab, setTab] = useState<'qaida' | 'kids'>('qaida');
  useEffect(() => {
    if (s.prefs.v3Open === 'kids') { setTab('kids'); setPref('v3Open', ''); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [done, setDone] = usePrefJson<number[]>('v3QaidaDone', []);
  const goal = Number(s.prefs.v3QaidaGoal ?? 3);
  if (tab === 'kids') return <KidsV3 back={() => setTab('qaida')} />;
  const unlocked = (i: number) => i === 0 || done.includes(i - 1) || done.includes(i);
  return (
    <Screen title="Qaida Nooraniyah"
      context="17 lessons, letters to reading — original Quran Tayiba content">
      <Row>
        <Chip label="Qaida · 17 lessons" selected onPress={() => setTab('qaida')} />
        <Chip label="Quran Kids · 10 worlds" onPress={() => setTab('kids')} />
      </Row>
      <Card>
        <Row style={{ flexWrap: 'nowrap' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: '#111' }}>
              {done.length} of 17 lessons complete
            </Text>
            <Muted>Weekly goal: {goal} lesson{goal === 1 ? '' : 's'} — gentle and steady.</Muted>
            <ProgressBar pct={(done.length / 17) * 100} />
          </View>
          <Ring pct={(done.length / 17) * 100} size={66} />
        </Row>
        <Row>
          {[1, 2, 3, 5].map((g) => (
            <Chip key={g} label={`${g}/week`} selected={goal === g}
              onPress={() => setPref('v3QaidaGoal', g)} />
          ))}
        </Row>
      </Card>
      {ALL_QAIDA.map((l, i) => {
        const isDone = done.includes(i);
        const open = unlocked(i);
        return (
          <TouchableOpacity accessibilityRole="button" key={l.title} disabled={!open}
            accessibilityLabel={`Lesson ${i + 1}: ${l.title}${open ? '' : ', locked'}`}
            onPress={() => go('QaidaLesson', { i })}
            style={[{ flexDirection: 'row', alignItems: 'center', minHeight: 64,
              backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 14,
              paddingVertical: 10, marginVertical: 4, opacity: open ? 1 : 0.55 }, shadow]}>
            <View style={{ width: 40, height: 40, borderRadius: 20,
              backgroundColor: isDone ? BROWN : '#FBF3DC', alignItems: 'center',
              justifyContent: 'center', marginRight: 12 }}>
              <Text style={{ fontWeight: '800', color: isDone ? '#FFF' : BROWN }}>
                {isDone ? '✓' : open ? i + 1 : '🔒'}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', fontSize: 15.5, color: '#111' }}>
                {i + 1}. {l.title}
              </Text>
              <Muted numberOfLines={2}>{open ? l.intro
                : `Finish lesson ${i} to unlock`}</Muted>
            </View>
            <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>
          </TouchableOpacity>
        );
      })}
      <Muted style={{ marginTop: 10 }}>Original lesson text from Quran Tayiba,
        in the spirit of a Noorani Qaida — no copied artwork or recordings.
        Read right to left, slowly, out loud.</Muted>
    </Screen>
  );
}

export function QaidaLessonV3({ params }: any) {
  const { go } = useApp();
  const i = Math.min(Math.max(0, params?.i ?? 0), ALL_QAIDA.length - 1);
  const lesson = ALL_QAIDA[i];
  const cols = lesson.columns ?? 4;
  const [done, setDone] = usePrefJson<number[]>('v3QaidaDone', []);
  const [card, setCard] = useState<{ ar: string; tr?: string } | null>(null);
  const [confetti, setConfetti] = useState(false);
  const letter = card ? LETTERS.find((l) => l.ar === card.ar) : undefined;
  const complete = () => {
    if (!done.includes(i)) setDone([...done, i].sort((a, b) => a - b));
    setConfetti(true);
  };
  return (
    <Screen title={`${i + 1}. ${lesson.title}`} context={lesson.intro}>
      <Muted>Tap any card to practise it up close.</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {lesson.tiles.map((t, ti) => (
          <View key={ti} style={{ width: `${100 / cols}%`, padding: 4 }}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Practise ${t.tr ?? t.ar}`}
              onPress={() => setCard(t)}
              style={{ backgroundColor: '#FFFDF4', borderRadius: 16, borderWidth: 1,
                borderColor: '#EAD9AC', minHeight: 84, alignItems: 'center',
                justifyContent: 'center', padding: 8 }}>
              <Text style={{ fontFamily: QURAN_FONT, fontSize: 32, lineHeight: 50,
                color: '#1A1508', writingDirection: 'rtl', textAlign: 'center' }}>
                {t.ar}
              </Text>
              {!!t.tr && <Muted style={{ textAlign: 'center' }}>{t.tr}</Muted>}
            </TouchableOpacity>
          </View>
        ))}
      </View>
      {done.includes(i)
        ? <Card style={{ alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: BROWN, fontSize: 16 }}>
              ✓ Lesson complete
            </Text>
            {i + 1 < ALL_QAIDA.length && (
              <Btn label={`Next lesson: ${ALL_QAIDA[i + 1].title}`}
                onPress={() => go('QaidaLesson', { i: i + 1 })} />)}
          </Card>
        : <Btn label="Mark lesson complete" onPress={complete} />}
      <Btn ghost label="All 17 lessons" onPress={() => go('Qaida')} />
      <Sheet visible={!!card} onClose={() => setCard(null)}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: QURAN_FONT, fontSize: 84, lineHeight: 130,
            color: '#1A1508', writingDirection: 'rtl' }}>{card?.ar}</Text>
          {!!card?.tr && <SheetTitle>{card.tr}</SheetTitle>}
          {!!letter && (
            <>
              <Muted style={{ textAlign: 'center' }}>{letter.tip}</Muted>
              <Row style={{ justifyContent: 'center', marginTop: 10 }}>
                {([['Alone', forms(letter.ar).isolated],
                  ['Start', forms(letter.ar).initial],
                  ['Middle', forms(letter.ar).medial],
                  ['End', forms(letter.ar).final]] as [string, string][]).map(([l, f]) => (
                  <View key={l} style={{ alignItems: 'center', marginHorizontal: 10 }}>
                    <Text style={{ fontFamily: QURAN_FONT, fontSize: 40, lineHeight: 62,
                      color: '#111', writingDirection: 'rtl' }}>{f}</Text>
                    <Muted>{l}</Muted>
                  </View>
                ))}
              </Row>
            </>
          )}
          <Muted style={{ textAlign: 'center', marginTop: 8 }}>
            Say it out loud three times, slowly. Letter audio is a licensed
            recording in the native app.
          </Muted>
        </View>
        <Btn label="I practised it ✓" onPress={() => setCard(null)} />
      </Sheet>
      <Sheet visible={confetti} onClose={() => setConfetti(false)}>
        <View style={{ alignItems: 'center', paddingVertical: 6 }}>
          <Text style={{ fontSize: 30, letterSpacing: 6 }}>✦ ❋ ✦ ❋ ✦</Text>
          <SheetTitle>MashaAllah — lesson complete!</SheetTitle>
          <Muted style={{ textAlign: 'center' }}>
            {i + 1 < ALL_QAIDA.length
              ? `Lesson ${i + 2} (“${ALL_QAIDA[i + 1].title}”) is now unlocked.`
              : 'You finished all 17 lessons — the Mushaf is waiting for you.'}
          </Muted>
        </View>
        {i + 1 < ALL_QAIDA.length
          ? <Btn label="Next lesson" onPress={() => {
              setConfetti(false); go('QaidaLesson', { i: i + 1 }); }} />
          : <Btn label="Open the Mushaf" onPress={() => go('Quran')} />}
        <Btn ghost label="Back to lessons" onPress={() => { setConfetti(false); go('Qaida'); }} />
      </Sheet>
    </Screen>
  );
}

type KidsState = { xp: number; doneWorlds: string[]; lessons: number };
export function KidsV3({ back }: { back?: () => void }) {
  const [kids, setKids] = usePrefJson<KidsState>('v3Kids',
    { xp: 0, doneWorlds: [], lessons: 0 });
  const [worldIdx, setWorldIdx] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [gate, setGate] = useState(false);
  const [gateAnswer, setGateAnswer] = useState('');
  const [parents, setParents] = useState(false);
  const gateQ = useMemo(() => ({ a: 7, b: 8 }), []);
  const unlocked = (i: number) => i === 0
    || kids.doneWorlds.includes(KIDS_WORLDS[i - 1].id)
    || kids.doneWorlds.includes(KIDS_WORLDS[i].id);
  const speak = (text: string) => {
    try {
      const w = (globalThis as any).window;
      if (w?.speechSynthesis) {
        const u = new w.SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA'; u.rate = 0.75; w.speechSynthesis.speak(u);
      }
    } catch { /* TTS unavailable in preview */ }
  };

  if (worldIdx !== null) {
    const world = KIDS_WORLDS[worldIdx];
    const item = world.letters[step];
    const options = [item, ...world.letters.filter((l) => l !== item)]
      .sort((a, b) => (a.ar.charCodeAt(0) + step) % 3 - (b.ar.charCodeAt(0) + step) % 3);
    const finishWorld = () => {
      const first = !kids.doneWorlds.includes(world.id);
      setKids({ xp: kids.xp + (first ? KIDS_XP_PER_LESSON : 10),
        doneWorlds: first ? [...kids.doneWorlds, world.id] : kids.doneWorlds,
        lessons: kids.lessons + 1 });
      setWorldIdx(null); setStep(0); setPicked(null);
    };
    return (
      <Screen title={`${world.glyph} ${world.name}`}
        context={`${world.theme} · letter ${step + 1} of ${world.letters.length} · ⭐ ${kids.xp} XP`}>
        <Btn ghost label="‹ All worlds" onPress={() => { setWorldIdx(null); setStep(0); setPicked(null); }}
          style={{ alignSelf: 'flex-start' }} />
        <ProgressBar pct={((step) / world.letters.length) * 100} />
        <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontFamily: QURAN_FONT, fontSize: 96, lineHeight: 150,
            color: '#1A1508', writingDirection: 'rtl' }}>{item.ar}</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#111' }}>
            {item.name} — “{item.sound}”
          </Text>
          <Text style={{ fontFamily: QURAN_FONT, fontSize: 34, lineHeight: 56,
            color: BROWN, writingDirection: 'rtl', marginTop: 6 }}>{item.word}</Text>
          <Muted>{item.wordTr}</Muted>
          <Btn label="🔊 Listen" onPress={() => speak(item.word)} />
          <Muted style={{ textAlign: 'center' }}>Preview uses device text-to-speech
            where available; recorded letter audio is licence-gated for native.</Muted>
        </Card>
        <SectionTitle>Choose the letter “{item.name}”</SectionTitle>
        <Row style={{ justifyContent: 'center' }}>
          {options.map((o) => (
            <TouchableOpacity accessibilityRole="button" key={o.ar} accessibilityLabel={`Choose ${o.name}`}
              onPress={() => setPicked(o.ar)}
              style={[{ width: 92, height: 92, borderRadius: 20, margin: 6,
                alignItems: 'center', justifyContent: 'center',
                backgroundColor: picked === o.ar
                  ? (o === item ? '#E4F2E4' : '#FBE7E7') : '#FFF',
                borderWidth: 2,
                borderColor: picked === o.ar
                  ? (o === item ? '#2E7D32' : '#C62828') : '#E6E6EA' }, shadow]}>
              <Text style={{ fontFamily: QURAN_FONT, fontSize: 46, lineHeight: 70,
                color: '#111', writingDirection: 'rtl' }}>{o.ar}</Text>
            </TouchableOpacity>
          ))}
        </Row>
        {!!picked && (
          <P style={{ textAlign: 'center' }}>
            {picked === item.ar ? 'MashaAllah, correct! ⭐' : 'Good try — listen again and pick the matching letter.'}
          </P>
        )}
        <Btn label={step + 1 < world.letters.length ? 'Next letter ›' : 'Finish world ⭐'}
          onPress={() => {
            if (step + 1 < world.letters.length) { setStep(step + 1); setPicked(null); }
            else finishWorld();
          }} />
      </Screen>
    );
  }

  return (
    <Screen title="Quran Kids"
      context="10 worlds of letters and words — original content, no ads, no chat">
      {!!back && <Btn ghost label="‹ Qaida" onPress={back} style={{ alignSelf: 'flex-start' }} />}
      <Card style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 26, fontWeight: '800', color: BROWN }}>
          ⭐ {kids.xp} XP
        </Text>
        <Muted>{kids.doneWorlds.length} of 10 worlds complete · {kids.lessons} lessons played</Muted>
        <View style={{ alignSelf: 'stretch' }}>
          <ProgressBar pct={(kids.doneWorlds.length / 10) * 100} />
        </View>
      </Card>
      {KIDS_WORLDS.map((w, i) => {
        const doneW = kids.doneWorlds.includes(w.id);
        const open = unlocked(i);
        return (
          <View key={w.id} style={{ alignItems: i % 2 ? 'flex-end' : 'flex-start',
            paddingHorizontal: 18 }}>
            <TouchableOpacity accessibilityRole="button" disabled={!open}
              accessibilityLabel={`${w.name}${open ? '' : ', locked'}`}
              onPress={() => { setWorldIdx(i); setStep(0); setPicked(null); }}
              style={[{ width: 128, height: 128, borderRadius: 64, marginVertical: 7,
                alignItems: 'center', justifyContent: 'center', padding: 12,
                backgroundColor: doneW ? BROWN : open ? '#FBF3DC' : '#EDEDEF',
                borderWidth: 2, borderColor: doneW || open ? '#C29A3B' : '#D8D8DC',
                opacity: open ? 1 : 0.65 }, shadow]}>
              <Text style={{ fontSize: 32, color: doneW ? '#FFF' : BROWN }}>
                {open ? w.glyph : '🔒'}
              </Text>
              <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 13,
                textAlign: 'center', color: doneW ? '#FFF' : '#111', marginTop: 3 }}>
                {w.name}
              </Text>
              <Text style={{ fontSize: 11, color: doneW ? '#F3E2C2' : '#6E6E73' }}>
                {doneW ? '⭐ done' : open ? w.theme : 'Locked'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
      <Btn ghost label="Parents area" onPress={() => setGate(true)} />
      <Sheet visible={gate} onClose={() => setGate(false)}>
        <SheetTitle>Parents gate</SheetTitle>
        <P>For grown-ups: what is {gateQ.a} + {gateQ.b}?</P>
        <TextInput value={gateAnswer} onChangeText={setGateAnswer}
          keyboardType="numeric" placeholder="Answer" placeholderTextColor="#9A9AA0"
          accessibilityLabel="Parents gate answer" style={input} />
        <Btn label="Enter parents area" onPress={() => {
          if (parseInt(gateAnswer, 10) === gateQ.a + gateQ.b) {
            setGate(false); setParents(true); setGateAnswer('');
          }
        }} />
        <Btn ghost label="Cancel" onPress={() => setGate(false)} />
      </Sheet>
      <Sheet visible={parents} onClose={() => setParents(false)}>
        <SheetTitle>Parents area</SheetTitle>
        <P>XP: {kids.xp} · Worlds complete: {kids.doneWorlds.length}/10 ·
          Lessons played: {kids.lessons}.</P>
        <Muted>Progress is stored only on this device. No ads, no chat, no
          purchases in Quran Kids. Recorded audio and illustrated worlds are
          original/licensed content for the native app.</Muted>
        <Btn ghost label="Reset Kids progress" onPress={() => {
          setKids({ xp: 0, doneWorlds: [], lessons: 0 }); setParents(false);
        }} />
        <Btn label="Close" onPress={() => setParents(false)} />
      </Sheet>
    </Screen>
  );
}
