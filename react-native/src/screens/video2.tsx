import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList, Linking, Platform, ScrollView, Share, Switch, Text,
  TextInput, TouchableOpacity, View, useWindowDimensions,
} from 'react-native';
import { Audio } from 'expo-av';
import {
  Btn, Card, Chip, ListRow, Muted, P, Row, Screen, SectionTitle, BROWN,
} from '../components/ui';
import {
  PRESET_PLAYLISTS, amplifierVolume, clampZoom, globalAyahNumber,
  isTajweedZoom, juzForPage, repeatRange, spreadForPage,
  spreadIndexForPage, SPREAD_COUNT,
} from '../components/goldenGaps';
import { SURAH_AR } from '../data/golden';
import { SURAHS, surahDisplayName } from '../data/surahs';
import { TAYIBA_RECITERS, TAYIBA_TRANSLATIONS } from '../data/tayiba';
import {
  ayahAudioUrl, fetchAyahText, fetchMushafPage, PageAyah,
} from '../services/mushafPage';
import { useApp } from '../store/AppContext';
import { reciterAudioUrl } from '../services/api';
import { QURAN_FONT } from '../theme/themes';

/**
 * Video 2 gaps (clone spec §0.6/§6.2b/§6.4/§6.6/§10/§11), preview
 * only, original artwork: Explore two-page spreads + vertical /
 * vertical-with-translation views with a zoom slider (%), the
 * Listen/Watch player (repeat range, speed, amplifier, TV, follow,
 * replay), preset playlists, My generations create-video, and hadith
 * share/copy helpers. Simulated downloads/video/TV are labelled;
 * recitation streams the selected reciter's public islamic.network
 * edition; rows without a verified edition label the sample voice.
 */
const INK = '#1A1508';
const GOLD = '#C29A3B';
const PILL_BG = 'rgba(240,225,192,0.92)';
const PILL_TEXT = '#6E5518';
const CREAM = '#FFF9EA';
const CARD = '#FFFDF4';
const shadow = {
  shadowColor: '#4A3408', shadowOpacity: 0.18, shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 }, elevation: 6,
} as const;
const AYAH_COUNTS = SURAHS.map((s) => s.ayahs);
const surahAtPage = (page: number) =>
  SURAHS.filter((x) => x.page <= page).pop() ?? SURAHS[0];

/* ---------------- Zoom slider (%) -------------------------------- */

export function ZoomSlider({ zoom, onZoom }: {
  zoom: number; onZoom: (pct: number) => void;
}) {
  const trackW = useRef(1);
  const setFromX = (x: number) =>
    onZoom(clampZoom(50 + (Math.min(1, Math.max(0, x / trackW.current)) * 150)));
  const frac = (clampZoom(zoom) - 50) / 150;
  const stepBtn = (glyph: string, label: string, delta: number) => (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label}
      onPress={() => onZoom(clampZoom(zoom + delta))}
      style={{ width: 44, height: 44, borderRadius: 22,
        backgroundColor: PILL_BG, alignItems: 'center',
        justifyContent: 'center' }}>
      <Text style={{ color: PILL_TEXT, fontSize: 16,
        fontWeight: '800' }}>{glyph}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={[{ backgroundColor: CARD, borderRadius: 16,
      paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row',
      alignItems: 'center', gap: 10 }, shadow]}>
      {stepBtn('−', 'Zoom out', -5)}
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={`Page zoom ${clampZoom(zoom)} percent`}
        accessibilityValue={{ min: 50, max: 200, now: clampZoom(zoom),
          text: `${clampZoom(zoom)}%` }}
        onAccessibilityAction={(e: any) => onZoom(clampZoom(zoom +
          (e.nativeEvent.actionName === 'increment' ? 5 : -5)))}
        onLayout={(e) => { trackW.current = e.nativeEvent.layout.width; }}
        onTouchStart={(e) => setFromX(e.nativeEvent.locationX)}
        onTouchMove={(e) => setFromX(e.nativeEvent.locationX)}
        style={{ flex: 1, height: 44, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 6, borderRadius: 3,
          backgroundColor: '#EAD9AC' }}>
          <View style={{ width: `${frac * 100}%`, height: 6,
            borderRadius: 3, backgroundColor: BROWN }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute',
          left: `${frac * 100}%`, marginLeft: -11, width: 22, height: 22,
          borderRadius: 11, backgroundColor: BROWN, borderWidth: 2,
          borderColor: '#FFF' }} />
      </View>
      {stepBtn('+', 'Zoom in', 5)}
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Reset zoom to 100 percent"
        onPress={() => onZoom(100)}
        style={{ minWidth: 58, minHeight: 44, alignItems: 'center',
          justifyContent: 'center' }}>
        <Text style={{ color: BROWN, fontSize: 15,
          fontWeight: '800' }}>{clampZoom(zoom)}%</Text>
        <Text style={{ color: '#9A8655', fontSize: 10,
          fontWeight: '700' }}>tap = 100%</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- Explore spreads / vertical views --------------- */

export type ExploreView = 'pages' | 'spreads' | 'vertical' | 'translation';

function MiniPage({ page, width, height, current, tajweed, onPress }: {
  page: number; width: number; height: number; current: boolean;
  tajweed: boolean; onPress: () => void;
}) {
  const surah = surahAtPage(page);
  const lineColors = tajweed
    ? ['#B03A2E', '#1E8449', '#2471A3', '#7D3C98', '#B7950B']
    : ['rgba(110,85,24,0.45)'];
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Open page ${page}, ${surahDisplayName(surah.n)}`}
      accessibilityState={{ selected: current }} onPress={onPress}
      activeOpacity={0.9}
      style={{ width, height, backgroundColor: CREAM, borderWidth: current ? 2.4 : 1,
        borderColor: current ? BROWN : '#E3D0A0', padding: 9,
        overflow: 'hidden' }}>
      <View style={{ borderWidth: 1.2, borderColor: GOLD, borderRadius: 7,
        backgroundColor: '#FBF0D2', paddingVertical: 4,
        alignItems: 'center' }}>
        <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
          fontSize: Math.max(13, width * 0.11), color: INK,
          writingDirection: 'rtl' }}>{SURAH_AR[surah.n - 1]}</Text>
      </View>
      {Array.from({ length: 9 }, (_, i) => (
        <View key={i} style={{ height: 3, borderRadius: 2,
          marginTop: Math.max(7, height * 0.045),
          width: `${88 + ((i * 7 + page) % 12)}%`, alignSelf: 'center',
          backgroundColor: lineColors[i % lineColors.length],
          opacity: tajweed ? 0.75 : 1 }} />
      ))}
      <Text style={{ position: 'absolute', bottom: 6, alignSelf: 'center',
        fontSize: 11, fontWeight: '800', color: PILL_TEXT }}>
        {page}{current ? ' · current' : ''}</Text>
    </TouchableOpacity>
  );
}

export function ExploreViewPanel({ mode, page, zoom, onZoom, onOpenPage }: {
  mode: Exclude<ExploreView, 'pages'>; page: number; zoom: number;
  onZoom: (pct: number) => void; onOpenPage: (page: number) => void;
}) {
  const { s } = useApp();
  const { width } = useWindowDimensions();
  const z = clampZoom(zoom) / 100;
  const tajweed = isTajweedZoom(zoom);
  const [transPage, setTransPage] = useState(page);
  const [ayahs, setAyahs] = useState<PageAyah[]>([]);
  const [translations, setTranslations] = useState<Record<number, string>>({});
  const [transError, setTransError] = useState(false);
  const translationId = String(s.prefs.translationId || 'en.sahih');
  const translator = TAYIBA_TRANSLATIONS.find((t) => t.id === translationId);

  useEffect(() => { setTransPage(page); }, [page]);
  useEffect(() => {
    if (mode !== 'translation') return;
    let live = true;
    setAyahs([]); setTranslations({}); setTransError(false);
    fetchMushafPage(transPage).then(async (d) => {
      if (!live) return;
      setAyahs(d.ayahs);
      const entries = await Promise.all(d.ayahs.map(async (a) => {
        try {
          return [a.number,
            await fetchAyahText(a.number, translationId)] as const;
        } catch { return [a.number, ''] as const; }
      }));
      if (live) setTranslations(Object.fromEntries(entries));
    }).catch(() => { if (live) setTransError(true); });
    return () => { live = false; };
  }, [mode, transPage, translationId]);

  const header = (
    <View style={{ paddingHorizontal: 14, gap: 8 }}>
      <ZoomSlider zoom={zoom} onZoom={onZoom} />
      <Text style={{ fontSize: 11.5, color: PILL_TEXT, textAlign: 'center' }}>
        {mode === 'spreads'
          ? 'Two-page spreads — scroll through the book, tap a page to open it.'
          : mode === 'vertical'
            ? 'Vertical page scrolling — tap a page to open it.'
            : `Vertical with translation · ${translator?.author ?? translationId} (AlQuran Cloud)`}
        {tajweed
          ? ' Tajweed zoom: colour layer needs licensed tajweed data — accents are a preview marker only.'
          : ''}
      </Text>
    </View>
  );

  if (mode === 'translation') {
    const font = Math.round(21 * z);
    return (
      <View style={{ flex: 1, marginTop: 12 }}>
        {header}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap',
          alignItems: 'center', paddingHorizontal: 14, marginTop: 10,
          gap: 8 }}>
          <Text style={{ flexBasis: '100%', textAlign: 'center',
            fontWeight: '800', color: INK }}>
            Page {transPage} · Juz’ {juzForPage(transPage)}</Text>
          <Btn ghost label="‹ Prev page" disabled={transPage <= 1}
            style={{ flex: 1, marginHorizontal: 0, paddingHorizontal: 8 }}
            onPress={() => setTransPage((p) => Math.max(1, p - 1))} />
          <Btn ghost label="Next page ›" disabled={transPage >= 604}
            style={{ flex: 1, marginHorizontal: 0, paddingHorizontal: 8 }}
            onPress={() => setTransPage((p) => Math.min(604, p + 1))} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 14, gap: 10,
          paddingBottom: 24 }}>
          {transError && (
            <Card><P>Page {transPage} could not be loaded — no substitute
              text is shown. Check your connection.</P></Card>
          )}
          {!transError && ayahs.length === 0 && (
            <Muted style={{ textAlign: 'center' }}>
              Loading page {transPage}…</Muted>
          )}
          {ayahs.map((a) => (
            <View key={a.number} style={[{ backgroundColor: CARD,
              borderRadius: 16, padding: 14 }, shadow]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: BROWN }}>
                {surahDisplayName(a.surah.number)} {a.surah.number}:
                {a.numberInSurah}</Text>
              <Text style={{ fontFamily: QURAN_FONT, fontSize: font,
                lineHeight: Math.round(font * 1.7), color: INK,
                writingDirection: 'rtl', textAlign: 'right',
                marginTop: 6 }}>{a.text}</Text>
              <Text style={{ fontSize: Math.round(14.5 * z),
                lineHeight: Math.round(21 * z), color: '#33302A',
                marginTop: 8 }}>
                {translations[a.number] || 'Translation loading…'}</Text>
            </View>
          ))}
          <Btn label={`Open page ${transPage} in the Mushaf`}
            onPress={() => onOpenPage(transPage)} />
        </ScrollView>
      </View>
    );
  }

  const spreadW = Math.min(width - 28, 560);
  const pageW = mode === 'spreads'
    ? Math.min((spreadW - 6) / 2, 150 * z + 40)
    : Math.min(spreadW, 300 * z + 60);
  const pageH = Math.round(pageW * 1.42);
  const itemH = pageH + 22;
  const data = mode === 'spreads'
    ? Array.from({ length: SPREAD_COUNT }, (_, i) => i)
    : Array.from({ length: 604 }, (_, i) => i + 1);
  const initial = mode === 'spreads' ? spreadIndexForPage(page) : page - 1;
  return (
    <View style={{ flex: 1, marginTop: 12 }}>
      {header}
      <FlatList
        key={`${mode}-${clampZoom(zoom)}`}
        data={data}
        keyExtractor={(i) => String(i)}
        initialScrollIndex={initial}
        getItemLayout={(_, i) => ({ length: itemH, offset: itemH * i, index: i })}
        windowSize={5} initialNumToRender={4} maxToRenderPerBatch={4}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 12, alignItems: 'center' }}
        renderItem={({ item }) => {
          if (mode === 'vertical') {
            return (
              <View style={{ height: itemH, justifyContent: 'center' }}>
                <MiniPage page={item} width={pageW} height={pageH}
                  current={item === page} tajweed={tajweed}
                  onPress={() => onOpenPage(item)} />
              </View>
            );
          }
          const spread = spreadForPage(item * 2 + 1);
          return (
            <View style={{ height: itemH, justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', borderRadius: 10,
                overflow: 'hidden', borderWidth: 1, borderColor: '#D9BC72',
                backgroundColor: CREAM }}>
                {/* RTL book order: even page left, odd page right. */}
                <MiniPage page={spread.left} width={pageW} height={pageH}
                  current={spread.left === page} tajweed={tajweed}
                  onPress={() => onOpenPage(spread.left)} />
                <View style={{ width: 5,
                  backgroundColor: 'rgba(92,64,14,0.4)' }} />
                <MiniPage page={spread.right} width={pageW} height={pageH}
                  current={spread.right === page} tajweed={tajweed}
                  onPress={() => onOpenPage(spread.right)} />
              </View>
              <Text style={{ textAlign: 'center', fontSize: 11,
                color: PILL_TEXT, fontWeight: '700', marginTop: 4 }}>
                Pages {spread.right}–{spread.left} · Juz’{' '}
                {juzForPage(spread.right)}</Text>
            </View>
          );
        }} />
    </View>
  );
}

/* ---------------- Simulated download button ---------------------- */

export function SimulatedDownload({ label, doneLabel, size, done,
  onDone }: {
  label: string; doneLabel: string; size: string; done: boolean;
  onDone: () => void;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);
  if (done) {
    return (
      <Text accessibilityLabel={doneLabel} style={{ color: BROWN,
        fontSize: 12.5, fontWeight: '800' }}>↓ {doneLabel}</Text>
    );
  }
  if (progress !== null) {
    return (
      <View accessibilityLiveRegion="polite" style={{ minWidth: 118 }}>
        <Text style={{ color: BROWN, fontSize: 12, fontWeight: '800' }}>
          Simulated download {progress}% — not offline</Text>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: '#EAD9AC',
          marginTop: 4, overflow: 'hidden' }}>
          <View style={{ width: `${progress}%`, height: 6,
            backgroundColor: BROWN }} />
        </View>
        <Text style={{ color: '#9A8655', fontSize: 10.5, marginTop: 3 }}>
          Simulated preview · {size}</Text>
      </View>
    );
  }
  return (
    <TouchableOpacity accessibilityRole="button"
      accessibilityLabel={`${label}, ${size}, simulated preview download, not offline`}
      onPress={() => {
        setProgress(0);
        timer.current = setInterval(() => {
          setProgress((p) => {
            const nextP = Math.min(100, (p ?? 0) + 9);
            if (nextP >= 100 && timer.current) {
              clearInterval(timer.current); timer.current = null;
              setTimeout(onDone, 60);
            }
            return nextP;
          });
        }, 110);
      }}
      style={{ backgroundColor: PILL_BG, borderRadius: 999,
        paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' }}>
      <Text style={{ color: PILL_TEXT, fontSize: 12.5,
        fontWeight: '800' }}>↓ {label}</Text>
    </TouchableOpacity>
  );
}

/* ---------------- Hadith share / copy helpers -------------------- */

export async function copyTextToClipboard(text: string): Promise<boolean> {
  const clip = (globalThis as any).navigator?.clipboard;
  if (Platform.OS === 'web' && clip?.writeText) {
    try { await clip.writeText(text); return true; } catch { return false; }
  }
  return false;
}

/**
 * Render an original hadith/verse card image (web canvas) and
 * download it as PNG; native falls back to the share sheet. Returns
 * a status line for the UI — never claims a copy that did not happen.
 */
export async function shareCardImage(title: string, body: string,
  source: string): Promise<string> {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080; canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.fillStyle = '#131F38'; ctx.fillRect(0, 0, 1080, 1080);
      ctx.strokeStyle = '#C29A3B'; ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, 984, 984);
      ctx.strokeStyle = 'rgba(194,154,59,0.55)'; ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, 936, 936);
      ctx.fillStyle = '#E8C766'; ctx.textAlign = 'center';
      ctx.font = '700 44px Georgia, serif';
      ctx.fillText(title, 540, 210);
      ctx.fillStyle = '#FFF9EA'; ctx.font = '400 40px Georgia, serif';
      const words = body.split(' ');
      const lines: string[] = [];
      let line = '';
      for (const w of words) {
        if (ctx.measureText(`${line} ${w}`).width > 820 && line) {
          lines.push(line); line = w;
        } else line = line ? `${line} ${w}` : w;
      }
      if (line) lines.push(line);
      lines.slice(0, 10).forEach((l, i) => ctx.fillText(l, 540, 330 + i * 62));
      ctx.fillStyle = '#C9D2E4'; ctx.font = '600 30px Georgia, serif';
      ctx.fillText(source, 540, 960);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url; a.download = 'quran-tayiba-card.png'; a.click();
      return 'Card image downloaded (PNG).';
    } catch { /* fall through to share */ }
  }
  await Share.share({ message: `${body}\n— ${source}` }).catch(() => {});
  return 'Share sheet opened with the text (image export is web-preview only).';
}

/* ---------------- Listen / Watch player (§10.3/§10.6) ----------- */

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const REPEAT_COUNTS = [1, 2, 3, 5, 0]; // 0 = loop until stopped

export function PlayerScreen({ params }: any) {
  const { s, update, setPref, go } = useApp();
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<'listen' | 'watch'>(
    params?.mode === 'watch' ? 'watch' : 'listen');
  const queueSurahs: number[] = Array.isArray(params?.surahs)
    && params.surahs.length ? params.surahs : [];
  const continueOn = s.prefs.audioContinue !== false;
  const savedRef = String(s.prefs.lastPlayerRef || '').split(':').map(Number);
  const [surahN, setSurahN] = useState<number>(
    params?.surah || queueSurahs[0] ||
    (continueOn && savedRef[0] >= 1 ? savedRef[0] : s.lastSurah || 36));
  const surah = SURAHS[surahN - 1] ?? SURAHS[35];
  const [ayah, setAyah] = useState<number>(
    params?.ayah || (continueOn && !params?.surah && savedRef[0] === surahN
      ? Math.min(surah.ayahs, savedRef[1] || 1) : 1));
  const [rangeFrom, setRangeFrom] = useState(1);
  const [rangeTo, setRangeTo] = useState(Math.min(8, surah.ayahs));
  const [repeatOn, setRepeatOn] = useState(false);
  const [repeatCount, setRepeatCount] = useState(3);
  const [speed, setSpeed] = useState(
    SPEEDS.includes(Number(s.prefs.recitationSpeed))
      ? Number(s.prefs.recitationSpeed) : 1);
  const [amplifier, setAmplifier] = useState(
    Number(s.prefs.amplifierPct) || 100);
  const [follow, setFollow] = useState(s.prefs.playerFollow !== false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState<'tv' | 'video' | null>(null);
  const [subtitles, setSubtitles] = useState(true);
  const [quality, setQuality] = useState('Auto');
  const [landscape, setLandscape] = useState(false);
  const [verseAr, setVerseAr] = useState('');
  const [verseTr, setVerseTr] = useState('');
  const [msg, setMsg] = useState('');
  const soundRef = useRef<Audio.Sound | null>(null);
  const runRef = useRef(0);
  const stateRef = useRef<any>({});
  stateRef.current = { surahN, ayah, rangeFrom, rangeTo, repeatOn,
    repeatCount, speed, amplifier, queueSurahs };
  const reciter = TAYIBA_RECITERS.find(
    (r) => r.id === (params?.reciterId || s.prefs.reciterId))
    ?? TAYIBA_RECITERS[0];
  stateRef.current.reciterId = reciter?.id;
  stateRef.current.reciterBitrate = reciter?.bitrate;
  const global = globalAyahNumber(surahN, ayah, AYAH_COUNTS);
  const range = repeatRange(rangeFrom, rangeTo, surah.ayahs);

  useEffect(() => {
    setRangeFrom(1); setRangeTo(Math.min(8, surah.ayahs));
    if (ayah > surah.ayahs) setAyah(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahN]);
  useEffect(() => {
    let live = true;
    fetchAyahText(global, 'quran-uthmani')
      .then((t) => { if (live) setVerseAr(t); }).catch(() => {});
    fetchAyahText(global, String(s.prefs.translationId || 'en.sahih'))
      .then((t) => { if (live) setVerseTr(t); }).catch(() => {});
    return () => { live = false; };
  }, [global, s.prefs.translationId]);
  useEffect(() => () => {
    runRef.current++;
    soundRef.current?.unloadAsync().catch(() => {});
  }, []);

  const stop = useCallback(async () => {
    runRef.current++;
    const snd = soundRef.current; soundRef.current = null;
    setPlaying(false); setPaused(false);
    if (snd) { try { await snd.stopAsync(); await snd.unloadAsync(); } catch {} }
  }, []);

  const playAyah = useCallback(async (surahNo: number, ayahNo: number,
    repeatsLeft: number) => {
    const run = ++runRef.current;
    const old = soundRef.current; soundRef.current = null;
    if (old) { try { await old.stopAsync(); await old.unloadAsync(); } catch {} }
    if (run !== runRef.current) return;
    setSurahN(surahNo); setAyah(ayahNo);
    setPref('lastPlayerRef', `${surahNo}:${ayahNo}`);
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: reciterAudioUrl(stateRef.current.reciterId,
            stateRef.current.reciterBitrate,
            globalAyahNumber(surahNo, ayahNo, AYAH_COUNTS)) },
        { shouldPlay: true, rate: stateRef.current.speed,
          shouldCorrectPitch: true,
          volume: amplifierVolume(stateRef.current.amplifier) });
      if (run !== runRef.current) { await sound.unloadAsync(); return; }
      soundRef.current = sound;
      setPlaying(true); setPaused(false);
      sound.setOnPlaybackStatusUpdate((st: any) => {
        if (st?.error && run === runRef.current) {
          setPlaying(false);
          setMsg('Recitation stream error — check your connection ' +
            'and press Play to retry.');
          return;
        }
        if (!st?.didJustFinish || run !== runRef.current) return;
        const cur = stateRef.current;
        const r = repeatRange(cur.rangeFrom, cur.rangeTo,
          SURAHS[surahNo - 1].ayahs);
        if (cur.repeatOn && ayahNo >= r.to) {
          if (cur.repeatCount === 0 || repeatsLeft > 1) {
            void playAyah(surahNo, r.from,
              cur.repeatCount === 0 ? 0 : repeatsLeft - 1);
            return;
          }
        }
        const nextAyah = cur.repeatOn
          ? (ayahNo < r.to ? ayahNo + 1 : null)
          : (ayahNo < SURAHS[surahNo - 1].ayahs ? ayahNo + 1 : null);
        if (nextAyah) { void playAyah(surahNo, nextAyah, repeatsLeft); return; }
        const qi = cur.queueSurahs.indexOf(surahNo);
        const nextSurah = qi >= 0 ? cur.queueSurahs[qi + 1] : undefined;
        if (nextSurah) { void playAyah(nextSurah, 1, repeatsLeft); return; }
        setPlaying(false); setPaused(false);
      });
    } catch {
      if (run === runRef.current) {
        setPlaying(false);
        setMsg('Recitation could not be loaded — check your connection.');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePlay = async () => {
    if (playing && soundRef.current) {
      try {
        if (paused) { await soundRef.current.playAsync(); setPaused(false); }
        else { await soundRef.current.pauseAsync(); setPaused(true); }
      } catch {}
      return;
    }
    const start = repeatOn ? range.from : ayah;
    void playAyah(surahN, start, repeatCount);
  };
  const stepper = (label: string, value: number,
    set: (n: number) => void, max: number) => (
    <View style={{ flex: 1, minWidth: 140, alignItems: 'center' }}>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#9A8655' }}>
        {label}</Text>
      <Row style={{ marginTop: 4, flexWrap: 'nowrap',
        justifyContent: 'center' }}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Decrease ${label}`}
          onPress={() => set(Math.max(1, value - 1))}
          style={{ width: 44, height: 44, borderRadius: 22,
            backgroundColor: PILL_BG, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: PILL_TEXT, fontWeight: '800' }}>−</Text>
        </TouchableOpacity>
        <Text style={{ minWidth: 34, textAlign: 'center', fontSize: 16,
          fontWeight: '800', color: INK }}>{value}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Increase ${label}`}
          onPress={() => set(Math.min(max, value + 1))}
          style={{ width: 44, height: 44, borderRadius: 22,
            backgroundColor: PILL_BG, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: PILL_TEXT, fontWeight: '800' }}>+</Text>
        </TouchableOpacity>
      </Row>
    </View>
  );
  const controlBtn = (glyph: string, label: string, onPress: () => void,
    active = false) => (
    <TouchableOpacity accessibilityRole="button" key={label} accessibilityLabel={label}
      accessibilityState={{ selected: active }} onPress={onPress}
      style={{ flex: 1, alignItems: 'center', paddingVertical: 10,
        borderRadius: 14, backgroundColor: active ? '#FBF3DC' : 'transparent' }}>
      <Text style={{ fontSize: 19, color: active ? BROWN : INK,
        fontWeight: '800' }}>{glyph}</Text>
      <Text numberOfLines={2} style={{ fontSize: 10.5, fontWeight: '700',
        color: active ? BROWN : '#6E6E73', textAlign: 'center',
        marginTop: 3 }}>{label}</Text>
    </TouchableOpacity>
  );
  const upNext = useMemo(() => {
    const items: { surah: number; ayah: number; label: string }[] = [];
    for (let a = ayah + 1; a <= Math.min(surah.ayahs, ayah + 4); a++)
      items.push({ surah: surahN, ayah: a,
        label: `${surahDisplayName(surahN)} ${surahN}:${a}` });
    const qi = queueSurahs.indexOf(surahN);
    const following = qi >= 0 ? queueSurahs.slice(qi + 1, qi + 4)
      : [surahN + 1, surahN + 2].filter((n) => n <= 114);
    for (const n of following)
      items.push({ surah: n, ayah: 1,
        label: `${surahDisplayName(n)} ${n}:1` });
    return items;
  }, [ayah, surahN, surah.ayahs, queueSurahs]);
  const dlKey = `dlSurah_${reciter?.id}_${surahN}`;
  const translationId = String(s.prefs.translationId || 'en.sahih');
  const translator = TAYIBA_TRANSLATIONS.find((t) => t.id === translationId);

  const verseCard = (
    <View style={{ borderRadius: 20, overflow: 'hidden',
      backgroundColor: '#131F38', borderWidth: 1.5, borderColor: GOLD,
      minHeight: landscape ? Math.min(420, width * 0.92) : 300,
      padding: 22, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#E8C766', fontSize: 12, fontWeight: '800',
        letterSpacing: 1.2 }}>
        {surahDisplayName(surahN).toUpperCase()} · {surahN}:{ayah} ·{' '}
        {reciter?.name.toUpperCase()}</Text>
      <Text style={{ fontFamily: QURAN_FONT, color: '#FFF9EA',
        fontSize: landscape ? 34 : 28, lineHeight: landscape ? 58 : 48,
        writingDirection: 'rtl', textAlign: 'center', marginTop: 14 }}>
        {verseAr || SURAH_AR[surahN - 1]}</Text>
      {subtitles && !!verseTr && (
        <Text style={{ color: '#C9D2E4', fontSize: 14.5, lineHeight: 21,
          textAlign: 'center', marginTop: 12 }}>{verseTr}</Text>
      )}
      <Text style={{ color: 'rgba(201,210,228,0.75)', fontSize: 11,
        marginTop: 16, textAlign: 'center' }}>
        Verse video preview — generated card over streamed recitation;
        licensed video catalogue pending. Music-free.
      </Text>
    </View>
  );

  return (
    <Screen title="Player"
      context={`${params?.playlistName ? `${params.playlistName} · ` : ''}${reciter?.name} · ${reciter?.style}`}>
      <View style={{ flexDirection: 'row', backgroundColor: PILL_BG,
        borderRadius: 999, padding: 3 }}>
        {(['listen', 'watch'] as const).map((m) => (
          <TouchableOpacity accessibilityRole="button" key={m}
            accessibilityLabel={`${m === 'listen' ? 'Listen' : 'Watch'} mode`}
            accessibilityState={{ selected: mode === m }}
            onPress={() => setMode(m)}
            style={{ flex: 1, borderRadius: 999, minHeight: 44,
              alignItems: 'center', justifyContent: 'center',
              backgroundColor: mode === m ? CARD : 'transparent' }}>
            <Text style={{ color: PILL_TEXT, fontWeight: '800', fontSize: 15 }}>
              {m === 'listen' ? '♪ Listen' : '▶ Watch'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card style={{ marginTop: 14 }}>
        {mode === 'watch' ? verseCard : (
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <View style={{ width: 92, height: 92, borderRadius: 46,
              backgroundColor: '#1B2A4A', borderWidth: 2, borderColor: GOLD,
              alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: QURAN_FONT, color: '#E8C766',
                fontSize: 30, writingDirection: 'rtl' }}>
                {SURAH_AR[surahN - 1]}</Text>
            </View>
            <Text style={{ fontSize: 21, fontWeight: '800', color: INK,
              marginTop: 12 }}>
              {surahDisplayName(surahN)} · {surahN}:{ayah}</Text>
            <Muted>{reciter?.name} · {reciter?.style} · ayah {ayah} of{' '}
              {surah.ayahs}</Muted>
            {follow && (
              <Text style={{ color: BROWN, fontWeight: '800', fontSize: 13,
                marginTop: 8 }}>
                Follow on — {surahDisplayName(surahN)} {surahN}:{ayah}
                {playing && !paused ? ' playing' : ''}</Text>
            )}
          </View>
        )}
        <Row style={{ justifyContent: 'center', marginTop: 14 }}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous ayah"
            onPress={() => void playAyah(surahN, Math.max(1, ayah - 1),
              repeatCount)}
            style={{ width: 52, height: 52, borderRadius: 26,
              backgroundColor: PILL_BG, alignItems: 'center',
              justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 18,
              fontWeight: '800' }}>⏮</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button"
            accessibilityLabel={playing && !paused ? 'Pause' : 'Play'}
            onPress={() => void togglePlay()}
            style={{ width: 72, height: 72, borderRadius: 36,
              backgroundColor: BROWN, alignItems: 'center',
              justifyContent: 'center', marginHorizontal: 16 }}>
            <Text style={{ color: '#FFF', fontSize: 26,
              fontWeight: '800' }}>
              {playing && !paused ? '❚❚' : '▶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Next ayah"
            onPress={() => void playAyah(surahN,
              Math.min(surah.ayahs, ayah + 1), repeatCount)}
            style={{ width: 52, height: 52, borderRadius: 26,
              backgroundColor: PILL_BG, alignItems: 'center',
              justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 18,
              fontWeight: '800' }}>⏭</Text>
          </TouchableOpacity>
        </Row>
        {!!msg && <Muted style={{ textAlign: 'center', marginTop: 8 }}>
          {msg}</Muted>}
        <View style={{ flexDirection: 'row', marginTop: 10, gap: 8 }}>
          {controlBtn('↺', 'Replay verse',
            () => void playAyah(surahN, ayah, repeatCount))}
          {controlBtn('◎', follow ? 'Follow on' : 'Follow', () => {
            setFollow((v) => { setPref('playerFollow', !v); return !v; });
          }, follow)}
          {controlBtn('▣', 'Play on TV', () => setSheet('tv'))}
          {mode === 'watch' && controlBtn('⛶',
            landscape ? 'Portrait' : 'Landscape', () => {
              setLandscape((v) => !v);
              if (Platform.OS === 'web') {
                const doc: any = document;
                if (!landscape) doc.documentElement
                  ?.requestFullscreen?.().catch?.(() => {});
                else doc.exitFullscreen?.().catch?.(() => {});
              }
            }, landscape)}
          {mode === 'watch' && controlBtn('⚙', 'Video settings',
            () => setSheet('video'))}
        </View>
        <Row style={{ marginTop: 6 }}>
          <SimulatedDownload label="Download surah" doneLabel="Simulated — not offline"
            size="~12 MB" done={!!s.prefs[dlKey]}
            onDone={() => setPref(dlKey, true)} />
          <Btn ghost label="Open in Mushaf" onPress={() => {
            update({ mushafPositions: { ...s.mushafPositions,
              [s.editionId]: surah.page }, lastSurah: surahN });
            go('Quran');
          }} />
        </Row>
        <Muted style={{ marginTop: 8 }}>
          Streaming {reciter?.name} via the public islamic.network
          edition {reciter?.id} ({reciter?.bitrate} kbps). Downloads
          in this preview are simulated — not offline.
        </Muted>
      </Card>

      {mode === 'watch' && (<>
        <SectionTitle>Up next</SectionTitle>
        <Muted>Queue: {queueSurahs.length
          ? 'playlist order' : 'next ayahs, then following surahs'} —
          nothing unrelated autoplays.</Muted>
        {upNext.map((u) => (
          <ListRow key={`${u.surah}:${u.ayah}`} glyph="▶" label={u.label}
            value={u.ayah === 1 ? 'Surah start' : 'Verse'}
            onPress={() => void playAyah(u.surah, u.ayah, repeatCount)} />
        ))}
        <Btn label="+ Create your first video"
          onPress={() => go('Generations')} />
      </>)}

      <SectionTitle>Repeat range</SectionTitle>
      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 15.5, color: INK }}>
              {repeatOn
                ? `${surahDisplayName(surahN)} ${range.from}–${range.to} · repeat ${repeatCount === 0 ? '∞' : `×${repeatCount}`}`
                : 'Repeat off — plays to the end of the surah'}
            </Text>
            <Muted>Range is ayahs inside this surah; it never silently
              loops the whole surah.</Muted>
          </View>
          <Switch value={repeatOn} onValueChange={setRepeatOn}
            accessibilityLabel="Repeat range on or off" />
        </Row>
        <Row style={{ marginTop: 10 }}>
          {stepper('From ayah', rangeFrom, setRangeFrom, surah.ayahs)}
          {stepper('To ayah', rangeTo, setRangeTo, surah.ayahs)}
        </Row>
        <Row style={{ marginTop: 10, flexWrap: 'wrap' }}>
          {REPEAT_COUNTS.map((c) => (
            <Chip key={c} label={c === 0 ? 'Loop ∞' : `×${c}`}
              selected={repeatCount === c}
              onPress={() => { setRepeatCount(c); setRepeatOn(true); }} />
          ))}
        </Row>
      </Card>

      <SectionTitle>Speed & amplifier</SectionTitle>
      <Card>
        <Text style={{ fontWeight: '800', color: INK }}>Speed</Text>
        <Row style={{ marginTop: 8, flexWrap: 'wrap' }}>
          {SPEEDS.map((sp) => (
            <Chip key={sp} label={`${sp}×`} selected={speed === sp}
              onPress={() => {
                setSpeed(sp); setPref('recitationSpeed', sp);
                soundRef.current?.setRateAsync(sp, true).catch(() => {});
              }} />
          ))}
        </Row>
        <Text style={{ fontWeight: '800', color: INK, marginTop: 16 }}>
          Amplifier · {amplifier}%</Text>
        <Row style={{ marginTop: 8 }}>
          {[50, 75, 100, 125, 150, 200].map((pct) => (
            <Chip key={pct} label={`${pct}%`} selected={amplifier === pct}
              onPress={() => {
                setAmplifier(pct); setPref('amplifierPct', pct);
                soundRef.current?.setVolumeAsync(amplifierVolume(pct))
                  .catch(() => {});
              }} />
          ))}
        </Row>
        <Muted style={{ marginTop: 8 }}>
          {amplifier > 150
            ? 'High boost can distort and harm hearing — lower it if the recitation clips. '
            : ''}
          Preview output is capped at 100% system volume; boost beyond
          that is a native-player surface.
        </Muted>
      </Card>

      <SectionTitle>Reciter & surah</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 4, paddingRight: 8 }}>
        {TAYIBA_RECITERS.map((r) => (
          <Chip key={r.id} label={r.name} selected={reciter?.id === r.id}
            onPress={() => setPref('reciterId', r.id)} />
        ))}
      </ScrollView>
      <Card>
        <Row>
          {stepper('Surah', surahN, (n) => { void stop(); setSurahN(n); }, 114)}
          {stepper('Ayah', ayah, setAyah, surah.ayahs)}
        </Row>
        <Text style={{ textAlign: 'center', fontWeight: '800', color: INK,
          marginTop: 8 }}>
          {surahDisplayName(surahN)} · {surah.ayahs} ayahs · page {surah.page}
        </Text>
        <Row style={{ marginTop: 10, flexWrap: 'wrap' }}>
          {(s.playlists ?? []).map((pl: any) => (
            <Chip key={pl.name} label={`+ ${pl.name}`}
              onPress={() => {
                if (!pl.items.includes(surahDisplayName(surahN))) {
                  update({ playlists: s.playlists.map((x: any) =>
                    x.name === pl.name
                      ? { ...x, items: [...x.items, surahDisplayName(surahN)] }
                      : x) });
                  setMsg(`Added to ${pl.name}.`);
                } else setMsg(`Already in ${pl.name}.`);
              }} />
          ))}
        </Row>
      </Card>

      <SectionTitle>Preset playlists</SectionTitle>
      <Muted>Names observed in Video 2; surah selections are our own
        authored defaults until the real contents are captured.</Muted>
      {PRESET_PLAYLISTS.map((p) => (
        <Card key={p.name}>
          <Row>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 15.5, color: INK }}>
                {p.name}</Text>
              <Muted>{p.surahs.length} surahs ·{' '}
                {p.surahs.slice(0, 4).map((n) => surahDisplayName(n))
                  .join(' · ')}{p.surahs.length > 4 ? '…' : ''}</Muted>
            </View>
          </Row>
          <Row style={{ marginTop: 8 }}>
            <Btn label="Apply & Play" onPress={() =>
              go('Player', { surahs: p.surahs, surah: p.surahs[0],
                playlistName: p.name, mode })} />
            <Btn ghost label="Save" onPress={() => {
              if ((s.playlists ?? []).some((x: any) => x.name === p.name)) {
                setMsg(`${p.name} is already in My Playlists.`);
                return;
              }
              update({ playlists: [...(s.playlists ?? []), {
                name: p.name,
                items: p.surahs.map((n) => surahDisplayName(n)),
              }] });
              setMsg(`${p.name} saved to My Playlists.`);
            }} />
          </Row>
        </Card>
      ))}

      {sheet && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 80, backgroundColor: 'rgba(26,21,8,0.42)',
          justifyContent: 'flex-end' }}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close sheet"
            onPress={() => setSheet(null)} style={{ flex: 1 }} />
          <View style={{ backgroundColor: CARD, borderTopLeftRadius: 26,
            borderTopRightRadius: 26, padding: 22, paddingBottom: 34 }}>
            {sheet === 'tv' ? (<>
              <Text style={{ fontSize: 19, fontWeight: '800', color: INK }}>
                Play on TV</Text>
              <P style={{ marginTop: 10 }}>
                Casting (AirPlay / Chromecast) is a native-app surface and
                is not available in this web preview — playback stays on
                this device, and nothing has been sent to a TV.
              </P>
              <Muted style={{ marginTop: 8 }}>
                In the native app the connected TV name will show here
                and phone controls stay live.
              </Muted>
            </>) : (<>
              <Text style={{ fontSize: 19, fontWeight: '800', color: INK }}>
                Video settings</Text>
              <Text style={{ fontWeight: '800', color: INK, marginTop: 16 }}>
                Quality</Text>
              <Row style={{ marginTop: 8 }}>
                {['Auto', '720p', '480p'].map((q) => (
                  <Chip key={q} label={q} selected={quality === q}
                    onPress={() => setQuality(q)} />
                ))}
              </Row>
              <Muted>Quality applies to the licensed video catalogue;
                the preview card is generated locally.</Muted>
              <Row style={{ marginTop: 16 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: INK }}>
                    Translation subtitles</Text>
                  <Muted>{translator?.author ?? translationId}</Muted>
                </View>
                <Switch value={subtitles} onValueChange={setSubtitles}
                  accessibilityLabel="Translation subtitles" />
              </Row>
              <Row style={{ marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: INK }}>
                    Repeat range in Watch</Text>
                  <Muted>{surahDisplayName(surahN)} {range.from}–{range.to}</Muted>
                </View>
                <Switch value={repeatOn} onValueChange={setRepeatOn}
                  accessibilityLabel="Repeat range in Watch" />
              </Row>
            </>)}
            <Btn label="Done" onPress={() => setSheet(null)}
              style={{ marginTop: 18 }} />
          </View>
        </View>
      )}
    </Screen>
  );
}

/* ---------------- My generations / create video (§10.1-10.2) ----- */

export type Generation = {
  id: string; title: string; category: string; reciterId: string;
  surah: number; from: number; to: number; template: string;
  createdAt: string;
};
export const readGenerations = (prefs: any): Generation[] => {
  try {
    const parsed = JSON.parse(String(prefs?.generations || '[]'));
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
};
const VIDEO_CATEGORIES = [
  'Verse of the day', 'Surah introduction', 'Dua', 'Names of Allah',
  'Ramadan', 'Ruqyah', 'Before sleep',
];

export function GenerationsScreen() {
  const { s, setPref, go } = useApp();
  const [category, setCategory] = useState(VIDEO_CATEGORIES[0]);
  const [reciterId, setReciterId] = useState(
    String(s.prefs.reciterId || TAYIBA_RECITERS[0]?.id));
  const [surahN, setSurahN] = useState(s.lastSurah || 36);
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(3);
  const [template, setTemplate] = useState<'9:16' | '1:1'>('9:16');
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const surah = SURAHS[surahN - 1] ?? SURAHS[35];
  const range = repeatRange(from, to, surah.ayahs);
  const reciter = TAYIBA_RECITERS.find((r) => r.id === reciterId)
    ?? TAYIBA_RECITERS[0];
  const generations = readGenerations(s.prefs);
  const surahHits = SURAHS.filter((x) => !query.trim() ||
    surahDisplayName(x.n).toLowerCase().includes(query.trim().toLowerCase()) ||
    String(x.n) === query.trim()).slice(0, 8);
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const create = () => {
    setProgress(0); setMsg('');
    timer.current = setInterval(() => {
      setProgress((p) => {
        const nextP = Math.min(100, (p ?? 0) + 7);
        if (nextP >= 100 && timer.current) {
          clearInterval(timer.current); timer.current = null;
          const gen: Generation = {
            id: `gen-${Date.now()}`,
            title: `${category} — ${surahDisplayName(surahN)} ` +
              `${range.from}–${range.to}`,
            category, reciterId, surah: surahN,
            from: range.from, to: range.to, template,
            createdAt: new Date().toISOString(),
          };
          setPref('generations',
            JSON.stringify([gen, ...readGenerations(s.prefs)]));
          setMsg('Video created (simulated preview render) and saved ' +
            'to My generations.');
          setTimeout(() => setProgress(null), 400);
        }
        return nextP;
      });
    }, 120);
  };
  const stepper = (label: string, value: number,
    set: (n: number) => void, max: number) => (
    <View style={{ flex: 1, minWidth: 140, alignItems: 'center' }}>
      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#9A8655' }}>
        {label}</Text>
      <Row style={{ marginTop: 4, flexWrap: 'nowrap',
        justifyContent: 'center' }}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Decrease ${label}`}
          onPress={() => set(Math.max(1, value - 1))}
          style={{ width: 44, height: 44, borderRadius: 22,
            backgroundColor: PILL_BG, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: PILL_TEXT, fontWeight: '800' }}>−</Text>
        </TouchableOpacity>
        <Text style={{ minWidth: 34, textAlign: 'center', fontSize: 16,
          fontWeight: '800', color: INK }}>{value}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Increase ${label}`}
          onPress={() => set(Math.min(max, value + 1))}
          style={{ width: 44, height: 44, borderRadius: 22,
            backgroundColor: PILL_BG, alignItems: 'center',
            justifyContent: 'center' }}>
          <Text style={{ color: PILL_TEXT, fontWeight: '800' }}>+</Text>
        </TouchableOpacity>
      </Row>
    </View>
  );

  return (
    <Screen title="My generations"
      context="Turn verses and their recitation into a video to share">
      <Card>
        <Text style={{ fontSize: 17, fontWeight: '800', color: INK }}>
          Create a video</Text>
        <Muted>Category, reciter, surah and ayah range — music-free by
          default, source labelled on the card.</Muted>
        <Text style={{ fontWeight: '800', color: INK, marginTop: 14 }}>
          Category</Text>
        <Row style={{ marginTop: 8, flexWrap: 'wrap' }}>
          {VIDEO_CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={category === c}
              onPress={() => setCategory(c)} />
          ))}
        </Row>
        <Text style={{ fontWeight: '800', color: INK, marginTop: 14 }}>
          Reciter</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 6, paddingRight: 8 }}>
          {TAYIBA_RECITERS.map((r) => (
            <Chip key={r.id} label={r.name} selected={reciterId === r.id}
              onPress={() => setReciterId(r.id)} />
          ))}
        </ScrollView>
        <Text style={{ fontWeight: '800', color: INK, marginTop: 8 }}>
          Surah</Text>
        <TextInput value={query} onChangeText={setQuery}
          placeholder="Search surah name or number…"
          placeholderTextColor="#9A9AA0" accessibilityLabel="Search surahs"
          style={{ backgroundColor: '#F2F2F4', borderRadius: 999,
            paddingHorizontal: 16, minHeight: 46, color: INK,
            fontSize: 14.5, marginTop: 8 }} />
        <Row style={{ marginTop: 8, flexWrap: 'wrap' }}>
          {surahHits.map((x) => (
            <Chip key={x.n} label={`${x.n}. ${surahDisplayName(x.n)}`}
              selected={surahN === x.n}
              onPress={() => { setSurahN(x.n); setFrom(1);
                setTo(Math.min(3, x.ayahs)); }} />
          ))}
        </Row>
        <Row style={{ marginTop: 12 }}>
          {stepper('From ayah', from, setFrom, surah.ayahs)}
          {stepper('To ayah', to, setTo, surah.ayahs)}
        </Row>
        <Text style={{ fontWeight: '800', color: INK, marginTop: 14 }}>
          Template</Text>
        <Row style={{ marginTop: 8 }}>
          {(['9:16', '1:1'] as const).map((t) => (
            <Chip key={t} label={t === '9:16' ? '9:16 portrait' : '1:1 square'}
              selected={template === t} onPress={() => setTemplate(t)} />
          ))}
        </Row>
        {/* Preview card */}
        <View style={{ alignSelf: 'center', marginTop: 18,
          width: template === '9:16' ? 190 : 250,
          height: template === '9:16' ? 338 : 250,
          borderRadius: 18, backgroundColor: '#131F38', borderWidth: 1.5,
          borderColor: GOLD, padding: 18, alignItems: 'center',
          justifyContent: 'center' }}>
          <Text style={{ color: '#E8C766', fontSize: 10.5,
            fontWeight: '800', letterSpacing: 1.1, textAlign: 'center' }}>
            {category.toUpperCase()}</Text>
          <Text style={{ fontFamily: QURAN_FONT, color: '#FFF9EA',
            fontSize: 30, lineHeight: 50, writingDirection: 'rtl',
            textAlign: 'center', marginTop: 10 }}>
            {SURAH_AR[surahN - 1]}</Text>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15,
            textAlign: 'center', marginTop: 8 }}>
            {surahDisplayName(surahN)} {range.from}–{range.to}</Text>
          <Text style={{ color: '#C9D2E4', fontSize: 12,
            textAlign: 'center', marginTop: 4 }}>
            {reciter?.name} · Quran Tayiba</Text>
        </View>
        {progress !== null ? (
          <View accessibilityLiveRegion="polite" style={{ marginTop: 16 }}>
            <Text style={{ fontWeight: '800', color: BROWN }}>
              Creating video… {progress}%</Text>
            <View style={{ height: 10, borderRadius: 5,
              backgroundColor: '#EAD9AC', marginTop: 8, overflow: 'hidden' }}>
              <View style={{ width: `${progress}%`, height: 10,
                backgroundColor: BROWN }} />
            </View>
            <Muted>Simulated preview render — no video file is produced
              here; the native app exports the licensed recitation.</Muted>
          </View>
        ) : (
          <Btn label={generations.length
            ? '+ Create video' : '+ Create your first video'}
            onPress={create} style={{ marginTop: 16 }} />
        )}
        {!!msg && <Muted style={{ marginTop: 8 }}>{msg}</Muted>}
      </Card>

      <SectionTitle>Your videos</SectionTitle>
      {generations.length === 0 && (
        <Card><P>No generations yet — create your first video above.
          Saved videos stay on this device.</P></Card>
      )}
      {generations.map((g) => (
        <Card key={g.id}>
          <Text style={{ fontWeight: '800', fontSize: 15.5, color: INK }}>
            {g.title}</Text>
          <Muted>{g.category} · {g.template} ·{' '}
            {TAYIBA_RECITERS.find((r) => r.id === g.reciterId)?.name} ·{' '}
            {new Date(g.createdAt).toLocaleDateString()}</Muted>
          <Row style={{ marginTop: 10, flexWrap: 'wrap' }}>
            <Btn label="▶ Watch" onPress={() => go('Player', {
              mode: 'watch', surah: g.surah, ayah: g.from,
              reciterId: g.reciterId })} />
            <SimulatedDownload label="Download" doneLabel="Simulated — not offline"
              size="~18 MB" done={!!s.prefs[`dlGen_${g.id}`]}
              onDone={() => setPref(`dlGen_${g.id}`, true)} />
            <Btn ghost label="Share" onPress={() => Share.share({
              message: `${g.title} — Quran Tayiba (preview generation)`,
            }).catch(() => {})} />
            <Btn ghost label="Delete" onPress={() => setPref('generations',
              JSON.stringify(readGenerations(s.prefs)
                .filter((x) => x.id !== g.id)))} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
