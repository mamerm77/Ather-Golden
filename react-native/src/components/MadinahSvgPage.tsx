import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import {
  cropToInk, loadMushafPage, prefetchAdjacentSvg,
} from '../services/mushafSvg';
import { pageFitDecision } from './pageFit';
import { readerChromeGeometry } from './chromeLayout';
import {
  MAX_ZOOM, MIN_ZOOM, SNAP_ZOOM, ViewTransform, Vec,
  clampOffset, clampZoom, decayFactor, easeOutCubic, focalZoom,
  isTapGesture, lerpTransform, offsetBounds, pinchTransform,
  rubberBandOffset, settleTarget, velocityFromSamples,
} from './zoomMath';

/**
 * One printed Mushaf al-Madinah page as vector artwork (merged from
 * Quran Tayiba's MadinahView, adapted to this preview's physical-book
 * reader): the exact printed words/letterforms from the KFQC Hafs SVG
 * (cdn.quran.ws, viewBox 345x550), sanitized and injected inline on web
 * so the embedded `ayahPolygon` hit paths stay tappable.
 *
 * Gestures: tap an ayah polygon -> ayah sheet (onAyah); pinch / wheel /
 * +/− pill / double-tap zoom 1–5x; one finger pans while zoomed.
 *
 * Smoothness: the live transform lives in a ref and is painted
 * straight onto the stage element's style from requestAnimationFrame
 * (translate3d + scale, transform-origin 0 0, explicit focal math in
 * zoomMath.ts). React state is touched only for the % label, throttled
 * during a gesture and synced on settle — never per pointermove.
 * Pinch keeps the content under the finger midpoint under the
 * midpoint (midpoint pan included); pan has rubber-band overscroll, a
 * spring settle, and fling inertia; double-tap toggles 1 <-> 2.5x at
 * the tap point (animated), wheel zooms at the cursor with smoothing,
 * and the +/− pill animates instead of jumping.
 *
 * Arbitration with the book reader: onGestureLock(true) suspends the
 * page-turn drag while pinching, while zoomed, and during any
 * settle/inertia animation; it is released only once the page has
 * settled back at zoom 1, so at zoom 1 a horizontal drag is the
 * reader's RTL page turn exactly as before. An ayah tap fires only
 * for <8px total movement in <350ms, never after a pinch or a
 * double-tap; the tap is held ~290ms so a second tap can become a
 * double-tap zoom anywhere on the page, ayah polygons included.
 *
 * On error (or native, where this preview has no inline-SVG surface)
 * onError fires and the reader shows its labelled KFGQPC text fallback.
 */

const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_SLOP_PX = 40;
const TAP_HOLD_MS = 290; // ayah tap delay while a double-tap may follow
const DOUBLE_TAP_ZOOM = 2.5;
const IDENTITY: ViewTransform = { zoom: 1, x: 0, y: 0 };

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
  /** Reader info bars shown: the zoom pill hides with them. */
  barsVisible?: boolean;
  /** Zoom/pan interaction: reader resets its auto-hide timer. */
  onInteract?: () => void;
  /**
   * One-touch font zoom (iMuslim360-style): the reader's persisted
   * level as a page scale. Applied centred whenever `presetNonce`
   * changes (the tap) and once the printed artwork lands, so the
   * chosen size carries across page turns. Manual pinch/pan after
   * that is untouched until the next tap or page.
   */
  presetZoom?: number;
  presetNonce?: number;
};

type Anim = { id: number; kind: string; target: ViewTransform };

export function MadinahSvgPage(p: MadinahSvgPageProps) {
  const [markup, setMarkup] = useState<string | null>(null);
  // Band fitting (pageFit.ts): the page box sits between the
  // reserved top/bottom chrome bands with 14pt+ side margins
  // and capped stretch; container size from layout, recomputed
  // on resize/orientation.
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });
  const fit = pageFitDecision({
    containerW: containerSize.w, containerH: containerSize.h, page: p.page,
  });
  // Only the % label is React state; the transform itself is a ref.
  const [labelZoom, setLabelZoom] = useState(1);

  const hostRef = useRef<any>(null);
  const containerRef = useRef<any>(null);
  const viewRef = useRef<ViewTransform>({ ...IDENTITY });
  // Zoom viewport = the page box between the bands.
  const sizeRef = useRef({ w: 0, h: 0 });
  useEffect(() => {
    if (fit.box.width > 0)
      sizeRef.current = { w: fit.box.width, h: fit.box.height };
  }, [fit.box.width, fit.box.height]);
  const propsRef = useRef(p);
  propsRef.current = p;
  const markupRef = useRef<string | null>(null);
  markupRef.current = markup;
  const erroredFor = useRef(0);

  const lockRef = useRef(false);
  const setLock = (locked: boolean) => {
    if (lockRef.current === locked) return;
    lockRef.current = locked;
    propsRef.current.onGestureLock(locked);
  };

  // --- Painting: direct DOM style, coalesced into one rAF -----------
  const paintRaf = useRef(0);
  const paint = () => {
    const host = hostRef.current;
    if (!host) return;
    const v = viewRef.current;
    host.style.transform =
      `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.zoom})`;
  };
  const schedulePaint = () => {
    if (paintRaf.current) return;
    paintRaf.current = requestAnimationFrame(() => {
      paintRaf.current = 0;
      paint();
    });
  };

  // --- % label: throttled sync, forced on settle ---------------------
  const labelPct = useRef(100);
  const labelAt = useRef(0);
  const labelTimer = useRef<any>(null);
  const syncLabel = (force = false) => {
    const pct = Math.round(viewRef.current.zoom * 100);
    if (pct === labelPct.current) return;
    const now = Date.now();
    if (!force && now - labelAt.current < 100) {
      if (!labelTimer.current)
        labelTimer.current = setTimeout(() => {
          labelTimer.current = null;
          syncLabel(true);
        }, 110);
      return;
    }
    labelAt.current = now;
    labelPct.current = pct;
    setLabelZoom(viewRef.current.zoom);
  };

  const applyView = (v: ViewTransform) => {
    viewRef.current = v;
    schedulePaint();
    syncLabel();
  };

  // --- Animation: tween / spring settle / fling / wheel smoothing ---
  const animRef = useRef<Anim | null>(null);
  const cancelAnim = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current.id);
    animRef.current = null;
  };
  /** Animation finished: label exact, lock reflects settled zoom. */
  const finishSettle = () => {
    animRef.current = null;
    paint();
    syncLabel(true);
    setLock(viewRef.current.zoom > 1.01);
  };

  const animateTo = (target: ViewTransform, durationMs = 280) => {
    cancelAnim();
    if (target.zoom > 1.01 || viewRef.current.zoom > 1.01)
      setLock(true);
    const from = { ...viewRef.current };
    const start = performance.now();
    const anim: Anim = { id: 0, kind: 'tween', target };
    animRef.current = anim;
    const step = (now: number) => {
      if (animRef.current !== anim) return;
      const t = Math.min(1, (now - start) / durationMs);
      viewRef.current = lerpTransform(from, target, easeOutCubic(t));
      paint();
      syncLabel();
      if (t < 1) anim.id = requestAnimationFrame(step);
      else { viewRef.current = { ...target }; finishSettle(); }
    };
    anim.id = requestAnimationFrame(step);
  };

  /** Spring settle to a legal transform, carrying release velocity. */
  const springTo = (target: ViewTransform, vel: Vec = { x: 0, y: 0 }) => {
    cancelAnim();
    setLock(true);
    const anim: Anim = { id: 0, kind: 'spring', target };
    animRef.current = anim;
    const pos = { ...viewRef.current };
    const v = { x: vel.x, y: vel.y, zoom: 0 };
    const stiffness = 170; // 1/s^2
    const damping = 2 * Math.sqrt(stiffness) * 0.92;
    let last = performance.now();
    const start = last;
    const step = (now: number) => {
      if (animRef.current !== anim) return;
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      (['x', 'y', 'zoom'] as const).forEach((k) => {
        v[k] += ((target[k] - pos[k]) * stiffness - v[k] * damping) * dt;
        pos[k] += v[k] * dt;
      });
      viewRef.current = { ...pos };
      paint();
      syncLabel();
      const settled =
        Math.abs(target.x - pos.x) < 0.5 &&
        Math.abs(target.y - pos.y) < 0.5 &&
        Math.abs(target.zoom - pos.zoom) < 0.001 &&
        Math.hypot(v.x, v.y) < 8;
      if (settled || now - start > 1000) {
        viewRef.current = { ...target };
        finishSettle();
      } else anim.id = requestAnimationFrame(step);
    };
    anim.id = requestAnimationFrame(step);
  };

  /** Fling inertia after a pan release; springs back off the bounds. */
  const fling = (vel: Vec) => {
    cancelAnim();
    setLock(true);
    const anim: Anim = {
      id: 0, kind: 'fling', target: { ...viewRef.current },
    };
    animRef.current = anim;
    let v = { ...vel };
    let last = performance.now();
    const step = (now: number) => {
      if (animRef.current !== anim) return;
      const dtMs = Math.min(32, Math.max(1, now - last));
      last = now;
      const cur = viewRef.current;
      const next = {
        zoom: cur.zoom,
        x: cur.x + (v.x * dtMs) / 1000,
        y: cur.y + (v.y * dtMs) / 1000,
      };
      v = { x: v.x * decayFactor(dtMs), y: v.y * decayFactor(dtMs) };
      viewRef.current = next;
      paint();
      const b = offsetBounds(sizeRef.current, next.zoom);
      if (next.x < b.minX || next.x > b.maxX ||
          next.y < b.minY || next.y > b.maxY) {
        // Hit the edge with momentum: spring back into bounds.
        springTo(settleTarget(next, sizeRef.current), v);
        return;
      }
      if (Math.hypot(v.x, v.y) < 20) { finishSettle(); return; }
      anim.id = requestAnimationFrame(step);
    };
    anim.id = requestAnimationFrame(step);
  };

  /** On release: spring if illegal, fling if fast, else settle. */
  const settleOrFling = (vel: Vec) => {
    const cur = viewRef.current;
    const target = settleTarget(cur, sizeRef.current, MIN_ZOOM, MAX_ZOOM);
    const illegal =
      Math.abs(target.zoom - cur.zoom) > 0.001 ||
      Math.abs(target.x - cur.x) > 0.5 ||
      Math.abs(target.y - cur.y) > 0.5;
    if (illegal) springTo(target, vel);
    else if (cur.zoom > 1.01 && Math.hypot(vel.x, vel.y) > 60) fling(vel);
    else finishSettle();
  };

  // --- Page load / reset ----------------------------------------------
  const pendingTap = useRef<any>(null);
  const cancelPendingTap = () => {
    if (pendingTap.current) clearTimeout(pendingTap.current);
    pendingTap.current = null;
  };

  useEffect(() => {
    let live = true;
    cancelAnim();
    cancelPendingTap();
    pointers.current.clear();
    viewRef.current = { ...IDENTITY };
    labelPct.current = 100;
    setLabelZoom(1);
    setLock(false);
    setMarkup(null);
    paint();
    loadMushafPage(p.page)
      .then(({ markup: m }) => {
        if (!live) return;
        setMarkup(m);
        prefetchAdjacentSvg(p.page);
      })
      .catch(() => {
        if (!live || erroredFor.current === p.page) return;
        erroredFor.current = p.page;
        propsRef.current.onError();
      });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.page]);

  // Opening spread crop + selection/playing highlight, painted straight
  // onto the inline SVG polygons.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !markup) return;
    paint();
    const raf = requestAnimationFrame(() => cropToInk(p.page, host));
    host.querySelectorAll?.('path.ayahPolygon').forEach((poly: any) => {
      const key = poly.getAttribute('data-key');
      poly.setAttribute('fill-opacity',
        key === p.selectedRef ? '0.30' : key === p.playingRef ? '0.34' : '0');
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markup, p.page, p.selectedRef, p.playingRef]);

  useEffect(() => {
    if (!p.interactive) cancelPendingTap();
  }, [p.interactive]);

  // One-touch font zoom preset: animate centred to the persisted
  // level. Keyed by page+nonce so it applies once per tap and once
  // per newly landed page, never fighting a manual pinch/pan.
  const presetAppliedRef = useRef('');
  useEffect(() => {
    // Pages 1-2 are exempt from zoom fitting: preset never applies,
    // default stays unzoomed (manual pinch still available).
    const zoom = p.page <= 2 ? 1 : clampZoom(p.presetZoom ?? 1);
    const key = `${p.page}:${p.presetNonce ?? 0}:${zoom}`;
    if (!markup || sizeRef.current.w <= 0) return;
    if (presetAppliedRef.current === key) return;
    presetAppliedRef.current = key;
    if (Math.abs(viewRef.current.zoom - zoom) < 0.01) return;
    const centre = { x: sizeRef.current.w / 2, y: sizeRef.current.h / 2 };
    const target: ViewTransform = zoom <= SNAP_ZOOM
      ? { ...IDENTITY }
      : { zoom, ...clampOffset(
          focalZoom(viewRef.current, centre, zoom), sizeRef.current, zoom) };
    animateTo(target, 260);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markup, p.page, p.presetZoom, p.presetNonce, containerSize.w]);

  // Unmount: stop everything and never leave the reader locked.
  useEffect(() => () => {
    cancelAnim();
    cancelPendingTap();
    if (labelTimer.current) clearTimeout(labelTimer.current);
    if (paintRaf.current) cancelAnimationFrame(paintRaf.current);
    if (lockRef.current) {
      lockRef.current = false;
      propsRef.current.onGestureLock(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Coordinates ------------------------------------------------------
  /** Client point -> container (untransformed page) coordinates. */
  const localPoint = (clientX: number, clientY: number): Vec => {
    const rect = containerRef.current?.getBoundingClientRect?.();
    if (!rect) return { x: clientX, y: clientY };
    // Stage coordinates: subtract the fit margins (top band +
    // 14pt-or-more sides on full-fit pages; large margins on
    // opening pages 1-2) so pinch focal point / double-tap land
    // under the fingers.
    const f = pageFitDecision({
      containerW: rect.width, containerH: rect.height,
      page: propsRef.current.page,
    });
    return { x: clientX - rect.left - f.box.marginX,
             y: clientY - rect.top - f.box.marginY };
  };

  // --- Wheel: native non-passive listener so preventDefault works -----
  useEffect(() => {
    const host = hostRef.current;
    if (!host?.addEventListener) return;
    const onWheel = (e: any) => {
      if (!propsRef.current.interactive || !markupRef.current) return;
      e.preventDefault();
      cancelPendingTap();
      propsRef.current.onControl();
      const focal = localPoint(e.clientX, e.clientY);
      // deltaMode: 0 = px, 1 = lines, 2 = pages. Ctrl+wheel is the
      // trackpad pinch gesture and arrives with much smaller deltas.
      const unit = e.deltaMode === 1 ? 16
        : e.deltaMode === 2 ? sizeRef.current.h : 1;
      const delta = e.deltaY * unit;
      const factor = Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0015));
      // Accumulate onto the in-flight target so fast wheel ticks and
      // trackpad streams compound instead of restarting each time.
      const base = animRef.current &&
        (animRef.current.kind === 'wheel' ||
         animRef.current.kind === 'tween')
        ? animRef.current.target : viewRef.current;
      const zoom = clampZoom(base.zoom * factor);
      const target: ViewTransform = zoom <= SNAP_ZOOM && factor < 1
        ? { ...IDENTITY }
        : { zoom, ...clampOffset(
            focalZoom(base, focal, zoom), sizeRef.current, zoom) };
      setLock(true);
      if (animRef.current?.kind === 'wheel') {
        animRef.current.target = target; // smoothing loop picks it up
        return;
      }
      cancelAnim();
      const anim: Anim = { id: 0, kind: 'wheel', target };
      animRef.current = anim;
      let last = performance.now();
      const step = (now: number) => {
        if (animRef.current !== anim) return;
        const dt = Math.min(50, Math.max(1, now - last));
        last = now;
        const k = 1 - Math.exp(-dt / 70); // exponential smoothing
        viewRef.current = lerpTransform(viewRef.current, anim.target, k);
        paint();
        syncLabel();
        const t = anim.target;
        const done =
          Math.abs(t.zoom - viewRef.current.zoom) < 0.001 &&
          Math.abs(t.x - viewRef.current.x) < 0.5 &&
          Math.abs(t.y - viewRef.current.y) < 0.5;
        if (done) {
          viewRef.current = { ...t };
          finishSettle();
        } else anim.id = requestAnimationFrame(step);
      };
      anim.id = requestAnimationFrame(step);
    };
    host.addEventListener('wheel', onWheel, { passive: false });
    return () => host.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Pointer gestures -------------------------------------------------
  const pointers = useRef(new Map<number, Vec>());
  const gesture = useRef({
    downAt: 0, startX: 0, startY: 0, maxMove: 0,
    hadPinch: false, doubleCandidate: false,
    ayah: null as { surah: number; ayah: number } | null,
    lastMid: null as Vec | null, lastDist: 0,
    samples: [] as { t: number; x: number; y: number }[],
  });
  const lastTapUp = useRef<{ t: number; x: number; y: number } | null>(null);

  const capture = (e: any, id: number) => {
    try { hostRef.current?.setPointerCapture?.(id); } catch { /* noop */ }
  };

  const onPointerDown = (e: any) => {
    if (!p.interactive || !markup) return;
    if (e.button !== undefined && e.button > 0) return;
    if (pointers.current.size >= 2) return; // ignore a third finger
    cancelAnim(); // grabbing the page stops inertia/settle at once
    // Grabbed mid-settle at (near) fit: snap home and hand the drag
    // back to the reader's page turn instead of trapping it locked.
    if (pointers.current.size === 0 &&
        viewRef.current.zoom <= SNAP_ZOOM &&
        viewRef.current.zoom > 1.001) {
      viewRef.current = { ...IDENTITY };
      paint();
      syncLabel(true);
      setLock(false);
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size === 1) {
      const now = Date.now();
      const prevTap = lastTapUp.current;
      g.downAt = now;
      g.startX = e.clientX;
      g.startY = e.clientY;
      g.maxMove = 0;
      g.hadPinch = false;
      g.lastMid = null;
      g.samples = [{ t: now, x: e.clientX, y: e.clientY }];
      const poly = e.target?.closest?.('path.ayahPolygon');
      const s = Number(poly?.getAttribute?.('surah'));
      const a = Number(poly?.getAttribute?.('ayah'));
      g.ayah = s && a ? { surah: s, ayah: a } : null;
      g.doubleCandidate = !!prevTap &&
        now - prevTap.t < DOUBLE_TAP_MS &&
        Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <
          DOUBLE_TAP_SLOP_PX;
      if (g.doubleCandidate) {
        // Second tap: the first tap's ayah must not open, and the
        // reader's centre-tap chrome toggle must not fire either.
        cancelPendingTap();
        p.onControl();
      }
      if (viewRef.current.zoom > 1.01) {
        setLock(true);
        p.onInteract?.();
        capture(e, e.pointerId);
      }
    } else {
      // Second finger: pinch. Lock immediately so the reader cancels
      // any page turn already bending under the first finger.
      g.hadPinch = true;
      p.onInteract?.();
      g.doubleCandidate = false;
      cancelPendingTap();
      lastTapUp.current = null;
      setLock(true);
      const [a, b] = [...pointers.current.values()];
      g.lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      g.lastDist = Math.hypot(a.x - b.x, a.y - b.y);
      g.samples = [{ t: Date.now(), x: g.lastMid.x, y: g.lastMid.y }];
      pointers.current.forEach((_v, id) => capture(e, id));
    }
  };

  const onPointerMove = (e: any) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !p.interactive) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const now = Date.now();
    if (pointers.current.size === 2 && g.lastMid) {
      e.preventDefault();
      const [a, b] = [...pointers.current.values()];
      const midClient = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      // Focal math in viewport coordinates; client deltas are the
      // same, only the midpoint needs converting.
      const prevMid = localPoint(g.lastMid.x, g.lastMid.y);
      const mid = { x: prevMid.x + (midClient.x - g.lastMid.x),
        y: prevMid.y + (midClient.y - g.lastMid.y) };
      const zoomed = pinchTransform(
        viewRef.current, prevMid, g.lastDist, mid, dist);
      applyView({
        zoom: zoomed.zoom,
        ...rubberBandOffset(zoomed, sizeRef.current, zoomed.zoom),
      });
      g.lastMid = midClient;
      g.lastDist = dist;
      g.samples.push({ t: now, x: midClient.x, y: midClient.y });
      if (g.samples.length > 12) g.samples.shift();
      return;
    }
    if (pointers.current.size === 1) {
      // Total movement from touch-down, so a slow pan can never
      // sneak under a per-event threshold and fire an ayah tap.
      g.maxMove = Math.max(g.maxMove,
        Math.hypot(e.clientX - g.startX, e.clientY - g.startY));
      if (g.maxMove >= 8) cancelPendingTap();
      if (viewRef.current.zoom > 1.01) {
        e.preventDefault();
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        const cur = viewRef.current;
        applyView({
          zoom: cur.zoom,
          ...rubberBandOffset(
            { x: cur.x + dx, y: cur.y + dy }, sizeRef.current, cur.zoom),
        });
        g.samples.push({ t: now, x: e.clientX, y: e.clientY });
        if (g.samples.length > 12) g.samples.shift();
      }
      // At zoom 1 the drag belongs to the reader's page turn.
    }
  };

  const endPointer = (e: any, cancelled: boolean) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    try { hostRef.current?.releasePointerCapture?.(e.pointerId); }
    catch { /* noop */ }
    const g = gesture.current;
    if (pointers.current.size === 1) {
      // Pinch -> one finger: re-anchor the pan on the remaining
      // finger so the page does not jump, keep the lock, and the
      // eventual release can never count as a tap (hadPinch).
      const [rest] = [...pointers.current.values()];
      g.startX = rest.x;
      g.startY = rest.y;
      g.maxMove = Number.MAX_SAFE_INTEGER;
      g.lastMid = null;
      g.samples = [{ t: Date.now(), x: rest.x, y: rest.y }];
      return;
    }
    if (pointers.current.size > 0) return;

    const now = Date.now();
    const duration = now - g.downAt;
    const tapLike = !cancelled && !g.hadPinch &&
      isTapGesture(g.maxMove, duration);

    if (g.doubleCandidate && tapLike) {
      g.doubleCandidate = false;
      lastTapUp.current = null;
      p.onControl();
      const focal = localPoint(e.clientX, e.clientY);
      const target: ViewTransform = viewRef.current.zoom > 1.01
        ? { ...IDENTITY }
        : { zoom: DOUBLE_TAP_ZOOM, ...clampOffset(
            focalZoom(viewRef.current, focal, DOUBLE_TAP_ZOOM),
            sizeRef.current, DOUBLE_TAP_ZOOM) };
      animateTo(target, 280);
      return;
    }
    g.doubleCandidate = false;

    if (tapLike) {
      lastTapUp.current = { t: now, x: e.clientX, y: e.clientY };
      if (g.ayah) {
        // Stamp now (pointerup precedes the reader's touch-end) so
        // the centre-tap chrome toggle stays out of this, then hold
        // the ayah briefly in case a second tap makes it a zoom.
        p.onControl();
        const { surah, ayah } = g.ayah;
        cancelPendingTap();
        pendingTap.current = setTimeout(() => {
          pendingTap.current = null;
          if (propsRef.current.interactive)
            propsRef.current.onAyah(surah, ayah);
        }, TAP_HOLD_MS);
      }
      settleOrFling({ x: 0, y: 0 });
      return;
    }

    lastTapUp.current = null;
    const vel = cancelled || g.hadPinch
      ? { x: 0, y: 0 }
      : velocityFromSamples(g.samples, now);
    settleOrFling(vel);
  };

  // --- Zoom pill ---------------------------------------------------------
  const zoomBy = (delta: number) => {
    cancelPendingTap();
    const base = animRef.current &&
        (animRef.current.kind === 'wheel' ||
         animRef.current.kind === 'tween')
        ? animRef.current.target : viewRef.current;
    const zoom = clampZoom(base.zoom + delta);
    const centre = { x: sizeRef.current.w / 2, y: sizeRef.current.h / 2 };
    const target: ViewTransform = zoom <= SNAP_ZOOM && delta < 0
      ? { ...IDENTITY }
      : { zoom, ...clampOffset(
          focalZoom(base, centre, zoom), sizeRef.current, zoom) };
    animateTo(target, 240);
  };
  const resetZoom = () => {
    cancelPendingTap();
    animateTo({ ...IDENTITY }, 280);
  };

  if (Platform.OS !== 'web') return null;

  // The transform in this style object is a constant identity: React
  // diffs it against the previous render and never rewrites it, so
  // the direct-DOM paints above survive label re-renders.
  const stage = React.createElement('div', {
    ref: hostRef,
    role: 'img',
    'aria-label': `Mushaf al-Madinah printed page ${p.page} — tap an ayah` +
      (p.barsVisible === false
        ? '; tap the centre or swipe from an edge to show page bars' : ''),
    style: {
      // The page box between the reserved bands. Zoom transform
      // paints on this same element.
      position: 'absolute',
      ...(containerSize.w > 0
        ? { left: fit.box.marginX, top: fit.box.marginY,
            width: fit.box.width, height: fit.box.height }
        : { inset: 0 }),
      touchAction: 'none',
      userSelect: 'none', WebkitUserSelect: 'none',
      transformOrigin: '0 0',
      transform: 'translate3d(0px, 0px, 0) scale(1)',
      willChange: 'transform', opacity: markup ? 1 : 0,
      transition: 'opacity 180ms ease',
      cursor: labelZoom > 1.01 ? 'grab' : 'default',
    },
    onPointerDown, onPointerMove,
    onPointerUp: (e: any) => endPointer(e, false),
    onPointerCancel: (e: any) => endPointer(e, true),
    dangerouslySetInnerHTML: { __html: markup ?? '' },
  });

  // Zoom pill lives in a reserved band, never over the page
  // text: in the toolbar group's top row in the bottom band at
  // normal heights, above the toolbar on shorter screens, or in
  // the top band's second row when the bottom band is full
  // (chromeLayout.ts readerChromeGeometry).
  const chromeGeo = readerChromeGeometry(containerSize.h);
  const zoomBtnSize = Math.max(12, chromeGeo.zoomH - 4);
  const zoomBtn = (glyph: string, label: string, onPress: () => void) => (
    <TouchableOpacity key={label} accessibilityLabel={label}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      onPressIn={p.onControl} onPress={onPress}
      style={{ width: zoomBtnSize, height: zoomBtnSize,
        borderRadius: zoomBtnSize / 2,
        alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#6E5518', fontSize: 12, fontWeight: '800' }}>
        {glyph}</Text>
    </TouchableOpacity>
  );

  return (
    <View ref={containerRef as any}
      style={{ flex: 1, overflow: 'hidden' }}
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        setContainerSize((prev) =>
          Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5
            ? prev : { w, h });
        // Rotation/resize while zoomed keeps the page covering.
        const next = pageFitDecision({ containerW: w, containerH: h, page: p.page });
        sizeRef.current = { w: next.box.width, h: next.box.height };
        if (viewRef.current.zoom > 1.01 && !animRef.current) {
          const cur = viewRef.current;
          viewRef.current = { zoom: cur.zoom,
            ...clampOffset(cur, sizeRef.current, cur.zoom) };
          paint();
        }
      }}>
      {stage}
      {!markup && (
        <View pointerEvents="none" style={{ position: 'absolute',
          ...(containerSize.w > 0
            ? { left: fit.box.marginX, top: fit.box.marginY,
                width: fit.box.width, height: fit.box.height }
            : { top: 0, left: 0, right: 0, bottom: 0 }),
          alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: '100%', height: '100%',
            borderRadius: 8, backgroundColor: '#F3EAD3',
            alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#9A8655', fontSize: 14.5,
              fontWeight: '600', textAlign: 'center', paddingHorizontal: 20 }}>
              Loading printed Madinah page {p.page}…
            </Text>
          </View>
        </View>
      )}
      {p.interactive && !!markup && p.barsVisible !== false && (
        <View style={{ position: 'absolute',
          ...(chromeGeo.zoomPlacement === 'top'
            ? { top: chromeGeo.zoomTop, right: chromeGeo.zoomRight }
            : { bottom: chromeGeo.zoomBottom, alignSelf: 'center' }),
          height: chromeGeo.zoomH,
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: 'rgba(240,225,192,0.88)', borderRadius: 999,
          shadowColor: '#4A3408', shadowOpacity: 0.18, shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 }, elevation: 4,
          paddingHorizontal: 3, paddingVertical: 2, zIndex: 5 }}>
          {zoomBtn('−', 'Zoom out', () => zoomBy(-0.35))}
          <TouchableOpacity accessibilityLabel="Fit page to screen"
            onPressIn={p.onControl} onPress={resetZoom}
            style={{ minWidth: 30, alignItems: 'center', paddingVertical: 2 }}>
            <Text style={{ color: '#6E5518', fontSize: 10.5,
              fontWeight: '800' }}>{Math.round(labelZoom * 100)}%</Text>
          </TouchableOpacity>
          {zoomBtn('+', 'Zoom in', () => zoomBy(0.35))}
        </View>
      )}
    </View>
  );
}
