import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Easing, Platform, ScrollView, Share, Text, TextInput, TouchableOpacity,
  View, useWindowDimensions,
} from 'react-native';
import { Audio } from 'expo-av';
import { BROWN, PREVIEW_LABEL } from '../components/ui';
import { SURAHS } from '../data/surahs';
import { SURAH_AR } from '../data/golden';
import { MUSHAFS } from '../data/content';
import {
  PageAyah, ayahAudioUrl, fetchAyahText, fetchMushafPage, preloadAdjacent,
} from '../services/mushafPage';
import { useApp } from '../store/AppContext';

/**
 * Mushaf reader / cover / surah index — layout matched to Mohammed's
 * Golden Quran screen recording (2026-12-15), original code-drawn artwork
 * and licensed-API text only. Reader is full-bleed cream with NO app
 * header and NO tab bar (App.tsx hides both on this route): beige pills
 * across the top, justified Uthmani text filling the page, small beige
 * page pill at the foot. It behaves as a physical book: the cover
 * swings open on its right spine to the title leaf, then Al-Fatihah;
 * leaves turn by finger-drag (left-to-right = next, RTL), edge tap,
 * with bend/shadow, edge stacks, ribbon and end leaves. No vertical
 * scroll in the reader. Centre tap toggles the toolbar; tap or
 * long-press an ayah for its menu.
 */
export const PAGE_CREAM = '#FFF9EA';
const PILL_BG = '#F0E1C0';
const PILL_TEXT = '#6E5518';
const GOLD = '#C29A3B';
const INK = '#1A1508';

/** Display names as in the recording (Al-Baqarah, Al-Fatihah…). */
const DISPLAY_OVERRIDES: Record<number, string> = {
  1: 'Al-Fatihah', 2: 'Al-Baqarah', 3: 'Aal-e-Imran', 36: 'Ya-Sin',
  67: 'Al-Mulk', 78: 'An-Naba', 112: 'Al-Ikhlas',
};
export const surahDisplayName = (n: number) =>
  DISPLAY_OVERRIDES[n] ?? SURAHS[n - 1]?.name ?? `Surah ${n}`;

/** Arabic-Indic digits ٠١٢٣٤٥٦٧٨٩ for ayah end markers. */
const arabicIndic = (n: number) =>
  String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Code-drawn bookmark outline icon (no emoji, no copied artwork). */
function BookmarkIcon({ filled, size = 15 }: { filled?: boolean; size?: number }) {
  const w = size, h = size * 1.3;
  return (
    <View style={{ width: w, height: h, overflow: 'hidden' }}>
      <View style={{
        width: w, height: h, borderWidth: 1.7, borderColor: PILL_TEXT,
        borderBottomWidth: 0, backgroundColor: filled ? PILL_TEXT : 'transparent',
      }} />
      <View style={{
        position: 'absolute', bottom: -w * 0.42, left: w * 0.14,
        width: w * 0.72, height: w * 0.72, backgroundColor: PILL_BG,
        borderTopWidth: 1.7, borderLeftWidth: 1.7, borderColor: PILL_TEXT,
        transform: [{ rotate: '45deg' }],
      }} />
    </View>
  );
}

/** 4-dot grid icon for the contents pill. */
function GridIcon() {
  const dot = { width: 5.5, height: 5.5, borderRadius: 3, backgroundColor: PILL_TEXT } as const;
  return (
    <View style={{ width: 16, height: 16, flexDirection: 'row', flexWrap: 'wrap',
      justifyContent: 'space-between', alignContent: 'space-between' }}>
      <View style={dot} /><View style={dot} /><View style={dot} /><View style={dot} />
    </View>
  );
}

const pillStyle = {
  flexDirection: 'row', alignItems: 'center', backgroundColor: PILL_BG,
  borderRadius: 999, minHeight: 58, paddingHorizontal: 18,
} as const;
const pillText = { color: PILL_TEXT, fontSize: 17, fontWeight: '700' } as const;

/** Small rotated-square ornament diamond. */
function Diamond({ size = 7, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <View style={{ width: size, height: size,
      borderWidth: filled ? 0 : 1.2, borderColor: GOLD,
      backgroundColor: filled ? GOLD : 'transparent',
      transform: [{ rotate: '45deg' }] }} />
  );
}

/**
 * Ornate surah header band — original geometric ornament, gold/brown:
 * double gilt frame, eight-point rosettes (two rotated squares), side
 * medallions with the ayah count and surah number. No Juz' here — that
 * already lives in the top pill.
 */
function SurahBand({ n }: { n: number }) {
  const s = SURAHS[n - 1];
  const rosette = (
    <View style={{ width: 30, height: 30, alignItems: 'center',
      justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: 17, height: 17,
        borderWidth: 1.4, borderColor: GOLD }} />
      <View style={{ position: 'absolute', width: 17, height: 17,
        borderWidth: 1.4, borderColor: GOLD,
        transform: [{ rotate: '45deg' }] }} />
      <View style={{ width: 6, height: 6, borderRadius: 3,
        backgroundColor: GOLD }} />
    </View>
  );
  const medallion = (value: string, label: string) => (
    <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.4,
      borderColor: GOLD, backgroundColor: '#FFF9EA', alignItems: 'center',
      justifyContent: 'center' }}>
      <Text style={{ color: PILL_TEXT, fontSize: 14.5, lineHeight: 17,
        fontWeight: '800', textAlign: 'center' }}>{value}</Text>
      <Text style={{ color: '#9A7B2D', fontSize: 8.5, lineHeight: 10,
        fontWeight: '700', textAlign: 'center' }}>{label}</Text>
    </View>
  );
  return (
    <View style={{ marginTop: 10, marginBottom: 6, borderWidth: 2,
      borderColor: GOLD, borderRadius: 12, backgroundColor: '#F3E2AC',
      padding: 3.5 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center',
        borderWidth: 1, borderColor: '#D9BC72', borderRadius: 9,
        backgroundColor: '#FBF0D2', paddingVertical: 7, paddingHorizontal: 7 }}>
        {medallion(String(s.ayahs), 'ayahs')}
        {rosette}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ textAlign: 'center', color: INK,
            fontFamily: 'UthmanicHafs', fontSize: 27, lineHeight: 40,
            writingDirection: 'rtl' }}>سُورَةُ {SURAH_AR[n - 1]}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7,
            marginTop: -3 }}>
            <Diamond size={5} /><Diamond size={6.5} filled={false} />
            <Diamond size={5} />
          </View>
        </View>
        {rosette}
        {medallion(arabicIndic(n), 'surah')}
      </View>
    </View>
  );
}

/**
 * Circled ayah-end marker with a legible Arabic-Indic numeral. On web it
 * is a true fixed-size circle (inline-flex, equal width/height, numeral
 * centred) — never a padded, elongated cartouche; the circle grows only
 * enough for 2–3 digit numbers. Native falls back to the U+06DD
 * end-of-ayah sign in the Mushaf face.
 */
function AyahMarker({ n, fontSize }: { n: number; fontSize: number }) {
  const digits = String(n).length;
  const d = Math.round(fontSize * (0.94 + 0.2 * (digits - 1)));
  if (Platform.OS !== 'web') {
    return (
      <Text style={{ color: '#8A6414', fontFamily: 'UthmanicHafs',
        fontSize: fontSize * 0.8 }}>۝{arabicIndic(n)}</Text>
    );
  }
  return (
    <Text style={{
      color: '#7A5510', fontFamily: 'UthmanicHafs', fontWeight: '700',
      fontSize: Math.round(fontSize * 0.56),
      lineHeight: Math.round(fontSize * 0.56 * 1.35),
      textAlign: 'center',
      // Web-only circle geometry (react-native-web passes these to CSS).
      display: 'inline-flex', width: d, height: d, borderRadius: d / 2,
      alignItems: 'center', justifyContent: 'center',
      verticalAlign: 'middle', paddingHorizontal: 0, paddingVertical: 0,
      borderWidth: 1.6, borderColor: '#B98A2E', backgroundColor: '#FFF3D6',
    } as any}>
      {arabicIndic(n)}
    </Text>
  );
}

/**
 * Basmala on its own centred line, flanked by ornament diamonds. For
 * Al-Fatihah the caller passes ayah 1 itself (with its marker) so the
 * Basmala is never duplicated or flowed inline into ayah 2.
 */
function BasmalaLine({ text, marker, fontSize, lineHeight, onPress, onLongPress }: {
  text: string; marker?: number; fontSize: number; lineHeight: number;
  onPress?: () => void; onLongPress?: () => void;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center',
      justifyContent: 'center', gap: 14, marginVertical: 4 }}>
      <Diamond size={7} filled={false} />
      <Text onPress={onPress} onLongPress={onLongPress}
        accessibilityLabel={marker ? `Ayah 1:1` : 'Basmala'}
        style={{ textAlign: 'center', color: INK, fontFamily: 'UthmanicHafs',
          fontSize, lineHeight, writingDirection: 'rtl' }}>
        {text}
        {marker != null && <>{' '}<AyahMarker n={marker} fontSize={fontSize} /></>}
      </Text>
      <Diamond size={7} filled={false} />
    </View>
  );
}

type AyahRef = { ayah: PageAyah } | null;

/** Original code-drawn navy/gold Mushaf cover (no copied artwork). */
function CoverArtwork({ width }: { width: number }) {
  const h = width * 1.38;
  const corner = (pos: any) => (
    <View style={[{ position: 'absolute', width: 26, height: 26,
      borderWidth: 1.6, borderColor: '#E8C766',
      transform: [{ rotate: '45deg' }] }, pos]} />
  );
  const diamond = (size: number, top: number) => (
    <View style={{ position: 'absolute', top, alignSelf: 'center', width: size,
      height: size, borderWidth: 1.6, borderColor: '#E8C766',
      transform: [{ rotate: '45deg' }] }} />
  );
  return (
    <View style={{ width, height: h, backgroundColor: '#131F38', borderRadius: 6,
      shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 22,
      shadowOffset: { width: 0, height: 12 }, elevation: 12 }}>
      <View style={{ position: 'absolute', top: 10, left: 10, right: 10,
        bottom: 10, borderWidth: 2, borderColor: '#C29A3B', borderRadius: 4 }} />
      <View style={{ position: 'absolute', top: 18, left: 18, right: 18,
        bottom: 18, borderWidth: 1, borderColor: '#8A6D2F', borderRadius: 3 }} />
      {corner({ top: 24, left: 24 })}{corner({ top: 24, right: 24 })}
      {corner({ bottom: 24, left: 24 })}{corner({ bottom: 24, right: 24 })}
      {/* Mihrab arch */}
      <View style={{ position: 'absolute', top: h * 0.13, left: width * 0.16,
        right: width * 0.16, bottom: h * 0.13, borderWidth: 1.6,
        borderColor: '#C29A3B', borderTopLeftRadius: width * 0.34,
        borderTopRightRadius: width * 0.34, borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8, alignItems: 'center',
        justifyContent: 'center' }}>
        {diamond(20, 26)}
        {/* Central medallion */}
        <View style={{ width: width * 0.46, height: width * 0.46,
          borderRadius: width * 0.23, borderWidth: 2, borderColor: '#E8C766',
          alignItems: 'center', justifyContent: 'center',
          backgroundColor: '#0E1830' }}>
          <View style={{ position: 'absolute', width: width * 0.56,
            height: width * 0.56, borderWidth: 1.4, borderColor: '#8A6D2F',
            transform: [{ rotate: '45deg' }] }} />
          <Text style={{ fontFamily: 'UthmanicHafs', color: '#E8C766',
            fontSize: width * 0.115, lineHeight: width * 0.19,
            writingDirection: 'rtl', textAlign: 'center' }}>
            القرآن{'\n'}الكريم
          </Text>
        </View>
        {diamond(20, h * 0.74 - 46)}
      </View>
    </View>
  );
}

/**
 * Physical-book leaf positions. A real Mushaf is not page 1..604 floating
 * in space: before page 1 there is the inside cover / title leaf, and
 * after page 604 the back inside cover and then the closing (back)
 * cover. Positions: -1 = title leaf, 1..604 = printed pages,
 * 605 = back inside cover, 606 = back cover. Only 1..604 are persisted
 * as the reading position; the end leaves are places you flip to.
 */
export const TITLE_LEAF = -1;
export const BACK_INSIDE_LEAF = 605;
export const BACK_COVER_LEAF = 606;
const nextLeaf = (pos: number) =>
  pos === TITLE_LEAF ? 1 : pos >= BACK_COVER_LEAF ? null : pos + 1;
const prevLeaf = (pos: number) =>
  pos === TITLE_LEAF ? null : pos === 1 ? TITLE_LEAF : pos - 1;
const isPrinted = (pos: number) => pos >= 1 && pos <= 604;

/** Spine gutter shading down the bound (right, RTL) edge of a leaf. */
function SpineGutter() {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0,
      bottom: 0, right: 0, width: 30, zIndex: 5,
      ...(Platform.OS === 'web' ? {
        backgroundImage:
          'linear-gradient(to left, rgba(92,64,14,0.30), rgba(92,64,14,0.10) 45%, rgba(92,64,14,0) 100%)',
      } as any : { backgroundColor: 'rgba(92,64,14,0.10)' }) }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0,
        width: 1.5, backgroundColor: 'rgba(92,64,14,0.35)' }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 5,
        width: 1, backgroundColor: 'rgba(255,255,255,0.5)' }} />
    </View>
  );
}

/**
 * Fore-edge page block: the stack of sheet edges visible at the side of
 * the book. In RTL order the unread block sits at the left fore-edge and
 * thins as you read; turned leaves accumulate at the right (spine) side
 * and thicken. Widths are driven by page/604 by the caller.
 */
function EdgeStack({ side, thickness }: {
  side: 'left' | 'right'; thickness: number;
}) {
  const lines = Math.max(1, Math.floor(thickness / 2.2));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 14,
      bottom: 14, [side]: 1, width: Math.max(3, thickness), zIndex: 20,
      backgroundColor: '#EFE0B8', borderRadius: 2,
      shadowColor: '#5C400E', shadowOpacity: 0.35, shadowRadius: 4,
      shadowOffset: { width: side === 'left' ? -2 : 2, height: 0 },
      elevation: 3 }}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={{ position: 'absolute', top: 2, bottom: 2,
          left: 1 + i * 2.2, width: 1,
          backgroundColor: i % 2 ? 'rgba(122,92,32,0.38)'
            : 'rgba(255,251,238,0.85)' }} />
      ))}
      {/* Top/bottom sheet edges of the block. */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
        height: 2, backgroundColor: 'rgba(122,92,32,0.30)' }} />
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 2, backgroundColor: 'rgba(122,92,32,0.30)' }} />
    </View>
  );
}

/**
 * Ribbon marker hanging from the top of the book over the spine-side
 * margin, as sewn into a printed Mushaf. Longer and brighter when this
 * page is the bookmarked one; tap toggles the page bookmark.
 */
function BookmarkRibbon({ bookmarked, notchColor, onPress, onPressIn }: {
  bookmarked: boolean; notchColor: string;
  onPress: () => void; onPressIn: () => void;
}) {
  const h = bookmarked ? 196 : 138;
  return (
    <TouchableOpacity accessibilityLabel={bookmarked
        ? 'Ribbon marker — this page is bookmarked. Tap to remove bookmark'
        : 'Ribbon marker — tap to bookmark this page'}
      accessibilityState={{ selected: bookmarked }}
      onPressIn={onPressIn} onPress={onPress} activeOpacity={0.85}
      style={{ position: 'absolute', top: 0, right: 21, width: 19,
        height: h, zIndex: 35, backgroundColor: bookmarked ? '#8E2F3C' : '#A85A63',
        borderLeftWidth: 1.5, borderRightWidth: 1.5,
        borderColor: '#E8C766', shadowColor: '#000', shadowOpacity: 0.28,
        shadowRadius: 5, shadowOffset: { width: -2, height: 3 },
        elevation: 5, transform: [{ rotate: '0.6deg' }],
        transformOrigin: '50% 0%' } as any}>
      <View style={{ position: 'absolute', top: 0, bottom: 14, left: 3,
        width: 1, backgroundColor: 'rgba(232,199,102,0.55)' }} />
      <View style={{ position: 'absolute', top: 0, bottom: 14, right: 3,
        width: 1, backgroundColor: 'rgba(232,199,102,0.55)' }} />
      {/* Swallow-tail notch cut into the ribbon end. */}
      <View style={{ position: 'absolute', bottom: -8, left: 2.5,
        width: 13, height: 13, backgroundColor: notchColor,
        transform: [{ rotate: '45deg' }] }} />
    </TouchableOpacity>
  );
}

/** Inside cover / title leaf shown before Al-Fatihah (and on opening). */
function TitleLeafFace({ editionName, riwayah, chromeInset }: {
  editionName: string; riwayah: string; chromeInset?: boolean;
}) {
  return (
    <View style={{ flex: 1, backgroundColor: '#16233F', overflow: 'hidden',
      padding: 18, paddingTop: chromeInset ? 112 : 18,
      paddingBottom: chromeInset ? 78 : 18 }}>
      <View style={{ position: 'absolute', top: 10, left: 10, right: 10,
        bottom: 10, borderWidth: 1.6, borderColor: '#C29A3B',
        borderRadius: 6 }} />
      <View style={{ position: 'absolute', top: 17, left: 17, right: 17,
        bottom: 17, borderWidth: 1, borderColor: '#8A6D2F',
        borderRadius: 4 }} />
      <View style={{ flex: 1, margin: 16, backgroundColor: PAGE_CREAM,
        borderWidth: 2, borderColor: GOLD, borderRadius: 14, padding: 5 }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: '#D9BC72',
          borderRadius: 10, alignItems: 'center', justifyContent: 'center',
          paddingHorizontal: 22, backgroundColor: '#FDF3D8' }}>
          <Diamond size={10} filled={false} />
          <Text style={{ fontFamily: 'UthmanicHafs', color: INK,
            fontSize: 46, lineHeight: 76, writingDirection: 'rtl',
            textAlign: 'center', marginTop: 14 }}>
            القرآن{'\n'}الكريم
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center',
            gap: 10, marginVertical: 14, alignSelf: 'stretch',
            paddingHorizontal: 18 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: '#D9BC72' }} />
            <Diamond size={7} />
            <View style={{ flex: 1, height: 1, backgroundColor: '#D9BC72' }} />
          </View>
          <Text style={{ fontFamily: 'UthmanicHafs', color: PILL_TEXT,
            fontSize: 27, lineHeight: 44, writingDirection: 'rtl',
            textAlign: 'center' }}>مصحف التلاوة</Text>
          <Text style={{ color: '#5C4A1E', fontSize: 14, textAlign: 'center',
            marginTop: 8 }}>{editionName} · {riwayah}</Text>
          <Text style={{ color: '#9A8655', fontSize: 12.5,
            textAlign: 'center', marginTop: 26, lineHeight: 18 }}>
            Title page — drag left to right, or tap the left edge,{'\n'}
            to turn to Al-Fatihah
          </Text>
        </View>
      </View>
      <SpineGutter />
    </View>
  );
}

/** Back inside cover, the leaf after page 604. */
function BackInsideFace({ editionName, riwayah, interactive, control,
  onRestart, onCloseBook }: {
  editionName: string; riwayah: string; interactive: boolean;
  control: () => void; onRestart: () => void; onCloseBook: () => void;
}) {
  const btn = (label: string, onPress: () => void, brown = false) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      disabled={!interactive} onPressIn={control} onPress={onPress}
      style={{ backgroundColor: brown ? '#8A5A12' : PILL_BG,
        borderRadius: 999, paddingHorizontal: 20, paddingVertical: 13,
        alignItems: 'center', marginTop: 12, alignSelf: 'stretch' }}>
      <Text style={{ color: brown ? '#FFF' : PILL_TEXT, fontSize: 15,
        fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flex: 1, backgroundColor: '#16233F', overflow: 'hidden',
      padding: 18, paddingTop: 112, paddingBottom: 78 }}>
      <View style={{ position: 'absolute', top: 10, left: 10, right: 10,
        bottom: 10, borderWidth: 1.6, borderColor: '#C29A3B',
        borderRadius: 6 }} />
      <View style={{ flex: 1, margin: 16, backgroundColor: PAGE_CREAM,
        borderWidth: 2, borderColor: GOLD, borderRadius: 14, padding: 5 }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: '#D9BC72',
          borderRadius: 10, alignItems: 'center', justifyContent: 'center',
          paddingHorizontal: 26, backgroundColor: '#FDF3D8' }}>
          <Diamond size={10} filled={false} />
          <Text style={{ fontFamily: 'UthmanicHafs', color: INK,
            fontSize: 34, lineHeight: 58, writingDirection: 'rtl',
            textAlign: 'center', marginTop: 12 }}>الناس</Text>
          <Text style={{ color: INK, fontSize: 19, fontWeight: '800',
            textAlign: 'center', marginTop: 6 }}>End of the Mushaf</Text>
          <Text style={{ color: '#5C4A1E', fontSize: 14,
            textAlign: 'center', marginTop: 8, lineHeight: 20 }}>
            {editionName} · {riwayah} · 604 pages{'\n'}
            One more turn closes the book.
          </Text>
          <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
            {btn('Start again from Al-Fatihah', onRestart, true)}
            {btn('Close the book', onCloseBook)}
          </View>
        </View>
      </View>
      <SpineGutter />
    </View>
  );
}

/** Closing (back) cover — the last leaf; tap to close the book. */
function BackCoverFace({ artWidth, interactive, control, onCloseBook }: {
  artWidth: number; interactive: boolean; control: () => void;
  onCloseBook: () => void;
}) {
  return (
    <TouchableOpacity accessibilityLabel="Back cover — tap to close the book"
      disabled={!interactive} onPressIn={control} onPress={onCloseBook}
      activeOpacity={0.96}
      style={{ flex: 1, backgroundColor: '#0E1830', overflow: 'hidden',
        alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <CoverArtwork width={artWidth} />
      <Text style={{ color: '#E8C766', fontSize: 13.5, fontWeight: '700',
        marginTop: 18, textAlign: 'center' }}>
        Back cover — tap to close, or drag right to left to reopen
      </Text>
      <SpineGutter />
    </TouchableOpacity>
  );
}

type PageFaceProps = {
  pos: number;
  ayahs: PageAyah[] | null;
  failed: boolean;
  fontSize: number;
  lineHeight: number;
  playing: number | null;
  marks: Record<string, string>;
  interactive: boolean;
  editionName: string;
  riwayah: string;
  artWidth: number;
  control: () => void;
  onAyah: (a: PageAyah) => void;
  onLongAyah: (a: PageAyah) => void;
  onRetry: () => void;
  onRestart: () => void;
  onCloseBook: () => void;
};

/**
 * One leaf face of the physical book: a printed page (full-bleed cream,
 * justified Uthmani text, no vertical scroll — the leaf is the page), or
 * the title / back-inside / back-cover end leaves. Rendered twice during
 * a turn: the turning leaf on top, the revealed leaf underneath.
 */
function PageFace(p: PageFaceProps) {
  const { pos, ayahs, fontSize, lineHeight, interactive } = p;
  if (pos === TITLE_LEAF)
    return <TitleLeafFace editionName={p.editionName} riwayah={p.riwayah}
      chromeInset />;
  if (pos === BACK_INSIDE_LEAF)
    return <BackInsideFace editionName={p.editionName} riwayah={p.riwayah}
      interactive={interactive} control={p.control}
      onRestart={p.onRestart} onCloseBook={p.onCloseBook} />;
  if (pos === BACK_COVER_LEAF)
    return <BackCoverFace artWidth={p.artWidth} interactive={interactive}
      control={p.control} onCloseBook={p.onCloseBook} />;

  const groups: { surah: number; items: PageAyah[] }[] = [];
  for (const a of ayahs ?? []) {
    const last = groups[groups.length - 1];
    if (last && last.surah === a.surah.number) last.items.push(a);
    else groups.push({ surah: a.surah.number, items: [a] });
  }
  const isOpening = pos === 1 && groups.length === 1 && groups[0].surah === 1;

  /** One tappable / long-pressable ayah + circled marker. */
  const ayahRun = (a: PageAyah, size: number) => {
    const ref = `${a.surah.number}:${a.numberInSurah}`;
    return (
      <Text key={a.number}
        onPressIn={interactive ? p.control : undefined}
        onPress={interactive ? () => p.onAyah(a) : undefined}
        onLongPress={interactive ? () => p.onLongAyah(a) : undefined}
        accessibilityLabel={`Ayah ${ref}`}
        style={{
          backgroundColor: p.playing === a.number ? '#F3E2AC'
            : p.marks[ref] ? '#F7EBC8' : 'transparent',
        }}>
        {a.text}{' '}
        <AyahMarker n={a.numberInSurah} fontSize={size} />
      </Text>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE_CREAM, overflow: 'hidden',
      paddingHorizontal: 14, paddingTop: 118, paddingBottom: 82 }}>
      {/* Hairline gilt frame inset, as on the printed page. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 6,
        left: 6, right: 6, bottom: 6, borderWidth: 1,
        borderColor: '#EAD9AC', borderRadius: 20 }} />
      {ayahs === null && !p.failed && (
        <Text style={{ textAlign: 'center', color: '#9A8655', marginTop: 60,
          fontSize: 15 }}>Loading page {pos}…</Text>
      )}
      {p.failed && (
        <View style={{ alignItems: 'center', marginTop: 60,
          paddingHorizontal: 24 }}>
          <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 28,
            color: INK, writingDirection: 'rtl' }}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
          <Text style={{ color: '#6E5518', textAlign: 'center',
            marginTop: 14, fontSize: 14.5, lineHeight: 21 }}>
            Page {pos} could not be loaded — no substitute text is shown.
            Check your connection, then turn the page or tap Retry.
          </Text>
          <TouchableOpacity accessibilityLabel="Retry loading page"
            disabled={!interactive} onPressIn={p.control} onPress={p.onRetry}
            style={[pillStyle, { marginTop: 16, backgroundColor: BROWN }]}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>
              Retry</Text>
          </TouchableOpacity>
        </View>
      )}
      {isOpening ? (
        /* Framed opening page: double gilt frame filling the page,
           surah band + Basmala (ayah 1, own centred line) + ayahs
           2–7 centred as one block, vertically centred in the frame. */
        <View style={{ flex: 1, borderWidth: 2, borderColor: GOLD,
          borderRadius: 20, padding: 5, backgroundColor: '#FDF3D8' }}>
          <View style={{ flex: 1, borderWidth: 1, borderColor: '#D9BC72',
            borderRadius: 16, paddingHorizontal: 16, paddingVertical: 18,
            justifyContent: 'center', backgroundColor: PAGE_CREAM }}>
            {(['top', 'bottom'] as const).map((v) => (
              <React.Fragment key={v}>
                <View style={{ position: 'absolute', [v]: 10, left: 10 }}>
                  <Diamond size={9} filled={false} />
                </View>
                <View style={{ position: 'absolute', [v]: 10, right: 10 }}>
                  <Diamond size={9} filled={false} />
                </View>
              </React.Fragment>
            ))}
            <SurahBand n={1} />
            <View style={{ marginTop: 16 }}>
              <BasmalaLine text={groups[0].items[0].text} marker={1}
                fontSize={fontSize + 4}
                lineHeight={Math.round((fontSize + 4) * 2.02)}
                onPress={interactive
                  ? () => p.onAyah(groups[0].items[0]) : undefined}
                onLongPress={interactive
                  ? () => p.onLongAyah(groups[0].items[0]) : undefined} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center',
              gap: 10, marginVertical: 12, paddingHorizontal: 26 }}>
              <View style={{ flex: 1, height: 1,
                backgroundColor: '#D9BC72' }} />
              <Diamond size={7} />
              <View style={{ flex: 1, height: 1,
                backgroundColor: '#D9BC72' }} />
            </View>
            {groups[0].items.slice(1).map((a) => (
              <Text key={a.number} style={{ color: INK,
                fontFamily: 'UthmanicHafs', fontSize: fontSize + 1,
                lineHeight: Math.round((fontSize + 1) * 2.02),
                textAlign: 'center', writingDirection: 'rtl' }}>
                {ayahRun(a, fontSize + 1)}
              </Text>
            ))}
          </View>
        </View>
      ) : groups.map((g) => {
        const startsSurah = g.items[0].numberInSurah === 1;
        // Al-Fatihah ayah 1 IS the Basmala: lift it onto its own
        // centred line (with marker ١) and flow ayahs 2+ after it —
        // never duplicated, never inline. Other surahs (except 9)
        // get the standalone centred Basmala line.
        const basmalaAyah = startsSurah && g.surah === 1 ? g.items[0] : null;
        const bodyItems = basmalaAyah ? g.items.slice(1) : g.items;
        return (
          <View key={`${g.surah}-${g.items[0].number}`}>
            {startsSurah && <SurahBand n={g.surah} />}
            {basmalaAyah ? (
              <BasmalaLine text={basmalaAyah.text} marker={1}
                fontSize={fontSize + 2} lineHeight={lineHeight}
                onPress={interactive ? () => p.onAyah(basmalaAyah) : undefined}
                onLongPress={interactive
                  ? () => p.onLongAyah(basmalaAyah) : undefined} />
            ) : startsSurah && g.surah !== 9 && (
              <BasmalaLine text="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"
                fontSize={fontSize + 2} lineHeight={lineHeight} />
            )}
            <Text style={{ color: INK, fontFamily: 'UthmanicHafs',
              fontSize, lineHeight, textAlign: 'justify',
              writingDirection: 'rtl',
              // Web: justify by word spacing only (never stretch
              // Arabic letterforms) and centre the last line.
              ...(Platform.OS === 'web' ? {
                textAlignLast: 'center', textJustify: 'inter-word',
              } as any : {}) }}>
              {bodyItems.map((a, i) => (
                <React.Fragment key={a.number}>
                  {ayahRun(a, fontSize)}
                  {i < bodyItems.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </Text>
          </View>
        );
      })}
      <SpineGutter />
    </View>
  );
}

export function MushafPage() {
  const { s, update, go, route } = useApp();
  const { width, height } = useWindowDimensions();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const storedPage = Math.min(604,
    Math.max(1, s.mushafPositions?.[edition.id] || 1));
  // Arriving from the closed cover at page 1 lands on the title leaf,
  // which then turns itself to the Al-Fatihah opening — the physical
  // sequence cover -> inside cover/title -> Fatihah.
  const fromCover = !!route?.params?.fromCover;
  const [pos, setPos] = useState<number>(
    fromCover && storedPage === 1 ? TITLE_LEAF : storedPage);
  const posRef = useRef(pos);
  posRef.current = pos;
  const [pages, setPages] = useState<Record<number, PageAyah[]>>({});
  const [failedPages, setFailedPages] = useState<Record<number, boolean>>({});
  const requestedRef = useRef<Set<number>>(new Set());
  const [chrome, setChrome] = useState(false);
  const [sheet, setSheet] = useState<AyahRef>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const controlPressAt = useRef(0);
  const suppressUntil = useRef(0); // ayah/edge presses after drag/long-press

  // --- Physical leaf-turn state -------------------------------------
  // flipAnim 0 = leaf flat, 1 = leaf fully turned over the right spine.
  const flipAnim = useRef(new Animated.Value(0)).current;
  const progressRef = useRef(0);
  const [flip, setFlip] = useState<
    { dir: 'next' | 'prev'; target: number } | null>(null);
  const flipRef = useRef<typeof flip>(null);
  flipRef.current = flip;
  const animatingRef = useRef(false);
  const dragRef = useRef<{
    x: number; y: number; t: number; lastX: number; lastT: number;
    vx: number; moved: boolean;
  } | null>(null);
  const autoOpenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // KFGQPC Uthmanic Hafs at screenshot scale: ~34pt at 390 wide,
  // auto-fit so 15 lines fill the page height exactly.
  const prefScale = (Number(s.prefs.fontSize) || 30) / 30;
  const byWidth = 34 * (Math.min(width, 430) / 390);
  const byHeight = Math.max(height - 210, 420) / 15 / 2.02;
  const fontSize = Math.round(Math.min(36, Math.max(24,
    Math.min(byWidth, byHeight) * prefScale)));
  const lineHeight = Math.round(fontSize * 2.02);
  const bookW = Math.min(width, 560) - 32;
  const artWidth = Math.max(190, Math.min(300, bookW - 72,
    (height - 260) / 1.38));

  const ayahs = isPrinted(pos) ? pages[pos] ?? null : null;
  const failed = isPrinted(pos) && !!failedPages[pos];

  const fetchPage = useCallback((p: number, force = false) => {
    if (!isPrinted(p)) return;
    if (requestedRef.current.has(p) && !force) return;
    requestedRef.current.add(p);
    fetchMushafPage(p)
      .then((d) => {
        setPages((prev) => ({ ...prev, [p]: d.ayahs }));
        setFailedPages((prev) => ({ ...prev, [p]: false }));
      })
      .catch(() => {
        requestedRef.current.delete(p);
        setFailedPages((prev) => ({ ...prev, [p]: true }));
      });
  }, []);

  // Current leaf plus both neighbours, so a turn never reveals a blank.
  useEffect(() => {
    fetchPage(pos - 1); fetchPage(pos); fetchPage(pos + 1);
    if (isPrinted(pos)) preloadAdjacent(pos);
  }, [pos, fetchPage]);

  // External position changes (surah index, search, edition switch)
  // re-seat the book — but never yank it off an end leaf.
  useEffect(() => {
    if (isPrinted(posRef.current) && storedPage !== posRef.current &&
        !flipRef.current && !animatingRef.current)
      setPos(storedPage);
  }, [storedPage]);

  const stopAudio = useCallback(async () => {
    const snd = soundRef.current;
    soundRef.current = null;
    setPlaying(null);
    if (snd) { try { await snd.stopAsync(); await snd.unloadAsync(); } catch {} }
  }, []);
  useEffect(() => () => { stopAudio(); }, [stopAudio, pos]);

  const playAyah = useCallback(async (globalNumber: number, chain = false) => {
    if (playing === globalNumber && !chain) { await stopAudio(); return; }
    await stopAudio();
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: ayahAudioUrl(globalNumber) }, { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(globalNumber);
      sound.setOnPlaybackStatusUpdate((st: any) => {
        if (st?.didJustFinish) {
          const idx = ayahs?.findIndex((a) => a.number === globalNumber) ?? -1;
          const next = chain && idx >= 0 ? ayahs?.[idx + 1] : undefined;
          if (next) playAyah(next.number, true);
          else stopAudio();
        }
      });
    } catch { setPlaying(null); }
  }, [playing, ayahs, stopAudio]);

  const commitPos = useCallback((target: number) => {
    setPos(target);
    posRef.current = target;
    if (isPrinted(target)) {
      const first = SURAHS.filter((x) => x.page <= target).pop() ?? SURAHS[0];
      update({
        mushafPositions: { ...s.mushafPositions, [edition.id]: target },
        lastRead: `${surahDisplayName(first.n)} · page ${target}`,
        lastSurah: first.n,
      });
    }
  }, [s.mushafPositions, edition.id, update]);

  /** Animate the leaf from its current bend to fully turned, then seat. */
  const finishTurn = useCallback((dir: 'next' | 'prev', target: number,
    duration: number) => {
    animatingRef.current = true;
    suppressUntil.current = Date.now() + duration + 160;
    setFlip({ dir, target });
    Animated.timing(flipAnim, {
      toValue: 1, duration, easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      animatingRef.current = false;
      if (finished) commitPos(target);
      flipAnim.setValue(0);
      progressRef.current = 0;
      setFlip(null);
    });
  }, [flipAnim, commitPos]);

  const cancelTurn = useCallback(() => {
    animatingRef.current = true;
    Animated.timing(flipAnim, {
      toValue: 0, duration: 210, easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start(() => {
      animatingRef.current = false;
      progressRef.current = 0;
      setFlip(null);
    });
  }, [flipAnim]);

  /** Programmatic turn (edge tap, auto-open): full bend from flat. */
  const turn = useCallback((dir: 'next' | 'prev') => {
    if (animatingRef.current || flipRef.current) return;
    const target = dir === 'next'
      ? nextLeaf(posRef.current) : prevLeaf(posRef.current);
    if (target == null) {
      // Rubber-band against the cover: bend a little, spring back.
      setFlip({ dir, target: posRef.current });
      animatingRef.current = true;
      Animated.sequence([
        Animated.timing(flipAnim, { toValue: 0.16, duration: 150,
          easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(flipAnim, { toValue: 0, duration: 220,
          easing: Easing.out(Easing.quad), useNativeDriver: false }),
      ]).start(() => {
        animatingRef.current = false;
        progressRef.current = 0;
        setFlip(null);
      });
      return;
    }
    fetchPage(target);
    flipAnim.setValue(0);
    progressRef.current = 0;
    finishTurn(dir, target, 460);
  }, [fetchPage, flipAnim, finishTurn]);
  const turnRef = useRef(turn);
  turnRef.current = turn;

  // Cover -> title leaf -> Al-Fatihah: turn the title leaf by itself.
  useEffect(() => {
    if (!fromCover || posRef.current !== TITLE_LEAF) return;
    autoOpenTimer.current = setTimeout(() => turnRef.current('next'), 620);
    return () => {
      if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Finger drag: horizontal only, leaf bends with the finger -----
  const control = () => { controlPressAt.current = Date.now(); };
  const onTouchStart = (e: any) => {
    if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    const { pageX, pageY } = e.nativeEvent;
    dragRef.current = { x: pageX, y: pageY, t: Date.now(),
      lastX: pageX, lastT: Date.now(), vx: 0, moved: false };
  };
  const onTouchMove = (e: any) => {
    const d = dragRef.current;
    if (!d || sheet || animatingRef.current) return;
    const { pageX, pageY } = e.nativeEvent;
    const now = Date.now();
    const dt = Math.max(1, now - d.lastT);
    d.vx = d.vx * 0.65 + ((pageX - d.lastX) / dt) * 0.35;
    d.lastX = pageX; d.lastT = now;
    const dx = pageX - d.x;
    const dy = pageY - d.y;
    // Horizontal only: a vertical drag does nothing (no reader scroll).
    if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    d.moved = true;
    // RTL book order: drag left->right turns to the NEXT leaf (lifting
    // the left fore-edge over the right spine); right->left goes back.
    const dir: 'next' | 'prev' = dx > 0 ? 'next' : 'prev';
    const target = dir === 'next' ? nextLeaf(pos) : prevLeaf(pos);
    let progress = Math.min(1, Math.abs(dx) / (Math.max(bookW, 280) * 0.85));
    if (target == null) progress *= 0.22; // resistance at the covers
    if (flipRef.current?.dir !== dir ||
        flipRef.current?.target !== (target ?? pos)) {
      if (target != null) fetchPage(target);
      setFlip({ dir, target: target ?? pos });
    }
    progressRef.current = progress;
    flipAnim.setValue(progress);
  };
  const onTouchEnd = (e: any) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || sheet) return;
    const dx = e.nativeEvent.pageX - d.x;
    const dy = e.nativeEvent.pageY - d.y;
    if (d.moved && flipRef.current && !animatingRef.current) {
      suppressUntil.current = Date.now() + 450;
      const { dir, target } = flipRef.current;
      const velocity = dir === 'next' ? d.vx : -d.vx; // px/ms toward turn
      const progress = progressRef.current;
      if (target !== pos &&
          (progress > 0.32 || (velocity > 0.45 && progress > 0.07))) {
        finishTurn(dir, target,
          Math.max(170, Math.round(360 * (1 - progress))));
      } else {
        cancelTurn();
      }
      return;
    }
    // Centre tap toggles chrome. Edge taps are their own zones (below);
    // pills/ayahs stamp controlPressAt on press-in so they never toggle.
    if (Math.abs(dx) < 9 && Math.abs(dy) < 9 &&
        Date.now() - d.t < 400 &&
        Date.now() - controlPressAt.current > 350) {
      setChrome((c) => !c);
    }
  };
  const onTouchCancel = () => {
    dragRef.current = null;
    if (flipRef.current && !animatingRef.current) cancelTurn();
  };

  const first = ayahs?.[0];
  const juz = pos === TITLE_LEAF ? 1 : pos > 604 ? 30
    : first?.juz ?? Math.min(30, Math.ceil(pos / 20));
  const surahN = pos === TITLE_LEAF ? 1 : pos > 604 ? 114
    : first?.surah.number ??
      (SURAHS.filter((x) => x.page <= pos).pop()?.n ?? 1);
  const quarterChange = ayahs?.find((a, i) =>
    i > 0 && a.hizbQuarter !== ayahs[i - 1].hizbQuarter);
  const pagePillLabel = pos === TITLE_LEAF ? 'Title'
    : pos === BACK_INSIDE_LEAF ? 'End'
    : pos === BACK_COVER_LEAF ? 'Cover'
    : quarterChange
      ? `Quarter of Hizb ${Math.ceil(quarterChange.hizbQuarter / 4)}   ${pos}`
      : String(pos);
  const pageBookmarkKey = `page:${pos}`;
  const pageBookmarked = isPrinted(pos) &&
    s.bookmarks.includes(pageBookmarkKey);
  const toggleBookmark = (key: string) => update({
    bookmarks: s.bookmarks.includes(key)
      ? s.bookmarks.filter((b: string) => b !== key)
      : [...s.bookmarks, key],
  });

  const openSheet = (a: PageAyah) => {
    if (Date.now() < suppressUntil.current) return;
    setSheet({ ayah: a });
  };
  const longPressSheet = (a: PageAyah) => {
    // Long-press opens the same sheet; swallow the release tap after it.
    suppressUntil.current = Date.now() + 600;
    controlPressAt.current = Date.now();
    setSheet({ ayah: a });
  };
  const closeBook = () => {
    if (Date.now() < suppressUntil.current) return;
    go('Cover');
  };
  const restart = () => {
    if (Date.now() < suppressUntil.current) return;
    commitPos(1);
  };

  const faceProps = (facePos: number, interactive: boolean): PageFaceProps => ({
    pos: facePos,
    ayahs: isPrinted(facePos) ? pages[facePos] ?? null : null,
    failed: isPrinted(facePos) && !!failedPages[facePos],
    fontSize, lineHeight, playing, marks: s.marks, interactive,
    editionName: edition.name, riwayah: edition.riwayah, artWidth,
    control, onAyah: openSheet, onLongAyah: longPressSheet,
    onRetry: () => fetchPage(facePos, true),
    onRestart: restart, onCloseBook: closeBook,
  });

  // Leaf bend: hinge on the RIGHT spine (RTL). The rotateY stops follow
  // acos so the fore-edge tracks the finger sideways instead of lagging
  // then whipping; skew + slight scale fake the paper curl, and the
  // shadow gradients deepen toward the spine mid-turn.
  const dirSign = flip?.dir === 'prev' ? -1 : 1;
  const rotateY = flipAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 52, 90, 128, 180].map((d) => `${dirSign * d}deg`),
  });
  const skewY = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', `${dirSign * -2.6}deg`, '0deg'],
  });
  const leafTranslateX = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, dirSign > 0 ? 5 : -bookW * 0.055, 0],
  });
  const leafScale = flipAnim.interpolate({
    inputRange: [0, 0.5, 1], outputRange: [1, 0.986, 1],
  });
  const bendShadow = flipAnim.interpolate({
    inputRange: [0, 0.5, 1], outputRange: [0, 0.42, 0],
  });
  const revealShadow = flipAnim.interpolate({
    inputRange: [0, 0.5, 1], outputRange: [0, 0.30, 0],
  });
  const gradient = (css: string, fallback: string) =>
    Platform.OS === 'web'
      ? ({ backgroundImage: css } as any)
      : { backgroundColor: fallback };

  // Page-block thickness from reading progress through the 604 pages.
  const readFrac = pos === TITLE_LEAF ? 0 : pos > 604 ? 1 : pos / 604;
  const rightStack = 3 + 15 * readFrac;        // turned leaves (spine side)
  const leftStack = 3 + 15 * (1 - readFrac);   // unread fore-edge block

  const toolBtn = (glyph: string, label: string, onPress: () => void,
    active = false) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPressIn={control} onPress={onPress}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center',
        minHeight: 52, borderRadius: 999,
        backgroundColor: active ? '#FBF3DC' : 'transparent' }}>
      <Text style={{ fontSize: 20, color: active ? BROWN : '#3A2E12',
        fontWeight: '700' }}>{glyph}</Text>
      <Text style={{ fontSize: 10, color: active ? BROWN : '#6E6E73',
        fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  const edgeZone = (side: 'left' | 'right') => {
    const dir = side === 'left' ? 'next' : 'prev';
    const available = (dir === 'next' ? nextLeaf(pos) : prevLeaf(pos)) != null;
    return (
      <TouchableOpacity
        accessibilityLabel={dir === 'next' ? 'Next page' : 'Previous page'}
        accessibilityState={{ disabled: !available }}
        onPressIn={control} activeOpacity={1}
        onPress={() => {
          if (Date.now() < suppressUntil.current) return;
          turn(dir);
        }}
        style={{ position: 'absolute', top: 124, bottom: 96, [side]: 0,
          width: 46, zIndex: 30, alignItems: 'center',
          justifyContent: 'center' }}>
        {chrome && available && (
          <View pointerEvents="none" style={{ width: 30, height: 46,
            borderRadius: 15, backgroundColor: 'rgba(240,225,192,0.92)',
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 20,
              fontWeight: '800' }}>{side === 'left' ? '›' : '‹'}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1,
      ...(Platform.OS === 'web' ? {
        backgroundImage:
          'linear-gradient(160deg, #E9D9AE 0%, #DCC48E 55%, #CDB276 100%)',
      } as any : { backgroundColor: '#DFC992' }) }}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd} onTouchCancel={onTouchCancel}>
      {/* The book block: page leaf inset between its edge stacks. */}
      <View style={{ position: 'absolute', top: 8, bottom: 8, left: 16,
        right: 16, shadowColor: '#4A3408', shadowOpacity: 0.4,
        shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
        elevation: 10, backgroundColor: PAGE_CREAM }}>
        {/* Revealed leaf underneath while turning. */}
        {flip && flip.target !== pos && (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0,
            left: 0, right: 0, bottom: 0 }}>
            <PageFace {...faceProps(flip.target, false)} />
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              opacity: revealShadow,
              ...gradient(
                flip.dir === 'next'
                  ? 'linear-gradient(to right, rgba(74,52,8,0.55), rgba(74,52,8,0) 46%)'
                  : 'linear-gradient(to left, rgba(74,52,8,0.55), rgba(74,52,8,0) 46%)',
                'rgba(74,52,8,0.35)'),
            }} />
          </View>
        )}
        {/* Turning leaf, hinged on the right spine. */}
        <Animated.View
          style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, zIndex: 10, transformOrigin: '100% 50%',
            transform: [
              { perspective: 1400 },
              { translateX: leafTranslateX },
              { rotateY },
              { skewY },
              { scale: leafScale },
            ] } as any}>
          <View style={{ flex: 1, backfaceVisibility: 'hidden' }}>
            <PageFace {...faceProps(pos, true)} />
            {/* Bend shading: darkens toward the spine as paper curls. */}
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              opacity: bendShadow,
              ...gradient(
                dirSign > 0
                  ? 'linear-gradient(to left, rgba(74,52,8,0.62), rgba(74,52,8,0.12) 52%, rgba(255,255,255,0.20) 88%, rgba(74,52,8,0.28) 100%)'
                  : 'linear-gradient(to right, rgba(74,52,8,0.62), rgba(74,52,8,0.12) 52%, rgba(255,255,255,0.20) 88%, rgba(74,52,8,0.28) 100%)',
                'rgba(74,52,8,0.4)'),
            }} />
          </View>
          {/* Leaf back, seen past 90°: blank endpaper with show-through. */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, backgroundColor: '#F6EAC6',
            backfaceVisibility: 'hidden', alignItems: 'center',
            justifyContent: 'center',
            transform: [{ perspective: 1400 }, { rotateY: '180deg' }] }}>
            <View style={{ position: 'absolute', top: 10, left: 10,
              right: 10, bottom: 10, borderWidth: 1,
              borderColor: '#E3D0A0', borderRadius: 16 }} />
            <Diamond size={12} filled={false} />
            <Text style={{ color: '#B49B5E', fontSize: 13,
              fontWeight: '700', marginTop: 12 }}>
              {isPrinted(pos) ? `Page ${pos}` : 'ATHAR Golden'}
            </Text>
            <SpineGutter />
          </View>
        </Animated.View>
      </View>

      <EdgeStack side="left" thickness={leftStack} />
      <EdgeStack side="right" thickness={rightStack} />
      <BookmarkRibbon bookmarked={pageBookmarked} onPressIn={control}
        notchColor={pos === BACK_COVER_LEAF ? '#0E1830'
          : isPrinted(pos) ? PAGE_CREAM : '#16233F'}
        onPress={() => { if (isPrinted(pos)) toggleBookmark(pageBookmarkKey); }} />
      {edgeZone('left')}
      {edgeZone('right')}

      {/* Top pills: bookmark+Juz' · grid · surah name (kept layout). */}
      <View style={{ position: 'absolute', top: 42, left: 28, right: 28,
        flexDirection: 'row', alignItems: 'center', zIndex: 40 }}>
        <TouchableOpacity accessibilityLabel={`Juz ${juz}. Bookmark this page`}
          onPressIn={control}
          onPress={() => { if (isPrinted(pos)) toggleBookmark(pageBookmarkKey); }}
          style={pillStyle}>
          <BookmarkIcon filled={pageBookmarked} size={19} />
          <Text style={[pillText, { marginLeft: 9 }]}>Juz’ {juz}</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity accessibilityLabel={playing ? 'Pause recitation' : 'Play page recitation'}
          onPressIn={control}
          onPress={() => { if (playing) stopAudio();
            else { const a = ayahs?.[0]; if (a) playAyah(a.number, true); } }}
          style={[pillStyle, { width: 58, height: 58, borderRadius: 29,
            paddingHorizontal: 0, justifyContent: 'center', marginRight: -14,
            zIndex: 2, opacity: isPrinted(pos) ? 1 : 0.45 }]}>
          <Text style={{ color: PILL_TEXT, fontSize: 19, fontWeight: '800' }}>
            {playing ? '❚❚' : '▶'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Surah index"
          onPressIn={control} onPress={() => go('SurahIndex')}
          style={[pillStyle, { width: 58, height: 58, borderRadius: 29, paddingHorizontal: 0, justifyContent: 'center', marginRight: -16, zIndex: 1 }]}>
          <GridIcon />
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel={`${surahDisplayName(surahN)} — open surah index`}
          onPressIn={control} onPress={() => go('SurahIndex')}
          style={[pillStyle, { paddingHorizontal: 18 }]}>
          <Text style={{ color: PILL_TEXT, fontSize: 13, marginRight: 7 }}>‹</Text>
          <Text style={pillText}>{surahDisplayName(surahN)}</Text>
        </TouchableOpacity>
      </View>

      {/* Foot page pill — odd pages right, even pages left (book spread). */}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 24,
        zIndex: 40,
        ...((isPrinted(pos) ? pos % 2 === 1 : pos !== BACK_COVER_LEAF)
          ? { right: 34 } : { left: 34 }) }}>
        <View style={[pillStyle, { minHeight: 48, paddingHorizontal: 16 }]}>
          <View style={{ borderWidth: 1.4, borderColor: GOLD, borderRadius: 10,
            paddingHorizontal: 12, paddingVertical: 3 }}>
            <Text style={[pillText, { fontSize: 16 }]}>{pagePillLabel}</Text>
          </View>
        </View>
      </View>

      {/* Tap-toggled toolbar. */}
      {chrome && (
        <View style={{ position: 'absolute', left: 30, right: 30,
          bottom: 84, zIndex: 45 }}>
          <View style={{ flexDirection: 'row', backgroundColor: '#FFFFFF',
            borderRadius: 999, padding: 5, shadowColor: '#000',
            shadowOpacity: 0.16, shadowRadius: 18,
            shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
            {toolBtn('⌂', 'Tools', () => go('Tools'))}
            {toolBtn(playing ? '⏸' : '▶', playing ? 'Pause' : 'Play',
              () => { if (playing) stopAudio();
                else { const a = ayahs?.[0]; if (a) playAyah(a.number, true); } },
              !!playing)}
            {toolBtn(pageBookmarked ? '★' : '☆', 'Bookmark',
              () => { if (isPrinted(pos)) toggleBookmark(pageBookmarkKey); },
              pageBookmarked)}
            {toolBtn('⌕', 'Search', () => go('Search'))}
            {toolBtn('⚙', 'Settings', () => go('ReadingSettings'))}
            {toolBtn('⇪', 'Share', () => Share.share({
              message: `${surahDisplayName(surahN)} · Mushaf page ${isPrinted(pos) ? pos : storedPage} — ATHAR Golden`,
            }).catch(() => {}))}
            {toolBtn('⇄', 'Cover', () => go('Cover'))}
          </View>
          <Text style={{ textAlign: 'center', color: '#6E5518', fontSize: 11,
            marginTop: 7, fontWeight: '600' }}>
            {PREVIEW_LABEL} · QPC Hafs text: Quran Foundation · KFGQPC Uthmanic Hafs · drag left to right for next page
          </Text>
        </View>
      )}

      {sheet && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 60 }}>
          <AyahSheet ayah={sheet.ayah} playing={playing === sheet.ayah.number}
            onClose={() => setSheet(null)}
            onSearch={() => { setSheet(null); go('Search'); }}
            onPlay={() => playAyah(sheet.ayah.number)} />
        </View>
      )}
    </View>
  );
}

/** Ayah menu sheet: play · tafsir · translation · copy · share · bookmark · mark. */
function AyahSheet({ ayah, playing, onClose, onPlay, onSearch }: {
  ayah: PageAyah; playing: boolean; onClose: () => void; onPlay: () => void;
  onSearch: () => void;
}) {
  const { s, update } = useApp();
  const ref = `${ayah.surah.number}:${ayah.numberInSurah}`;
  const bookmarkKey = `ayah:${ref}`;
  const bookmarked = s.bookmarks.includes(bookmarkKey);
  const marked = !!s.marks[ref];
  const [panel, setPanel] = useState<'translation' | 'tafsir' | null>(null);
  const [panelText, setPanelText] = useState('');
  const [note, setNote] = useState('');

  const openPanel = (kind: 'translation' | 'tafsir') => {
    if (panel === kind) { setPanel(null); return; }
    setPanel(kind);
    setPanelText('Loading…');
    fetchAyahText(ayah.number, kind === 'translation' ? 'en.sahih' : 'ar.muyassar')
      .then(setPanelText)
      .catch(() => setPanelText('Could not load — check connection and try again.'));
  };
  const copy = async () => {
    const text = `${ayah.text} ﴿${ref}﴾`;
    const clip = (globalThis as any).navigator?.clipboard;
    if (Platform.OS === 'web' && clip?.writeText) {
      try { await clip.writeText(text); setNote('Copied.'); return; } catch {}
    }
    Share.share({ message: text }).catch(() => {});
  };
  const action = (glyph: string, label: string, onPress: () => void,
    active = false) => (
    <TouchableOpacity key={label} accessibilityLabel={`${label} ayah ${ref}`}
      accessibilityState={{ selected: active }} onPress={onPress}
      style={{ width: '25%', alignItems: 'center', paddingVertical: 10,
        borderRadius: 16, backgroundColor: active ? '#FBF3DC' : 'transparent' }}>
      <Text style={{ fontSize: 21, color: active ? BROWN : '#3A2E12',
        fontWeight: '700' }}>{glyph}</Text>
      <Text style={{ fontSize: 11, fontWeight: '700', marginTop: 3,
        color: active ? BROWN : '#6E6E73' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 0,
      justifyContent: 'flex-end', backgroundColor: 'rgba(26,21,8,0.28)' }}>
      <TouchableOpacity accessibilityLabel="Close ayah menu" onPress={onClose}
        style={{ flex: 1 }} />
      <View style={{ backgroundColor: '#FFFDF4', borderTopLeftRadius: 26,
        borderTopRightRadius: 26, paddingHorizontal: 20, paddingTop: 12,
        paddingBottom: 30, shadowColor: '#000', shadowOpacity: 0.2,
        shadowRadius: 24, shadowOffset: { width: 0, height: -6 }, elevation: 12 }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3,
          backgroundColor: '#E3D5AE', marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, fontSize: 17, fontWeight: '800', color: INK }}>
            {surahDisplayName(ayah.surah.number)} · {ref}
          </Text>
          <TouchableOpacity accessibilityLabel="Close" onPress={onClose}
            style={{ width: 36, height: 36, borderRadius: 18,
              backgroundColor: PILL_BG, alignItems: 'center',
              justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 16, fontWeight: '800' }}>✕</Text>
          </TouchableOpacity>
        </View>
        <Text numberOfLines={3} style={{ fontFamily: 'UthmanicHafs', fontSize: 23,
          lineHeight: 42, color: INK, writingDirection: 'rtl',
          textAlign: 'right', marginTop: 6 }}>
          {ayah.text} ۝{arabicIndic(ayah.numberInSurah)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
          {action(playing ? '⏸' : '▶', playing ? 'Pause' : 'Play', onPlay, playing)}
          {action('▤', 'Tafsir', () => openPanel('tafsir'), panel === 'tafsir')}
          {action('文', 'Translation', () => openPanel('translation'),
            panel === 'translation')}
          {action('⧉', 'Copy', copy)}
          {action('⇪', 'Share', () => Share.share({
            message: `${ayah.text} ﴿${surahDisplayName(ayah.surah.number)} ${ref}﴾`,
          }).catch(() => {}))}
          {action(bookmarked ? '★' : '☆', 'Bookmark', () => update({
            bookmarks: bookmarked
              ? s.bookmarks.filter((b: string) => b !== bookmarkKey)
              : [...s.bookmarks, bookmarkKey],
          }), bookmarked)}
          {action('✎', marked ? 'Unmark' : 'Mark', () => {
            const marks = { ...s.marks };
            if (marked) delete marks[ref]; else marks[ref] = 'gold';
            update({ marks });
          }, marked)}
          {action('⌕', 'Search', onSearch)}
        </View>
        {!!note && <Text style={{ color: BROWN, fontWeight: '700',
          textAlign: 'center' }}>{note}</Text>}
        {panel && (
          <ScrollView style={{ maxHeight: 190, marginTop: 10,
            backgroundColor: PAGE_CREAM, borderRadius: 16, padding: 14 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: BROWN,
              letterSpacing: 0.6 }}>
              {panel === 'translation'
                ? 'TRANSLATION · SAHEEH INTERNATIONAL (ALQURAN CLOUD)'
                : 'TAFSIR · AL-MUYASSAR (ALQURAN CLOUD)'}
            </Text>
            <Text style={panel === 'tafsir'
              ? { fontFamily: 'UthmanicHafs', fontSize: 20, lineHeight: 36,
                  color: INK, writingDirection: 'rtl', textAlign: 'right',
                  marginTop: 6 }
              : { fontSize: 15, lineHeight: 22, color: '#33302A', marginTop: 6 }}>
              {panelText}
            </Text>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

/**
 * Quran cover (recording f008): navy/gold cover, Current badge, Arabic
 * title, Continue reading (brown) + Start from Al-Fatihah (beige),
 * Add new Quran Copy. This is the app's opening screen (Quran tab root)
 * and keeps the floating pill tab bar visible.
 */
export function Cover() {
  const { s, update, go, back, canGoBack } = useApp();
  const { width, height } = useWindowDimensions();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const page = s.mushafPositions?.[edition.id] || 1;
  const [added, setAdded] = useState('');
  // Closed-book opening: tapping the cover (or Continue / Start) swings
  // the front cover open on its right spine (RTL), revealing the inside
  // cover / title leaf underneath, then enters the reader — at page 1
  // the reader itself turns the title leaf to the Al-Fatihah opening.
  const [opening, setOpening] = useState(false);
  const openAnim = useRef(new Animated.Value(0)).current;
  const startOpen = useCallback((targetPage: number) => {
    if (opening) return;
    if (targetPage === 1) {
      update({ mushafPositions: { ...s.mushafPositions, [edition.id]: 1 },
        lastRead: 'Al-Fatihah · page 1', lastSurah: 1 });
    }
    setOpening(true);
    openAnim.setValue(0);
    Animated.timing(openAnim, {
      toValue: 1, duration: 1080, easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) go('Quran', { fromCover: true });
      else setOpening(false);
    });
  }, [opening, openAnim, go, update, s.mushafPositions, edition.id]);
  // Size the cover so Continue reading / Start from Al-Fatihah / Add a
  // copy stay above the floating pill tab bar on phone heights.
  const coverW = Math.max(176, Math.min(300, width - 96, (height - 525) / 1.38));
  const addCopy = () => {
    const next = MUSHAFS.find((m) => !s.copies.includes(m.id));
    if (!next) { setAdded('All preview copies are already in your library.'); return; }
    update({ copies: [...s.copies, next.id] });
    setAdded(`${next.name} added to My Quran Copies.`);
  };
  const beigeBtn = (label: string, onPress: () => void, brown = false) => (
    <TouchableOpacity accessibilityLabel={label} onPress={onPress}
      disabled={opening}
      style={{ backgroundColor: brown ? '#8A5A12' : PILL_BG, borderRadius: 999,
        paddingHorizontal: 22, paddingVertical: 14, alignItems: 'center' }}>
      <Text style={{ color: brown ? '#FFF' : PILL_TEXT, fontSize: 15.5,
        fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
  // Opening overlay geometry: the closed book, centred, hinge right.
  const leafW = Math.max(210, Math.min(340, width - 64, (height - 210) / 1.38));
  const leafH = leafW * 1.38;
  const coverRotateY = openAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['0deg', '52deg', '90deg', '128deg', '180deg'],
  });
  const coverSkewY = openAnim.interpolate({
    inputRange: [0, 0.5, 1], outputRange: ['0deg', '-2.2deg', '0deg'],
  });
  const coverShadow = openAnim.interpolate({
    inputRange: [0, 0.5, 1], outputRange: [0, 0.45, 0],
  });
  const titleShadow = openAnim.interpolate({
    inputRange: [0, 0.45, 1], outputRange: [0.5, 0.28, 0],
  });
  return (
    <View style={{ flex: 1, backgroundColor: '#F7ECD2' }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22,
        paddingTop: 54, paddingBottom: 150, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', width: '100%',
          justifyContent: 'space-between', alignItems: 'center' }}>
          {canGoBack ? (
            <TouchableOpacity accessibilityLabel="Back" onPress={back}
              style={[pillStyle, { backgroundColor: '#FFFDF4' }]}>
              <Text style={{ color: PILL_TEXT, fontSize: 17, fontWeight: '800' }}>‹</Text>
            </TouchableOpacity>
          ) : <View style={{ width: 58 }} />}
          <View style={[pillStyle, { backgroundColor: '#FFFDF4' }]}>
            <Text style={pillText}>◎  English</Text>
          </View>
        </View>

        <View style={{ marginTop: 26 }}>
          <TouchableOpacity accessibilityLabel="Open the Mushaf"
            accessibilityHint="Opens the cover to the title page, then Al-Fatihah"
            disabled={opening} activeOpacity={0.94}
            onPress={() => startOpen(page)}>
            <CoverArtwork width={coverW} />
          </TouchableOpacity>
          <View style={{ position: 'absolute', top: -13, alignSelf: 'center',
            backgroundColor: PILL_BG, borderRadius: 999, paddingHorizontal: 18,
            paddingVertical: 6 }}>
            <Text style={{ color: PILL_TEXT, fontWeight: '700', fontSize: 13.5 }}>
              Current
            </Text>
          </View>
          <TouchableOpacity accessibilityLabel="Change Quran copy"
            onPress={() => go('Books')}
            style={{ position: 'absolute', top: -8, right: -8, width: 40,
              height: 40, borderRadius: 20, backgroundColor: '#FFFDF4',
              alignItems: 'center', justifyContent: 'center',
              shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 }, elevation: 4 }}>
            <Text style={{ color: PILL_TEXT, fontSize: 16 }}>✎</Text>
          </TouchableOpacity>
        </View>
        <Text style={{ color: '#9A8655', fontSize: 12.5, marginTop: 12,
          fontWeight: '600' }}>Tap the cover to open the book</Text>

        <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 30, lineHeight: 48,
          color: INK, writingDirection: 'rtl', marginTop: 10 }}>
          مصحف التلاوة
        </Text>
        <Text style={{ color: '#5C4A1E', fontSize: 14.5, textAlign: 'center' }}>
          {edition.name} · {edition.riwayah} · {edition.pages} pages
        </Text>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 24,
          flexWrap: 'wrap', justifyContent: 'center' }}>
          {beigeBtn(`Continue reading`, () => startOpen(page), true)}
          {beigeBtn('Start from Al-Fatihah', () => startOpen(1))}
        </View>
        <Text style={{ color: '#9A8655', fontSize: 12.5, marginTop: 10 }}>
          Last read: {s.lastRead} (page {page})
        </Text>
        <View style={{ marginTop: 18 }}>
          {beigeBtn('+  Add a new Quran Copy', addCopy)}
        </View>
        {!!added && <Text style={{ color: BROWN, fontWeight: '700',
          marginTop: 12, textAlign: 'center' }}>{added}</Text>}

        <View style={{ width: '100%', marginTop: 30 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: INK,
            marginBottom: 8 }}>My Quran Copies</Text>
          {MUSHAFS.filter((m) => s.copies.includes(m.id)).map((m) => (
            <TouchableOpacity key={m.id} accessibilityLabel={`Use ${m.name}`}
              onPress={() => update({ editionId: m.id })}
              style={{ flexDirection: 'row', alignItems: 'center',
                backgroundColor: '#FFFDF4', borderRadius: 16, padding: 14,
                marginVertical: 4 }}>
              <Text style={{ flex: 1, fontWeight: '700', color: INK }}>{m.name}</Text>
              <Text style={{ color: m.id === edition.id ? BROWN : '#9A8655',
                fontWeight: '700', fontSize: 13 }}>
                {m.id === edition.id ? '● Current' : m.riwayah}
              </Text>
            </TouchableOpacity>
          ))}
          <Text style={{ color: '#9A8655', fontSize: 12.5, marginTop: 12,
            textAlign: 'center' }}>
            {PREVIEW_LABEL} · QPC Hafs text: Quran Foundation · KFGQPC Uthmanic Hafs. Editions without a
            licence stay absent from the native app — never substituted.
          </Text>
        </View>
      </ScrollView>

      {/* Open-cover animation: front cover swings on the right spine
          over the inside cover / title leaf. */}
      {opening && (
        <View accessibilityLabel="Opening the Mushaf"
          style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, zIndex: 50, alignItems: 'center',
            justifyContent: 'center',
            ...(Platform.OS === 'web' ? {
              backgroundImage:
                'linear-gradient(160deg, #E9D9AE 0%, #DCC48E 55%, #CDB276 100%)',
            } as any : { backgroundColor: '#DFC992' }) }}>
          <View style={{ width: leafW, height: leafH }}>
            {/* Inside cover / title leaf revealed underneath. */}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
              bottom: 0, borderRadius: 6, overflow: 'hidden',
              shadowColor: '#4A3408', shadowOpacity: 0.4, shadowRadius: 18,
              shadowOffset: { width: 0, height: 8 }, elevation: 10 }}>
              <TitleLeafFace editionName={edition.name}
                riwayah={edition.riwayah} />
              <Animated.View pointerEvents="none" style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                opacity: titleShadow,
                ...(Platform.OS === 'web' ? {
                  backgroundImage:
                    'linear-gradient(to right, rgba(74,52,8,0.55), rgba(74,52,8,0) 50%)',
                } as any : { backgroundColor: 'rgba(74,52,8,0.35)' }) }} />
            </View>
            {/* The front cover leaf, hinged at its right (spine) edge. */}
            <Animated.View style={{ position: 'absolute', top: 0, left: 0,
              width: leafW, height: leafH, transformOrigin: '100% 50%',
              transform: [
                { perspective: 1500 },
                { rotateY: coverRotateY },
                { skewY: coverSkewY },
              ] } as any}>
              <View style={{ flex: 1, backfaceVisibility: 'hidden' }}>
                <CoverArtwork width={leafW} />
                <Animated.View pointerEvents="none" style={{
                  position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                  borderRadius: 6, opacity: coverShadow,
                  ...(Platform.OS === 'web' ? {
                    backgroundImage:
                      'linear-gradient(to left, rgba(10,16,32,0.65), rgba(255,255,255,0.14) 70%, rgba(10,16,32,0.3) 100%)',
                  } as any : { backgroundColor: 'rgba(10,16,32,0.4)' }) }} />
              </View>
              {/* Inside of the front cover: navy endpaper, gilt frame. */}
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
                bottom: 0, backgroundColor: '#16233F', borderRadius: 6,
                backfaceVisibility: 'hidden', alignItems: 'center',
                justifyContent: 'center',
                transform: [{ perspective: 1500 },
                  { rotateY: '180deg' }] }}>
                <View style={{ position: 'absolute', top: 12, left: 12,
                  right: 12, bottom: 12, borderWidth: 1.6,
                  borderColor: '#C29A3B', borderRadius: 4 }} />
                <View style={{ position: 'absolute', top: 20, left: 20,
                  right: 20, bottom: 20, borderWidth: 1,
                  borderColor: '#8A6D2F', borderRadius: 3 }} />
                <Diamond size={16} filled={false} />
                <Text style={{ fontFamily: 'UthmanicHafs', color: '#E8C766',
                  fontSize: 26, lineHeight: 44, writingDirection: 'rtl',
                  marginTop: 14 }}>مصحف التلاوة</Text>
              </View>
            </Animated.View>
          </View>
          <Text style={{ color: '#6E5518', fontSize: 13.5,
            fontWeight: '700', marginTop: 22 }}>
            Opening the Mushaf…
          </Text>
        </View>
      )}
    </View>
  );
}

/**
 * Surah index (from the grid pill): all 114 surahs with Arabic names,
 * grouped under Juz’ section headers; list/grid toggle + search.
 */
export function SurahIndex() {
  const { s, update, go, back, canGoBack } = useApp();
  const [mode, setMode] = useState<'list' | 'grid'>('list');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const hits = SURAHS.filter((x) => !query ||
    x.name.toLowerCase().includes(query) ||
    surahDisplayName(x.n).toLowerCase().includes(query) ||
    String(x.n) === query || SURAH_AR[x.n - 1].includes(q.trim()));
  const open = (n: number) => {
    const target = SURAHS[n - 1];
    update({
      mushafPositions: { ...s.mushafPositions, [s.editionId]:
        Math.min(604, target.page) },
      lastRead: `${surahDisplayName(n)} · page ${Math.min(604, target.page)}`,
      lastSurah: n,
    });
    go('Quran');
  };
  const sections = useMemo(() => {
    const out: { juz: number; items: typeof hits }[] = [];
    for (const x of hits) {
      const last = out[out.length - 1];
      if (last && last.juz === x.juz) last.items.push(x);
      else out.push({ juz: x.juz, items: [x] });
    }
    return out;
  }, [hits]);

  const row = (x: (typeof SURAHS)[number]) => (
    <TouchableOpacity key={x.n} accessibilityLabel={`Read ${surahDisplayName(x.n)}`}
      onPress={() => open(x.n)}
      style={{ flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FFFDF4', borderRadius: 16, paddingHorizontal: 14,
        paddingVertical: 11, marginVertical: 3.5 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.4,
        borderColor: GOLD, backgroundColor: '#FBF3DC', alignItems: 'center',
        justifyContent: 'center' }}>
        <Text style={{ color: BROWN, fontWeight: '800', fontSize: 13.5 }}>{x.n}</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={{ fontWeight: '800', fontSize: 15.5, color: INK }}>
          {surahDisplayName(x.n)}
        </Text>
        <Text style={{ color: '#9A8655', fontSize: 12.5 }}>
          {x.ayahs} ayahs · page {Math.min(604, x.page)}
        </Text>
      </View>
      <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 25, color: INK,
        writingDirection: 'rtl' }}>{SURAH_AR[x.n - 1]}</Text>
    </TouchableOpacity>
  );
  const card = (x: (typeof SURAHS)[number]) => (
    <TouchableOpacity key={x.n} accessibilityLabel={`Read ${surahDisplayName(x.n)}`}
      onPress={() => open(x.n)}
      style={{ width: '31.5%', backgroundColor: '#FFFDF4', borderRadius: 16,
        paddingVertical: 14, paddingHorizontal: 6, margin: '0.9%',
        alignItems: 'center' }}>
      <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 24, color: INK,
        writingDirection: 'rtl' }}>{SURAH_AR[x.n - 1]}</Text>
      <Text numberOfLines={1} style={{ fontWeight: '800', fontSize: 12.5,
        color: INK, marginTop: 4 }}>{x.n}. {surahDisplayName(x.n)}</Text>
      <Text style={{ color: '#9A8655', fontSize: 11 }}>
        {x.ayahs} ayahs · p.{Math.min(604, x.page)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE_CREAM }}>
      <View style={{ paddingTop: 54, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity accessibilityLabel="Back to Mushaf"
            onPress={() => (canGoBack ? back() : go('Quran'))} style={pillStyle}>
            <Text style={{ color: PILL_TEXT, fontSize: 17, fontWeight: '800' }}>‹</Text>
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 21, fontWeight: '800', color: INK }}>
            Surah Index
          </Text>
          <View style={{ flexDirection: 'row', backgroundColor: PILL_BG,
            borderRadius: 999, padding: 3 }}>
            {(['list', 'grid'] as const).map((m) => (
              <TouchableOpacity key={m} accessibilityLabel={`${m} view`}
                accessibilityState={{ selected: mode === m }}
                onPress={() => setMode(m)}
                style={{ borderRadius: 999, paddingHorizontal: 14,
                  paddingVertical: 7,
                  backgroundColor: mode === m ? '#FFFDF4' : 'transparent' }}>
                <Text style={{ color: PILL_TEXT, fontWeight: '800',
                  fontSize: 13 }}>{m === 'list' ? '☰ List' : '▦ Grid'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <TextInput value={q} onChangeText={setQ}
          placeholder="Search surah name, number or Arabic…"
          placeholderTextColor="#B4A276" accessibilityLabel="Search surahs"
          style={{ backgroundColor: '#FFFDF4', borderRadius: 999,
            paddingHorizontal: 18, minHeight: 48, color: INK, fontSize: 15,
            marginTop: 14, borderWidth: 1, borderColor: '#EAD9AC' }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16,
        paddingTop: 8, paddingBottom: 110 }}>
        {sections.map((sec) => (
          <View key={sec.juz}>
            <View style={{ flexDirection: 'row', alignItems: 'center',
              marginTop: 16, marginBottom: 6 }}>
              <View style={[pillStyle, { minHeight: 32, paddingHorizontal: 14 }]}>
                <Text style={[pillText, { fontSize: 13 }]}>Juz’ {sec.juz}</Text>
              </View>
              <View style={{ flex: 1, height: 1, backgroundColor: '#EAD9AC',
                marginLeft: 12 }} />
            </View>
            {mode === 'list' ? sec.items.map(row) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {sec.items.map(card)}
              </View>
            )}
          </View>
        ))}
        {hits.length === 0 && (
          <Text style={{ textAlign: 'center', color: '#9A8655', marginTop: 40 }}>
            No surah matches “{q}”.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}
