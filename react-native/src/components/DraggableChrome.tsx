import React, { useEffect, useRef, useState } from 'react';
import {
  Animated, Platform, Vibration, ViewStyle,
} from 'react-native';
import {
  AnchorSpec, ChromeId, ChromeOffset, LONG_PRESS_MS, SizePx, VecPx,
  anchorTopLeft, clampOffsetPx, dragEndOffset, isLongPressCancelled,
  placedOffsetPx, readerChromeGeometry,
} from './chromeLayout';

/**
 * Long-press-to-move wrapper for one reader chrome element (header
 * pills, khatmah/clock, hizb pill, exit pill, toolbar, page number).
 *
 * A normal tap / press on buttons inside works exactly as before:
 * the wrapper only watches touches. Holding still for ~450ms picks
 * the element up (haptic tick, scale 1.04, gold outline, stronger
 * shadow); moving more than 10pt before that cancels the pick-up so
 * page-turn drags and ayah presses are untouched. While picked up,
 * the finger drags the element (clamped fully on screen, 4pt
 * margin); on release it snaps to centre/edges/default rows and the
 * position is persisted via onPersist (normalized offset from the
 * canonical anchor — see chromeLayout.ts). The parent is told via
 * onDragStateChange so it can pause auto-hide, suppress page turn /
 * centre tap, and swallow the release press.
 *
 * Placement: the wrapper is shrink-wrapped at left:0/top:0 and
 * translated to anchor + offset, so centred elements (khatmah, hizb)
 * only block touches on the pill itself, never the full-width strip.
 * `initialSize` avoids a first-frame jump before onLayout measures.
 *
 * Touch (native + mobile web) and mouse/pen pointer (web preview)
 * are both handled; touch pointers are left to the touch handlers so
 * a gesture is never processed twice.
 */

const GOLD = '#C29A3B';

function hapticTick() {
  try {
    if (Platform.OS === 'web') {
      (globalThis as any).navigator?.vibrate?.(10);
    } else {
      Vibration.vibrate(10);
    }
  } catch { /* haptics are a nicety, never a failure */ }
}

export interface DraggableChromeProps {
  id: ChromeId;
  /** Canonical anchor the remembered offset is relative to. */
  anchor: AnchorSpec;
  /** Anchor used only until a position is remembered (parity corner
   *  for page number / exit). Defaults to `anchor`. */
  defaultAnchor?: AnchorSpec;
  /** Remembered position, or null for the default anchor. */
  stored: ChromeOffset | null;
  screen: SizePx;
  initialSize: SizePx;
  /** Auto-hide slide (top bars slide up, bottom bars down). */
  slideY?: Animated.AnimatedInterpolation<number>;
  style?: ViewStyle;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityElementsHidden?: boolean;
  importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
  /** Corner radius of the gold drag outline. */
  liftRadius?: number;
  /** Any touch begins on this element (stamp control / reset timer). */
  onInteract?: () => void;
  onDragStateChange?: (dragging: boolean) => void;
  onPersist: (offset: ChromeOffset) => void;
  children: React.ReactNode;
}

interface Gesture {
  kind: 'touch' | 'pointer';
  id: number;
  startX: number; startY: number;
  lastX: number; lastY: number;
  grabX: number; grabY: number;
  base: VecPx;
  active: boolean;
  cancelled: boolean;
  timer: ReturnType<typeof setTimeout> | null;
}

export function DraggableChrome(props: DraggableChromeProps) {
  const [size, setSize] = useState<SizePx>(props.initialSize);
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState<VecPx | null>(null);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const liveRef = useRef<VecPx | null>(null);
  const gestureRef = useRef<Gesture | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const placed = () => placedOffsetPx({
    stored: propsRef.current.stored,
    anchor: propsRef.current.anchor,
    defaultAnchor: propsRef.current.defaultAnchor,
    el: sizeRef.current,
    screen: propsRef.current.screen,
  });

  const finishDrag = (persist: boolean) => {
    const p = propsRef.current;
    if (persist && liveRef.current) {
      // Snap rows are this screen's band defaults (header /
      // khatmah rows, footer / toolbar rows), scaled with the
      // reserved bands — not fixed reference-height rows.
      const geo = readerChromeGeometry(p.screen.h);
      p.onPersist(dragEndOffset({
        offsetPx: liveRef.current,
        anchor: p.anchor,
        el: sizeRef.current,
        screen: p.screen,
        snap: {
          topRows: geo.snapTopRows,
          bottomRowInsets: geo.snapBottomRowInsets,
        },
      }));
      hapticTick();
    }
    liveRef.current = null;
    setLive(null);
    setDragging(false);
    p.onDragStateChange?.(false);
  };

  const activate = () => {
    const g = gestureRef.current;
    if (!g || g.cancelled || g.active) return;
    g.active = true;
    g.grabX = g.lastX;
    g.grabY = g.lastY;
    g.base = placed();
    liveRef.current = g.base;
    setLive(g.base);
    setDragging(true);
    hapticTick();
    propsRef.current.onDragStateChange?.(true);
  };

  const begin = (kind: Gesture['kind'], id: number, x: number, y: number) => {
    const existing = gestureRef.current;
    if (existing) {
      // A second finger: never a chrome drag. Drop a picked-up bar
      // back where it was rather than fighting a pinch.
      if (existing.timer) clearTimeout(existing.timer);
      gestureRef.current = null;
      if (existing.active) finishDrag(false);
      return;
    }
    propsRef.current.onInteract?.();
    const g: Gesture = {
      kind, id, startX: x, startY: y, lastX: x, lastY: y,
      grabX: x, grabY: y, base: { x: 0, y: 0 },
      active: false, cancelled: false, timer: null,
    };
    g.timer = setTimeout(activate, LONG_PRESS_MS);
    gestureRef.current = g;
  };

  const move = (kind: Gesture['kind'], id: number, x: number, y: number) => {
    const g = gestureRef.current;
    if (!g || g.kind !== kind || g.id !== id) return;
    g.lastX = x;
    g.lastY = y;
    if (!g.active) {
      if (!g.cancelled &&
          isLongPressCancelled(x - g.startX, y - g.startY)) {
        g.cancelled = true;
        if (g.timer) clearTimeout(g.timer);
        g.timer = null;
      }
      return;
    }
    const p = propsRef.current;
    const anchorTl = anchorTopLeft(p.anchor, p.screen, sizeRef.current);
    const next = clampOffsetPx(
      { x: g.base.x + (x - g.grabX), y: g.base.y + (y - g.grabY) },
      anchorTl, sizeRef.current, p.screen);
    liveRef.current = next;
    setLive(next);
  };

  const end = (
    kind: Gesture['kind'], id: number, persist: boolean,
  ) => {
    const g = gestureRef.current;
    if (!g || g.kind !== kind || g.id !== id) return;
    if (g.timer) clearTimeout(g.timer);
    gestureRef.current = null;
    if (g.active) finishDrag(persist);
  };

  // Unmount mid-drag (e.g. the hizb pill's page changes): never
  // leave the parent thinking a chrome drag is still running.
  useEffect(() => () => {
    const g = gestureRef.current;
    if (g?.timer) clearTimeout(g.timer);
    if (g?.active) propsRef.current.onDragStateChange?.(false);
    gestureRef.current = null;
  }, []);

  const touchPoint = (e: any) => ({
    id: e.nativeEvent.identifier ?? 0,
    x: e.nativeEvent.pageX ?? 0,
    y: e.nativeEvent.pageY ?? 0,
  });
  const webPointerProps = Platform.OS === 'web' ? {
    onPointerDown: (e: any) => {
      if (e.pointerType === 'touch') return; // touch handlers own it
      if (e.button !== undefined && e.button > 0) return;
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch {}
      begin('pointer', e.pointerId ?? 0, e.clientX ?? 0, e.clientY ?? 0);
    },
    onPointerMove: (e: any) => {
      if (e.pointerType === 'touch') return;
      move('pointer', e.pointerId ?? 0, e.clientX ?? 0, e.clientY ?? 0);
    },
    onPointerUp: (e: any) => {
      if (e.pointerType === 'touch') return;
      end('pointer', e.pointerId ?? 0, true);
    },
    onPointerCancel: (e: any) => {
      if (e.pointerType === 'touch') return;
      end('pointer', e.pointerId ?? 0, false);
    },
    // A long-press must pick the bar up, not open a context menu.
    onContextMenu: (e: any) => e.preventDefault?.(),
  } as any : {};

  const anchorTl = anchorTopLeft(props.anchor, props.screen, size);
  const eff = dragging && live ? live : placedOffsetPx({
    stored: props.stored,
    anchor: props.anchor,
    defaultAnchor: props.defaultAnchor,
    el: size,
    screen: props.screen,
  });
  const translateY = props.slideY
    ? Animated.add(props.slideY, anchorTl.y + eff.y)
    : anchorTl.y + eff.y;
  const baseZ = typeof props.style?.zIndex === 'number'
    ? props.style.zIndex : 40;

  return (
    <Animated.View
      pointerEvents={props.pointerEvents}
      accessible={props.accessible}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      accessibilityElementsHidden={props.accessibilityElementsHidden}
      importantForAccessibility={props.importantForAccessibility}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width > 0 && height > 0 &&
            (Math.abs(width - sizeRef.current.w) > 0.5 ||
             Math.abs(height - sizeRef.current.h) > 0.5)) {
          setSize({ w: width, h: height });
        }
      }}
      onTouchStart={(e) => {
        const t = touchPoint(e);
        begin('touch', t.id, t.x, t.y);
      }}
      onTouchMove={(e) => {
        const t = touchPoint(e);
        move('touch', t.id, t.x, t.y);
      }}
      onTouchEnd={(e) => {
        const t = touchPoint(e);
        end('touch', t.id, true);
      }}
      onTouchCancel={(e) => {
        const t = touchPoint(e);
        end('touch', t.id, false);
      }}
      // Once picked up, take the responder on the next move so a
      // button inside is terminated instead of pressed on release.
      onMoveShouldSetResponder={() => !!gestureRef.current?.active}
      onResponderTerminationRequest={() => !gestureRef.current?.active}
      {...webPointerProps}
      style={[
        props.style,
        {
          position: 'absolute', left: 0, top: 0,
          zIndex: dragging ? 55 : baseZ,
          // Constant 2pt border (transparent at rest) so picking the
          // element up never shifts its contents; gold while dragging.
          borderWidth: 2,
          borderColor: dragging ? GOLD : 'transparent',
          borderRadius: props.liftRadius ?? 999,
          shadowColor: '#4A3408',
          shadowOpacity: dragging ? 0.45 : 0,
          shadowRadius: dragging ? 18 : 0,
          shadowOffset: { width: 0, height: dragging ? 8 : 0 },
          elevation: dragging ? 14 : 0,
          transform: [
            { translateX: anchorTl.x + eff.x },
            { translateY },
            { scale: dragging ? 1.04 : 1 },
          ] as any,
          ...(Platform.OS === 'web' ? {
            userSelect: 'none', WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none', touchAction: 'none',
          } as any : {}),
        },
      ]}>
      {props.children}
    </Animated.View>
  );
}
