import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, Easing, Platform, ScrollView, Share, Text, TextInput, TouchableOpacity,
  View, useWindowDimensions,
} from 'react-native';
import { Audio } from 'expo-av';
import { BROWN, LanguagePill, SafeInsets, TAB_BAR_CLEARANCE } from '../components/ui';
import {
  edgeYForPage, juzForPage, pageFromEdgeY,
} from '../components/goldenGaps';
import { hizbForPage } from '../services/prayerTime';
import { SURAHS, surahDisplayName } from '../data/surahs';
import { CopiesCarousel, ExploreOverlay, IndexPanel } from './video1';
export { surahDisplayName };
import { SURAH_AR } from '../data/golden';
import { MUSHAFS } from '../data/content';
import {
  PageAyah, ayahAudioUrl, fetchAyahText, fetchMushafPage, preloadAdjacent,
} from '../services/mushafPage';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import { MadinahSvgPage } from '../components/MadinahSvgPage';
import { DraggableChrome } from '../components/DraggableChrome';
import {
  ChromeId, ChromeOffset, chromePrefKey, parseChromePos,
  readerChromeGeometry, serializeChromePos,
} from '../components/chromeLayout';
import { pageFitDecision } from '../components/pageFit';
import { PhotorealCover } from '../components/PhotorealCover';
import type { CoverVariant } from '../components/PhotorealCover';
import { prefetchAdjacentSvg } from '../services/mushafSvg';
import { TAYIBA_TAFSIRS, TAYIBA_TRANSLATIONS } from '../data/tayiba';
import { addHistory, logPage } from '../services/tayiba/progress';
import { khatmahBar } from '../data/batchLogic';
import {
  FollowAyah, IRAB_GUIDE, fontZoomLevel, followQueue, followRef,
  irabWords, nextFontZoom, nextRepeat, nextSpeed, normaliseRepeat,
  normaliseSpeed, stepQueueIndex, surahQueue,
} from '../data/imuslim360';

/**
 * Quran Tayiba Mushaf reader / cover / surah index — Golden layout
 * matched to Mohammed's Golden Quran screen recording (2026-12-15),
 * with the printed page itself merged from Quran Tayiba: the exact
 * Mushaf al-Madinah artwork (604 KFQC Hafs SVG pages, cdn.quran.ws,
 * ayahPolygon hit paths) inside the physical-book reader, so the
 * words/letterforms are the printed page, never re-typeset. The cover is
 * the photorealistic navy-leather / gilt-medallion photograph
 * (assets/cover.jpg); chrome is original code-drawn artwork. Reader is full-bleed cream
 * with NO app
 * header and NO tab bar (App.tsx hides both on this route).
 * Slim cream bands are reserved above/below the page box
 * (top 44 / bottom 56 at 844pt, scaled on shorter screens;
 * components/pageFit.ts) and every bar lives inside them at its
 * default — one merged header row on top (khatmah/clock chip
 * and zoom pill share its free middle), footer row + one
 * merged glyph-only toolbar row below — so header/footer
 * never overlap the Quran contents; the page box fits near
 * full height between the bands with 14pt+ side margins
 * and width stretch capped at ~12%
 * (390x844: box 362x744). Pages 1-2
 * exempt: exact aspect, centred, large margins, unzoomed. The
 * beige info pills (top, Tabs, khatmah/clock) sit in the bands
 * and are always shown by default. Auto-hide is opt-in only
 * (Settings → Reading, off by default): when enabled they hide
 * after a delay (2/4/6/10s) and only a centre tap/click or a
 * swipe in from the top/bottom edge shows them; page turns and
 * drags never pop them up. The foot page-number
 * pill is the one exception: it always stays visible. Every bar
 * and the page number can be long-pressed and dragged to a place
 * the reader chooses; the position is remembered (chromePos_*
 * prefs, components/chromeLayout.ts; reset in Settings → Reading).
 * It behaves as a physical book: the cover
 * swings open on its right spine to the title leaf, then Al-Fatihah;
 * leaves turn by finger-drag (left-to-right = next, RTL), edge tap,
 * with bend/shadow, edge stacks, ribbon and end leaves. No vertical
 * scroll in the reader. With auto-hide enabled, centre tap
 * toggles the bars + toolbar together; with it off (default)
 * everything stays shown. Tap or long-press an ayah for its menu.
 */
export const PAGE_CREAM = '#FFF9EA';
// Translucent beige pills, sitting in the reserved cream bands.
const PILL_BG = 'rgba(240,225,192,0.88)';
const PILL_TEXT = '#6E5518';
const GOLD = '#C29A3B';
const INK = '#1A1508';
/**
 * H6: every reader touch target is at least 44x44pt. Visual pills
 * stay slim inside the 44/56 bands; hitSlop grows the touch area
 * to 44 without moving any band or bar.
 */
const hit44 = (w: number, h: number) => ({
  top: Math.max(0, Math.ceil((44 - h) / 2)),
  bottom: Math.max(0, Math.ceil((44 - h) / 2)),
  left: Math.max(0, Math.ceil((44 - w) / 2)),
  right: Math.max(0, Math.ceil((44 - w) / 2)),
});
/** Ink that stays legible on the chosen page colour (H2 page tint). */
const inkOnTint = (tint: string): string => {
  const m = /^#([0-9a-f]{6})$/i.exec(tint.trim());
  if (!m) return INK;
  const n = parseInt(m[1], 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) +
    0.114 * (n & 255)) / 255;
  return lum < 0.45 ? '#E8E3D0' : INK;
};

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
        width: w * 0.72, height: w * 0.72, backgroundColor: '#F0E1C0',
        borderTopWidth: 1.7, borderLeftWidth: 1.7, borderColor: PILL_TEXT,
        transform: [{ rotate: '45deg' }],
      }} />
    </View>
  );
}

/** 4-dot grid icon for the contents pill. */
function GridIcon() {
  const dot = { width: 4, height: 4, borderRadius: 3, backgroundColor: PILL_TEXT } as const;
  return (
    <View style={{ width: 12, height: 12, flexDirection: 'row', flexWrap: 'wrap',
      justifyContent: 'space-between', alignContent: 'space-between' }}>
      <View style={dot} /><View style={dot} /><View style={dot} /><View style={dot} />
    </View>
  );
}

const pillStyle = {
  flexDirection: 'row', alignItems: 'center', backgroundColor: PILL_BG,
  borderRadius: 999, minHeight: 42, paddingHorizontal: 13,
  shadowColor: '#4A3408', shadowOpacity: 0.22, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 5,
} as const;
const pillText = { color: PILL_TEXT, fontSize: 14, fontWeight: '700' } as const;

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
            fontFamily: QURAN_FONT, fontSize: 27, lineHeight: 40,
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
      <Text style={{ color: '#8A6414', fontFamily: QURAN_FONT,
        fontSize: fontSize * 0.8 }}>۝{arabicIndic(n)}</Text>
    );
  }
  return (
    <Text style={{
      // No fontWeight: the face is single-weight; bold would synthesise
      // thick strokes and lose the thin printed marker numeral.
      color: '#7A5510', fontFamily: QURAN_FONT,
      fontSize: Math.round(fontSize * 0.56),
      lineHeight: Math.round(fontSize * 0.56 * 1.35),
      textAlign: 'center',
      // Web-only circle geometry (react-native-web passes these to CSS).
      display: 'inline-flex', width: d, height: d, borderRadius: d / 2,
      alignItems: 'center', justifyContent: 'center',
      verticalAlign: 'middle', paddingHorizontal: 0, paddingVertical: 0,
      borderWidth: 1.6, borderColor: '#B98A2E', backgroundColor: '#FFF3D6',
      // Ornate double gilt ring, as printed around the ayah number.
      boxShadow: 'inset 0 0 0 2px #FFF3D6, inset 0 0 0 3.5px rgba(185,138,46,0.75)',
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
function BasmalaLine({ text, marker, fontSize, lineHeight, onPress, onLongPress,
  color = INK, showMarker = true }: {
  text: string; marker?: number; fontSize: number; lineHeight: number;
  onPress?: () => void; onLongPress?: () => void;
  color?: string; showMarker?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center',
      justifyContent: 'center', gap: 14, marginVertical: 4 }}>
      <Diamond size={7} filled={false} />
      <Text onPress={onPress} onLongPress={onLongPress}
        accessibilityLabel={marker ? `Ayah 1:1` : 'Basmala'}
        style={{ textAlign: 'center', color, fontFamily: QURAN_FONT,
          fontSize, lineHeight, writingDirection: 'rtl' }}>
        {text}
        {marker != null && showMarker &&
          <>{' '}<AyahMarker n={marker} fontSize={fontSize} /></>}
      </Text>
      <Diamond size={7} filled={false} />
    </View>
  );
}

type AyahRef = { ayah: PageAyah } | null;

/**
 * The Mushaf cover itself: photorealistic navy leather with gilt
 * medallion (assets/cover.jpg), lit by PhotorealCover's sheen, spine
 * shadow and page edges. With `height` given it is the full-screen
 * closed book, edge-to-edge; `back` is the mirrored, darkened closing
 * cover derived from the same photograph.
 */
function CoverArtwork({ width, height, variant = 'front' }: {
  width: number; height?: number; variant?: CoverVariant;
}) {
  return <PhotorealCover width={width} height={height ?? width * 1.42}
    variant={variant} radius={height != null ? 0 : 8} />;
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

/** Spine gutter shading down the bound (right, RTL) edge of a
 * leaf, kept inside the 14pt side margin so it never shades
 * the printed ink (which starts 14pt from the edge). */
function SpineGutter() {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0,
      bottom: 0, right: 0, width: 12, zIndex: 5,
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
function EdgeStack({ side, thickness, top, bottom }: {
  side: 'left' | 'right'; thickness: number;
  /** Reserved band heights: the stack runs beside the page box
   *  only, never up/down into the header/footer bands. */
  top: number; bottom: number;
}) {
  // Capped at 10pt wide from a 1pt inset: inside the 14pt side
  // margin, clear of the ink on both edges.
  const w = Math.min(10, Math.max(3, thickness));
  const lines = Math.max(1, Math.floor(w / 2.2));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top,
      bottom, [side]: 1, width: w, zIndex: 20,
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
      hitSlop={{ top: 0, bottom: 8, left: 33, right: 0 }}
      style={{ position: 'absolute', top: 0, right: 1, width: 11,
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
      <View style={{ position: 'absolute', bottom: -8, left: 1.5,
        width: 11, height: 11, backgroundColor: notchColor,
        transform: [{ rotate: '45deg' }] }} />
    </TouchableOpacity>
  );
}

/** Inside cover / title leaf shown before Al-Fatihah (and on opening). */
function TitleLeafFace({ editionName, riwayah }: {
  editionName: string; riwayah: string;
}) {
  const { width, height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: '#0C1626', overflow: 'hidden',
      padding: 18 }}>
      {/* Inside cover: the cover photograph zoom-cropped, blurred and
          darkened into navy endpaper under the cream title card. */}
      <PhotorealCover fill width={width} height={height}
        variant="endpaper" />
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
          <Text style={{ fontFamily: QURAN_FONT, color: INK,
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
          <Text style={{ fontFamily: QURAN_FONT, color: PILL_TEXT,
            fontSize: 27, lineHeight: 44, writingDirection: 'rtl',
            textAlign: 'center' }}>مصحف التلاوة</Text>
          <Text style={{ color: '#5C4A1E', fontSize: 14, textAlign: 'center',
            marginTop: 8 }}>{editionName} · {riwayah}</Text>
          <Text style={{ color: '#8A6414', fontSize: 13, fontWeight: '800',
            letterSpacing: 1.6, textAlign: 'center', marginTop: 6 }}>
            QURAN TAYIBA</Text>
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
  const { width, height } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: '#0C1626', overflow: 'hidden',
      padding: 18 }}>
      <PhotorealCover fill width={width} height={height}
        variant="endpaper" />
      <View style={{ position: 'absolute', top: 10, left: 10, right: 10,
        bottom: 10, borderWidth: 1.6, borderColor: '#C29A3B',
        borderRadius: 6 }} />
      <View style={{ flex: 1, margin: 16, backgroundColor: PAGE_CREAM,
        borderWidth: 2, borderColor: GOLD, borderRadius: 14, padding: 5 }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: '#D9BC72',
          borderRadius: 10, alignItems: 'center', justifyContent: 'center',
          paddingHorizontal: 26, backgroundColor: '#FDF3D8' }}>
          <Diamond size={10} filled={false} />
          <Text style={{ fontFamily: QURAN_FONT, color: INK,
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

/** Closing (back) cover — the last leaf; tap to close the book. The
 *  front-cover photograph mirrored and darkened, full-bleed. */
function BackCoverFace({ interactive, control, onCloseBook }: {
  artWidth: number; interactive: boolean; control: () => void;
  onCloseBook: () => void;
}) {
  const { width, height } = useWindowDimensions();
  return (
    <TouchableOpacity accessibilityLabel="Back cover — tap to close the book"
      disabled={!interactive} onPressIn={control} onPress={onCloseBook}
      activeOpacity={0.96}
      style={{ flex: 1, backgroundColor: '#0A1322', overflow: 'hidden' }}>
      <PhotorealCover fill width={width} height={height} variant="back" />
      <View pointerEvents="none" style={{ position: 'absolute', left: 0,
        right: 0, bottom: 24, alignItems: 'center', paddingHorizontal: 24 }}>
        <View style={{ borderRadius: 999, borderWidth: 1,
          borderColor: 'rgba(232,199,102,0.55)',
          backgroundColor: 'rgba(8,14,30,0.66)',
          paddingHorizontal: 16, paddingVertical: 9 }}>
          <Text style={{ color: '#E8C766', fontSize: 13, fontWeight: '700',
            textAlign: 'center' }}>
            Back cover — tap to close, or drag right to left to reopen
          </Text>
        </View>
      </View>
      <SpineGutter />
    </TouchableOpacity>
  );
}

type PageFaceProps = {
  pos: number;
  ayahs: PageAyah[] | null;
  failed: boolean;
  editionId: string;
  selectedRef: string | null;
  playingRef: string | null;
  onAyahRef: (surah: number, ayah: number) => void;
  onGestureLock: (locked: boolean) => void;
  barsVisible: boolean;
  onInteract: () => void;
  /** One-touch font zoom preset for the printed page (scale + tap #). */
  presetZoom: number;
  presetNonce: number;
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
  /** H2 page colour (mushafTint) + legible ink on it. */
  tint: string;
  ink: string;
  /** H2 verse marks in the text fallback (printed artwork keeps
   *  its own printed markers). */
  verseMarks: boolean;
  /** H8 safe-area container size the bands/page box live inside. */
  containerW: number;
  containerH: number;
};

/**
 * One leaf face of the physical book: a printed page (cream leaf,
 * justified Uthmani text, no vertical scroll — the leaf is the page), or
 * the title / back-inside / back-cover end leaves. Rendered twice during
 * a turn: the turning leaf on top, the revealed leaf underneath.
 */
function PageFace(p: PageFaceProps) {
  const { pos, ayahs, fontSize, lineHeight, interactive } = p;
  // Printed-page artwork (Quran Tayiba SVG) is the page for the Hafs
  // edition on web. Other editions are never substituted with Hafs
  // artwork, and any artwork failure falls back — labelled — to the
  // KFGQPC Uthmanic Hafs text rendering below.
  const [svgFailed, setSvgFailed] = useState(false);
  const winW = p.containerW;
  const winH = p.containerH;
  // M2: pages 1-2 are exempt from zoom in EVERY rendering path —
  // the text fallback included, not only the printed artwork.
  const effectiveZoom = pos === 1 || pos === 2 ? 1 : p.presetZoom;
  const useSvg = isPrinted(pos) && p.editionId.startsWith('hafs') &&
    Platform.OS === 'web' && !svgFailed;
  if (pos === TITLE_LEAF)
    return <TitleLeafFace editionName={p.editionName} riwayah={p.riwayah} />;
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
          fontFamily: QURAN_FONT,
          backgroundColor: p.playing === a.number ? '#F3E2AC'
            : p.marks[ref] ? '#F7EBC8' : 'transparent',
        }}>
        {a.text}{p.verseMarks ? ' ' : ''}
        {p.verseMarks && <AyahMarker n={a.numberInSurah} fontSize={size} />}
      </Text>
    );
  };

  // The printed artwork fills the page box between the reserved
  // bands (cropToInk removes the SVG's own whitespace). The text
  // fallback fits between the same bands: padded by the top/
  // bottom bands and the side margin, so its first/last lines
  // sit clear of every header/footer bar. Opening pages keep
  // their large margins on all sides.
  const fit = pageFitDecision({
    containerW: winW, containerH: winH, page: pos,
  });
  // Font-zoomed text fallback scrolls instead of clipping lines;
  // at 100% (and for the printed page) the leaf never scrolls.
  const Outer: any = !useSvg && effectiveZoom > 1 ? ScrollView : View;
  return (
    <Outer style={{ flex: 1, backgroundColor: p.tint, overflow: 'hidden',
      paddingHorizontal: useSvg ? 0 : fit.box.marginX + 6,
      paddingTop: useSvg ? 0 : fit.box.marginY + 6,
      paddingBottom: useSvg ? 0 : fit.box.bottomBand + 6 }}
      contentContainerStyle={!useSvg && effectiveZoom > 1
        ? { paddingBottom: fit.box.bottomBand + 6 } : undefined}>
      {/* Hairline gilt frame around the text box — text fallback
          only, on the page-box bounds between the bands; never
          drawn over the printed ink or into the chrome bands. */}
      {!useSvg && (
        <View pointerEvents="none" style={{ position: 'absolute',
          top: fit.box.marginY, left: fit.box.marginX,
          right: fit.box.marginX, bottom: fit.box.bottomBand,
          borderWidth: 1, borderColor: '#EAD9AC', borderRadius: 20 }} />
      )}
      {useSvg ? (
        <View style={{ flex: 1, alignSelf: 'stretch' }}>
        <MadinahSvgPage page={pos} interactive={interactive}
          selectedRef={p.selectedRef} playingRef={p.playingRef}
          barsVisible={p.barsVisible} onInteract={p.onInteract}
          presetZoom={effectiveZoom} presetNonce={p.presetNonce}
          onAyah={p.onAyahRef} onControl={p.control}
          onGestureLock={p.onGestureLock}
          onError={() => setSvgFailed(true)} />
        </View>
      ) : (<>
      {isPrinted(pos) && (
        <Text style={{ textAlign: 'center', color: '#8A6414', fontSize: 11.5,
          fontWeight: '700', marginBottom: 6 }}>
          {!p.editionId.startsWith('hafs')
            ? 'Printed artwork for this edition is not licensed yet — KFGQPC Uthmanic Hafs text shown, not the printed page'
            : 'Printed Madinah page artwork unavailable — KFGQPC Uthmanic Hafs text fallback, not the printed page'}
        </Text>
      )}
      {ayahs === null && !p.failed && (
        <Text style={{ textAlign: 'center', color: '#9A8655', marginTop: 60,
          fontSize: 15 }}>Loading page {pos}…</Text>
      )}
      {p.failed && (
        <View style={{ alignItems: 'center', marginTop: 60,
          paddingHorizontal: 24 }}>
          <Text style={{ fontFamily: QURAN_FONT, fontSize: 28,
            color: INK, writingDirection: 'rtl' }}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
          <Text style={{ color: '#6E5518', textAlign: 'center',
            marginTop: 14, fontSize: 14.5, lineHeight: 21 }}>
            Page {pos} could not be loaded — no substitute text is shown.
            Check your connection, then turn the page or tap Retry.
          </Text>
          <TouchableOpacity accessibilityLabel="Retry loading page"
            disabled={!interactive} onPressIn={p.control}
            onPress={() => { setSvgFailed(false); p.onRetry(); }}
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
            justifyContent: 'center', backgroundColor: p.tint }}>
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
                color={p.ink} showMarker={p.verseMarks}
                fontSize={fontSize + 4}
                lineHeight={Math.round((fontSize + 4) * 1.55)}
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
              <Text key={a.number} style={{ color: p.ink,
                fontFamily: QURAN_FONT, fontSize: fontSize + 1,
                lineHeight: Math.round((fontSize + 1) * 1.55),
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
                color={p.ink} showMarker={p.verseMarks}
                fontSize={fontSize + 2} lineHeight={lineHeight}
                onPress={interactive ? () => p.onAyah(basmalaAyah) : undefined}
                onLongPress={interactive
                  ? () => p.onLongAyah(basmalaAyah) : undefined} />
            ) : startsSurah && g.surah !== 9 && (
              <BasmalaLine text="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"
                color={p.ink}
                fontSize={fontSize + 2} lineHeight={lineHeight} />
            )}
            <Text style={{ color: p.ink, fontFamily: QURAN_FONT,
              fontSize, lineHeight, textAlign: 'justify',
              writingDirection: 'rtl',
              // Web: full justification — Arabic justification elongates
              // the joins (kashida) exactly as the printed Madinah page
              // (page 8 reference); last line centred. Do NOT pin
              // textJustify:'inter-word', which kills the kashida.
              ...(Platform.OS === 'web' ? {
                textAlignLast: 'center',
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
      </>)}
      <SpineGutter />
    </Outer>
  );
}

export function MushafPage() {
  const { s, update, setPref, go, route } = useApp();
  const { width, height } = useWindowDimensions();
  // H8: bands/page box live INSIDE the safe-area container; its
  // measured size (not the raw window) drives all reader geometry,
  // so the 44/56 bands start below the notch / above the home
  // indicator while the cream ground bleeds edge-to-edge behind.
  const [layout, setLayout] = useState({ w: width, h: height });
  const layoutW = layout.w > 0 ? layout.w : width;
  const layoutH = layout.h > 0 ? layout.h : height;
  // H2 page colour + verse marks, actually applied to the reader.
  const tint = String(s.prefs.mushafTint || PAGE_CREAM);
  const ink = inkOnTint(tint);
  const verseMarks = s.prefs.verseMarks !== false;
  // H2 keep-screen-awake: web Wake Lock where the browser allows
  // it (native applies it in the app; labelled in Settings).
  const keepScreenOn = s.prefs.keepScreenOn !== false;
  useEffect(() => {
    if (!keepScreenOn || Platform.OS !== 'web') return;
    let lock: any = null;
    let cancelled = false;
    (navigator as any)?.wakeLock?.request?.('screen')
      .then((l: any) => { if (cancelled) l?.release?.(); else lock = l; })
      .catch(() => {});
    return () => { cancelled = true; lock?.release?.().catch?.(() => {}); };
  }, [keepScreenOn]);
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const storedPage = Math.min(604,
    Math.max(1, s.mushafPositions?.[edition.id] || 1));
  // Arriving from the closed cover at page 1 lands on the title leaf,
  // which then turns itself to the Al-Fatihah opening — the physical
  // sequence cover -> inside cover/title -> Fatihah.
  const fromCover = !!route?.params?.fromCover;
  const startPage = Math.min(604,
    Math.max(1, Number(route?.params?.startPage) || storedPage));
  const [pos, setPos] = useState<number>(
    fromCover && startPage === 1 ? TITLE_LEAF : startPage);
  const posRef = useRef(pos);
  posRef.current = pos;
  const [pages, setPages] = useState<Record<number, PageAyah[]>>({});
  const [failedPages, setFailedPages] = useState<Record<number, boolean>>({});
  const requestedRef = useRef<Set<number>>(new Set());
  // --- Band bars (auto-hide opt-in, off by default) ----------------
  // Chrome (top pills, Tabs/exit pill, khatmah/clock, hizb) and
  // the toolbar live in the reserved bands above/below the page
  // box and are always shown by default. Auto-hide activates
  // only when enabled in Settings → Reading (autoHideBarsV4,
  // default off): then they start hidden on entry, a centre
  // tap/click or a swipe in from the top/bottom edge shows them
  // (centre tap toggles bars + toolbar together), and they
  // fade+slide out after the Reading-settings delay (default 4s).
  // Page turns, drags, pinch/pan and other touches never pop them
  // up — while visible, interacting with them only resets the
  // countdown. An open ayah sheet (itself tap-opened) pauses the
  // timer with the bars up. With auto-hide off, all chrome —
  // header, footer, hizb and toolbar — is always visible and
  // centre tap hides nothing. The foot page-number pill is NOT
  // part of this chrome: it is rendered outside barsAnim below
  // and always stays visible, even while the bars are hidden.
  const autoHideBars = s.prefs.autoHideBarsV4 === true;
  const autoHideDelaySec = [2, 4, 6, 10].includes(
    Number(s.prefs.autoHideDelaySec))
    ? Number(s.prefs.autoHideDelaySec) : 4;
  const [chrome, setChrome] = useState(!autoHideBars);
  const [barsVisible, setBarsVisible] = useState(!autoHideBars);
  const barsVisibleRef = useRef(!autoHideBars);
  const chromeRef = useRef(!autoHideBars);
  const sheetOpenRef = useRef(false);
  const barsAnim = useRef(
    new Animated.Value(autoHideBars ? 0 : 1)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoHideRef = useRef(autoHideBars);
  autoHideRef.current = autoHideBars;
  const hideDelayRef = useRef(autoHideDelaySec);
  hideDelayRef.current = autoHideDelaySec;
  // Long-press drag of a chrome bar / page number (DraggableChrome):
  // while one is picked up, auto-hide pauses and page-turn / centre
  // tap / control presses are suppressed (see onChromeDragChange).
  const chromeDraggingRef = useRef(false);
  const chromeDragSuppressUntil = useRef(0);
  const clearHideTimer = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
  }, []);
  const scheduleHide = useCallback(() => {
    clearHideTimer();
    // Never hide the bars out from under a chrome drag in progress.
    if (!autoHideRef.current || sheetOpenRef.current ||
        chromeDraggingRef.current) return;
    hideTimer.current = setTimeout(() => {
      hideTimer.current = null;
      if (sheetOpenRef.current || !autoHideRef.current ||
          chromeDraggingRef.current) return;
      barsVisibleRef.current = false;
      chromeRef.current = false;
      setBarsVisible(false);
      setChrome(false);
    }, hideDelayRef.current * 1000);
  }, [clearHideTimer]);
  /** Show the bars (optionally with the toolbar) and restart the
   *  auto-hide countdown. Cheap when already visible: no re-render,
   *  just a fresh timer — safe to call on every interaction. */
  const showBars = useCallback((withToolbar = false) => {
    if (!barsVisibleRef.current) {
      barsVisibleRef.current = true;
      setBarsVisible(true);
    }
    if (withToolbar && !chromeRef.current) {
      chromeRef.current = true;
      setChrome(true);
    }
    scheduleHide();
  }, [scheduleHide]);
  const hideBars = useCallback(() => {
    clearHideTimer();
    barsVisibleRef.current = false;
    chromeRef.current = false;
    setBarsVisible(false);
    setChrome(false);
  }, [clearHideTimer]);
  /** Interaction while the bars are up resets the countdown; it
   *  never shows hidden bars (only centre tap / edge swipe do). */
  const resetBarsTimer = useCallback(() => {
    if (barsVisibleRef.current) scheduleHide();
  }, [scheduleHide]);
  // Fade + slide (top bars up, bottom bars down via interpolations).
  useEffect(() => {
    Animated.timing(barsAnim, {
      toValue: barsVisible ? 1 : 0, duration: 260,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start();
  }, [barsVisible, barsAnim]);
  // Entry: bars + toolbar start shown (auto-hide off by default);
  // only a reader who enabled auto-hide in Settings starts with
  // them hidden, page-number pill excepted (always visible).
  // Preference changes: turning auto-hide off shows everything
  // for good; turning it on / changing the delay only restarts
  // the countdown if they happen to be visible.
  useEffect(() => {
    if (!autoHideBars) { showBars(true); clearHideTimer(); }
    else resetBarsTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoHideBars, autoHideDelaySec]);
  useEffect(() => clearHideTimer, [clearHideTimer]);
  // Slide fully into/out of the reserved bands when hiding.
  const chromeGeo = readerChromeGeometry(layoutH);
  const barsTopSlide = barsAnim.interpolate({
    inputRange: [0, 1], outputRange: [-(chromeGeo.topBand + 12), 0],
  });
  const barsBottomSlide = barsAnim.interpolate({
    inputRange: [0, 1], outputRange: [chromeGeo.bottomBand + 12, 0],
  });
  // Translucent beige, softened further by the Appearance
  // transparency preference (never below a legible floor).
  const pillBg = `rgba(240,225,192,${(0.88 * Math.max(0.6,
    Math.min(1, (Number(s.prefs.transparency) || 100) / 100))).toFixed(2)})`;
  // Visible clock (Reading settings, video 2.10): ticks while shown.
  const [now, setNow] = useState(() => new Date());
  const visibleClock = !!s.prefs.visibleClock;
  useEffect(() => {
    if (!visibleClock) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(id);
  }, [visibleClock]);
  const [sheet, setSheet] = useState<AyahRef>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  // One-touch font zoom (iMuslim360-style): persisted level; the nonce
  // tells the printed page to re-apply it centred on each tap.
  const fontZoom = fontZoomLevel(s.prefs.mushafFontZoom);
  const [fontZoomNonce, setFontZoomNonce] = useState(0);
  const cycleFontZoom = () => {
    setPref('mushafFontZoom', nextFontZoom(fontZoom.pct).pct);
    setFontZoomNonce((n) => n + 1);
  };
  // Recitation follow-along preferences (persisted).
  const reciteScope = s.prefs.recitationScope === 'surah' ? 'surah' : 'page';
  const reciteSpeed = normaliseSpeed(s.prefs.recitationSpeed);
  const reciteRepeat = normaliseRepeat(s.prefs.recitationRepeat);
  useEffect(() => {
    sheetOpenRef.current = !!sheet;
    if (sheet) { showBars(); clearHideTimer(); } // paused while open
    else scheduleHide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet]);
  // Page turns never pop the bars up. Recitation starting only
  // resets the countdown if the bars are already visible.
  useEffect(() => { if (playing != null) resetBarsTimer(); },
    [playing, resetBarsTimer]);
  const soundRef = useRef<Audio.Sound | null>(null);
  const controlPressAt = useRef(0);
  const suppressUntil = useRef(0); // ayah/edge presses after drag/long-press
  // True while the printed page is pinch-zoomed/panning: page-turn
  // drag is suspended so zoom gestures never flip a leaf.
  const gestureLockRef = useRef(false);
  const chromeTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    vx: number; moved: boolean; edgeSwipe: boolean;
  } | null>(null);
  const autoOpenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Edge scrub thumb (Golden reader): drag the fore-edge thumb to
  // scrub through the 604 pages; a tooltip shows page/juz'/surah
  // while dragging and the book seats there on release. While
  // scrubbing, root page-turn/centre-tap handling is suppressed.
  const [scrub, setScrub] = useState<{ page: number } | null>(null);
  // Video 1: Explore Mode overlay, four-tab Index sheet, bookmark toast.
  const [explore, setExplore] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexTab, setIndexTab] = useState<
    'surahs' | 'parts' | 'notes' | 'bookmarks'>('surahs');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);
  const scrubbingRef = useRef(false);
  const scrubSuppressUntil = useRef(0);

  // Page-8 reference (Al-Baqarah 49–57): KFGQPC Uthmanic Hafs large
  // with thin strokes, 15 lines filling the page box between the
  // reserved bands. The fallback line pitch is derived from the
  // box height (minus the fallback label line and frame padding):
  // pitch = boxHeight / 15, and the face is sized to that pitch
  // (pitch / 1.42 — the printed ratio of line pitch to em size),
  // capped by box width so a line still holds a Madinah line of
  // text. At 390x844: box 362x744, pitch 47, font 31. The
  // Appearance font-size option scales the face from there.
  const prefScale = (Number(s.prefs.fontSize) || 30) / 30;
  const pageBox = pageFitDecision({
    containerW: layoutW, containerH: layoutH, page: pos,
  }).box;
  // Minus the fallback label line and frame padding in the box.
  const textAreaH = Math.max(pageBox.height - 24 - 12, 150);
  const fillPitch = Math.floor(textAreaH / 15);
  const fontSize = Math.round(Math.min(64, Math.max(12,
    Math.min(pageBox.width * 0.086, fillPitch / 1.42) * prefScale *
      // M2: pages 1-2 unzoomed in the text fallback too.
      (pos === 1 || pos === 2 ? 1 : fontZoom.scale))));
  const lineHeight = Math.max(fillPitch, Math.round(fontSize * 1.42));
  const bookW = Math.min(layoutW, 560);
  const artWidth = Math.max(190, Math.min(300, bookW - 72,
    layoutH / 1.38));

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
    if (isPrinted(pos)) {
      preloadAdjacent(pos);
      if (edition.id.startsWith('hafs')) prefetchAdjacentSvg(pos);
    }
  }, [pos, fetchPage, edition.id]);

  // External position changes (surah index, search, edition switch)
  // re-seat the book — but never yank it off an end leaf.
  const startLandingRef = useRef(!!route?.params?.startPage);
  useEffect(() => {
    if (startLandingRef.current) return; // Start keeps saved place
    if (isPrinted(posRef.current) && storedPage !== posRef.current &&
        !flipRef.current && !animatingRef.current)
      setPos(storedPage);
  }, [storedPage]);

  // --- Recitation follow-along (iMuslim360-style) -------------------
  // A queue of ayahs (page or whole-surah scope, each repeated per
  // the repeat setting) plays ayah by ayah; `playing` drives the
  // ayah-polygon highlight on the printed page (and the text
  // fallback) and advances with the audio. When the next ayah lives
  // on the next printed page the book seats itself there without
  // stopping the recitation. Speed applies live via setRateAsync.
  const queueRef = useRef<FollowAyah[]>([]);
  const queueIndexRef = useRef(0);
  const runRef = useRef(0);
  const speedRef = useRef(reciteSpeed);
  speedRef.current = reciteSpeed;
  const followAdvanceRef = useRef(false);
  // H2 auto-next-page: when page-scope recitation finishes the page,
  // turn to the next leaf and keep reciting (opt-in pref).
  const autoNextRef = useRef(false);
  autoNextRef.current = s.prefs.autoNextPage === true;
  const reciteScopeRef = useRef(reciteScope);
  reciteScopeRef.current = reciteScope;
  const reciteRepeatRef = useRef(reciteRepeat);
  reciteRepeatRef.current = reciteRepeat;
  const playAtRef = useRef<(index: number) => Promise<void>>(
    async () => {});
  const commitPosRef = useRef<(target: number) => void>(() => {});
  const [followLabel, setFollowLabel] = useState('');

  const stopAudio = useCallback(async () => {
    runRef.current++;
    queueRef.current = [];
    const snd = soundRef.current;
    soundRef.current = null;
    setPlaying(null);
    setPaused(false);
    setFollowLabel('');
    if (snd) { try { await snd.stopAsync(); await snd.unloadAsync(); } catch {} }
  }, []);
  // Manual page turns stop recitation; follow-along's own page
  // advance (flagged below) must not.
  useEffect(() => () => {
    if (followAdvanceRef.current) { followAdvanceRef.current = false; return; }
    stopAudio();
  }, [stopAudio, pos]);

  const playAt = useCallback(async (index: number) => {
    const queue = queueRef.current;
    const item = queue[index];
    if (!item) {
      // Queue finished. Auto-next-page (opt-in): seat the next leaf
      // and continue reciting it; otherwise stop as before.
      const next = posRef.current + 1;
      if (autoNextRef.current && reciteScopeRef.current === 'page' &&
          isPrinted(posRef.current) && next <= 604) {
        const run = runRef.current;
        followAdvanceRef.current = true;
        commitPosRef.current(next);
        try {
          const d = await fetchMushafPage(next);
          if (run !== runRef.current) return; // user stopped meanwhile
          setPages((prev) => ({ ...prev, [next]: d.ayahs }));
          queueRef.current = followQueue(d.ayahs.map((a) => ({
            global: a.number, surah: a.surah.number,
            ayahInSurah: a.numberInSurah,
          })), reciteRepeatRef.current);
          void playAtRef.current(0);
          return;
        } catch { /* fall through to stop */ }
      }
      await stopAudio();
      return;
    }
    const run = ++runRef.current;
    queueIndexRef.current = index;
    const old = soundRef.current;
    soundRef.current = null;
    if (old) { try { await old.stopAsync(); await old.unloadAsync(); } catch {} }
    if (run !== runRef.current) return;
    // Seat the book on the page holding this ayah (next/prev leaf
    // for sequential playback; a short forward search covers jumps).
    if (isPrinted(posRef.current) &&
        !(pages[posRef.current] ?? []).some((a) => a.number === item.global)) {
      for (const cand of [posRef.current + 1, posRef.current - 1]) {
        if (!isPrinted(cand)) continue;
        try {
          const d = await fetchMushafPage(cand);
          if (run !== runRef.current) return;
          if (d.ayahs.some((a) => a.number === item.global)) {
            followAdvanceRef.current = true;
            commitPosRef.current(cand);
            break;
          }
        } catch { /* highlight simply waits for the page */ }
      }
    }
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: ayahAudioUrl(item.global) },
        { shouldPlay: true, rate: speedRef.current,
          shouldCorrectPitch: true });
      if (run !== runRef.current) { await sound.unloadAsync(); return; }
      soundRef.current = sound;
      setPlaying(item.global);
      setPaused(false);
      setFollowLabel(followRef(item));
      sound.setOnPlaybackStatusUpdate((st: any) => {
        if (st?.didJustFinish && run === runRef.current)
          void playAt(index + 1);
      });
    } catch { if (run === runRef.current) await stopAudio(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, stopAudio]);
  playAtRef.current = playAt;

  /** Start follow-along from an ayah within the chosen scope. */
  const startFollow = useCallback((fromGlobal?: number) => {
    const build = (list: PageAyah[]) => {
    const first = list.find((a) => a.number === fromGlobal) ?? list[0];
    if (!first) return;
    let scopeAyahs: FollowAyah[];
    if (reciteScope === 'surah') {
      const surahN = first.surah.number;
      const meta = SURAHS[surahN - 1];
      const globalStart = SURAHS.slice(0, surahN - 1)
        .reduce((acc, x) => acc + x.ayahs, 0) + 1;
      scopeAyahs = surahQueue(surahN, meta?.ayahs ?? 0, globalStart)
        .filter((a) => a.global >= first.number);
    } else {
      scopeAyahs = list
        .filter((a) => a.number >= first.number)
        .map((a) => ({ global: a.number, surah: a.surah.number,
          ayahInSurah: a.numberInSurah }));
    }
    queueRef.current = followQueue(scopeAyahs, reciteRepeat);
    void playAt(0);
    };
    if (ayahs?.length) { build(ayahs); return; }
    // Printed artwork can land before page text: fetch, then start.
    if (isPrinted(posRef.current))
      fetchMushafPage(posRef.current).then((d) => {
        setPages((prev) => ({ ...prev, [posRef.current]: d.ayahs }));
        build(d.ayahs);
      }).catch(() => {});
  }, [ayahs, reciteScope, reciteRepeat, playAt]);

  const togglePause = useCallback(async () => {
    const snd = soundRef.current;
    if (!snd || playing == null) return;
    try {
      if (paused) { await snd.playAsync(); setPaused(false); }
      else { await snd.pauseAsync(); setPaused(true); }
    } catch { /* status callback settles state */ }
  }, [playing, paused]);

  /** Single ayah from the sheet (repeat setting still applies). */
  const playAyah = useCallback(async (globalNumber: number) => {
    if (playing === globalNumber) { await togglePause(); return; }
    const a = ayahs?.find((x) => x.number === globalNumber);
    queueRef.current = followQueue([{
      global: globalNumber,
      surah: a?.surah.number ?? 0,
      ayahInSurah: a?.numberInSurah ?? 0,
    }], reciteRepeat);
    void playAt(0);
  }, [playing, ayahs, reciteRepeat, playAt, togglePause]);

  const stepAyah = useCallback((dir: 1 | -1) => {
    const idx = stepQueueIndex(
      queueRef.current, queueIndexRef.current, dir);
    if (idx != null) void playAt(idx);
  }, [playAt]);

  const cycleSpeed = useCallback(() => {
    const next = nextSpeed(speedRef.current);
    setPref('recitationSpeed', next);
    soundRef.current?.setRateAsync(next, true).catch(() => {});
  }, [setPref]);

  const commitPos = useCallback((target: number) => {
    setPos(target);
    posRef.current = target;
    if (isPrinted(target)) {
      const first = SURAHS.filter((x) => x.page <= target).pop() ?? SURAHS[0];
      update({
        mushafPositions: { ...s.mushafPositions, [edition.id]: target },
        lastRead: `${surahDisplayName(first.n)} · page ${target}`,
        lastSurah: first.n,
        readingLog: logPage(s.readingLog ?? {}, target),
        history: addHistory(s.history ?? [],
          { surah: first.n, ayah: 1, page: target }),
      });
    }
  }, [s.mushafPositions, s.readingLog, s.history, edition.id, update]);

  commitPosRef.current = commitPos;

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
  const control = () => {
    controlPressAt.current = Date.now();
    resetBarsTimer(); // visible bars: reset; hidden bars: stay hidden
  };
  // --- Movable chrome: long-press a bar / the page number, drag it,
  // position remembered (components/chromeLayout.ts). Picking a bar
  // up pauses auto-hide and cancels any leaf bend; while it is held
  // the root touch handlers below ignore the gesture (no page turn,
  // no edge swipe, no centre-tap toggle), and the release press is
  // swallowed via suppressUntil + chromeGuard so buttons inside the
  // bar, ayahs and edge zones never fire from a drag.
  const onChromeDragChange = useCallback((dragging: boolean) => {
    chromeDraggingRef.current = dragging;
    controlPressAt.current = Date.now();
    if (dragging) {
      clearHideTimer(); // pause auto-hide while held
      if (flipRef.current && !animatingRef.current) cancelTurn();
    } else {
      suppressUntil.current = Date.now() + 600;
      chromeDragSuppressUntil.current = Date.now() + 600;
      if (barsVisibleRef.current) scheduleHide(); // restart countdown
    }
  }, [cancelTurn, clearHideTimer, scheduleHide]);
  /** Chrome button press, swallowed while/just after a chrome drag. */
  const chromeGuard = (fn: () => void) => () => {
    if (chromeDraggingRef.current ||
        Date.now() < chromeDragSuppressUntil.current) return;
    fn();
  };
  const chromeStored = (id: ChromeId) =>
    parseChromePos(s.prefs[chromePrefKey(id)]);
  const chromePersist = (id: ChromeId) => (offset: ChromeOffset) =>
    setPref(chromePrefKey(id), serializeChromePos(offset));
  const chromeScreen = { w: layoutW, h: layoutH };
  const chromeDragProps = (id: ChromeId) => ({
    id, stored: chromeStored(id), screen: chromeScreen,
    onInteract: control, onDragStateChange: onChromeDragChange,
    onPersist: chromePersist(id),
  });
  const onTouchStart = (e: any) => {
    if (scrubbingRef.current || Date.now() < scrubSuppressUntil.current)
      return; // edge scrub owns this gesture
    // Touch/drag never pops the bars up; only a centre tap/click
    // (on release, below) or an edge swipe shows them.
    if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    // A second touch inside the window is a double-tap zoom, not chrome.
    if (chromeTapTimer.current) { clearTimeout(chromeTapTimer.current); chromeTapTimer.current = null; }
    const { pageX, pageY } = e.nativeEvent;
    dragRef.current = { x: pageX, y: pageY, t: Date.now(),
      lastX: pageX, lastT: Date.now(), vx: 0, moved: false,
      edgeSwipe: false };
  };
  const onTouchMove = (e: any) => {
    if (scrubbingRef.current) return; // edge scrub owns this gesture
    // A picked-up chrome bar owns this gesture: no page turn, no
    // edge swipe while it is being dragged.
    if (chromeDraggingRef.current) return;
    const d = dragRef.current;
    if (!d || sheet || animatingRef.current || gestureLockRef.current) return;
    const { pageX, pageY } = e.nativeEvent;
    const now = Date.now();
    const dt = Math.max(1, now - d.lastT);
    d.vx = d.vx * 0.65 + ((pageX - d.lastX) / dt) * 0.35;
    d.lastX = pageX; d.lastT = now;
    const dx = pageX - d.x;
    const dy = pageY - d.y;
    // Swipe in from the top/bottom edge shows the bars + toolbar.
    // Vertical-dominant only, never while pinch-zoomed (gesture lock
    // returned above), so page turn and zoom pan are untouched.
    if (!d.edgeSwipe && Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) &&
        ((d.y <= 28 && dy > 0) || (d.y >= layoutH - 28 && dy < 0))) {
      d.edgeSwipe = true;
      showBars(true);
      return;
    }
    if (d.edgeSwipe) return;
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
    if (scrubbingRef.current || Date.now() < scrubSuppressUntil.current)
      return; // scrub release already seated the book
    // Release of a chrome drag (or just after it): never a page
    // turn, edge swipe or centre-tap toggle.
    if (chromeDraggingRef.current ||
        Date.now() < chromeDragSuppressUntil.current) return;
    if (!d || sheet) return;
    if (gestureLockRef.current) {
      // A pinch began mid-drag: settle the leaf back, never turn.
      if (flipRef.current && !animatingRef.current) cancelTurn();
      return;
    }
    const dx = e.nativeEvent.pageX - d.x;
    const dy = e.nativeEvent.pageY - d.y;
    if (d.edgeSwipe) return; // bars already shown by the swipe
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
    // Centre tap toggles the bars + toolbar together (auto-hide
    // enabled): hidden -> show both; bars up without toolbar ->
    // add the toolbar; both up -> hide both. With auto-hide off
    // (default) everything always stays shown, toolbar included.
    // Edge taps are their own zones (below);
    // pills/ayahs stamp controlPressAt on press-in so they never toggle.
    if (Math.abs(dx) < 9 && Math.abs(dy) < 9 &&
        Date.now() - d.t < 400 &&
        Date.now() - controlPressAt.current > 350) {
      chromeTapTimer.current = setTimeout(() => {
        chromeTapTimer.current = null;
        if (gestureLockRef.current) return;
        if (!barsVisibleRef.current) showBars(true);
        else if (!chromeRef.current) showBars(true);
        else if (autoHideRef.current) hideBars();
        else showBars(true); // auto-hide off: always shown
      }, 300);
    }
  };
  const onTouchCancel = () => {
    dragRef.current = null;
    if (scrubbingRef.current) return;
    if (chromeDraggingRef.current) return; // bar drag owns the gesture
    if (flipRef.current && !animatingRef.current) cancelTurn();
  };

  const first = ayahs?.[0];
  // M10: real juz' from the Madinah start pages, never ceil(pos/20).
  const juz = pos === TITLE_LEAF ? 1 : pos > 604 ? 30
    : first?.juz ?? juzForPage(pos);
  const surahN = pos === TITLE_LEAF ? 1 : pos > 604 ? 114
    : first?.surah.number ??
      (SURAHS.filter((x) => x.page <= pos).pop()?.n ?? 1);
  const quarterChange = ayahs?.find((a, i) =>
    i > 0 && a.hizbQuarter !== ayahs[i - 1].hizbQuarter);
  // Footer split (Mohammed 2026-12-15): the fixed pill carries
  // the page number ONLY, in the extreme bottom corner; hizb
  // info is a separate pill that follows auto-hide.
  const pagePillLabel = pos === TITLE_LEAF ? 'Title'
    : pos === BACK_INSIDE_LEAF ? 'End'
    : pos === BACK_COVER_LEAF ? 'Cover'
    : String(pos);
  // M1: hizb derived for EVERY printed page (exact from the first
  // ayah's quarter when loaded, labelled approx. before that); a
  // quarter beginning mid-page is called out as beginning there.
  const hizbInfo = isPrinted(pos)
    ? hizbForPage(pos, first?.hizbQuarter) : null;
  const hizbPillLabel = quarterChange
    ? `Hizb ${Math.ceil(quarterChange.hizbQuarter / 4)} · Quarter ${
        ((quarterChange.hizbQuarter - 1) % 4) + 1} begins`
    : hizbInfo?.label ?? null;
  const pageBookmarkKey = `page:${pos}`;
  const pageBookmarked = isPrinted(pos) &&
    s.bookmarks.includes(pageBookmarkKey);
  const toggleBookmark = (key: string) => update({
    bookmarks: s.bookmarks.includes(key)
      ? s.bookmarks.filter((b: string) => b !== key)
      : [...s.bookmarks, key],
  });
  /** Page bookmark toggle + confirmation toast (Video 1, 20-28s). */
  const togglePageBookmark = () => {
    if (!isPrinted(pos)) return;
    showToast(pageBookmarked
      ? 'Page bookmark removed' : 'Page bookmarked');
    toggleBookmark(pageBookmarkKey);
  };

  const openSheet = (a: PageAyah) => {
    if (Date.now() < suppressUntil.current) return;
    setSheet({ ayah: a });
  };
  const openSheetRef = (surahN2: number, ayahN: number) => {
    if (Date.now() < suppressUntil.current) return;
    const found = ayahs?.find((a) =>
      a.surah.number === surahN2 && a.numberInSurah === ayahN);
    if (found) { setSheet({ ayah: found }); return; }
    // Printed artwork can land before the text API: fetch, then open.
    if (isPrinted(pos)) {
      fetchMushafPage(pos).then((d) => {
        const a = d.ayahs.find((x) =>
          x.surah.number === surahN2 && x.numberInSurah === ayahN);
        if (a) setSheet({ ayah: a });
      }).catch(() => {});
    }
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
    editionId: edition.id,
    selectedRef: sheet
      ? `${sheet.ayah.surah.number}:${sheet.ayah.numberInSurah}` : null,
    playingRef: playing != null && followLabel ? followLabel : null,
    presetZoom: fontZoom.scale, presetNonce: fontZoomNonce,
    onAyahRef: openSheetRef,
    barsVisible,
    onInteract: resetBarsTimer,
    onGestureLock: (locked: boolean) => { gestureLockRef.current = locked; },
    control, onAyah: openSheet, onLongAyah: longPressSheet,
    onRetry: () => fetchPage(facePos, true),
    onRestart: restart, onCloseBook: closeBook,
    tint, ink, verseMarks, containerW: layoutW, containerH: layoutH,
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
  const rightStack = 2 + 8 * readFrac;         // turned leaves (spine side)
  const leftStack = 2 + 8 * (1 - readFrac);    // unread fore-edge block

  // Glyph-only buttons: main + follow controls merge into ONE
  // slim toolbar row in the 56pt bottom band, so there is no
  // room for visible labels — each label stays as the
  // accessibility label.
  const toolBtn = (glyph: string, label: string, onPress: () => void,
    active = false) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      hitSlop={hit44(Math.max(44, (layoutW - 24) / 6),
        Math.max(14, chromeGeo.toolbarRowH - 2))}
      onPressIn={control} onPress={chromeGuard(onPress)}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center',
        minHeight: Math.max(14, chromeGeo.toolbarRowH - 2),
        borderRadius: 999,
        backgroundColor: active ? '#FBF3DC' : 'transparent' }}>
      <Text style={{ fontSize: 16, lineHeight: 18,
        color: active ? BROWN : '#3A2E12', fontWeight: '700' }}>{glyph}</Text>
    </TouchableOpacity>
  );

  // Edge scrub track: inside the reserved bands, fore-edge (left).
  const scrubTop = chromeGeo.topBand + 24;
  const scrubH = Math.max(80, layoutH - chromeGeo.bottomBand - 24 - scrubTop);
  const scrubPage = scrub?.page ?? (isPrinted(pos) ? pos : 1);
  const scrubThumbY = edgeYForPage(scrubPage, scrubTop, scrubH) - scrubTop;
  const scrubSurah = SURAHS.filter((x) => x.page <= scrubPage).pop();
  const onScrubTouch = (e: any) => {
    if (sheet || animatingRef.current || chromeDraggingRef.current) return;
    scrubbingRef.current = true;
    scrubSuppressUntil.current = Date.now() + 600;
    controlPressAt.current = Date.now();
    resetBarsTimer();
    setScrub({ page: pageFromEdgeY(e.nativeEvent.pageY, scrubTop, scrubH) });
  };
  const onScrubEnd = () => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    scrubSuppressUntil.current = Date.now() + 500;
    suppressUntil.current = Date.now() + 500;
    const target = scrub?.page;
    setScrub(null);
    if (target && target !== pos) { fetchPage(target); commitPos(target); }
  };
  const onScrubCancel = () => {
    scrubbingRef.current = false;
    scrubSuppressUntil.current = Date.now() + 500;
    setScrub(null);
  };

  const edgeZone = (side: 'left' | 'right') => {
    const dir = side === 'left' ? 'next' : 'prev';
    const available = (dir === 'next' ? nextLeaf(pos) : prevLeaf(pos)) != null;
    return (
      <TouchableOpacity
        accessibilityLabel={(dir === 'next' ? 'Next page' : 'Previous page') +
          (barsVisible ? ''
            : ' — tap the centre or swipe from an edge to show page bars')}
        accessibilityState={{ disabled: !available }}
        onPressIn={control} activeOpacity={1}
        onPress={() => {
          if (Date.now() < suppressUntil.current) return;
          turn(dir);
        }}
        style={{ position: 'absolute', top: chromeGeo.topBand,
          bottom: chromeGeo.bottomBand, [side]: 0,
          width: 46, zIndex: 30,
          alignItems: side === 'left' ? 'flex-start' : 'flex-end',
          justifyContent: 'center' }}>
        {barsVisible && available && (
          // Chevron kept inside the 14pt side margin, off the ink.
          <View pointerEvents="none" style={{ width: 12, height: 36,
            marginHorizontal: 1, borderRadius: 6,
            backgroundColor: 'rgba(240,225,192,0.92)',
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 12,
              fontWeight: '800' }}>{side === 'left' ? '›' : '‹'}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const defaultTint = ['#FDF6E0', '#FFF9EA'].includes(tint.toUpperCase());
  return (
    <View style={{ flex: 1, backgroundColor: tint,
      ...(Platform.OS === 'web' && defaultTint ? {
        backgroundImage:
          'linear-gradient(160deg, #E9D9AE 0%, #DCC48E 55%, #CDB276 100%)',
      } as any : {}) }}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd} onTouchCancel={onTouchCancel}>
      {/* H8: insets outside the bands — chrome, page box and edge
          zones all live in this measured safe container. */}
      <SafeInsets>
      <View style={{ flex: 1, position: 'relative' }}
        onLayout={(e: any) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          if (Math.abs(w - layout.w) > 0.5 || Math.abs(h - layout.h) > 0.5)
            setLayout({ w, h });
        }}>
      {/* The book block: page leaf inset between its edge stacks. */}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0,
        right: 0, shadowColor: '#4A3408', shadowOpacity: 0.4,
        shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
        elevation: 10, backgroundColor: tint }}>
        {/* Revealed leaf underneath while turning. */}
        {flip && flip.target !== pos && (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0,
            left: 0, right: 0, bottom: 0 }}>
            <PageFace key={flip.target} {...faceProps(flip.target, false)} />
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
            <PageFace key={pos} {...faceProps(pos, true)} />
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
              {isPrinted(pos) ? `Page ${pos}` : 'Quran Tayiba'}
            </Text>
            <SpineGutter />
          </View>
        </Animated.View>
      </View>

      <EdgeStack side="left" thickness={leftStack}
        top={chromeGeo.topBand} bottom={chromeGeo.bottomBand} />
      <EdgeStack side="right" thickness={rightStack}
        top={chromeGeo.topBand} bottom={chromeGeo.bottomBand} />
      <BookmarkRibbon bookmarked={pageBookmarked} onPressIn={control}
        notchColor={pos === BACK_COVER_LEAF ? '#0E1830'
          : isPrinted(pos) ? tint : '#16233F'}
        onPress={togglePageBookmark} />
      {edgeZone('left')}
      {edgeZone('right')}

      {/* Edge scrub thumb: drag vertically along the fore-edge to
          scrub the whole Mushaf; tooltip (page · juz' · surah)
          follows the thumb, release seats the book there. The
          strip is 30pt wide inside the bands, so page-turn drag,
          edge taps (28–46pt) and the fixed page number are
          untouched. Printed pages only — not on end leaves. */}
      {isPrinted(pos) && (
        <View
          accessibilityRole="adjustable"
          accessibilityLabel={`Page scrubber. Page ${pos} of 604, juz ${juzForPage(pos)}. Drag to scrub, or adjust by ten pages`}
          accessibilityValue={{ min: 1, max: 604, now: scrubPage,
            text: `Page ${scrubPage} of 604` }}
          onAccessibilityAction={(e: any) => {
            const d = e.nativeEvent.actionName === 'increment' ? 10
              : e.nativeEvent.actionName === 'decrement' ? -10 : 0;
            if (!d) return;
            const target = Math.min(604, Math.max(1, pos + d));
            fetchPage(target); commitPos(target);
          }}
          onTouchStart={onScrubTouch} onTouchMove={onScrubTouch}
          onTouchEnd={onScrubEnd} onTouchCancel={onScrubCancel}
          style={{ position: 'absolute', left: 0, top: scrubTop,
            width: 30, height: scrubH, zIndex: 35 }}>
          <View pointerEvents="none" style={{ position: 'absolute',
            left: 14, top: 0, bottom: 0, width: 2, borderRadius: 1,
            backgroundColor: scrub
              ? 'rgba(110,85,24,0.55)' : 'rgba(110,85,24,0.22)' }} />
          <View pointerEvents="none" style={{ position: 'absolute',
            left: 3, top: Math.max(0, Math.min(scrubH - 44,
              scrubThumbY - 22)),
            width: 24, height: 44, borderRadius: 12,
            alignItems: 'center', justifyContent: 'center',
            backgroundColor: scrub ? BROWN : 'rgba(240,225,192,0.88)',
            borderWidth: 1, borderColor: GOLD,
            opacity: scrub ? 1 : 0.85,
            shadowColor: '#4A3408', shadowOpacity: 0.3, shadowRadius: 6,
            shadowOffset: { width: 0, height: 2 }, elevation: 5 }}>
            <Text style={{ color: scrub ? '#FFF' : PILL_TEXT,
              fontSize: 12, lineHeight: 14, fontWeight: '800' }}>⇕</Text>
            <Text numberOfLines={1} style={{ color: scrub ? '#FFF' : PILL_TEXT,
              fontSize: 9, lineHeight: 11, fontWeight: '800' }}>
              {scrubPage}</Text>
          </View>
          {scrub && (
            <View pointerEvents="none" style={{ position: 'absolute',
              left: 38, top: Math.max(0, Math.min(scrubH - 40,
                scrubThumbY - 20)),
              backgroundColor: 'rgba(58,46,18,0.94)', borderRadius: 12,
              paddingHorizontal: 12, paddingVertical: 8, minWidth: 150,
              shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10,
              shadowOffset: { width: 0, height: 3 }, elevation: 6 }}>
              <Text numberOfLines={1} style={{ color: '#FFF9EA',
                fontSize: 15, fontWeight: '800' }}>
                Page {scrub.page} · Juz’ {juzForPage(scrub.page)}</Text>
              <Text numberOfLines={1} style={{ color: '#E8C766',
                fontSize: 12, fontWeight: '700', marginTop: 1 }}>
                {scrubSurah ? surahDisplayName(scrubSurah.n) : ''}
                {' '}· release to open</Text>
            </View>
          )}
        </View>
      )}

      {/* Header pills: the ONE row in the reserved 44pt top
          band (pill top ~6, h ~32 at reference height):
          bookmark+Juz' left · play · grid · surah name right
          (surah pill capped), leaving the row's middle free
          for the khatmah/clock chip and the zoom pill, which
          share this row instead of taking a second one.
          Auto-hides only if enabled in Settings → Reading
          (off by default). Long-press drags the whole
          header bar to a remembered place (anchor insets are
          2pt tighter than the pills' — the wrapper's
          transparent drag border). box-none so touches in the
          free middle pass through to the chip/zoom pill/page;
          long-press on a pill still picks the bar up. */}
      <DraggableChrome {...chromeDragProps('header')}
        anchor={{ left: 12, top: chromeGeo.headerTop }}
        initialSize={{ w: Math.max(0, layoutW - 24),
          h: chromeGeo.headerWrapperH }}
        slideY={barsTopSlide}
        pointerEvents={barsVisible ? 'box-none' : 'none'}
        accessibilityLabel="Header bar"
        accessibilityHint="Long-press and drag to move the header bar"
        accessibilityElementsHidden={!barsVisible}
        importantForAccessibility={barsVisible ? 'auto' : 'no-hide-descendants'}
        style={{ width: Math.max(0, layoutW - 24),
          flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 40,
          opacity: barsAnim as any }}>
        <TouchableOpacity accessibilityLabel={`Juz ${juz}. Bookmark this page`}
          accessibilityHint="Long-press and drag to move the header bar"
          hitSlop={hit44(72, chromeGeo.headerPillH)}
          onPressIn={control}
onPress={chromeGuard(togglePageBookmark)}
          style={[pillStyle, { height: chromeGeo.headerPillH,
            minHeight: chromeGeo.headerPillH, paddingHorizontal: 10,
            flexShrink: 0, backgroundColor: pillBg }]}>
          <BookmarkIcon filled={pageBookmarked} size={11} />
          <Text numberOfLines={1}
            style={[pillText, { marginLeft: 4,
              fontSize: chromeGeo.headerFont }]}>Juz’ {juz}</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity accessibilityLabel={playing && !paused ? 'Pause recitation'
            : playing ? 'Resume recitation'
            : `Play ${reciteScope} recitation with follow-along highlight`}
          hitSlop={hit44(chromeGeo.headerPillH - 4, chromeGeo.headerPillH - 4)}
          onPressIn={control}
          onPress={chromeGuard(() => { if (playing) void togglePause();
            else startFollow(); })}
          style={[pillStyle, { width: chromeGeo.headerPillH - 4,
            height: chromeGeo.headerPillH - 4,
            minHeight: chromeGeo.headerPillH - 4,
            borderRadius: chromeGeo.headerPillH / 2,
            paddingHorizontal: 0, justifyContent: 'center',
            flexShrink: 0, backgroundColor: pillBg,
            opacity: isPrinted(pos) ? 1 : 0.45 }]}>
          <Text style={{ color: PILL_TEXT, fontSize: 14, fontWeight: '800' }}>
            {playing && !paused ? '❚❚' : '▶'}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Surah index"
          hitSlop={hit44(chromeGeo.headerPillH - 4, chromeGeo.headerPillH - 4)}
          onPressIn={control} onPress={chromeGuard(() => setIndexOpen(true))}
          style={[pillStyle, { width: chromeGeo.headerPillH - 4,
            height: chromeGeo.headerPillH - 4,
            minHeight: chromeGeo.headerPillH - 4,
            borderRadius: chromeGeo.headerPillH / 2,
            paddingHorizontal: 0, justifyContent: 'center',
            flexShrink: 0, backgroundColor: pillBg }]}>
          <GridIcon />
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel={`${surahDisplayName(surahN)} — open surah index`}
          hitSlop={hit44(78, chromeGeo.headerPillH)}
          onPressIn={control} onPress={chromeGuard(() => setIndexOpen(true))}
          style={[pillStyle, { height: chromeGeo.headerPillH,
            minHeight: chromeGeo.headerPillH, paddingHorizontal: 10,
            flexShrink: 1, minWidth: 0, maxWidth: 78,
            backgroundColor: pillBg }]}>
          <Text style={{ color: PILL_TEXT,
            fontSize: chromeGeo.headerFont, marginRight: 4 }}>‹</Text>
          <Text numberOfLines={1} ellipsizeMode="tail"
            style={[pillText, { fontSize: chromeGeo.headerFont,
              flexShrink: 1 }]}>
            {surahDisplayName(surahN)}</Text>
        </TouchableOpacity>
      </DraggableChrome>

      {/* Khatmah bar (video 2.8) + visible clock (2.10) as a
          compact chip sharing the ONE header row in the 44pt
          top band (pill top ~10, h ~24 at reference height,
          centred on the row), in the row's free middle between
          the Juz' pill and the zoom pill — no second row, so
          the page box starts at 44. Two tiny lines (Khatmah %,
          then wird/pages or the clock; full text in the
          accessibility label) over a progress fill behind the
          text. Its max width ends clear of the zoom pill
          (zoomRight + zoomW from the right edge) and grows on
          wider screens. Shrink-wrapped around the chip so
          touches elsewhere pass through; only the chip itself
          is touchable, for long-press drag to a remembered
          place (ordinary tap does nothing). Absent entirely
          when no khatmah is active and the clock is off. */}
      {(() => {
        const bar = isPrinted(pos) ? khatmahBar(s.khatmah) : null;
        if (!bar && !visibleClock) return null;
        const chipLeft = 94;
        const chipMaxW = Math.max(54, layoutW
          - (chromeGeo.zoomRight + chromeGeo.zoomW) - chipLeft - 8);
        const clockText = now.toLocaleTimeString([],
          { hour: 'numeric', minute: '2-digit' });
        return (
          <DraggableChrome {...chromeDragProps('khatmah')}
            anchor={{ left: chipLeft, top: chromeGeo.khatmahTop }}
            initialSize={{ w: chipMaxW, h: chromeGeo.khatmahWrapperH }}
            slideY={barsTopSlide} liftRadius={24}
            pointerEvents={barsVisible ? 'auto' : 'none'}
            accessible
            accessibilityLabel={`${bar
              ? `Khatmah ${Math.round(bar.pct)} percent, wird ${bar.wirdNumber}, pages ${bar.wirdFrom} to ${bar.wirdTo}. `
              : ''}${visibleClock ? 'Clock. ' : ''}Long-press and drag to move.`}
            accessibilityElementsHidden={!barsVisible}
            importantForAccessibility={barsVisible ? 'auto' : 'no-hide-descendants'}
            style={{ zIndex: 39, alignItems: 'center',
              maxWidth: chipMaxW,
              opacity: barsAnim as any }}>
            <View style={{ alignItems: 'center', justifyContent: 'center',
              height: chromeGeo.khatmahPillH, overflow: 'hidden',
              backgroundColor: pillBg, borderRadius: 999,
              paddingHorizontal: 6, maxWidth: '100%',
              shadowColor: '#4A3408', shadowOpacity: 0.18,
              shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
              elevation: 4 }}>
              {bar && (
                <View pointerEvents="none" style={{ position: 'absolute',
                  left: 0, top: 0, bottom: 0,
                  width: `${Math.min(100, bar.pct)}%`,
                  backgroundColor: 'rgba(110,85,24,0.28)' }} />
              )}
              {bar ? (<>
                <Text numberOfLines={1} ellipsizeMode="tail"
                  style={{ color: PILL_TEXT, textAlign: 'center',
                    fontSize: chromeGeo.khatmahFont - 1.5,
                    lineHeight: chromeGeo.khatmahFont - 0.5,
                    fontWeight: '800' }}>
                  Khatmah {Math.round(bar.pct)}%
                </Text>
                <Text numberOfLines={1} ellipsizeMode="tail"
                  style={{ color: PILL_TEXT, textAlign: 'center',
                    fontSize: chromeGeo.khatmahFont - 2,
                    lineHeight: chromeGeo.khatmahFont - 1,
                    fontWeight: '700' }}>
                  {visibleClock ? clockText
                    : `Wird ${bar.wirdNumber} · ${bar.wirdFrom}–${bar.wirdTo}`}
                </Text>
              </>) : (
                <Text numberOfLines={1} style={{ color: PILL_TEXT,
                  fontSize: chromeGeo.khatmahFont + 1,
                  fontWeight: '800' }}>
                  {clockText}
                </Text>
              )}
            </View>
          </DraggableChrome>
        );
      })()}

      {/* Foot page-number pill in the reserved 56pt bottom
          band (pill bottom ~4, h ~24 at reference height),
          alone in the extreme bottom corner — odd
          pages right, even pages left (book spread). ALWAYS
          visible (Mohammed 2026-12-15): no barsAnim opacity/slide
          and no accessibility hiding tied to barsVisible, so it
          never fades with the auto-hiding chrome around it.
          Long-press drags it anywhere; the remembered location then
          wins on every page (parity corner is only the default
          until first moved). Ordinary tap does nothing. */}
      <DraggableChrome {...chromeDragProps('pageNumber')}
        anchor={{ right: 6, bottom: chromeGeo.footerBottom }}
        defaultAnchor={(isPrinted(pos) ? pos % 2 === 1
            : pos !== BACK_COVER_LEAF)
          ? { right: 6, bottom: chromeGeo.footerBottom }
          : { left: 6, bottom: chromeGeo.footerBottom }}
        initialSize={{ w: 84, h: chromeGeo.footerWrapperH }}
        pointerEvents="auto"
        accessible
        accessibilityLabel={`Page ${pagePillLabel}. Long-press and drag to move the page number.`}
        style={{ zIndex: 40 }}>
        <View style={[pillStyle, { height: chromeGeo.footerPillH,
          minHeight: chromeGeo.footerPillH, paddingHorizontal: 9,
          gap: 6, backgroundColor: pillBg }]}>
          <Diamond size={5} filled={false} />
          <View style={{ borderWidth: 1.4, borderColor: GOLD, borderRadius: 10,
            paddingHorizontal: 7, paddingVertical: 0 }}>
            <Text style={[pillText,
              { fontSize: chromeGeo.footerFont }]}>{pagePillLabel}</Text>
          </View>
          <Diamond size={5} filled={false} />
        </View>
      </DraggableChrome>

      {/* Hizb info: separate from the page number, centred in the
          footer row by default, ordinary auto-hiding chrome.
          Shrink-wrapped: only the pill itself is touchable, for
          long-press drag to a remembered place (tap does nothing). */}
      {hizbPillLabel && (
        <DraggableChrome {...chromeDragProps('hizb')}
          anchor={{ centerX: true, bottom: chromeGeo.footerBottom }}
          initialSize={{ w: 180, h: chromeGeo.footerWrapperH }}
          slideY={barsBottomSlide}
          pointerEvents={barsVisible ? 'auto' : 'none'}
          accessible
          accessibilityLabel={`${hizbPillLabel}. Long-press and drag to move.`}
          accessibilityElementsHidden={!barsVisible}
          importantForAccessibility={barsVisible ? 'auto' : 'no-hide-descendants'}
          style={{ zIndex: 40, opacity: barsAnim as any }}>
          <View style={[pillStyle, { height: chromeGeo.footerPillH,
            minHeight: chromeGeo.footerPillH, paddingHorizontal: 9,
            backgroundColor: pillBg }]}>
            <Text numberOfLines={1} style={[pillText,
              { fontSize: chromeGeo.footerFont - 1 }]}>{hizbPillLabel}</Text>
          </View>
        </DraggableChrome>
      )}

      {/* Exit: tabs are hidden in the reader, so a labelled Home/Tabs
          pill sits opposite the foot page pill — as an auto-hiding
          band bar like the others (centre tap / edge swipe
          brings it back). Long-press drags it to a remembered
          place, which then wins over the parity corner. */}
      <DraggableChrome {...chromeDragProps('exit')}
        anchor={{ left: 14, bottom: chromeGeo.footerBottom }}
        defaultAnchor={(isPrinted(pos) ? pos % 2 === 1
            : pos !== BACK_COVER_LEAF)
          ? { left: 14, bottom: chromeGeo.footerBottom }
          : { right: 14, bottom: chromeGeo.footerBottom }}
        initialSize={{ w: 88, h: chromeGeo.footerWrapperH }}
        slideY={barsBottomSlide}
        pointerEvents={barsVisible ? 'auto' : 'none'}
        accessibilityElementsHidden={!barsVisible}
        importantForAccessibility={barsVisible ? 'auto' : 'no-hide-descendants'}
        style={{ zIndex: 40, opacity: barsAnim as any }}>
        <TouchableOpacity
          accessibilityLabel="Exit reader — back to tabs and Home. Long-press and drag to move."
          hitSlop={hit44(72, chromeGeo.footerPillH)}
          onPressIn={control}
          onPress={chromeGuard(() => go('Tools'))}
          style={[pillStyle, { height: chromeGeo.footerPillH,
            minHeight: chromeGeo.footerPillH, paddingHorizontal: 12, gap: 8,
            backgroundColor: pillBg }]}>
          <Text style={{ color: PILL_TEXT, fontSize: 13, fontWeight: '800' }}>⌂</Text>
          <Text style={[pillText,
            { fontSize: chromeGeo.footerFont - 1 }]}>Tabs</Text>
        </TouchableOpacity>
      </DraggableChrome>

      {/* Toolbar inside the 56pt bottom band, above the footer
          row: main + follow-along controls merged into ONE
          glyph-only row (bar bottom ~32, h ~20 at reference
          height, ends ~52 of the 56 band and never reaches
          the page box; labels stay as accessibility labels).
          No second toolbar row and no spacer/caption row —
          the zoom pill shares the header row in the top band.
          Shown/hidden together with the bars; long-press drags
          the whole row to a remembered place. */}
      {chrome && (
        <DraggableChrome {...chromeDragProps('toolbar')}
          anchor={{ left: 12, bottom: chromeGeo.toolbarBottom }}
          initialSize={{ w: Math.max(0, layoutW - 24),
            h: chromeGeo.toolbarWrapperH }}
          slideY={barsBottomSlide} liftRadius={24}
          pointerEvents={barsVisible ? 'auto' : 'none'}
          accessibilityLabel="Reader toolbar"
          accessibilityHint="Long-press and drag to move the toolbar"
          accessibilityElementsHidden={!barsVisible}
          importantForAccessibility={barsVisible ? 'auto' : 'no-hide-descendants'}
          style={{ width: Math.max(0, layoutW - 24), zIndex: 45,
            opacity: barsAnim as any }}>
          <View style={{ flexDirection: 'row', alignItems: 'center',
            height: chromeGeo.toolbarRowH,
            backgroundColor: 'rgba(253,246,224,0.94)',
            borderRadius: 999, paddingHorizontal: 6, gap: 4, shadowColor: '#000',
            shadowOpacity: 0.16, shadowRadius: 18,
            shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
            {toolBtn(playing && !paused ? '⏸' : '▶',
              playing && !paused ? 'Pause' : 'Play',
              () => { if (playing) void togglePause();
                else startFollow(); },
              !!playing && !paused)}
            {toolBtn('A+', fontZoom.label, cycleFontZoom,
              fontZoom.pct !== 100)}
            {toolBtn(pageBookmarked ? '★' : '☆', 'Bookmark',
              togglePageBookmark, pageBookmarked)}
            {toolBtn('◉', 'Explore Mode', () => setExplore(true),
              explore)}
            {toolBtn('⌕', 'Search', () => go('Search'))}
            {toolBtn('⋯', 'More reader actions',
              () => setMoreOpen(true), moreOpen)}
          </View>
        </DraggableChrome>
      )}

      {moreOpen && (
        <View style={{ position: 'absolute', left: 12, right: 12,
          bottom: chromeGeo.bottomBand + 12, zIndex: 66,
          backgroundColor: 'rgba(255,251,238,0.98)', borderRadius: 24,
          padding: 16, shadowColor: '#000', shadowOpacity: 0.22,
          shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
          elevation: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center',
            marginBottom: 8 }}>
            <Text style={{ flex: 1, fontSize: 16, fontWeight: '800',
              color: '#3A2E12' }}>Reader actions</Text>
            <TouchableOpacity accessibilityLabel="Close reader actions"
              onPress={() => setMoreOpen(false)}
              style={{ width: 44, height: 44, alignItems: 'center',
                justifyContent: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '800',
                color: PILL_TEXT }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {([
              ['⌂', 'Tools', () => { setMoreOpen(false); go('Tools'); }, false],
              ['⇄', 'Cover', () => { setMoreOpen(false); go('Cover'); }, false],
              ['⚙', 'Settings', () => { setMoreOpen(false); go('ReadingSettings'); }, false],
              ['⇪', 'Share', () => Share.share({
                message: `${surahDisplayName(surahN)} · Mushaf page ${isPrinted(pos) ? pos : storedPage} — Quran Tayiba`,
              }).catch(() => {}), false],
              ['⇄', reciteScope === 'page' ? 'Scope: Page' : 'Scope: Surah',
                () => setPref('recitationScope',
                  reciteScope === 'page' ? 'surah' : 'page'),
                reciteScope === 'surah'],
              ['⏮', 'Prev ayah', () => stepAyah(-1), false],
              [playing && !paused ? '⏸' : '▶',
                playing ? (paused ? 'Resume' : 'Pause') : 'Follow',
                () => { if (playing) void togglePause();
                  else startFollow(); }, !!playing && !paused],
              ['⏭', 'Next ayah', () => stepAyah(1), false],
              ['◔', `Speed ${reciteSpeed}×`, cycleSpeed, reciteSpeed !== 1],
              ['↺', `Repeat ${reciteRepeat}×`,
                () => setPref('recitationRepeat', nextRepeat(reciteRepeat)),
                reciteRepeat !== 1],
              ['■', 'Stop', () => { void stopAudio(); }, false],
            ] as [string, string, () => void, boolean][]).map(
              ([glyph, label, onPress, active]) => (
              <TouchableOpacity key={label} accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPressIn={control} onPress={chromeGuard(onPress)}
                style={{ width: '22%', flexGrow: 1, minHeight: 60,
                  alignItems: 'center', justifyContent: 'center', gap: 4,
                  borderRadius: 16, paddingVertical: 8, paddingHorizontal: 4,
                  backgroundColor: active ? '#F3E2AC' : 'rgba(240,225,192,0.55)' }}>
                <Text style={{ fontSize: 18, fontWeight: '800',
                  color: active ? BROWN : '#3A2E12' }}>{glyph}</Text>
                <Text numberOfLines={2} style={{ fontSize: 11,
                  lineHeight: 13, fontWeight: '700', textAlign: 'center',
                  color: '#3A2E12' }}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {explore && isPrinted(pos) && (
        <ExploreOverlay page={pos} surahN={surahN} juz={juz}
          playing={playing != null} paused={paused}
          bookmarked={pageBookmarked}
          onClose={() => setExplore(false)}
          onPlayFromPage={() => {
            if (playing) void togglePause(); else startFollow();
          }}
          onOpenIndex={(tab) => { setExplore(false);
            setIndexTab(tab ?? 'surahs'); setIndexOpen(true); }}
          onToggleBookmark={togglePageBookmark}
          onCommitPage={(target) => { fetchPage(target); commitPos(target); }} />
      )}
      {indexOpen && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 58, backgroundColor: 'rgba(26,21,8,0.35)',
          paddingTop: 34 }}>
          <View style={{ flex: 1, borderTopLeftRadius: 24,
            borderTopRightRadius: 24, overflow: 'hidden' }}>
            <IndexPanel key={indexTab} initialTab={indexTab}
              currentPage={isPrinted(pos) ? pos : storedPage}
              currentSurah={surahN}
              onClose={() => setIndexOpen(false)}
              onChangeCopy={() => { setIndexOpen(false); go('Cover'); }}
              onOpenPage={(target) => {
                setIndexOpen(false); fetchPage(target);
                commitPos(target);
              }} />
          </View>
        </View>
      )}
      {toast && (
        <View pointerEvents="none" accessibilityLiveRegion="polite"
          style={{ position: 'absolute', left: 0, right: 0,
            bottom: chromeGeo.bottomBand + 18, zIndex: 70,
            alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(58,46,18,0.95)',
            borderRadius: 999, paddingHorizontal: 20,
            paddingVertical: 11, flexDirection: 'row',
            alignItems: 'center', gap: 8, shadowColor: '#000',
            shadowOpacity: 0.3, shadowRadius: 10,
            shadowOffset: { width: 0, height: 3 }, elevation: 8 }}>
            <BookmarkIcon filled={toast === 'Page bookmarked'} size={11} />
            <Text style={{ color: '#FFF9EA', fontSize: 14.5,
              fontWeight: '800' }}>{toast}</Text>
          </View>
        </View>
      )}
      {sheet && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 60 }}>
          <AyahSheet ayah={sheet.ayah}
            playing={playing === sheet.ayah.number && !paused}
            onClose={() => setSheet(null)}
            onSearch={() => { setSheet(null); go('Search'); }}
            onPlay={() => playAyah(sheet.ayah.number)} />
        </View>
      )}
      </View>
      </SafeInsets>
    </View>
  );
}

/** Ayah menu sheet: play · tafsir · i'rab study · translation · copy ·
 *  share · bookmark · mark. The study panel keeps fetched tafsir and
 *  the i'rab grammar table on the same sheet/page. */
function AyahSheet({ ayah, playing, onClose, onPlay, onSearch }: {
  ayah: PageAyah; playing: boolean; onClose: () => void; onPlay: () => void;
  onSearch: () => void;
}) {
  const { s, update } = useApp();
  const ref = `${ayah.surah.number}:${ayah.numberInSurah}`;
  const bookmarkKey = `ayah:${ref}`;
  const bookmarked = s.bookmarks.includes(bookmarkKey);
  const marked = !!s.marks[ref];
  // H2: Show translation / Word by word actually apply — the sheet
  // opens with that panel already showing (word-by-word i'rab wins
  // if both are on). Both off: sheet opens with actions only.
  const initialPanel = s.prefs.wordByWord ? 'study'
    : s.prefs.showTranslation ? 'translation' : null;
  const [panel, setPanel] =
    useState<'translation' | 'tafsir' | 'study' | 'note' | null>(initialPanel);
  const [panelText, setPanelText] = useState(
    initialPanel ? 'Loading…' : '');
  useEffect(() => {
    if (!initialPanel) return;
    let live = true;
    fetchAyahText(ayah.number, initialPanel === 'translation'
      ? String(s.prefs.translationId || 'en.sahih')
      : String(s.prefs.tafsirId || 'ar.muyassar'))
      .then((v) => { if (live) setPanelText(v); })
      .catch(() => {
        if (live) setPanelText(
          'Could not load — check connection and try again.');
      });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [note, setNote] = useState('');
  const [draftNote, setDraftNote] = useState(s.notes?.[ref] ?? '');

  const openPanel = (kind: 'translation' | 'tafsir' | 'study') => {
    if (panel === kind) { setPanel(null); return; }
    setPanel(kind);
    setPanelText('Loading…');
    // Study panel fetches the same tafsir as the Tafsir action and
    // shows it above the i'rab table — one sheet, no navigation.
    fetchAyahText(ayah.number, kind === 'translation'
      ? String(s.prefs.translationId || 'en.sahih')
      : String(s.prefs.tafsirId || 'ar.muyassar'))
      .then(setPanelText)
      .catch(() => setPanelText('Could not load — check connection and try again.'));
  };
  const irab = irabWords(ayah.surah.number, ayah.numberInSurah, ayah.text);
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
      style={{ width: '20%', alignItems: 'center', paddingVertical: 10,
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
        paddingBottom: 34, shadowColor: '#000', shadowOpacity: 0.2,
        shadowRadius: 24, shadowOffset: { width: 0, height: -6 }, elevation: 12 }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3,
          backgroundColor: '#E3D5AE', marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, fontSize: 17, fontWeight: '800', color: INK }}>
            {surahDisplayName(ayah.surah.number)} · {ref}
          </Text>
          <TouchableOpacity accessibilityLabel="Close" onPress={onClose}
            hitSlop={hit44(36, 36)}
            style={{ width: 36, height: 36, borderRadius: 18,
              backgroundColor: PILL_BG, alignItems: 'center',
              justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 16, fontWeight: '800' }}>✕</Text>
          </TouchableOpacity>
        </View>
        <Text numberOfLines={3} style={{ fontFamily: QURAN_FONT, fontSize: 23,
          lineHeight: 42, color: INK, writingDirection: 'rtl',
          textAlign: 'right', marginTop: 6 }}>
          {ayah.text} ۝{arabicIndic(ayah.numberInSurah)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
          {action(playing ? '⏸' : '▶', playing ? 'Pause' : 'Play', onPlay, playing)}
          {action('▤', 'Tafsir', () => openPanel('tafsir'), panel === 'tafsir')}
          {action('§', "I'rab", () => openPanel('study'), panel === 'study')}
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
          {action('✎', s.notes?.[ref] ? 'Note ●' : 'Note',
            () => { setDraftNote(s.notes?.[ref] ?? '');
              setPanel(panel === 'note' ? null : 'note'); },
            panel === 'note' || !!s.notes?.[ref])}
          {action('⌕', 'Search', onSearch)}
        </View>
        {!!note && <Text style={{ color: BROWN, fontWeight: '700',
          textAlign: 'center' }}>{note}</Text>}
        {panel === 'note' && (
          <View style={{ marginTop: 10, backgroundColor: PAGE_CREAM,
            borderRadius: 16, padding: 14 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: BROWN,
              letterSpacing: 0.6 }}>NOTE · {ref} · ON THIS DEVICE</Text>
            <TextInput value={draftNote} onChangeText={setDraftNote}
              multiline autoFocus placeholder="Write a note on this verse…"
              placeholderTextColor="#B4A276"
              accessibilityLabel={`Note on ayah ${ref}`}
              style={{ backgroundColor: '#FFFFFF', borderRadius: 12,
                borderWidth: 1, borderColor: '#E3D0A0', padding: 12,
                minHeight: 76, color: INK, fontSize: 15, marginTop: 10,
                textAlignVertical: 'top' }} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12,
              flexWrap: 'wrap' }}>
              <TouchableOpacity accessibilityLabel="Save note"
                onPress={() => {
                  const notes = { ...s.notes };
                  if (draftNote.trim()) notes[ref] = draftNote.trim();
                  else delete notes[ref];
                  update({ notes }); setNote('Note saved.');
                  setPanel(null);
                }}
                style={{ backgroundColor: BROWN, borderRadius: 999,
                  paddingHorizontal: 20, minHeight: 44,
                  justifyContent: 'center' }}>
                <Text style={{ color: '#FFF', fontWeight: '800',
                  fontSize: 14.5 }}>Save note</Text>
              </TouchableOpacity>
              {!!s.notes?.[ref] && (
                <TouchableOpacity accessibilityLabel="Delete note"
                  onPress={() => {
                    const notes = { ...s.notes }; delete notes[ref];
                    update({ notes }); setDraftNote('');
                    setNote('Note deleted.'); setPanel(null);
                  }}
                  style={{ paddingHorizontal: 14, minHeight: 44,
                    justifyContent: 'center' }}>
                  <Text style={{ color: '#9B2C2C', fontWeight: '800',
                    fontSize: 14.5 }}>Delete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        {panel && panel !== 'note' && (
          <ScrollView style={{ maxHeight: panel === 'study' ? 340 : 190,
            marginTop: 10,
            backgroundColor: PAGE_CREAM, borderRadius: 16, padding: 14 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: BROWN,
              letterSpacing: 0.6 }}>
              {panel === 'translation'
                ? `TRANSLATION · ${(TAYIBA_TRANSLATIONS.find((t) => t.id === s.prefs.translationId)?.author ?? 'Saheeh International').toUpperCase()} (ALQURAN CLOUD)`
                : `TAFSIR · ${(TAYIBA_TAFSIRS.find((t) => t.id === s.prefs.tafsirId)?.name ?? 'Al-Muyassar').toUpperCase()} (ALQURAN CLOUD)`}
            </Text>
            <Text style={panel !== 'translation'
              ? { fontFamily: QURAN_FONT, fontSize: 20, lineHeight: 36,
                  color: INK, writingDirection: 'rtl', textAlign: 'right',
                  marginTop: 6 }
              : { fontSize: 15, lineHeight: 22, color: '#33302A', marginTop: 6 }}>
              {panelText}
            </Text>
            {panel === 'study' && (
              <View style={{ marginTop: 14, borderTopWidth: 1,
                borderTopColor: '#E3D5AE', paddingTop: 12 }}>
                <Text style={{ fontSize: 11, fontWeight: '800',
                  color: BROWN, letterSpacing: 0.6 }}>
                  {irab.sample
                    ? "I'RAB · GRAMMAR — ORIGINAL WORKED SAMPLE (1:1)"
                    : "I'RAB · GRAMMAR — LICENSED DATASET NEEDED"}
                </Text>
                <Text style={{ fontSize: 12.5, lineHeight: 18,
                  color: '#6E5518', marginTop: 4 }}>
                  {irab.sample
                    ? 'A worked example in our own words, showing how each word is analysed. The full per-ayah analysis arrives with a licensed i’rab dataset.'
                    : 'Word-by-word analysis for this ayah needs a licensed i’rab dataset, which is not bundled yet — so no analysis is invented here. The words are laid out ready for it.'}
                </Text>
                {irab.words.map((w, i) => (
                  <View key={i} style={{ flexDirection: 'row',
                    alignItems: 'flex-start', marginTop: 8,
                    backgroundColor: 'rgba(255,255,255,0.65)',
                    borderRadius: 12, padding: 10 }}>
                    <Text style={{ fontFamily: QURAN_FONT, fontSize: 21,
                      lineHeight: 34, color: INK, minWidth: 92,
                      writingDirection: 'rtl', textAlign: 'right' }}>
                      {w.word}
                    </Text>
                    <Text style={{ flex: 1, fontSize: 13, lineHeight: 19,
                      color: w.analysis ? '#33302A' : '#9A8655',
                      marginLeft: 12 }}>
                      {w.analysis ??
                        'Part of speech · case ending · role in the sentence · root — awaiting licensed dataset.'}
                    </Text>
                  </View>
                ))}
                <Text style={{ fontSize: 11, fontWeight: '800',
                  color: BROWN, letterSpacing: 0.6, marginTop: 14 }}>
                  HOW TO READ I'RAB
                </Text>
                {IRAB_GUIDE.map((line) => (
                  <Text key={line} style={{ fontSize: 13, lineHeight: 19,
                    color: '#33302A', marginTop: 3 }}>· {line}</Text>
                ))}
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

/**
 * Quran cover (C1, Mohammed 2026-12-15): selecting the Quran tab
 * lands on the selected copy's closed cover FULL-SCREEN,
 * edge-to-edge — no carousel, no cream chrome around it. Tapping
 * the cover (or Continue) swings it open on the right spine (RTL)
 * over the title leaf, then the reader turns to Al-Fatihah / the
 * saved page. The copies carousel (Video 1, 98-128s) lives behind
 * the explicit Copies affordance as an overlay; Start lands on
 * page 1 without erasing the saved position (route startPage).
 * Affordances sit inside the safe area (H8) over the artwork.
 */
export function Cover() {
  const { s, update, go, t } = useApp();
  const { width, height } = useWindowDimensions();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [showCopies, setShowCopies] = useState(false);
  const current = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const savedPage = s.mushafPositions?.[current.id] || 1;
  const openAnim = useRef(new Animated.Value(0)).current;
  const opening = MUSHAFS.find((m) => m.id === openingId);

  const startOpen = useCallback((editionId: string,
    mode: 'continue' | 'start' | 'open') => {
    if (openingId) return;
    const ed = MUSHAFS.find((m) => m.id === editionId) ?? MUSHAFS[0];
    const page = s.mushafPositions?.[ed.id] || 1;
    update({ editionId: ed.id,
      lastRead: mode === 'start'
        ? 'Al-Fatihah · page 1'
        : `${surahDisplayName(SURAHS.filter((x) => x.page <= page)
            .pop()?.n ?? 1)} · page ${page}` });
    setOpeningId(ed.id);
    openAnim.setValue(0);
    Animated.timing(openAnim, {
      toValue: 1, duration: 1080, easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      setOpeningId(null);
      if (finished) go('Quran', { fromCover: true,
        ...(mode === 'start' ? { startPage: 1 } : {}) });
    });
  }, [openingId, openAnim, go, update, s.mushafPositions]);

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

  const coverBtn = (label: string, onPress: () => void,
    primary = false) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      onPress={onPress} activeOpacity={0.88}
      style={{ minHeight: 48, borderRadius: 999,
        paddingHorizontal: 20, alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: primary ? '#E8C766' : 'rgba(8,14,30,0.66)',
        borderWidth: 1,
        borderColor: primary ? '#E8C766' : 'rgba(232,199,102,0.55)' }}>
      <Text numberOfLines={1} style={{
        color: primary ? '#231A05' : '#E8C766',
        fontSize: 15, fontWeight: '800' }}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flex: 1, backgroundColor: '#0C1626',
      overflow: 'hidden' }}>
      {/* C1: the selected copy's cover, edge-to-edge. Tap to open. */}
      <TouchableOpacity
        accessibilityLabel={`Closed Mushaf cover, ${current.name}. ` +
          `Tap to open at page ${savedPage}`}
        activeOpacity={0.97}
        onPress={() => startOpen(current.id, 'continue')}
        style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0 }}>
        <CoverArtwork width={width} height={height} />
      </TouchableOpacity>
      {/* Affordances inside the safe area, over the artwork.
          box-none so taps elsewhere still open the cover. */}
      <SafeInsets pointerEvents="box-none">
        <View pointerEvents="box-none"
          style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10,
            paddingBottom: 18, justifyContent: 'space-between' }}>
          <View pointerEvents="box-none"
            style={{ flexDirection: 'row', alignItems: 'center',
              justifyContent: 'space-between' }}>
            {coverBtn('⌂ Tabs', () => go('Dashboard'))}
            <LanguagePill onDark />
          </View>
          <View pointerEvents="box-none" style={{ alignItems: 'center' }}>
            <View pointerEvents="none" style={{
              borderRadius: 999, borderWidth: 1,
              borderColor: 'rgba(232,199,102,0.45)',
              backgroundColor: 'rgba(8,14,30,0.62)',
              paddingHorizontal: 16, paddingVertical: 8,
              marginBottom: 12, maxWidth: '100%' }}>
              <Text numberOfLines={1} style={{ color: '#E8C766',
                fontSize: 13.5, fontWeight: '700', textAlign: 'center' }}>
                {current.name} · page {savedPage} of 604 — tap cover to open
              </Text>
            </View>
            <View pointerEvents="box-none"
              style={{ flexDirection: 'row', flexWrap: 'wrap',
                justifyContent: 'center', gap: 10 }}>
              {coverBtn(t('Open the Mushaf'),
                () => startOpen(current.id, 'continue'), true)}
              {coverBtn('Start · Al-Fatihah',
                () => startOpen(current.id, 'start'))}
              {coverBtn(`▤ ${t('Copies')}`, () => setShowCopies(true))}
            </View>
          </View>
        </View>
      </SafeInsets>
      {/* Copies carousel behind its explicit affordance. */}
      {showCopies && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 40, backgroundColor: '#0C1626' }}>
          <CopiesCarousel onOpenCopy={(id, mode) => {
            setShowCopies(false); startOpen(id, mode);
          }} />
          <SafeInsets pointerEvents="box-none">
            <View pointerEvents="box-none"
              style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10,
                alignItems: 'flex-start' }}>
              {coverBtn('✕ Cover', () => setShowCopies(false))}
            </View>
          </SafeInsets>
        </View>
      )}
      {opening && (
        <View accessibilityLabel="Opening the Mushaf"
          style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, zIndex: 50, backgroundColor: '#131F38' }}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, overflow: 'hidden' }}>
            <TitleLeafFace editionName={opening.name}
              riwayah={opening.riwayah} />
            <Animated.View pointerEvents="none" style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              opacity: titleShadow,
              ...(Platform.OS === 'web' ? {
                backgroundImage:
                  'linear-gradient(to right, rgba(74,52,8,0.55), rgba(74,52,8,0) 50%)',
              } as any : { backgroundColor: 'rgba(74,52,8,0.35)' }) }} />
          </View>
          <Animated.View style={{ position: 'absolute', top: 0, left: 0,
            width, height, transformOrigin: '100% 50%',
            transform: [
              { perspective: 1500 },
              { rotateY: coverRotateY },
              { skewY: coverSkewY },
            ] } as any}>
            <View style={{ flex: 1, backfaceVisibility: 'hidden' }}>
              <CoverArtwork width={width} height={height} />
              <Animated.View pointerEvents="none" style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                opacity: coverShadow,
                ...(Platform.OS === 'web' ? {
                  backgroundImage:
                    'linear-gradient(to left, rgba(10,16,32,0.65), rgba(255,255,255,0.14) 70%, rgba(10,16,32,0.3) 100%)',
                } as any : { backgroundColor: 'rgba(10,16,32,0.4)' }) }} />
            </View>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
              bottom: 0, backgroundColor: '#0C1626', overflow: 'hidden',
              backfaceVisibility: 'hidden', alignItems: 'center',
              justifyContent: 'center',
              transform: [{ perspective: 1500 },
                { rotateY: '180deg' }] }}>
              <PhotorealCover fill width={width} height={height}
                variant="endpaper" />
              <View style={{ position: 'absolute', top: 12, left: 12,
                right: 12, bottom: 12, borderWidth: 1.6,
                borderColor: '#C29A3B', borderRadius: 4 }} />
              <View style={{ position: 'absolute', top: 20, left: 20,
                right: 20, bottom: 20, borderWidth: 1,
                borderColor: '#8A6D2F', borderRadius: 3 }} />
              <Diamond size={16} filled={false} />
              <Text style={{ fontFamily: QURAN_FONT, color: '#E8C766',
                fontSize: 26, lineHeight: 44, writingDirection: 'rtl',
                marginTop: 14, textShadowColor: 'rgba(0,0,0,0.8)',
                textShadowRadius: 8, textShadowOffset: { width: 0,
                  height: 2 } }}>مصحف التلاوة</Text>
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

/**
 * Surah Index route: the same four-tab Index as the reader sheet
 * (Surah List · Parts · Notes · Bookmarks, Video 1 34-98s), full
 * screen for doors that navigate here.
 */
export function SurahIndex() {
  const { s, update, go, back, canGoBack } = useApp();
  const page = s.mushafPositions?.[s.editionId] || 1;
  const surahN = SURAHS.filter((x) => x.page <= page).pop()?.n ?? 1;
  return (
    <View style={{ flex: 1, backgroundColor: PAGE_CREAM,
      paddingBottom: TAB_BAR_CLEARANCE }}>
      <IndexPanel currentPage={page} currentSurah={surahN}
        onClose={() => (canGoBack ? back() : go('Quran'))}
        onChangeCopy={() => go('Cover')}
        onOpenPage={(target) => {
          update({
            mushafPositions: { ...s.mushafPositions,
              [s.editionId]: target },
            lastRead: `${surahDisplayName(
              SURAHS.filter((x) => x.page <= target).pop()?.n ?? 1)}` +
              ` · page ${target}`,
          });
          go('Quran');
        }} />
    </View>
  );
}
