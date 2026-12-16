import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Share, Switch,
  Platform, SafeAreaView,
} from 'react-native';
import { useApp } from '../store/AppContext';
import { QURAN_FONT, RADIUS, SPACE } from '../theme/themes';
import { PhotorealCover } from './PhotorealCover';
import { GAP, GAP_GROUP, HEADER_PILL_W, PAGE_PAD, TOUCH_MIN } from './layout';
import {
  APP_FONT_MAX, APP_FONT_MIN, APP_FONT_STEP, appFontScalePct,
  nextLanguage, scaledFont, sliderValueFromX,
} from './goldenGaps';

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

/**
 * Bottom scroll clearance for the floating pill tab bar (App.tsx):
 * 18pt bottom offset + 66pt bar (54pt tabs + 6pt padding top/bottom)
 * + 28pt breathing room, so the last content/buttons on every
 * scrollable screen can scroll fully clear of the bar. The preview
 * banner is NOT part of this overlay — it sits in normal layout flow
 * at the top of the shell, so it can never cover content.
 */
export const TAB_BAR_CLEARANCE = 112;

/**
 * H8 safe-area insets, OUTSIDE the content bands: on web the CSS
 * env(safe-area-inset-*) values pad the container; on native
 * SafeAreaView does the same. Children (reader bands, cover
 * affordances, tab bar) therefore never sit under a notch or the
 * home indicator, while artwork/grounds behind this container can
 * still bleed edge-to-edge.
 */
export function SafeInsets({ children, style, pointerEvents }: any) {
  if (Platform.OS === 'web') {
    return (
      <View pointerEvents={pointerEvents} style={[{ flex: 1,
        paddingTop: 'env(safe-area-inset-top)' as any,
        paddingBottom: 'env(safe-area-inset-bottom)' as any,
        paddingLeft: 'env(safe-area-inset-left)' as any,
        paddingRight: 'env(safe-area-inset-right)' as any }, style]}>
        {children}
      </View>
    );
  }
  return (
    <SafeAreaView pointerEvents={pointerEvents}
      style={[{ flex: 1 }, style]}>{children}</SafeAreaView>
  );
}

export function PreviewBanner() {
  const { theme } = useApp();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 4 }}>
      <View style={{ backgroundColor: theme.card, borderRadius: 999, borderWidth: 1,
        borderColor: theme.border, paddingHorizontal: 10, paddingVertical: 4, maxWidth: '100%' }}>
        <Text numberOfLines={1} style={{ color: theme.goldText, fontSize: 10.5,
          fontWeight: '700' }}>{PREVIEW_LABEL}</Text>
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
  const { go, back, canGoBack, theme } = useApp();
  const share = onShare ?? (() => {
    Share.share({ message: 'Quran Tayiba — web preview' }).catch(() => {});
  });
  const iconBtn = (glyph: string, label: string, onPress: () => void) => (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label}
      style={{ width: TOUCH_MIN, height: TOUCH_MIN, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 19, color: theme.goldText, fontWeight: '800' }}>{glyph}</Text>
    </TouchableOpacity>
  );
  // Segmented pill: two 44pt buttons GAP apart with the divider
  // centred in the gap and GAP/2 end padding (layout.ts), so the
  // glyphs are never crowded against each other or the pill edge.
  const pill = (a: React.ReactNode, b: React.ReactNode) => (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: GAP,
      paddingHorizontal: GAP / 2, backgroundColor: theme.card,
      borderRadius: 999 }, shadow]}>
      {a}
      <View style={{ width: 1, height: 22, marginHorizontal: -GAP / 2,
        backgroundColor: theme.border }} />
      {b}
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: GAP_GROUP,
      paddingHorizontal: PAGE_PAD, paddingTop: 10, paddingBottom: 8 }}>
      {canGoBack ? (
        <View style={{ width: HEADER_PILL_W, alignItems: 'flex-start' }}>
          <View style={[{ flexDirection: 'row', backgroundColor: theme.card,
            borderRadius: 999, paddingHorizontal: GAP / 2 }, shadow]}>
            {iconBtn('‹', 'Back', back)}
          </View>
        </View>
      ) : pill(iconBtn('⚙', 'Settings', () => go('Settings')),
               iconBtn('⌕', 'Search', () => go('Search')))}
      {!!title && (
        <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, textAlign: 'center',
          fontSize: 17, fontWeight: '800', color: theme.text }}>{title}</Text>
      )}
      {!title && <View style={{ flex: 1 }} />}
      {pill(iconBtn('⇪', 'Share', share),
            iconBtn('⇄', 'Switch Quran copy', () => go('Cover')))}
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
  const { theme, s, rtl } = useApp();
  const fs = (n: number) => scaledFont(n, s.prefs.appFontScale);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.page,
      direction: rtl ? 'rtl' : 'ltr' } as any}
      contentContainerStyle={{ paddingBottom: TAB_BAR_CLEARANCE }}>
      {chrome !== 'none' && <TopBar onShare={onShare} />}
      <View style={{ paddingHorizontal: PAGE_PAD, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        {!!title && (
          <Text style={{ fontSize: fs(30), lineHeight: fs(35), fontWeight: '800', color: theme.text,
            marginTop: 12, marginBottom: 4 }}>{title}</Text>
        )}
        {!!context && <Text style={{ color: theme.muted, fontSize: fs(13.5), marginBottom: 6 }}>{context}</Text>}
        {!!sub && <Text style={{ color: theme.muted, fontSize: fs(14.5), lineHeight: fs(20), marginBottom: 8 }}>{sub}</Text>}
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
      <View style={[{ borderWidth: 1.5, borderColor: theme.gold, backgroundColor: theme.card,
        borderRadius: 24, padding: 20, marginVertical: 8, alignItems: 'center' }, style]}>
        {children}
      </View>
    );
  }
  const shallow = variant === 'band';
  return (
    <View style={[{ backgroundColor: theme.frame, borderRadius: shallow ? 16 : 24,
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
      backgroundColor: theme.mushaf }}>
      <Text style={{ color: theme.goldText, fontWeight: '800', fontSize: size > 36 ? 15 : 12.5 }}>{label}</Text>
    </View>
  );
}

export const H = ({ children, style }: any) => {
  const { theme, s } = useApp();
  return (
    <Text style={[{ fontSize: scaledFont(20, s.prefs.appFontScale),
      lineHeight: scaledFont(25, s.prefs.appFontScale), fontWeight: '800',
      color: theme.text, marginTop: 16, marginBottom: 6 }, style]}>{children}</Text>
  );
};
export const SectionTitle = ({ children, action, onAction }: any) => {
  const { theme, s } = useApp();
  return (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 4 }}>
    <Text numberOfLines={2} style={{ flex: 1,
      fontSize: scaledFont(21, s.prefs.appFontScale),
      lineHeight: scaledFont(26, s.prefs.appFontScale),
      fontWeight: '800', color: theme.text, paddingRight: 8 }}>{children}</Text>
    {!!action && (
      <TouchableOpacity onPress={onAction} accessibilityLabel={action}
        hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
        style={{ flexShrink: 0, paddingVertical: 6, paddingLeft: GAP_GROUP, minHeight: 44,
          justifyContent: 'center' }}>
        <Text numberOfLines={1} style={{ color: theme.goldText, fontWeight: '700',
          fontSize: scaledFont(14, s.prefs.appFontScale) }}>{action} ›</Text>
      </TouchableOpacity>
    )}
  </View>
  );
};
export const P = ({ children, style }: any) => {
  const { theme, s } = useApp();
  // Info-card body text: sized by the Settings app-wide font slider.
  return <Text style={[{ color: theme.text,
    fontSize: scaledFont(15.5, s.prefs.appFontScale),
    lineHeight: scaledFont(22, s.prefs.appFontScale) }, style]}>{children}</Text>;
};
export const Muted = ({ children, style, numberOfLines }: any) => {
  const { theme, s } = useApp();
  return <Text numberOfLines={numberOfLines} style={[{ color: theme.muted,
    fontSize: scaledFont(12.5, s.prefs.appFontScale),
    lineHeight: scaledFont(17, s.prefs.appFontScale), marginTop: 4 }, style]}>{children}</Text>;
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
export const Btn = ({ label, onPress, ghost, onDark, style }: any) => {
  const { theme, s } = useApp();
  return (
  <TouchableOpacity onPress={onPress} accessibilityLabel={label}
    style={[{ backgroundColor: ghost ? theme.card : theme.primary,
      borderColor: ghost ? theme.border : theme.primary, borderWidth: 1,
      borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20,
      margin: 6, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
      ghost ? shadow : {}, style]}>
    <Text numberOfLines={2} style={{ color: ghost ? (onDark ? theme.onPrimary : theme.text) : theme.onPrimary,
      fontWeight: '700', fontSize: scaledFont(15, s.prefs.appFontScale),
      textAlign: 'center' }}>{label}</Text>
  </TouchableOpacity>
  );
};
export const Row = ({ children, style }: any) => (
  <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: GAP }, style]}>{children}</View>
);
export const Badge = ({ label, center, onDark }: any) => {
  const { theme } = useApp();
  return (
  <View style={{ backgroundColor: onDark ? theme.primary : theme.mushaf, borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 4,
    alignSelf: center ? 'center' : 'flex-start', maxWidth: '100%' }}>
    <Text numberOfLines={2} style={{ fontSize: 10.5, fontWeight: '800',
      color: onDark ? theme.onPrimary : theme.goldText,
      letterSpacing: 0.5, textAlign: 'center' }}>{label}</Text>
  </View>
  );
};

/** Filter chip: white pill, brown when selected. */
export function Chip({ label, selected, onPress }: any) {
  const { theme, s } = useApp();
  return (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={[{ backgroundColor: selected ? theme.primary : theme.card, borderRadius: 999,
        paddingHorizontal: 16, paddingVertical: 10, marginRight: 10, marginVertical: 5, maxWidth: '100%',
        minHeight: 44, justifyContent: 'center' }, selected ? {} : shadow]}>
      <Text style={{ color: selected ? theme.onPrimary : theme.text, fontWeight: '700',
        fontSize: scaledFont(14, s.prefs.appFontScale), textAlign: 'center' }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Band({ n, title, hint }: { n: number; title: string; hint?: string }) {
  const { theme, s } = useApp();
  return (
    <View style={{ marginTop: 22, marginBottom: 2 }}>
      <Text style={{ fontSize: scaledFont(20, s.prefs.appFontScale),
        fontWeight: '800', color: theme.text }}>{title}</Text>
      {!!hint && <Muted>{hint}</Muted>}
    </View>
  );
}

export function Tile({ glyph = '◆', label, detail, route, params, onPress }: any) {
  const { go, theme, s } = useApp();
  const fs = (n: number) => scaledFont(n, s.prefs.appFontScale);
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))} accessibilityLabel={label}
      style={[{ width: '31%', minHeight: 112, backgroundColor: theme.card, borderRadius: 18,
        padding: 12, margin: '1%', alignItems: 'center', justifyContent: 'center' }, shadow]}>
      <Text style={{ color: theme.goldText, fontSize: 24, fontWeight: '800' }}>{glyph}</Text>
      <Text numberOfLines={2} style={{ color: theme.text, fontSize: fs(12.5), lineHeight: fs(16), textAlign: 'center',
        marginTop: 7, fontWeight: '700' }}>{label}</Text>
      {!!detail && <Text numberOfLines={2} style={{ color: theme.muted, fontSize: fs(11), lineHeight: fs(14), textAlign: 'center', marginTop: 2 }}>{detail}</Text>}
    </TouchableOpacity>
  );
}
export const CoreGrid = ({ children }: any) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>{children}</View>
);

export function ListRow({ glyph = '›', label, value, route, params, onPress }: any) {
  const { go, theme, s } = useApp();
  const fs = (n: number) => scaledFont(n, s.prefs.appFontScale);
  const inner = (
    <>
      <Text style={{ color: theme.goldText, fontSize: 17, fontWeight: '800', width: 30, textAlign: 'center' }}>{glyph}</Text>
      <Text numberOfLines={2} style={{ flex: 1, color: theme.text, fontSize: fs(15.5),
        lineHeight: fs(20), fontWeight: '600', paddingRight: 12 }}>{label}</Text>
      {!!value && <Text numberOfLines={1} style={{ color: theme.muted, fontSize: fs(13),
        marginRight: 8, flexShrink: 1, maxWidth: '42%', textAlign: 'right' }}>{value}</Text>}
      {(route || onPress) && <Text style={{ color: theme.muted, fontSize: 19 }}>›</Text>}
    </>
  );
  const style = [{ flexDirection: 'row' as const, alignItems: 'center' as const, minHeight: 56,
    backgroundColor: theme.card, borderRadius: 16, paddingHorizontal: 14,
    paddingVertical: 10, marginVertical: 5 }, shadow];
  if (!route && !onPress) return <View style={style as any}>{inner}</View>;
  return (
    <TouchableOpacity onPress={onPress ?? (() => go(route, params))}
      accessibilityLabel={label} style={style as any}>{inner}</TouchableOpacity>
  );
}

/** Settings toggle row, persisted via prefs. */
export function ToggleRow({ glyph = '◆', label, detail, pref }: any) {
  const { s, setPref, theme } = useApp();
  const value = !!s.prefs[pref];
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', minHeight: 60,
      backgroundColor: theme.card, borderRadius: 16, paddingHorizontal: 14,
      paddingVertical: 10, marginVertical: 5 }, shadow]}>
      <Text style={{ color: theme.goldText, fontSize: 17, fontWeight: '800', width: 30, textAlign: 'center' }}>{glyph}</Text>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text numberOfLines={2} style={{ color: theme.text,
          fontSize: scaledFont(15.5, s.prefs.appFontScale),
          fontWeight: '600' }}>{label}</Text>
        {!!detail && <Muted>{detail}</Muted>}
      </View>
      <Switch value={value} onValueChange={(v) => setPref(pref, v)}
        accessibilityLabel={label} trackColor={{ true: theme.primary, false: theme.border }} />
    </View>
  );
}

export function ProgressBar({ pct, height = 6 }: { pct: number; height?: number }) {
  const { theme } = useApp();
  return (
    <View style={{ height, backgroundColor: theme.border, borderRadius: height / 2,
      overflow: 'hidden', marginVertical: 8 }}>
      <View style={{ height, borderRadius: height / 2, backgroundColor: theme.primary,
        width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </View>
  );
}

/** Ring made of layered circles (no SVG dependency in preview). */
export function Ring({ pct, size = 120, label }: { pct: number; size?: number; label?: string }) {
  const { theme } = useApp();
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 10,
      borderColor: clamped >= 100 ? theme.primary : theme.mushafBorder, alignItems: 'center',
      justifyContent: 'center', backgroundColor: theme.card }}>
      <Text style={{ fontSize: size / 4.2, fontWeight: '800', color: theme.text }}>
        {Math.round(clamped)}%
      </Text>
      {!!label && <Text style={{ fontSize: 11.5, color: theme.muted, fontWeight: '700' }}>{label}</Text>}
    </View>
  );
}

/**
 * Quran copy cover: the photorealistic navy-leather / gilt-medallion
 * photograph (assets/cover.jpg) with leather sheen, spine shadow and
 * page edges — the same physical book as the full-screen cover, at
 * shelf size. `sub` (edition name) rides as a gilt label pill.
 */
export function CoverArt({ width = 190, sub = 'Quran Tayiba' }: any) {
  return <PhotorealCover width={width} height={width * 1.58}
    variant="thumb" radius={12} label={sub} />;
}

/**
 * Small book cover for shelves. Quran copies (`photoreal`) use the real
 * cover photograph; other books keep the original colour-block medallion
 * so a hadith or dua book never wears the Mushaf's cover.
 */
export function BookCover({ title, color, width = 92,
  photoreal = false }: any) {
  const { theme } = useApp();
  const coverColor = color ?? theme.frame;
  if (photoreal) {
    return <PhotorealCover width={width} height={width * 1.42}
      variant="thumb" radius={10} />;
  }
  return (
    <View style={[{ width, height: width * 1.42, borderRadius: 10, backgroundColor: coverColor,
      borderWidth: 1.5, borderColor: theme.gold, padding: 7 }, shadow]}>
      <View style={{ flex: 1, borderWidth: 1, borderColor: theme.gold,
        borderRadius: 6, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5,
          borderColor: theme.gold, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 8, height: 8, backgroundColor: theme.gold,
            transform: [{ rotate: '45deg' }] }} />
        </View>
        <Text numberOfLines={3} style={{ color: theme.onPrimary, fontSize: 11, fontWeight: '800',
          textAlign: 'center', marginTop: 8 }}>{title}</Text>
      </View>
    </View>
  );
}

export function QuietFooter({ children }: any) {
  const { theme } = useApp();
  return (
    <View style={{ marginTop: 26, borderTopWidth: 1, borderTopColor: theme.border,
      paddingTop: 14, paddingBottom: 8 }}>
      {children}
      <Muted>{PREVIEW_LABEL}. Prayer, Quran and athkar run live in this
        preview; the native app adds widgets, adhan, Watch and offline packs.</Muted>
    </View>
  );
}

export function Sequence({ steps, active }: { steps: string[]; active: number }) {
  const { theme } = useApp();
  return (
    <Row style={{ marginVertical: 8 }}>
      {steps.map((step, i) => (
        <Row key={step}>
          <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6,
            backgroundColor: i === active ? theme.primary : theme.card }}>
            <Text style={{ fontSize: 12.5, fontWeight: '700',
              color: i === active ? theme.onPrimary : theme.muted }}>{i + 1}. {step}</Text>
          </View>
          {i < steps.length - 1 && <Text style={{ color: theme.muted, marginHorizontal: 4 }}>›</Text>}
        </Row>
      ))}
    </Row>
  );
}
/** Language pill (Golden cover + Books): shows the current app
 *  language; tapping cycles English → العربية → اردو → Bahasa.
 *  One persisted pref (`language`), shared with Settings chips.
 *  `onDark` is the navy-cover gilt variant. */
export function LanguagePill({ onDark = false }: { onDark?: boolean }) {
  const { s, setPref, theme } = useApp();
  const language = String(s.prefs.language || 'English');
  return (
    <TouchableOpacity
      accessibilityLabel={`App language ${language}. Tap to change language`}
      activeOpacity={0.85}
      onPress={() => setPref('language', nextLanguage(language))}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: GAP,
        borderRadius: 999, paddingHorizontal: 16, minHeight: 44,
        borderWidth: 1,
        borderColor: onDark ? 'rgba(232,199,102,0.55)' : theme.border,
        backgroundColor: onDark ? 'rgba(14,24,48,0.55)' : theme.card },
        onDark ? {} : shadow]}>
      <Text style={{ color: onDark ? '#E8C766' : theme.goldText,
        fontSize: 15, fontWeight: '800' }}>文</Text>
      <Text numberOfLines={1} style={{ color: onDark ? '#E8C766' : theme.text,
        fontSize: scaledFont(13.5, s.prefs.appFontScale), fontWeight: '700' }}>
        {language} ▾</Text>
    </TouchableOpacity>
  );
}

/** App-wide info-card font-size slider (Settings): drag the track
 *  or tap A−/A+; persisted as appFontScale (%). Mushaf/Quran type
 *  keeps its own size preference and is never scaled by this. */
export function FontScaleSlider() {
  const { s, setPref, theme } = useApp();
  const pct = appFontScalePct(s.prefs.appFontScale);
  const trackW = React.useRef(0);
  const setFromX = (x: number) =>
    setPref('appFontScale', sliderValueFromX(x, trackW.current));
  const stepBy = (d: number) => setPref('appFontScale',
    Math.min(APP_FONT_MAX, Math.max(APP_FONT_MIN, pct + d)));
  const frac = (pct - APP_FONT_MIN) / (APP_FONT_MAX - APP_FONT_MIN);
  return (
    <View>
      <Row style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '800', color: theme.text,
          fontSize: scaledFont(16, s.prefs.appFontScale) }}>App font size</Text>
        <Text style={{ fontWeight: '800', color: theme.goldText,
          fontSize: scaledFont(15, s.prefs.appFontScale) }}>{pct}%</Text>
      </Row>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
        <TouchableOpacity accessibilityLabel="Decrease app font size"
          onPress={() => stepBy(-APP_FONT_STEP)}
          style={{ width: 44, height: 44, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: theme.goldText, fontWeight: '800',
            fontSize: 14 }}>A−</Text>
        </TouchableOpacity>
        <View
          accessibilityRole="adjustable"
          accessibilityLabel="App font size"
          accessibilityValue={{ min: APP_FONT_MIN, max: APP_FONT_MAX,
            now: pct, text: `${pct} percent` }}
          onAccessibilityAction={(e: any) => {
            if (e.nativeEvent.actionName === 'increment') stepBy(APP_FONT_STEP);
            if (e.nativeEvent.actionName === 'decrement') stepBy(-APP_FONT_STEP);
          }}
          onLayout={(e: any) => { trackW.current = e.nativeEvent.layout.width; }}
          onTouchStart={(e: any) => setFromX(e.nativeEvent.locationX)}
          onTouchMove={(e: any) => setFromX(e.nativeEvent.locationX)}
          style={{ flex: 1, height: 44, justifyContent: 'center' }}>
          <View pointerEvents="none" style={{ height: 6, borderRadius: 3,
            backgroundColor: theme.border }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.primary,
              width: `${frac * 100}%` }} />
          </View>
          <View pointerEvents="none" style={{ position: 'absolute',
            left: `${frac * 100}%`, marginLeft: -13, width: 26, height: 26,
            borderRadius: 13, backgroundColor: theme.card, borderWidth: 2,
            borderColor: theme.primary, alignItems: 'center', justifyContent: 'center',
            shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 5,
            shadowOffset: { width: 0, height: 2 }, elevation: 3 }}>
            <Text style={{ color: theme.goldText, fontSize: 11,
              fontWeight: '800' }}>Aa</Text>
          </View>
        </View>
        <TouchableOpacity accessibilityLabel="Increase app font size"
          onPress={() => stepBy(APP_FONT_STEP)}
          style={{ width: 44, height: 44, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: theme.goldText, fontWeight: '800',
            fontSize: 19 }}>A+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export { RADIUS, SPACE };
