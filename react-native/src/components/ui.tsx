import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useApp } from '../store/AppContext';
import { RADIUS, SPACE } from '../theme/themes';

/**
 * Golden primitives for the web preview (blueprint §2, §5).
 * Field discipline is structural, not a convention screens can break:
 *  - Screen ground is sand (daily life); header is the emerald frame.
 *  - Card = card-on-sand. ScriptureCard = Mushaf cream, sacred text only.
 *  - MihrabArch appears only for prayer / surah band / completion.
 *  - GoldFrame full = Mushaf reader; half = ayah block; none = hubs/lists.
 *  - Gold is significance (medallion ring, selected dot, large numeral),
 *    never body text. No emoji chrome anywhere.
 * Hub pattern (§3.2), same four bands on every tab root:
 *  1 Resume/due-now → 2 Core grid → 3 Grouped list → 4 Quiet footer.
 */

export const PREVIEW_LABEL = 'Web preview — native app in development';

/** Tasteful, persistent honesty label. Rendered by the shell above tabs. */
export function PreviewBanner() {
  const { theme } = useApp();
  return (
    <View style={{ backgroundColor: theme.sheet, borderTopWidth: 1, borderTopColor: theme.border,
      paddingVertical: 5, paddingHorizontal: SPACE.page, alignItems: 'center' }}>
      <Text style={{ color: theme.goldText, fontSize: 11.5, fontWeight: '700', letterSpacing: 0.4 }}>
        {PREVIEW_LABEL}
      </Text>
    </View>
  );
}

/**
 * Sand page + emerald frame header. `context` is the orientation line
 * (place/method, riwayah/edition, Hijri date). Back pops one push.
 */
export function Screen({ title, sub, context, children }: {
  title: string; sub?: string; context?: string; children: React.ReactNode;
}) {
  const { theme, back, canGoBack, tab } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.page }}
      contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ backgroundColor: theme.frame, paddingHorizontal: SPACE.page,
        paddingTop: 52, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: theme.gold }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
          {canGoBack ? (
            <TouchableOpacity onPress={back} accessibilityLabel={`Back to ${tab}`}
              style={{ minWidth: 44, minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>‹ {tab}</Text>
            </TouchableOpacity>
          ) : (
            <Text style={{ color: theme.gold, fontSize: 17, fontWeight: '800' }}>أثر</Text>
          )}
          <Text style={{ marginLeft: 'auto', color: theme.goldText === theme.gold ? theme.gold : '#E8C766',
            fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>WEB PREVIEW</Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 28, lineHeight: 32, fontWeight: '800', marginTop: 4 }}>
          {title}
        </Text>
        {!!context && (
          <Text style={{ color: '#C8D8CC', fontSize: 13.5, marginTop: 4 }}>{context}</Text>
        )}
      </View>
      <View style={{ paddingHorizontal: SPACE.page, paddingTop: 16,
        maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        {!!sub && <Text style={{ color: theme.muted, fontSize: 14.5, lineHeight: 20, marginBottom: 8 }}>{sub}</Text>}
        {children}
      </View>
    </ScrollView>
  );
}

/** Card on sand — a place with one primary action, never cream. */
export const Card = ({ children, style }: any) => {
  const { theme } = useApp();
  return (
    <View style={[{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
      borderRadius: RADIUS.card, padding: SPACE.card, marginVertical: 8 }, style]}>
      {children}
    </View>
  );
};

/**
 * Scripture on Mushaf cream. `frame="full"` (reader: outer 1dp rule, 4dp
 * cream gap, inner 2.5dp rule, corner diamonds) or `"half"` (ayah block:
 * single gold rule). This is the ONLY component allowed the cream field.
 */
export function ScriptureCard({ children, frame = 'half', style }: any) {
  const { theme } = useApp();
  const corner = (pos: any) => (
    <View style={[{ position: 'absolute', width: 9, height: 9, backgroundColor: theme.gold,
      transform: [{ rotate: '45deg' }] }, pos]} />
  );
  if (frame === 'full') {
    return (
      <View style={[{ borderWidth: 1, borderColor: theme.gold, borderRadius: 6,
        padding: 4, marginVertical: 8, backgroundColor: theme.mushaf }, style]}>
        <View style={{ borderWidth: 2.5, borderColor: theme.gold, borderRadius: 4,
          backgroundColor: theme.mushaf, padding: 20 }}>
          {corner({ top: -6, left: -6 })}{corner({ top: -6, right: -6 })}
          {corner({ bottom: -6, left: -6 })}{corner({ bottom: -6, right: -6 })}
          {children}
        </View>
      </View>
    );
  }
  return (
    <View style={[{ backgroundColor: theme.mushaf, borderWidth: 1, borderColor: theme.gold,
      borderRadius: RADIUS.card, padding: SPACE.card, marginVertical: 8 }, style]}>
      {children}
    </View>
  );
}

/**
 * Mihrab arch — prayer only (§2.1): tall emerald hero (Home prayer, Qibla),
 * shallow band (surah heading, daily ayah), or quiet completion outline.
 * Never on settings, catalogue or tiles.
 */
export function MihrabArch({ children, variant = 'hero', style }: any) {
  const { theme } = useApp();
  if (variant === 'outline') {
    return (
      <View style={[{ borderWidth: 1.5, borderColor: theme.gold, backgroundColor: 'transparent',
        borderTopLeftRadius: 999, borderTopRightRadius: 999,
        borderBottomLeftRadius: RADIUS.card, borderBottomRightRadius: RADIUS.card,
        padding: SPACE.card, marginVertical: 8, alignItems: 'center' }, style]}>
        {children}
      </View>
    );
  }
  const shallow = variant === 'band';
  return (
    <View style={[{ backgroundColor: theme.frame,
      borderTopLeftRadius: shallow ? 28 : 999, borderTopRightRadius: shallow ? 28 : 999,
      borderBottomLeftRadius: RADIUS.card, borderBottomRightRadius: RADIUS.card,
      borderWidth: 1, borderColor: theme.gold,
      paddingHorizontal: SPACE.card, paddingBottom: SPACE.card,
      paddingTop: shallow ? 16 : 44, marginVertical: 8 }, style]}>
      {children}
    </View>
  );
}

/** Gold-ringed number medallion — the one flourish on a list row. */
export function Medallion({ label, size = 40 }: { label: string; size?: number }) {
  const { theme } = useApp();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5,
      borderColor: theme.gold, alignItems: 'center', justifyContent: 'center',
      backgroundColor: theme.card }}>
      <Text style={{ color: theme.goldText, fontWeight: '800', fontSize: size > 36 ? 15 : 12.5 }}>{label}</Text>
    </View>
  );
}

export const H = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ fontSize: 19, lineHeight: 24, fontWeight: '800', color: theme.deep,
    marginTop: 12, marginBottom: 6 }, style]}>{children}</Text>;
};
export const P = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ color: theme.text, fontSize: 15.5, lineHeight: 22 }, style]}>{children}</Text>;
};
export const Muted = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ color: theme.muted, fontSize: 12.5, lineHeight: 17, marginTop: 4 }, style]}>{children}</Text>;
};
/** Arabic, shaped as one run, RTL, generous line-height. Never letter-spaced. */
export const Ar = ({ children, size = 26, onCream = false, center = false, style }: any) => {
  const { theme } = useApp();
  return (
    <Text style={[{ color: onCream ? theme.mushafText : theme.text, fontSize: size,
      lineHeight: size * 2.0, textAlign: center ? 'center' : 'right',
      writingDirection: 'rtl' }, style]}>
      {children}
    </Text>
  );
};

export const Btn = ({ label, onPress, ghost, style }: any) => {
  const { theme } = useApp();
  return (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label}
      style={[{ backgroundColor: ghost ? 'transparent' : theme.primary,
        borderColor: ghost ? theme.gold : theme.primary, borderWidth: 1,
        borderRadius: RADIUS.button, paddingVertical: 11, paddingHorizontal: 16,
        margin: 4, minHeight: 44, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ color: ghost ? theme.deep : theme.onPrimary, fontWeight: '700', fontSize: 14.5 }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
export const Row = ({ children, style }: any) => (
  <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, style]}>{children}</View>
);
export const Badge = ({ label }: any) => {
  const { theme } = useApp();
  return (
    <View style={{ borderWidth: 1, borderColor: theme.gold, borderRadius: 999,
      paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.goldText, letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
};

/** Band heading for the four-band hub: quiet, numbered only by position. */
export function Band({ n, title, hint }: { n: number; title: string; hint?: string }) {
  const { theme } = useApp();
  return (
    <View style={{ marginTop: SPACE.section, marginBottom: 4 }}>
      <Row>
        <Medallion label={String(n)} size={26} />
        <Text style={{ fontSize: 17, fontWeight: '800', color: theme.deep, marginLeft: 10 }}>{title}</Text>
      </Row>
      {!!hint && <Muted style={{ marginLeft: 36 }}>{hint}</Muted>}
    </View>
  );
}

/**
 * Core-grid tile (band 2): labelled, ≥88dp, one duotone glyph in a gold
 * ring — no emoji chrome. Glyphs are plain geometric marks, not icons
 * copied from any app.
 */
export function Tile({ glyph = '◆', label, detail, route, params, onPress }: any) {
  const { theme, go } = useApp();
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))} accessibilityLabel={label}
      style={{ width: '31.5%', minHeight: 96, backgroundColor: theme.card,
        borderColor: theme.border, borderWidth: 1, borderRadius: RADIUS.tile,
        padding: 12, margin: '0.8%', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5,
        borderColor: theme.gold, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: theme.deep, fontSize: 16, fontWeight: '800' }}>{glyph}</Text>
      </View>
      <Text style={{ color: theme.text, fontSize: 12.5, lineHeight: 16, textAlign: 'center',
        marginTop: 8, fontWeight: '700' }}>{label}</Text>
      {!!detail && (
        <Text style={{ color: theme.muted, fontSize: 11, textAlign: 'center', marginTop: 2 }}>{detail}</Text>
      )}
    </TouchableOpacity>
  );
}
export const CoreGrid = ({ children }: any) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>{children}</View>
);

/**
 * Grouped-list row (band 3): glyph/label/value/chevron, whole row tappable.
 * With no route/onPress it renders inert (no chevron) — a row must never
 * pretend to be a door in this preview.
 */
export function ListRow({ glyph = '›', label, value, route, params, onPress }: any) {
  const { theme, go } = useApp();
  const inner = (
    <>
      <Text style={{ color: theme.goldText, fontSize: 15, fontWeight: '800', width: 26 }}>{glyph}</Text>
      <Text style={{ flex: 1, color: theme.text, fontSize: 15, fontWeight: '600' }}>{label}</Text>
      {!!value && <Text style={{ color: theme.muted, fontSize: 13, marginRight: 6 }}>{value}</Text>}
      {(route || onPress) && <Text style={{ color: theme.muted, fontSize: 17 }}>›</Text>}
    </>
  );
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, minHeight: 52,
    backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
    borderRadius: RADIUS.tile, paddingHorizontal: 14, paddingVertical: 10, marginVertical: 4 };
  if (!route && !onPress) return <View style={style}>{inner}</View>;
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))}
      accessibilityLabel={label} style={style}>
      {inner}
    </TouchableOpacity>
  );
}

/** Quiet footer (band 4): offline/downloads + provenance, nothing demanded. */
export function QuietFooter({ children }: any) {
  const { theme } = useApp();
  return (
    <View style={{ marginTop: SPACE.section, borderTopWidth: 1, borderTopColor: theme.border,
      paddingTop: 14, paddingBottom: 8 }}>
      {children}
      <Muted>{PREVIEW_LABEL}. Prayer, Quran and azkar below run live in this
        preview; the native app adds widgets, adhan, Watch and offline packs.</Muted>
    </View>
  );
}

/** Sequence breadcrumb, e.g. Library › Edition › Reader. */
export function Sequence({ steps, active }: { steps: string[]; active: number }) {
  const { theme } = useApp();
  return (
    <Row style={{ marginVertical: 8 }}>
      {steps.map((step, i) => (
        <Row key={step}>
          <View style={{ borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5,
            borderColor: i === active ? theme.gold : theme.border,
            backgroundColor: i === active ? theme.card : 'transparent' }}>
            <Text style={{ fontSize: 12.5, fontWeight: i === active ? '800' : '600',
              color: i === active ? theme.deep : theme.muted }}>
              {i + 1}. {step}
            </Text>
          </View>
          {i < steps.length - 1 && <Text style={{ color: theme.muted, marginHorizontal: 4 }}>›</Text>}
        </Row>
      ))}
    </Row>
  );
}
