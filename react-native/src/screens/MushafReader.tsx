import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Platform, ScrollView, Share, Text, TextInput, TouchableOpacity,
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
 * page pill at the foot. Tap toggles the toolbar; tap an ayah for its
 * menu; swipe right = next page (RTL book order).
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

/** Ornate surah header band — original geometric ornament, gold/brown. */
function SurahBand({ n }: { n: number }) {
  const s = SURAHS[n - 1];
  const rosette = (side: 'left' | 'right') => (
    <View style={{ width: 34, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 13, height: 13, borderWidth: 1.4, borderColor: GOLD,
        transform: [{ rotate: '45deg' }] }} />
      <View style={{ position: 'absolute', width: 5, height: 5, borderRadius: 3,
        backgroundColor: GOLD }} />
      <Text style={{ position: 'absolute', [side]: -2, color: GOLD, fontSize: 13 }}>❧</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10,
      marginBottom: 4, borderWidth: 1.4, borderColor: GOLD, borderRadius: 6,
      backgroundColor: '#FBF0D2', paddingVertical: 5, paddingHorizontal: 8 }}>
      {rosette('left')}
      <Text style={{ color: PILL_TEXT, fontSize: 11.5, fontWeight: '700',
        minWidth: 52, textAlign: 'center' }}>{s.ayahs} ayahs</Text>
      <Text style={{ flex: 1, textAlign: 'center', color: INK,
        fontFamily: 'UthmanicHafs', fontSize: 24, lineHeight: 38,
        writingDirection: 'rtl' }}>سُورَةُ {SURAH_AR[n - 1]}</Text>
      <Text style={{ color: PILL_TEXT, fontSize: 11.5, fontWeight: '700',
        minWidth: 52, textAlign: 'center' }}>Juz’ {s.juz}</Text>
      {rosette('right')}
    </View>
  );
}

type AyahRef = { ayah: PageAyah } | null;

export function MushafPage() {
  const { s, update, go } = useApp();
  const { width, height } = useWindowDimensions();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const page = Math.min(604, Math.max(1, s.mushafPositions?.[edition.id] || 1));
  const [ayahs, setAyahs] = useState<PageAyah[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [chrome, setChrome] = useState(false);
  const [sheet, setSheet] = useState<AyahRef>(null);
  const [playing, setPlaying] = useState<number | null>(null); // global ayah no.
  const soundRef = useRef<Audio.Sound | null>(null);
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const controlPressAt = useRef(0);
  const fade = useRef(new Animated.Value(1)).current;

  // KFGQPC Uthmanic Hafs at screenshot scale: ~34pt at 390 wide,
  // auto-fit so 15 lines fill the page height exactly.
  const prefScale = (Number(s.prefs.fontSize) || 30) / 30;
  const byWidth = 34 * (Math.min(width, 430) / 390);
  const byHeight = Math.max(height - 190, 420) / 15 / 1.92;
  const fontSize = Math.round(Math.min(36, Math.max(24,
    Math.min(byWidth, byHeight) * prefScale)));
  const lineHeight = Math.round(fontSize * 1.92);

  const setPage = useCallback((p: number) => {
    const next = Math.min(604, Math.max(1, p));
    if (next === page) return;
    Animated.sequence([
      Animated.timing(fade, { toValue: 0.25, duration: 90, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
    const first = SURAHS.filter((x) => x.page <= next).pop() ?? SURAHS[0];
    update({
      mushafPositions: { ...s.mushafPositions, [edition.id]: next },
      lastRead: `${surahDisplayName(first.n)} · page ${next}`, lastSurah: first.n,
    });
  }, [page, s.mushafPositions, edition.id, update, fade]);

  useEffect(() => {
    let live = true;
    setFailed(false);
    fetchMushafPage(page)
      .then((d) => { if (live) { setAyahs(d.ayahs); preloadAdjacent(page); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [page]);

  const stopAudio = useCallback(async () => {
    const snd = soundRef.current;
    soundRef.current = null;
    setPlaying(null);
    if (snd) { try { await snd.stopAsync(); await snd.unloadAsync(); } catch {} }
  }, []);
  useEffect(() => () => { stopAudio(); }, [stopAudio, page]);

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

  const first = ayahs?.[0];
  const juz = first?.juz ?? Math.min(30, Math.ceil(page / 20));
  const surahN = first?.surah.number ??
    (SURAHS.filter((x) => x.page <= page).pop()?.n ?? 1);
  // "Quarter of Hizb N" appears only on pages where a rub‘ al-hizb
  // boundary falls (hizbQuarter changes mid-page), as in the recording.
  const quarterChange = ayahs?.find((a, i) =>
    i > 0 && a.hizbQuarter !== ayahs[i - 1].hizbQuarter);
  const pagePillLabel = quarterChange
    ? `Quarter of Hizb ${Math.ceil(quarterChange.hizbQuarter / 4)}   ${page}`
    : String(page);
  const pageBookmarkKey = `page:${page}`;
  const pageBookmarked = s.bookmarks.includes(pageBookmarkKey);
  const toggleBookmark = (key: string) => update({
    bookmarks: s.bookmarks.includes(key)
      ? s.bookmarks.filter((b: string) => b !== key)
      : [...s.bookmarks, key],
  });

  // Group consecutive ayahs by surah so a surah starting mid-page gets
  // its band + Basmala inline, then justified flowing text.
  const groups = useMemo(() => {
    const out: { surah: number; items: PageAyah[] }[] = [];
    for (const a of ayahs ?? []) {
      const last = out[out.length - 1];
      if (last && last.surah === a.surah.number) last.items.push(a);
      else out.push({ surah: a.surah.number, items: [a] });
    }
    return out;
  }, [ayahs]);

  const onTouchStart = (e: any) => {
    touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, t: Date.now() };
  };
  const onTouchEnd = (e: any) => {
    const t0 = touch.current;
    touch.current = null;
    if (!t0) return;
    const dx = e.nativeEvent.pageX - t0.x;
    const dy = e.nativeEvent.pageY - t0.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // RTL book order: drag left→right advances to the next page.
      setPage(dx > 0 ? page + 1 : page - 1);
    } else if (Math.abs(dx) < 9 && Math.abs(dy) < 9 && Date.now() - t0.t < 400 &&
               Date.now() - controlPressAt.current > 350) {
      setChrome((c) => !c);
    }
  };
  const control = () => { controlPressAt.current = Date.now(); };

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

  return (
    <View style={{ flex: 1, backgroundColor: PAGE_CREAM }}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* Hairline gilt frame inset, as on the printed page. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 6, left: 6,
        right: 6, bottom: 6, borderWidth: 1, borderColor: '#EAD9AC',
        borderRadius: 20 }} />

      {/* Top pills: bookmark+Juz' · grid · surah name. */}
      <View style={{ flexDirection: 'row', alignItems: 'center',
        paddingTop: 50, paddingHorizontal: 12, gap: 0 }}>
        <TouchableOpacity accessibilityLabel={`Juz ${juz}. Bookmark this page`}
          onPressIn={control} onPress={() => toggleBookmark(pageBookmarkKey)}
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
            zIndex: 2 }]}>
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

      {/* The page itself. */}
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 10,
            paddingBottom: 84, minHeight: '100%' }}>
          {ayahs === null && !failed && (
            <Text style={{ textAlign: 'center', color: '#9A8655', marginTop: 60,
              fontSize: 15 }}>Loading page {page}…</Text>
          )}
          {failed && (
            <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 24 }}>
              <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 28, color: INK,
                writingDirection: 'rtl' }}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
              <Text style={{ color: '#6E5518', textAlign: 'center', marginTop: 14,
                fontSize: 14.5, lineHeight: 21 }}>
                Page {page} could not be loaded — no substitute text is shown.
                Check your connection, then swipe or tap Retry.
              </Text>
              <TouchableOpacity accessibilityLabel="Retry loading page"
                onPressIn={control}
                onPress={() => { setFailed(false); setAyahs(null);
                  fetchMushafPage(page).then((d) => setAyahs(d.ayahs))
                    .catch(() => setFailed(true)); }}
                style={[pillStyle, { marginTop: 16, backgroundColor: BROWN }]}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
          {groups.map((g) => {
            const startsSurah = g.items[0].numberInSurah === 1;
            return (
              <View key={`${g.surah}-${g.items[0].number}`}>
                {startsSurah && <SurahBand n={g.surah} />}
                {startsSurah && g.surah !== 1 && g.surah !== 9 && (
                  <Text style={{ textAlign: 'center', color: INK,
                    fontFamily: 'UthmanicHafs', fontSize: fontSize + 2,
                    lineHeight: lineHeight, writingDirection: 'rtl' }}>
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </Text>
                )}
                <Text style={{ color: INK, fontFamily: 'UthmanicHafs',
                  fontSize, lineHeight, textAlign: 'justify',
                  writingDirection: 'rtl' }}>
                  {g.items.map((a) => {
                    const ref = `${a.surah.number}:${a.numberInSurah}`;
                    const marked = !!s.marks[ref];
                    const isPlaying = playing === a.number;
                    return (
                      <Text key={a.number}
                        onPressIn={control}
                        onPress={() => setSheet({ ayah: a })}
                        accessibilityLabel={`Ayah ${ref}`}
                        style={{
                          backgroundColor: isPlaying ? '#F3E2AC'
                            : marked ? '#F7EBC8' : 'transparent',
                        }}>
                        {a.text}{' '}
                        <Text style={{ color: '#A97B1F',
                          fontSize: fontSize * 0.62,
                          ...(Platform.OS === 'web' ? {
                            borderWidth: 1.4, borderColor: '#C29A3B',
                            borderRadius: 999, paddingHorizontal: 5,
                            paddingVertical: 1, backgroundColor: '#FFF3D6',
                          } as any : {}) }}>
                          {arabicIndic(a.numberInSurah)}
                        </Text>{' '}
                      </Text>
                    );
                  })}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* Foot page pill — odd pages right, even pages left (book spread). */}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 24,
        ...(page % 2 === 1 ? { right: 18 } : { left: 18 }) }}>
        <View style={[pillStyle, { minHeight: 48, paddingHorizontal: 16 }]}>
          <View style={{ borderWidth: 1.4, borderColor: GOLD, borderRadius: 10,
            paddingHorizontal: 12, paddingVertical: 3 }}>
            <Text style={[pillText, { fontSize: 16 }]}>{pagePillLabel}</Text>
          </View>
        </View>
      </View>

      {/* Tap-toggled toolbar. */}
      {chrome && (
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: 70 }}>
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
              () => toggleBookmark(pageBookmarkKey), pageBookmarked)}
            {toolBtn('⌕', 'Search', () => go('Search'))}
            {toolBtn('⚙', 'Settings', () => go('ReadingSettings'))}
            {toolBtn('⇪', 'Share', () => Share.share({
              message: `${surahDisplayName(surahN)} · Mushaf page ${page} — ATHAR Golden`,
            }).catch(() => {}))}
            {toolBtn('⇄', 'Cover', () => go('Cover'))}
          </View>
          <Text style={{ textAlign: 'center', color: '#9A8655', fontSize: 11,
            marginTop: 7, fontWeight: '600' }}>
            {PREVIEW_LABEL} · QPC Hafs text: Quran Foundation · KFGQPC Uthmanic Hafs · swipe right for next page
          </Text>
        </View>
      )}

      {sheet && (
        <AyahSheet ayah={sheet.ayah} playing={playing === sheet.ayah.number}
          onClose={() => setSheet(null)}
          onSearch={() => { setSheet(null); go('Search'); }}
          onPlay={() => playAyah(sheet.ayah.number)} />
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
 * Quran cover (recording f008): navy/gold cover, Current badge, Arabic
 * title, Continue reading (brown) + Start from Al-Fatihah (beige),
 * Add new Quran Copy. No tab bar on this route either.
 */
export function Cover() {
  const { s, update, go, back, canGoBack } = useApp();
  const { width } = useWindowDimensions();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const page = s.mushafPositions?.[edition.id] || 1;
  const [added, setAdded] = useState('');
  const coverW = Math.min(300, width - 96);
  const addCopy = () => {
    const next = MUSHAFS.find((m) => !s.copies.includes(m.id));
    if (!next) { setAdded('All preview copies are already in your library.'); return; }
    update({ copies: [...s.copies, next.id] });
    setAdded(`${next.name} added to My Quran Copies.`);
  };
  const beigeBtn = (label: string, onPress: () => void, brown = false) => (
    <TouchableOpacity accessibilityLabel={label} onPress={onPress}
      style={{ backgroundColor: brown ? '#8A5A12' : PILL_BG, borderRadius: 999,
        paddingHorizontal: 22, paddingVertical: 14, alignItems: 'center' }}>
      <Text style={{ color: brown ? '#FFF' : PILL_TEXT, fontSize: 15.5,
        fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flex: 1, backgroundColor: '#F7ECD2' }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22,
        paddingTop: 54, paddingBottom: 44, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', width: '100%',
          justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity accessibilityLabel="Back"
            onPress={() => (canGoBack ? back() : go('Books'))}
            style={[pillStyle, { backgroundColor: '#FFFDF4' }]}>
            <Text style={{ color: PILL_TEXT, fontSize: 17, fontWeight: '800' }}>‹</Text>
          </TouchableOpacity>
          <View style={[pillStyle, { backgroundColor: '#FFFDF4' }]}>
            <Text style={pillText}>◎  English</Text>
          </View>
        </View>

        <View style={{ marginTop: 26 }}>
          <CoverArtwork width={coverW} />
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

        <Text style={{ fontFamily: 'UthmanicHafs', fontSize: 30, lineHeight: 48,
          color: INK, writingDirection: 'rtl', marginTop: 22 }}>
          مصحف التلاوة
        </Text>
        <Text style={{ color: '#5C4A1E', fontSize: 14.5, textAlign: 'center' }}>
          {edition.name} · {edition.riwayah} · {edition.pages} pages
        </Text>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 24,
          flexWrap: 'wrap', justifyContent: 'center' }}>
          {beigeBtn(`Continue reading`, () => go('Quran'), true)}
          {beigeBtn('Start from Al-Fatihah', () => {
            update({ mushafPositions: { ...s.mushafPositions, [edition.id]: 1 },
              lastRead: 'Al-Fatihah · page 1', lastSurah: 1 });
            go('Quran');
          })}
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
