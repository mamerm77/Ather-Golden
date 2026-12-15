import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Share, Switch } from 'react-native';
import { useApp } from '../store/AppContext';
import { QURAN_FONT, RADIUS, SPACE } from '../theme/themes';

/**
 * Golden Quran design language (screen recording, 2026-12-15), original
 * artwork only: light grey #F2F2F4 ground, white rounded cards, black bold
 * titles, brown/bronze #8A5A12 primary, gold/brown glyph icons, cream only
 * for the Mushaf page. Top chrome: gear+search pill left, share/swap right.
 * Labelled web preview throughout; native Swift/Kotlin is the product.
 */
export const BROWN = '#8A5A12';
export const GREY_BG = '#F2F2F4';
export const PREVIEW_LABEL = 'Quran Tayiba · Web preview — native app in development';

export function PreviewBanner() {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 4 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 999, borderWidth: 1,
        borderColor: '#E6E6EA', paddingHorizontal: 12, paddingVertical: 4 }}>
        <Text style={{ color: BROWN, fontSize: 11, fontWeight: '700' }}>{PREVIEW_LABEL}</Text>
      </View>
    </View>
  );
}

const shadow = {
  shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2,
} as const;

/** Gear+search pill (left) and share/swap (right); back pill on sub-screens. */
export function TopBar({ title, onShare }: { title?: string; onShare?: () => void }) {
  const { go, back, canGoBack } = useApp();
  const share = onShare ?? (() => {
    Share.share({ message: 'Quran Tayiba — web preview' }).catch(() => {});
  });
  const iconBtn = (glyph: string, label: string, onPress: () => void) => (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label}
      style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 19, color: BROWN, fontWeight: '800' }}>{glyph}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
      paddingTop: 46, paddingBottom: 6 }}>
      {canGoBack ? (
        <View style={[{ flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 999 }, shadow]}>
          {iconBtn('‹', 'Back', back)}
        </View>
      ) : (
        <View style={[{ flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 999,
          alignItems: 'center' }, shadow]}>
          {iconBtn('⚙', 'Settings', () => go('Settings'))}
          <View style={{ width: 1, height: 22, backgroundColor: '#E6E6EA' }} />
          {iconBtn('⌕', 'Search', () => go('Search'))}
        </View>
      )}
      {!!title && (
        <Text numberOfLines={1} style={{ flex: 1, textAlign: 'center', fontSize: 17,
          fontWeight: '800', color: '#111' }}>{title}</Text>
      )}
      {!title && <View style={{ flex: 1 }} />}
      <View style={[{ flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 999 }, shadow]}>
        {iconBtn('⇪', 'Share', share)}
        <View style={{ width: 1, height: 22, backgroundColor: '#E6E6EA', alignSelf: 'center' }} />
        {iconBtn('⇄', 'Switch Quran copy', () => go('Cover'))}
      </View>
    </View>
  );
}

/**
 * Grey page, black bold title, white cards. `chrome="none"` for the Mushaf
 * page / cover which carry their own pills.
 */
export function Screen({ title, sub, context, children, chrome, onShare }: {
  title: string; sub?: string; context?: string; children: React.ReactNode;
  chrome?: 'standard' | 'none'; onShare?: () => void;
}) {
  const { theme } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.page }}
      contentContainerStyle={{ paddingBottom: 130 }}>
      {chrome !== 'none' && <TopBar onShare={onShare} />}
      <View style={{ paddingHorizontal: 16, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        {!!title && (
          <Text style={{ fontSize: 30, lineHeight: 35, fontWeight: '800', color: '#111',
            marginTop: 8, marginBottom: 2 }}>{title}</Text>
        )}
        {!!context && <Text style={{ color: theme.muted, fontSize: 13.5, marginBottom: 6 }}>{context}</Text>}
        {!!sub && <Text style={{ color: theme.muted, fontSize: 14.5, lineHeight: 20, marginBottom: 8 }}>{sub}</Text>}
        {children}
      </View>
    </ScrollView>
  );
}

export const Card = ({ children, style }: any) => {
  const { theme } = useApp();
  return (
    <View style={[{ backgroundColor: theme.card, borderRadius: 20, padding: 18,
      marginVertical: 7 }, shadow, style]}>{children}</View>
  );
};

/** Cream scripture card — Mushaf page / sacred text only. */
export function ScriptureCard({ children, frame = 'half', style }: any) {
  const { theme } = useApp();
  const corner = (pos: any) => (
    <View style={[{ position: 'absolute', width: 9, height: 9, backgroundColor: theme.gold,
      transform: [{ rotate: '45deg' }] }, pos]} />
  );
  if (frame === 'full') {
    return (
      <View style={[{ borderWidth: 1, borderColor: theme.gold, borderRadius: 10,
        padding: 4, marginVertical: 8, backgroundColor: theme.mushaf }, style]}>
        <View style={{ borderWidth: 2.5, borderColor: theme.gold, borderRadius: 7,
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
      borderRadius: 20, padding: 18, marginVertical: 7 }, style]}>{children}</View>
  );
}

/** Ornate band (surah header / prayer hero / completion), brown-gold. */
export function MihrabArch({ children, variant = 'hero', style }: any) {
  const { theme } = useApp();
  if (variant === 'outline') {
    return (
      <View style={[{ borderWidth: 1.5, borderColor: theme.gold, backgroundColor: '#FFF',
        borderRadius: 24, padding: 20, marginVertical: 8, alignItems: 'center' }, style]}>
        {children}
      </View>
    );
  }
  const shallow = variant === 'band';
  return (
    <View style={[{ backgroundColor: '#1B2A4A', borderRadius: shallow ? 16 : 24,
      borderWidth: 1.5, borderColor: theme.gold, overflow: 'hidden',
      paddingHorizontal: shallow ? 18 : 30, paddingBottom: 18,
      paddingTop: shallow ? 14 : 30, marginVertical: 8 }, style]}>{children}</View>
  );
}

export function Medallion({ label, size = 40 }: { label: string; size?: number }) {
  const { theme } = useApp();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5,
      borderColor: theme.gold, alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#FBF3DC' }}>
      <Text style={{ color: BROWN, fontWeight: '800', fontSize: size > 36 ? 15 : 12.5 }}>{label}</Text>
    </View>
  );
}

export const H = ({ children, style }: any) => (
  <Text style={[{ fontSize: 20, lineHeight: 25, fontWeight: '800', color: '#111',
    marginTop: 16, marginBottom: 6 }, style]}>{children}</Text>
);
export const SectionTitle = ({ children, action, onAction }: any) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 4 }}>
    <Text style={{ flex: 1, fontSize: 21, fontWeight: '800', color: '#111' }}>{children}</Text>
    {!!action && (
      <TouchableOpacity onPress={onAction} accessibilityLabel={action}>
        <Text style={{ color: BROWN, fontWeight: '700', fontSize: 14 }}>{action} ›</Text>
      </TouchableOpacity>
    )}
  </View>
);
export const P = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ color: theme.text, fontSize: 15.5, lineHeight: 22 }, style]}>{children}</Text>;
};
export const Muted = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ color: theme.muted, fontSize: 12.5, lineHeight: 17, marginTop: 4 }, style]}>{children}</Text>;
};
/** Arabic, RTL, KFGQPC Uthmanic Hafs for Uthmani marks. Never letter-spaced. */
export const Ar = ({ children, size = 26, onCream = false, center = false, style }: any) => {
  const { theme } = useApp();
  return (
    <Text style={[{ color: onCream ? theme.mushafText : theme.text, fontSize: size,
      fontFamily: QURAN_FONT, lineHeight: size * 2.0,
      textAlign: center ? 'center' : 'right', writingDirection: 'rtl' }, style]}>
      {children}
    </Text>
  );
};

/** Brown pill primary button (Continue reading etc.). */
export const Btn = ({ label, onPress, ghost, onDark, style }: any) => (
  <TouchableOpacity onPress={onPress} accessibilityLabel={label}
    style={[{ backgroundColor: ghost ? '#FFF' : BROWN,
      borderColor: ghost ? '#E6E6EA' : BROWN, borderWidth: 1,
      borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20,
      margin: 4, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
      ghost ? shadow : {}, style]}>
    <Text style={{ color: ghost ? (onDark ? '#FFF' : '#111') : '#FFF',
      fontWeight: '700', fontSize: 15 }}>{label}</Text>
  </TouchableOpacity>
);
export const Row = ({ children, style }: any) => (
  <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, style]}>{children}</View>
);
export const Badge = ({ label, center, onDark }: any) => (
  <View style={{ backgroundColor: onDark ? BROWN : '#FBF3DC', borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 4,
    alignSelf: center ? 'center' : 'flex-start', maxWidth: '100%' }}>
    <Text style={{ fontSize: 10.5, fontWeight: '800', color: onDark ? '#FFF' : BROWN,
      letterSpacing: 0.5, textAlign: 'center' }}>{label}</Text>
  </View>
);

/** Filter chip: white pill, brown when selected. */
export function Chip({ label, selected, onPress }: any) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={[{ backgroundColor: selected ? BROWN : '#FFF', borderRadius: 999,
        paddingHorizontal: 16, paddingVertical: 9, marginRight: 8, marginVertical: 4,
        minHeight: 40, justifyContent: 'center' }, selected ? {} : shadow]}>
      <Text style={{ color: selected ? '#FFF' : '#111', fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Band({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <View style={{ marginTop: 22, marginBottom: 2 }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: '#111' }}>{title}</Text>
      {!!hint && <Muted>{hint}</Muted>}
    </View>
  );
}

export function Tile({ glyph = '◆', label, detail, route, params, onPress }: any) {
  const { go } = useApp();
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))} accessibilityLabel={label}
      style={[{ width: '31.5%', minHeight: 98, backgroundColor: '#FFF', borderRadius: 18,
        padding: 12, margin: '0.8%', alignItems: 'center', justifyContent: 'center' }, shadow]}>
      <Text style={{ color: BROWN, fontSize: 24, fontWeight: '800' }}>{glyph}</Text>
      <Text style={{ color: '#111', fontSize: 12.5, lineHeight: 16, textAlign: 'center',
        marginTop: 7, fontWeight: '700' }}>{label}</Text>
      {!!detail && <Text style={{ color: '#6E6E73', fontSize: 11, textAlign: 'center', marginTop: 2 }}>{detail}</Text>}
    </TouchableOpacity>
  );
}
export const CoreGrid = ({ children }: any) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>{children}</View>
);

export function ListRow({ glyph = '›', label, value, route, params, onPress }: any) {
  const { go } = useApp();
  const inner = (
    <>
      <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800', width: 30, textAlign: 'center' }}>{glyph}</Text>
      <Text style={{ flex: 1, color: '#111', fontSize: 15.5, fontWeight: '600' }}>{label}</Text>
      {!!value && <Text style={{ color: '#6E6E73', fontSize: 13, marginRight: 6 }}>{value}</Text>}
      {(route || onPress) && <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>}
    </>
  );
  const style = [{ flexDirection: 'row' as const, alignItems: 'center' as const, minHeight: 56,
    backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 14,
    paddingVertical: 10, marginVertical: 4 }, shadow];
  if (!route && !onPress) return <View style={style as any}>{inner}</View>;
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))}
      accessibilityLabel={label} style={style as any}>{inner}</TouchableOpacity>
  );
}

/** Settings toggle row, persisted via prefs. */
export function ToggleRow({ glyph = '◆', label, detail, pref }: any) {
  const { s, setPref } = useApp();
  const value = !!s.prefs[pref];
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', minHeight: 60,
      backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 14,
      paddingVertical: 10, marginVertical: 4 }, shadow]}>
      <Text style={{ color: BROWN, fontSize: 17, fontWeight: '800', width: 30, textAlign: 'center' }}>{glyph}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#111', fontSize: 15.5, fontWeight: '600' }}>{label}</Text>
        {!!detail && <Muted>{detail}</Muted>}
      </View>
      <Switch value={value} onValueChange={(v) => setPref(pref, v)}
        accessibilityLabel={label} trackColor={{ true: BROWN, false: '#D8D8DC' }} />
    </View>
  );
}

export function ProgressBar({ pct, height = 6 }: { pct: number; height?: number }) {
  return (
    <View style={{ height, backgroundColor: '#ECECF0', borderRadius: height / 2,
      overflow: 'hidden', marginVertical: 8 }}>
      <View style={{ height, borderRadius: height / 2, backgroundColor: BROWN,
        width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </View>
  );
}

/** Ring made of layered circles (no SVG dependency in preview). */
export function Ring({ pct, size = 120, label }: { pct: number; size?: number; label?: string }) {
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 10,
      borderColor: clamped >= 100 ? BROWN : '#EADFC2', alignItems: 'center',
      justifyContent: 'center', backgroundColor: '#FFF' }}>
      <Text style={{ fontSize: size / 4.2, fontWeight: '800', color: '#111' }}>
        {Math.round(clamped)}%
      </Text>
      {!!label && <Text style={{ fontSize: 11.5, color: '#6E6E73', fontWeight: '700' }}>{label}</Text>}
    </View>
  );
}

/**
 * Original navy/gold ornate Quran cover: layered geometric medallions and
 * corner diamonds drawn with Views — no copied artwork.
 */
export function CoverArt({ width = 190, title = 'القرآن الكريم', sub = 'Quran Tayiba' }: any) {
  const height = width * 1.42;
  const diamond = (s: number, c: string) => ({
    width: s, height: s, backgroundColor: c, transform: [{ rotate: '45deg' }] as any,
  });
  return (
    <View style={[{ width, height, borderRadius: 14, backgroundColor: '#16233F',
      borderWidth: 2, borderColor: '#C29A3B', padding: 10 }, shadow]}>
      <View style={{ flex: 1, borderWidth: 1, borderColor: '#C29A3B', borderRadius: 9,
        alignItems: 'center', justifyContent: 'center', padding: 10 }}>
        <View style={{ position: 'absolute', top: 8, left: 8, ...diamond(10, '#C29A3B') }} />
        <View style={{ position: 'absolute', top: 8, right: 8, ...diamond(10, '#C29A3B') }} />
        <View style={{ position: 'absolute', bottom: 8, left: 8, ...diamond(10, '#C29A3B') }} />
        <View style={{ position: 'absolute', bottom: 8, right: 8, ...diamond(10, '#C29A3B') }} />
        <View style={{ width: width * 0.52, height: width * 0.52, borderRadius: width * 0.26,
          borderWidth: 2, borderColor: '#C29A3B', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: width * 0.4, height: width * 0.4, borderRadius: width * 0.2,
            borderWidth: 1, borderColor: '#C29A3B', alignItems: 'center', justifyContent: 'center' }}>
            <View style={diamond(width * 0.16, '#C29A3B')} />
          </View>
        </View>
        <Text style={{ color: '#E8C766', fontFamily: QURAN_FONT, fontSize: width * 0.13,
          marginTop: 14, textAlign: 'center', writingDirection: 'rtl' }}>{title}</Text>
        <Text style={{ color: '#C9D2E4', fontSize: Math.max(10, width * 0.055),
          fontWeight: '700', letterSpacing: 1.5, marginTop: 4 }}>{sub.toUpperCase()}</Text>
      </View>
    </View>
  );
}

/** Small book cover for shelves (original colour-block + medallion). */
export function BookCover({ title, color = '#1B2A4A', width = 92 }: any) {
  return (
    <View style={[{ width, height: width * 1.42, borderRadius: 10, backgroundColor: color,
      borderWidth: 1.5, borderColor: '#C29A3B', padding: 7 }, shadow]}>
      <View style={{ flex: 1, borderWidth: 1, borderColor: 'rgba(232,199,102,0.7)',
        borderRadius: 6, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5,
          borderColor: '#E8C766', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 8, height: 8, backgroundColor: '#E8C766',
            transform: [{ rotate: '45deg' }] }} />
        </View>
        <Text numberOfLines={3} style={{ color: '#FFF', fontSize: 11, fontWeight: '800',
          textAlign: 'center', marginTop: 8 }}>{title}</Text>
      </View>
    </View>
  );
}

export function QuietFooter({ children }: any) {
  return (
    <View style={{ marginTop: 26, borderTopWidth: 1, borderTopColor: '#E6E6EA',
      paddingTop: 14, paddingBottom: 8 }}>
      {children}
      <Muted>{PREVIEW_LABEL}. Prayer, Quran and athkar run live in this
        preview; the native app adds widgets, adhan, Watch and offline packs.</Muted>
    </View>
  );
}

export function Sequence({ steps, active }: { steps: string[]; active: number }) {
  return (
    <Row style={{ marginVertical: 8 }}>
      {steps.map((step, i) => (
        <Row key={step}>
          <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6,
            backgroundColor: i === active ? BROWN : '#FFF' }}>
            <Text style={{ fontSize: 12.5, fontWeight: '700',
              color: i === active ? '#FFF' : '#6E6E73' }}>{i + 1}. {step}</Text>
          </View>
          {i < steps.length - 1 && <Text style={{ color: '#B9B9BE', marginHorizontal: 4 }}>›</Text>}
        </Row>
      ))}
    </Row>
  );
}
export { RADIUS, SPACE };
