import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Row, Muted, P, Btn, Badge, SectionTitle, ListRow,
} from '../components/ui';
import { FEATURE_DOORS, TAYIBA_DOORS } from '../data/featureDoors';
import { useApp } from '../store/AppContext';
import { RADIUS } from '../theme/themes';

/**
 * All-features directory (2026-12-15 video/feature audit): every one of
 * the 144 registry features (16 source apps) plus the Quran Tayiba
 * merged features is reachable from here, inside Tools — the Golden
 * five-tab flow is unchanged. A row with a real screen opens it; a row
 * without one opens the labelled status screen (working/ui/placeholder
 * is registry truth, never a completeness claim). In the native app,
 * placeholder/gated features stay absent from production navigation
 * until working and licensed; this directory is the preview's honest
 * map, not a promise that placeholders ship.
 */
const PLACEMENTS = ['Home', 'Quran', 'Dhikr', 'Prayer', 'Me', 'Contextual'];

export function Directory() {
  const { go, theme } = useApp();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const query = q.trim().toLowerCase();
  const match = (name: string, app: string) =>
    !query || name.toLowerCase().includes(query) ||
    app.toLowerCase().includes(query);
  const list = FEATURE_DOORS.filter(
    (f) => (status === 'All' || f.status === status) && match(f.name, f.app));
  const withDoor = FEATURE_DOORS.filter((f) => f.door).length;

  return (
    <Screen title="All Features"
      context={`${FEATURE_DOORS.length} registry features · ${withDoor} open a real screen · ${FEATURE_DOORS.length - withDoor} open their honest status`}>
      <Card>
        <P>Everything from ATHAR and the fifteen analysed apps, plus Quran
          Tayiba, in one place. Status is registry truth: working, ui, or
          placeholder — a placeholder row opens its status and plan, never
          a fake screen.</P>
      </Card>

      <SectionTitle>Quran Tayiba</SectionTitle>
      {TAYIBA_DOORS.filter((t) => match(t.name, 'Quran Tayiba')).map((t) => (
        <ListRow key={t.name} glyph="❋" label={t.name} value={t.detail}
          route={t.door} />
      ))}

      <SectionTitle>Search the 144</SectionTitle>
      <TextInput value={q} onChangeText={setQ}
        placeholder="Search features or source app…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search all features"
        style={{ backgroundColor: theme.card, borderColor: theme.border,
          borderWidth: 1, borderRadius: RADIUS.input, padding: 14,
          minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      <Row>
        {['All', 'working', 'ui', 'placeholder'].map((st) => (
          <Btn key={st} ghost={status !== st} label={st}
            onPress={() => setStatus(st)} />
        ))}
      </Row>
      <Muted>{list.length} shown</Muted>

      {PLACEMENTS.map((placement) => {
        const rows = list.filter((f) => f.placement === placement);
        if (rows.length === 0) return null;
        return (
          <View key={placement}>
            <SectionTitle>{placement} · {rows.length}</SectionTitle>
            {rows.map((f) => (
              <TouchableOpacity key={`${f.app}-${f.name}`}
                accessibilityLabel={`${f.name}, ${f.status}${f.door ? `, opens ${f.door}` : ', status and plan'}`}
                onPress={() => f.door
                  ? go(f.door, f.params)
                  : go('Feature', {
                      name: f.name, app: f.app, status: f.status,
                      via: 'directory',
                    })}>
                <Card style={{ paddingVertical: 12 }}>
                  <Row>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', fontSize: 15,
                        color: '#111' }}>{f.name}</Text>
                      <Muted>{f.app} · {f.door
                        ? `opens ${f.door}` : 'status & plan — no screen yet'}</Muted>
                    </View>
                    <Badge label={f.status.toUpperCase()} />
                  </Row>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        );
      })}
      {list.length === 0 && (
        <Card><P>No features match. Try “khatmah”, “qibla” or “ATHAR”.</P></Card>
      )}
    </Screen>
  );
}
