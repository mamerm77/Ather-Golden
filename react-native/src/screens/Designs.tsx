import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Band, QuietFooter, H, P, Muted, Ar, Btn, Row, Badge,
} from '../components/ui';
import { QURAN_FONT, THEMES, LAUNCH_PACKS, RETAINED_PACKS, ThemePack } from '../theme/themes';
import { useApp } from '../store/AppContext';
import { RADIUS } from '../theme/themes';

/**
 * Me → Look & Feel → Design Packs (blueprint §3.1). Designs is a setting,
 * never a tab: a Designs tab would teach that the app has no settled
 * identity. Golden is the main design and the default. Packs change
 * appearance only — sequence, order, tap targets and the Mushaf itself
 * are invariant, and every pack keeps cream on scripture and gold on
 * significance. Five launch packs are executed completely first; the
 * remaining definitions are retained as data for later polish.
 */
function PackPreview({ t }: { t: ThemePack }) {
  // Miniature of the three fields: emerald frame, sand daily life,
  // cream scripture — the threshold must read in every pack.
  return (
    <View style={{ borderRadius: RADIUS.tile, overflow: 'hidden', borderWidth: 1,
      borderColor: t.border, marginTop: 12 }}>
      <View style={{ backgroundColor: t.frame, paddingHorizontal: 12, paddingVertical: 8,
        borderBottomWidth: 1, borderBottomColor: t.gold }}>
        <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
          {t.name} <Text style={{ color: t.gold, fontFamily: QURAN_FONT }}>· أثر</Text>
        </Text>
      </View>
      <View style={{ backgroundColor: t.page, padding: 12 }}>
        <View style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.border,
          borderRadius: 12, padding: 10 }}>
          <Text style={{ color: t.text, fontSize: 12.5, fontWeight: '700' }}>
            Daily life on sand
          </Text>
          <Text style={{ color: t.muted, fontSize: 11.5 }}>Home · hubs · lists · settings</Text>
        </View>
        <View style={{ backgroundColor: t.mushaf, borderWidth: 1, borderColor: t.gold,
          borderRadius: 12, padding: 10, marginTop: 8 }}>
          <Text style={{ color: t.mushafText, fontSize: 15, textAlign: 'right',
            fontFamily: QURAN_FONT, writingDirection: 'rtl' }}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Text>
          <Text style={{ color: t.goldText, fontSize: 11, fontWeight: '700' }}>
            Scripture only, on cream
          </Text>
        </View>
      </View>
    </View>
  );
}

function PackRow({ t }: { t: ThemePack }) {
  const { s, update } = useApp();
  const active = s.themeId === t.id;
  return (
    <TouchableOpacity onPress={() => update({ themeId: t.id })}
      accessibilityLabel={`Use ${t.name} design pack`}
      accessibilityState={{ selected: active }}>
      <Card style={{ borderColor: active ? t.gold : undefined, borderWidth: active ? 2 : 1 }}>
        <Row>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 17 }}>{t.name}</Text>
            <Muted>{t.source}</Muted>
          </View>
          {t.main && <Badge label="MAIN DESIGN" />}
          {active && <Badge label="ACTIVE" />}
        </Row>
        <PackPreview t={t} />
        <Row style={{ marginTop: 10 }}>
          {[t.frame, t.page, t.card, t.mushaf, t.gold].map((c, i) => (
            <View key={i} style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: c,
              borderWidth: 1, borderColor: t.border, marginRight: 6 }} />
          ))}
          <Muted>frame · sand · card · cream · gold</Muted>
        </Row>
      </Card>
    </TouchableOpacity>
  );
}

export default function Designs() {
  const { s, update } = useApp();
  return (
    <Screen title="Look & Feel"
      context="Me › Look & Feel › Design Packs · Golden is the main design">
      <Card>
        <H style={{ marginTop: 0 }}>One design, executed completely</H>
        <P>
          Golden is not a palette: emerald orients, sand #F3EAD3 is daily
          life, cream #FBF3DC is scripture only, gold marks significance,
          the mihrab arch means prayer and the gold frame means Mushaf.
          Choosing a pack re-tints those fields — it never moves a tab,
          reorders the day, or touches the Mushaf text.
        </P>
        <Ar size={24} style={{ marginTop: 6 }}>أثر</Ar>
        {s.themeId !== 'golden' && (
          <Btn label="Return to Golden (main)" onPress={() => update({ themeId: 'golden' })} />
        )}
      </Card>

      <Band n={1} title="Launch packs" hint="Five packs held to the full Golden bar first." />
      {LAUNCH_PACKS.map((t) => <PackRow key={t.id} t={t} />)}

      <Band n={2} title="Retained pack definitions"
        hint="Kept as data, polished after the launch five. Selectable in this preview for review." />
      {RETAINED_PACKS.map((t) => <PackRow key={t.id} t={t} />)}

      <QuietFooter>
        <Muted>
          {THEMES.length} pack definitions, all original interpretations —
          no other app's name, artwork, calligraphy or assets. Onboarding in
          the native app offers Golden / Light / Night only; the full shelf
          lives here, in Me.
        </Muted>
      </QuietFooter>
    </Screen>
  );
}
