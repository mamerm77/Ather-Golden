import React from 'react';
import { Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../store/AppContext';
// Photorealistic navy-leather / gilt-medallion Mushaf cover (1152×2048),
// generated for Quran Tayiba. One source image drives every cover surface:
// front cover, mirrored back cover, darkened endpaper and copy thumbnails.
import { COVER_TALL_URI, COVER_URI } from './coverData';

/** Both covers Mohammed approved (2026-12-15): keep both, reader picks. */
export const COVER_EDITIONS = [
  { id: 'classic', name: 'Navy Classic', detail: 'Original navy leather, gold medallion' },
  { id: 'tall', name: 'Navy Tall Full Frame', detail: 'Complete gilt frame, made for tall phones' },
] as const;
export type CoverEdition = (typeof COVER_EDITIONS)[number]['id'];
export const coverImageFor = (edition?: string) => ({
  uri: edition === 'tall' ? COVER_TALL_URI : COVER_URI,
});
export const COVER_IMAGE = coverImageFor('classic');

export type CoverVariant = 'front' | 'back' | 'endpaper' | 'thumb';

/**
 * The physical cover, alive rather than flat: the photograph carries the
 * leather grain and gilt tooling, and layered light does the rest — a
 * diagonal leather sheen, a spine shadow + hinge groove down the bound
 * (right, RTL) edge, the cream fore-edge page block peeking at the left,
 * top/bottom edge shading and a soft drop shadow when it sits on a shelf.
 *
 * Variants derive from the same photograph so the book is one object:
 *  - front:    as photographed.
 *  - back:     mirrored (scaleX -1) and darkened — the closing cover.
 *  - endpaper: zoom-cropped, blurred and darkened navy — inside covers /
 *              title leaf ground, texture without competing ornament.
 *  - thumb:    shelf copy; same light, scaled down, optional label pill.
 */
export function PhotorealCover({ width, height, variant = 'front', radius,
  label, fill = false, edition }: {
  width?: number;
  height?: number;
  variant?: CoverVariant;
  radius?: number;
  label?: string;
  /** Explicit edition (picker previews); default = persisted choice. */
  edition?: CoverEdition;
  /** Fill the parent (absolute inset 0) instead of a fixed box. */
  fill?: boolean;
}) {
  const { s } = useApp();
  const image = coverImageFor(edition ?? String(s.prefs.coverEdition || 'classic'));
  const w = width ?? 420;
  const h = height ?? w * 1.42;
  const r = radius ?? (fill || height != null ? 0 : 8);
  const spineW = Math.max(14, Math.min(44, w * 0.1));
  const edgeW = Math.max(3, Math.min(7, w * 0.016));
  const web = Platform.OS === 'web';
  const gradient = (css: string, fallback: string) =>
    (web ? { backgroundImage: css } : { backgroundColor: fallback }) as any;

  const imageTransform =
    variant === 'back' ? [{ scaleX: -1 }]
    : variant === 'endpaper'
      ? [{ scale: 1.55 }, { translateY: -h * 0.045 }]
      : undefined;

  return (
    <View pointerEvents="none" style={[
      fill
        ? { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }
        : { width: w, height: h },
      {
        borderRadius: r,
        backgroundColor: '#0C1626',
        // Drop shadow only when the book sits on something (shelf / leaf);
        // a full-bleed closed cover casts onto nothing.
        shadowColor: '#000',
        shadowOpacity: fill || height != null ? 0 : 0.42,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
        elevation: fill || height != null ? 0 : 12,
      },
    ]}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
        bottom: 0, borderRadius: r, overflow: 'hidden' }}>
        <Image source={image} resizeMode="cover" accessible={false}
          blurRadius={variant === 'endpaper' ? 3 : 0}
          style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, width: '100%', height: '100%',
            transform: imageTransform }} />

        {/* Variant grading: back cover darker, endpaper deep navy. */}
        {variant === 'back' && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, backgroundColor: 'rgba(4,8,20,0.44)' }} />
        )}
        {variant === 'endpaper' && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
            bottom: 0, backgroundColor: 'rgba(7,13,30,0.62)' }} />
        )}

        {/* Leather sheen: one broad diagonal light fall + a narrower
            gilt glint, as if window light rakes across the tooling. */}
        <View style={[{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0 },
          gradient(
            'linear-gradient(112deg, rgba(255,255,255,0) 26%, '
            + 'rgba(255,236,190,0.15) 44%, rgba(255,255,255,0.05) 53%, '
            + 'rgba(255,255,255,0) 70%)',
            'rgba(255,240,200,0.04)')]} />
        {!web && (
          <>
            <View style={{ position: 'absolute', top: -h * 0.3,
              left: w * 0.16, width: w * 0.5, height: h * 1.6,
              backgroundColor: 'rgba(255,240,200,0.07)',
              transform: [{ rotate: '18deg' }] }} />
            <View style={{ position: 'absolute', top: -h * 0.3,
              left: w * 0.52, width: w * 0.13, height: h * 1.6,
              backgroundColor: 'rgba(255,248,220,0.06)',
              transform: [{ rotate: '18deg' }] }} />
          </>
        )}

        {/* Top light, bottom weight — the book rests, it doesn't float. */}
        <View style={[{ position: 'absolute', top: 0, left: 0, right: 0,
          height: Math.max(24, h * 0.09) },
          gradient('linear-gradient(to bottom, rgba(255,244,214,0.13), rgba(255,244,214,0))',
            'rgba(255,244,214,0.05)')]} />
        <View style={[{ position: 'absolute', bottom: 0, left: 0, right: 0,
          height: Math.max(36, h * 0.16) },
          gradient('linear-gradient(to top, rgba(2,5,14,0.42), rgba(2,5,14,0))',
            'rgba(2,5,14,0.16)')]} />

        {/* Spine shadow down the bound (right, RTL) edge, with the hinge
            groove and its gilt highlight line. */}
        <View style={[{ position: 'absolute', top: 0, bottom: 0, right: 0,
          width: spineW },
          gradient(
            'linear-gradient(to left, rgba(1,4,12,0.62), rgba(1,4,12,0.28) 42%, rgba(1,4,12,0) 100%)',
            'rgba(1,4,12,0.30)')]} />
        <View style={{ position: 'absolute', top: 0, bottom: 0,
          right: Math.max(7, spineW * 0.34), width: 1.6,
          backgroundColor: 'rgba(0,0,0,0.55)' }} />
        <View style={{ position: 'absolute', top: 0, bottom: 0,
          right: Math.max(5, spineW * 0.34) - 2.5, width: 1,
          backgroundColor: 'rgba(255,226,160,0.38)' }} />

        {/* Fore-edge page block peeking at the left: stacked cream sheet
            edges under the cover lip. */}
        <View style={{ position: 'absolute', top: edgeW, bottom: edgeW,
          left: 0, width: edgeW, backgroundColor: '#EFE0B8' }}>
          {[0.28, 0.55, 0.82].map((f) => (
            <View key={f} style={{ position: 'absolute', top: 0, bottom: 0,
              left: edgeW * f, width: 0.8,
              backgroundColor: 'rgba(122,92,32,0.45)' }} />
          ))}
        </View>
        <View style={{ position: 'absolute', top: edgeW, bottom: edgeW,
          left: edgeW, width: 1.4, backgroundColor: 'rgba(0,0,0,0.45)' }} />
        {/* Head / tail sheet edges. */}
        <View style={{ position: 'absolute', top: 0, left: edgeW, right: 0,
          height: Math.max(2, edgeW * 0.55),
          backgroundColor: 'rgba(239,224,184,0.55)' }} />
        <View style={{ position: 'absolute', bottom: 0, left: edgeW,
          right: 0, height: Math.max(2, edgeW * 0.55),
          backgroundColor: 'rgba(239,224,184,0.4)' }} />

        {!!label && (
          <View style={{ position: 'absolute', left: 8, right: 8,
            bottom: 9, alignItems: 'center' }}>
            <View style={{ maxWidth: '100%', borderRadius: 999,
              borderWidth: 1, borderColor: 'rgba(232,199,102,0.65)',
              backgroundColor: 'rgba(8,14,30,0.78)',
              paddingHorizontal: 9, paddingVertical: 4 }}>
              <Text numberOfLines={1} style={{ color: '#E8C766',
                fontSize: Math.max(9, Math.min(12, w * 0.085)),
                fontWeight: '800', letterSpacing: 0.6,
                textAlign: 'center' }}>
                {label.toUpperCase()}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

/** Cover edition picker — Settings Appearance + Add Copy. Persisted
 *  in prefs.coverEdition; applies to front/back/inside/thumbnails. */
export function CoverEditionPicker() {
  const { s, setPref } = useApp();
  const current = String(s.prefs.coverEdition || 'classic');
  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      {COVER_EDITIONS.map((e) => {
        const selected = current === e.id;
        return (
          <TouchableOpacity key={e.id} accessibilityRole="button"
            accessibilityLabel={`Use ${e.name} cover`}
            accessibilityState={{ selected }}
            onPress={() => setPref('coverEdition', e.id)}
            style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ borderRadius: 14, padding: 3,
              borderWidth: selected ? 3 : 1,
              borderColor: selected ? '#8A5A12' : '#D8D8DC' }}>
              <PhotorealCover width={104} height={150} variant="thumb"
                edition={e.id} />
            </View>
            <Text style={{ fontWeight: '800', fontSize: 13.5, color: '#111',
              marginTop: 8, textAlign: 'center' }}>
              {e.name}{selected ? ' ●' : ''}
            </Text>
            <Text style={{ fontSize: 11.5, color: '#6E6E73',
              textAlign: 'center', marginTop: 2 }}>{e.detail}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
