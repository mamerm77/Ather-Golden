import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import {
  cropOpeningSpread, loadMushafPage, prefetchAdjacentSvg,
} from '../services/mushafSvg';

/**
 * One printed Mushaf al-Madinah page as vector artwork (merged from
 * Quran Tayiba's MadinahView, adapted to this preview's physical-book
 * reader): the exact printed words/letterforms from the KFQC Hafs SVG
 * (cdn.quran.ws, viewBox 345x550), sanitized and injected inline on web
 * so the embedded `ayahPolygon` hit paths stay tappable.
 *
 * Gestures: tap an ayah polygon -> ayah sheet (onAyah); pinch / wheel /
 * +/− pill / double-tap zoom 1–5x; one finger pans while zoomed. While
 * zoomed or pinching, onGestureLock(true) tells the book reader to
 * suspend its page-turn drag. At zoom 1 a horizontal drag is left to
 * the reader (RTL page turn), exactly as before.
 *
 * On error (or native, where this preview has no inline-SVG surface)
 * onError fires and the reader shows its labelled KFGQPC text fallback.
 */
const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

export type MadinahSvgPageProps = {
  page: number;
  interactive: boolean;
  /** `surah:ayah` currently selected in the ayah sheet, if any. */
  selectedRef?: string | null;
  /** `surah:ayah` currently playing, if any. */
  playingRef?: string | null;
  onAyah: (surah: number, ayah: number) => void;
  /** Stamp a control press so the reader's centre-tap does not toggle. */
  onControl: () => void;
  onGestureLock: (locked: boolean) => void;
  onError: () => void;
};

export function MadinahSvgPage(p: MadinahSvgPageProps) {
  const [markup, setMarkup] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const hostRef = useRef<any>(null);
  const zoomRef = useRef(1);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const erroredFor = useRef(0);

  useEffect(() => {
    let live = true;
    setMarkup(null);
    setZoom(1); zoomRef.current = 1;
    setOffset({ x: 0, y: 0 });
    loadMushafPage(p.page)
      .then(({ markup: m }) => {
        if (!live) return;
        setMarkup(m);
        prefetchAdjacentSvg(p.page);
      })
      .catch(() => {
        if (!live || erroredFor.current === p.page) return;
        erroredFor.current = p.page;
        p.onError();
      });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.page]);

  // Opening spread crop + selection/playing highlight, painted straight
  // onto the inline SVG polygons.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !markup) return;
    const raf = requestAnimationFrame(() => cropOpeningSpread(p.page, host));
    host.querySelectorAll?.('path.ayahPolygon').forEach((poly: any) => {
      const key = poly.getAttribute('data-key');
      poly.setAttribute('fill-opacity',
        key === p.selectedRef ? '0.30' : key === p.playingRef ? '0.18' : '0');
    });
    return () => cancelAnimationFrame(raf);
  }, [markup, p.page, p.selectedRef, p.playingRef]);

  const clampOffset = (x: number, y: number, z: number) => {
    const mx = Math.max(0, (sizeRef.current.w * (z - 1)) / 2);
    const my = Math.max(0, (sizeRef.current.h * (z - 1)) / 2);
    return { x: Math.min(mx, Math.max(-mx, x)),
      y: Math.min(my, Math.max(-my, y)) };
  };
  const applyZoom = (next: number) => {
    const z = clampZoom(next);
    zoomRef.current = z;
    setZoom(z);
    setOffset((o) => clampOffset(o.x, o.y, z));
    p.onGestureLock(z > 1.01);
  };
  const resetZoom = () => { applyZoom(1); setOffset({ x: 0, y: 0 }); };

  // Pointer gestures: one finger pans when zoomed, two fingers pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const moved = useRef(false);

  const onPointerDown = (e: any) => {
    if (!p.interactive) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) moved.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y),
        zoom: zoomRef.current };
      moved.current = true;
      p.onGestureLock(true);
    }
  };
  const onPointerMove = (e: any) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !p.interactive) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const z = clampZoom(pinch.current.zoom *
        (dist / Math.max(1, pinch.current.dist)));
      if (Math.abs(z - zoomRef.current) > 0.005) applyZoom(z);
      return;
    }
    if (pointers.current.size === 1 && zoomRef.current > 1) {
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved.current = true;
      setOffset((o) => clampOffset(o.x + dx, o.y + dy, zoomRef.current));
    }
  };
  const endPointer = (e: any) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0)
      p.onGestureLock(zoomRef.current > 1.01);
  };
  const onClick = (e: any) => {
    if (!p.interactive) return;
    if (moved.current) { moved.current = false; return; }
    const poly = e.target?.closest?.('path.ayahPolygon');
    if (!poly) return;
    const s = Number(poly.getAttribute('surah'));
    const a = Number(poly.getAttribute('ayah'));
    if (s && a) { p.onControl(); p.onAyah(s, a); }
  };
  const onWheel = (e: any) => {
    if (!p.interactive || !markup) return;
    applyZoom(zoomRef.current * Math.exp(-e.deltaY * 0.0015));
  };
  const onDoubleClick = (e: any) => {
    if (!p.interactive) return;
    if (e.target?.closest?.('path.ayahPolygon')) return;
    p.onControl();
    if (zoomRef.current > 1.01) resetZoom(); else applyZoom(2);
  };

  if (Platform.OS !== 'web') return null;

  const stage = React.createElement('div', {
    ref: hostRef,
    role: 'img',
    'aria-label': `Mushaf al-Madinah printed page ${p.page} — tap an ayah`,
    style: {
      position: 'absolute', inset: 0, touchAction: 'none',
      userSelect: 'none', WebkitUserSelect: 'none',
      transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
      willChange: 'transform', opacity: markup ? 1 : 0,
      transition: 'opacity 180ms ease',
    },
    onPointerDown, onPointerMove,
    onPointerUp: endPointer, onPointerCancel: endPointer,
    onClick, onWheel, onDoubleClick,
    dangerouslySetInnerHTML: { __html: markup ?? '' },
  });

  const zoomBtn = (glyph: string, label: string, onPress: () => void) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      onPressIn={p.onControl} onPress={onPress}
      style={{ width: 34, height: 34, borderRadius: 17,
        alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#6E5518', fontSize: 16, fontWeight: '800' }}>
        {glyph}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width,
        h: e.nativeEvent.layout.height })}>
      {stage}
      {!markup && (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0,
          left: 0, right: 0, bottom: 0, alignItems: 'center',
          justifyContent: 'center' }}>
          <View style={{ width: '82%', aspectRatio: 345 / 550,
            borderRadius: 8, backgroundColor: '#F3EAD3',
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#9A8655', fontSize: 14.5,
              fontWeight: '600', textAlign: 'center', paddingHorizontal: 20 }}>
              Loading printed Madinah page {p.page}…
            </Text>
          </View>
        </View>
      )}
      {p.interactive && !!markup && (
        <View style={{ position: 'absolute', bottom: 2, alignSelf: 'center',
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: 'rgba(240,225,192,0.94)', borderRadius: 999,
          paddingHorizontal: 4, paddingVertical: 2, zIndex: 5 }}>
          {zoomBtn('−', 'Zoom out', () => applyZoom(zoom - 0.35))}
          <TouchableOpacity accessibilityLabel="Fit page to screen"
            onPressIn={p.onControl} onPress={resetZoom}
            style={{ minWidth: 48, alignItems: 'center', paddingVertical: 6 }}>
            <Text style={{ color: '#6E5518', fontSize: 12.5,
              fontWeight: '800' }}>{Math.round(zoom * 100)}%</Text>
          </TouchableOpacity>
          {zoomBtn('+', 'Zoom in', () => applyZoom(zoom + 0.35))}
        </View>
      )}
    </View>
  );
}
