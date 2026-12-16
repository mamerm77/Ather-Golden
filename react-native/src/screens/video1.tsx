import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform, ScrollView, Share, Text, TextInput, TouchableOpacity, View,
  useWindowDimensions,
} from 'react-native';
import { BROWN, LanguagePill } from '../components/ui';
import { CoverEditionPicker, PhotorealCover } from '../components/PhotorealCover';
import {
  canAddCopy, carouselDotsLabel, copyNamePrefKey, countdownLabel,
  hizbQuartersForJuz, juzForPage, minutesUntilPrayer, pageFromEdgeY,
  resolveCopyName, revelationPlace, sanitiseCopyName, sortSavedItems,
  SavedSort,
} from '../components/goldenGaps';
import { MUSHAFS } from '../data/content';
import { SURAH_AR } from '../data/golden';
import { prayerCity } from '../data/imuslim360';
import { SURAHS, surahDisplayName } from '../data/surahs';
import { TAYIBA_RECITERS } from '../data/tayiba';
import { fetchPrayer } from '../services/api';
import {
  SAVED_DUBAI_TIMINGS, minutesInTimeZone, nextPrayer, timingMinutes,
} from '../services/prayerTime';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import { ExploreView, ExploreViewPanel } from './video2';

/**
 * Video 1 gaps (Golden Quran clone spec §0.5/§5/§6.2b/§6.7), preview
 * only, original code-drawn artwork throughout: Explore Mode overlay,
 * the four-tab Index (Surah List · Parts · Notes · Bookmarks), the
 * vertical copies carousel and the Add-copy sheet. Everything reuses
 * existing state/data (copies, bookmarks, notes, prayer city, reciter
 * pref); unlicensed edition artwork and the simulated download are
 * labelled as such, never presented as real.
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

const circleBtn = (glyph: string, label: string, onPress: () => void,
  active = false) => (
  <TouchableOpacity accessibilityRole="button" key={label} accessibilityLabel={label}
    accessibilityState={{ selected: active }} onPress={onPress}
    activeOpacity={0.85}
    style={[{ width: 44, height: 44, borderRadius: 22, alignItems: 'center',
      justifyContent: 'center', backgroundColor: active ? BROWN : CARD },
      shadow]}>
    <Text style={{ color: active ? '#FFF' : PILL_TEXT, fontSize: 17,
      fontWeight: '800' }}>{glyph}</Text>
  </TouchableOpacity>
);

const chip = (label: string, selected: boolean, onPress: () => void) => (
  <TouchableOpacity accessibilityRole="button" key={label} accessibilityLabel={label}
    accessibilityState={{ selected }} onPress={onPress} activeOpacity={0.85}
    style={{ borderRadius: 999, paddingHorizontal: 14, minHeight: 44,
      justifyContent: 'center',
      backgroundColor: selected ? BROWN : PILL_BG }}>
    <Text style={{ color: selected ? '#FFF' : PILL_TEXT, fontSize: 13,
      fontWeight: '800' }}>{label}</Text>
  </TouchableOpacity>
);

/* ---------------- Explore Mode overlay (§6.2b) ------------------- */

const EXPLORE_TABS = [
  { name: 'Dashboard', glyph: '⌂' }, { name: 'Books', glyph: '▤' },
  { name: 'Audio', glyph: '♪' }, { name: 'Alerts', glyph: '✦' },
  { name: 'Tools', glyph: '⚒' }, { name: 'Quran', glyph: '❋' },
] as const;

const clock12 = (raw: string) => {
  const m = timingMinutes(raw);
  if (m === null) return raw.slice(0, 5);
  const h = Math.floor(m / 60);
  return `${String(h % 12 || 12).padStart(2, '0')}:` +
    `${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export function ExploreOverlay({ page, surahN, juz, playing, paused,
  bookmarked, onClose, onPlayFromPage, onOpenIndex, onToggleBookmark,
  onCommitPage }: {
  page: number; surahN: number; juz: number;
  playing: boolean; paused: boolean; bookmarked: boolean;
  onClose: () => void; onPlayFromPage: () => void;
  onOpenIndex: (tab?: 'surahs' | 'parts' | 'notes' | 'bookmarks') => void;
  onToggleBookmark: () => void;
  onCommitPage: (page: number) => void;
}) {
  const { s, go, setPref } = useApp();
  const { height } = useWindowDimensions();
  const city = prayerCity(s.location);
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [savedFallback, setSavedFallback] = useState(false);
  const [tick, setTick] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [sections, setSections] = useState(
    { prayer: true, recitation: true, tabs: true });
  const [menu, setMenu] = useState(false);
  // Video 2: view menu (Bookmarks/Pages/Spreads/Vertical/Vertical
  // with translation) + zoom slider %, persisted per reader.
  const [viewMode, setViewMode] = useState<ExploreView>(
    (['pages', 'spreads', 'vertical', 'translation']
      .includes(String(s.prefs.exploreView))
      ? String(s.prefs.exploreView) : 'pages') as ExploreView);
  const [viewMenu, setViewMenu] = useState(false);
  const zoom = Number(s.prefs.exploreZoom) || 100;
  const setZoom = (pct: number) => setPref('exploreZoom', pct);
  const setView = (v: ExploreView) => {
    setViewMode(v); setPref('exploreView', v); setViewMenu(false);
  };
  const [scrubPage, setScrubPage] = useState<number | null>(null);
  const trackRef = useRef({ top: 0, h: 1 });

  useEffect(() => {
    let live = true;
    fetchPrayer(city.name, city.country, city.method)
      .then((d: any) => { if (live) setTimings(d.timings); })
      .catch(() => {
        if (live && city.name === 'Dubai') {
          setTimings(SAVED_DUBAI_TIMINGS); setSavedFallback(true);
        }
      });
    const id = setInterval(() => setTick((t) => t + 1), 20000);
    return () => { live = false; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.name]);

  const next = timings ? nextPrayer(timings, new Date(), city.timeZone) : null;
  const countdown = next && timings
    ? countdownLabel(minutesUntilPrayer(
        minutesInTimeZone(new Date(), city.timeZone),
        timingMinutes(next.time) ?? 0, next.tomorrow))
    : null;
  void tick;
  const reciter = TAYIBA_RECITERS.find(
    (r) => r.id === s.prefs.reciterId) ?? TAYIBA_RECITERS[0];
  const cycleReciter = () => {
    const i = TAYIBA_RECITERS.findIndex((r) => r.id === reciter?.id);
    setPref('reciterId',
      TAYIBA_RECITERS[(i + 1) % TAYIBA_RECITERS.length].id);
  };
  const leave = (route: string) => { onClose(); go(route); };
  const trackH = Math.max(160, height * 0.42);
  const shownPage = scrubPage ?? page;
  const thumbTop = ((shownPage - 1) / 603) * (trackH - 54);
  const onScrub = (e: any) => setScrubPage(pageFromEdgeY(
    e.nativeEvent.pageY, trackRef.current.top, trackRef.current.h));
  const endScrub = () => {
    if (scrubPage && scrubPage !== page) onCommitPage(scrubPage);
    setScrubPage(null);
  };
  const menuItem = (label: string, onPress: () => void) => (
    <TouchableOpacity accessibilityRole="button" key={label} accessibilityLabel={label}
      onPress={() => { setMenu(false); onPress(); }}
      style={{ paddingHorizontal: 16, minHeight: 46,
        justifyContent: 'center' }}>
      <Text style={{ color: INK, fontSize: 15, fontWeight: '700' }}>
        {label}</Text>
    </TouchableOpacity>
  );

  return (
    <View accessibilityLabel="Explore Mode"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 55,
        // Faded page: the printed leaf stays visible, dimmed and
        // softened behind the Explore surface (never re-typeset).
        backgroundColor: 'rgba(242,238,226,0.84)',
        ...(Platform.OS === 'web'
          ? { backdropFilter: 'blur(2px) saturate(0.75)' } as any : {}) }}>
      {/* Header: gear · search · Explore Mode · filter · close */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8,
        flexWrap: 'wrap', rowGap: 8,
        paddingTop: Platform.OS === 'web' ? 14 : 48, paddingHorizontal: 14 }}>
        {circleBtn('⚙', 'Reading settings',
          () => leave('ReadingSettings'))}
        {circleBtn('⌕', 'Search', () => leave('Search'))}
        <Text numberOfLines={1} style={{ flex: 1, minWidth: 96,
          textAlign: 'center', fontSize: 19,
          fontWeight: '800', color: INK }}>Explore Mode</Text>
        {circleBtn('▦', 'View menu: Bookmarks, Pages, Spreads, Vertical, Vertical with translation',
          () => setViewMenu((v) => !v), viewMenu)}
        {circleBtn('⧩', 'Filter Explore sections',
          () => setShowFilters((v) => !v), showFilters)}
        {circleBtn('✕', 'Close Explore Mode', onClose)}
      </View>
      {showFilters && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8,
          paddingHorizontal: 14, marginTop: 12 }}>
          {chip('All', sections.prayer && sections.recitation && sections.tabs,
            () => setSections({ prayer: true, recitation: true, tabs: true }))}
          {chip('Next prayer', sections.prayer, () => setSections(
            (v) => ({ ...v, prayer: !v.prayer })))}
          {chip('Recitation', sections.recitation, () => setSections(
            (v) => ({ ...v, recitation: !v.recitation })))}
          {chip('Tabs', sections.tabs, () => setSections(
            (v) => ({ ...v, tabs: !v.tabs })))}
        </View>
      )}

      {viewMenu && (
        <View style={[{ marginHorizontal: 14, marginTop: 12,
          backgroundColor: CARD, borderRadius: 18, paddingVertical: 6 },
          shadow]}>
          {([
            ['bookmarks', '☆ Bookmarks'],
            ['pages', '▤ Pages'],
            ['spreads', '▦ Two-page spreads'],
            ['vertical', '☰ Vertical page scrolling'],
            ['translation', '文 Vertical with translation'],
          ] as const).map(([id, label]) => (
            <TouchableOpacity accessibilityRole="button" key={id} accessibilityLabel={label}
              accessibilityState={{ selected: viewMode === id }}
              onPress={() => id === 'bookmarks'
                ? (setViewMenu(false), onOpenIndex('bookmarks'))
                : setView(id)}
              style={{ paddingHorizontal: 16, minHeight: 48,
                flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ flex: 1, color: INK, fontSize: 15,
                fontWeight: viewMode === id ? '800' : '600' }}>
                {label}</Text>
              {viewMode === id && (
                <Text style={{ color: BROWN, fontWeight: '800' }}>●</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
      {viewMode !== 'pages' && (
        <ExploreViewPanel mode={viewMode} page={page} zoom={zoom}
          onZoom={setZoom}
          onOpenPage={(target) => { onCommitPage(target); onClose(); }} />
      )}

      {/* Next-prayer countdown strip */}
      {viewMode === 'pages' && sections.prayer && (
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Next prayer — open Prayer"
          onPress={() => leave('Prayer')} activeOpacity={0.9}
          style={[{ marginHorizontal: 14, marginTop: 14,
            backgroundColor: CARD, borderRadius: 18, padding: 14,
            flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
          <Text style={{ fontSize: 22, color: BROWN, fontWeight: '800' }}>☾</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: INK }}>
              {next
                ? `${next.name} after ${countdown} · ${clock12(next.time)}`
                : 'Next prayer loading…'}
            </Text>
            <Text style={{ fontSize: 12.5, color: '#9A8655', marginTop: 2 }}>
              {city.name}{next?.tomorrow ? ' · tomorrow' : ''}
              {savedFallback ? ' · saved times, not live' : ''}
            </Text>
          </View>
          <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>
        </TouchableOpacity>
      )}

      {/* Right-edge mini-page scrubber thumb */}
      {viewMode === 'pages' && (
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={`Explore page scrubber. Page ${page} of 604. Drag to scrub`}
        accessibilityValue={{ min: 1, max: 604, now: shownPage,
          text: `Page ${shownPage} of 604` }}
        onAccessibilityAction={(e: any) => {
          const d = e.nativeEvent.actionName === 'increment' ? 10
            : e.nativeEvent.actionName === 'decrement' ? -10 : 0;
          if (d) onCommitPage(Math.min(604, Math.max(1, page + d)));
        }}
        onLayout={(e) => {
          trackRef.current = { top: e.nativeEvent.layout.y, h: trackH };
        }}
        onTouchStart={onScrub} onTouchMove={onScrub}
        onTouchEnd={endScrub} onTouchCancel={() => setScrubPage(null)}
        style={{ position: 'absolute', right: 6, top: height * 0.30,
          width: 44, height: trackH, alignItems: 'center' }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0,
          bottom: 0, width: 2, borderRadius: 1,
          backgroundColor: 'rgba(110,85,24,0.35)' }} />
        <View pointerEvents="none" style={[{ position: 'absolute',
          top: thumbTop, width: 38, height: 54, borderRadius: 7,
          backgroundColor: CREAM, borderWidth: 1.4, borderColor: GOLD,
          alignItems: 'center', justifyContent: 'center', gap: 3 }, shadow]}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ width: 24 - i * 4, height: 2,
              borderRadius: 1, backgroundColor: 'rgba(110,85,24,0.5)' }} />
          ))}
          <Text style={{ fontSize: 10, fontWeight: '800', color: PILL_TEXT }}>
            {shownPage}</Text>
        </View>
        {scrubPage !== null && (
          <View pointerEvents="none" style={{ position: 'absolute',
            right: 50, top: Math.max(0, thumbTop + 8),
            backgroundColor: 'rgba(58,46,18,0.94)', borderRadius: 12,
            paddingHorizontal: 12, paddingVertical: 8, minWidth: 140 }}>
            <Text style={{ color: CREAM, fontSize: 14, fontWeight: '800' }}>
              Page {scrubPage} · Juz’ {juzForPage(scrubPage)}</Text>
            <Text style={{ color: '#E8C766', fontSize: 12,
              fontWeight: '700' }}>Release to open</Text>
          </View>
        )}
      </View>
      )}

      {viewMode === 'pages' && <View style={{ flex: 1 }} />}

      {/* Bottom: surah · Page n · ellipsis, reciter, tabs hint */}
      <View style={{ paddingHorizontal: 14, paddingBottom: 16, gap: 10 }}>
        {menu && (
          <View style={[{ backgroundColor: CARD, borderRadius: 18,
            paddingVertical: 6, alignSelf: 'stretch' }, shadow]}>
            {menuItem('Open Index', () => onOpenIndex())}
            {menuItem(bookmarked ? 'Remove page bookmark'
              : 'Bookmark this page', onToggleBookmark)}
            {menuItem('Search', () => leave('Search'))}
            {menuItem('Reading settings', () => leave('ReadingSettings'))}
            {menuItem('Share page', () => Share.share({
              message: `${surahDisplayName(surahN)} · Mushaf page ${page} — Quran Tayiba`,
            }).catch(() => {}))}
            {menuItem('Close Explore Mode', onClose)}
          </View>
        )}
        <View style={[{ backgroundColor: CARD, borderRadius: 18,
          paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row',
          alignItems: 'center', gap: 10 }, shadow]}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open Index"
            onPress={() => onOpenIndex()} style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontSize: 16,
              fontWeight: '800', color: INK }}>
              {surahDisplayName(surahN)}{'  '}
              <Text style={{ fontFamily: QURAN_FONT, fontSize: 19 }}>
                {SURAH_AR[surahN - 1]}</Text>
            </Text>
            <Text style={{ fontSize: 13, color: '#9A8655', marginTop: 1 }}>
              Page {page} · Juz’ {juz}</Text>
          </TouchableOpacity>
          {circleBtn('…', 'More Explore actions',
            () => setMenu((v) => !v), menu)}
        </View>
        {sections.recitation && (
          <View style={[{ backgroundColor: CARD, borderRadius: 18,
            paddingHorizontal: 14, paddingVertical: 10,
            flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
            <TouchableOpacity accessibilityRole="button"
              accessibilityLabel={playing && !paused
                ? 'Pause recitation'
                : `Play from this page, page ${page}, reciter ${reciter?.name}`}
              onPress={onPlayFromPage} activeOpacity={0.85}
              style={{ width: 48, height: 48, borderRadius: 24,
                backgroundColor: BROWN, alignItems: 'center',
                justifyContent: 'center' }}>
              <Text style={{ color: '#FFF', fontSize: 17,
                fontWeight: '800' }}>
                {playing && !paused ? '❚❚' : '▶'}</Text>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ fontSize: 15,
                fontWeight: '800', color: INK }}>{reciter?.name}</Text>
              <Text style={{ fontSize: 12.5, color: '#9A8655' }}>
                {playing && !paused ? 'Playing' : 'Play from this page'}
                {' '}· {reciter?.style}</Text>
            </View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Change reciter"
              onPress={cycleReciter}
              style={{ backgroundColor: PILL_BG, borderRadius: 999,
                paddingHorizontal: 12, minHeight: 44,
                justifyContent: 'center' }}>
              <Text style={{ color: PILL_TEXT, fontSize: 12.5,
                fontWeight: '800' }}>Change</Text>
            </TouchableOpacity>
          </View>
        )}
        {sections.tabs && (
          <View>
            <View style={[{ flexDirection: 'row', backgroundColor: CARD,
              borderRadius: 999, padding: 5 }, shadow]}>
              {EXPLORE_TABS.map((t) => {
                const selected = t.name === 'Quran';
                return (
                  <TouchableOpacity accessibilityRole="button" key={t.name}
                    accessibilityLabel={`${t.name} tab`}
                    accessibilityState={{ selected }}
                    onPress={() => (selected ? onClose() : leave(t.name))}
                    style={{ flex: 1, alignItems: 'center', minHeight: 50,
                      justifyContent: 'center', borderRadius: 999,
                      backgroundColor: selected ? '#FBF3DC' : 'transparent' }}>
                    <Text style={{ fontSize: 18, fontWeight: '800',
                      color: selected ? BROWN : '#9A8655' }}>{t.glyph}</Text>
                    <Text numberOfLines={1} adjustsFontSizeToFit
                      minimumFontScale={0.8} style={{ fontSize: 10.5,
                      fontWeight: selected ? '800' : '600',
                      color: selected ? BROWN : '#9A8655' }}>{t.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={{ textAlign: 'center', fontSize: 11.5,
              color: PILL_TEXT, marginTop: 7 }}>
              Tabs stay available in Explore Mode — Quran returns to the page.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

/* ---------------- Index: Surah List · Parts · Notes · Bookmarks -- */

type IndexTab = 'surahs' | 'parts' | 'notes' | 'bookmarks';
const INDEX_TABS: { id: IndexTab; label: string }[] = [
  { id: 'surahs', label: 'Surah List' }, { id: 'parts', label: 'Parts' },
  { id: 'notes', label: 'Notes' }, { id: 'bookmarks', label: 'Bookmarks' },
];
const FRACTION_GLYPH = ['◔', '◑', '◕', '●'];
const FRACTION_LABEL = ['¼', '½', '¾', 'full'];

const surahAtPage = (page: number) =>
  SURAHS.filter((x) => x.page <= page).pop() ?? SURAHS[0];
const refPage = (key: string): number => {
  if (key.startsWith('page:')) return Number(key.slice(5)) || 1;
  const sn = Number(key.replace('ayah:', '').split(':')[0]);
  return SURAHS[sn - 1]?.page ?? 1;
};
const refTitle = (key: string): string => {
  if (key.startsWith('page:')) return `Mushaf page ${key.slice(5)}`;
  const ref = key.replace('ayah:', '');
  const sn = Number(ref.split(':')[0]);
  return sn >= 1 && sn <= 114
    ? `${surahDisplayName(sn)} · ${ref}` : ref;
};

export function IndexPanel({ currentPage, currentSurah, onClose,
  onOpenPage, onChangeCopy, initialTab = 'surahs' }: {
  currentPage: number; currentSurah: number;
  initialTab?: IndexTab;
  onClose?: () => void;
  onOpenPage: (page: number) => void;
  onChangeCopy: () => void;
}) {
  const { s, update } = useApp();
  const [tab, setTab] = useState<IndexTab>(initialTab);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SavedSort>('date');
  const edition = MUSHAFS.find(
    (m) => m.id === s.editionId && m.selectable) ?? MUSHAFS[0];
  const copyName = resolveCopyName(s.prefs, edition.id, edition.name);
  const query = q.trim().toLowerCase();

  const surahHits = SURAHS.filter((x) => !query ||
    x.name.toLowerCase().includes(query) ||
    surahDisplayName(x.n).toLowerCase().includes(query) ||
    String(x.n) === query || SURAH_AR[x.n - 1].includes(q.trim()) ||
    revelationPlace(x.n).toLowerCase() === query);
  const surahSections = useMemo(() => {
    const out: { juz: number; items: typeof surahHits }[] = [];
    for (const x of surahHits) {
      const last = out[out.length - 1];
      if (last && last.juz === x.juz) last.items.push(x);
      else out.push({ juz: x.juz, items: [x] });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const partSections = useMemo(() => Array.from({ length: 30 },
    (_, i) => i + 1).map((juz) => ({
      juz,
      items: hizbQuartersForJuz(juz).filter((p) => !query ||
        `juz ${p.juz}`.includes(query) || `hizb ${p.hizb}` === query ||
        String(p.page) === query ||
        surahDisplayName(surahAtPage(p.page).n).toLowerCase()
          .includes(query)),
    })).filter((sec) => sec.items.length > 0),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [q]);

  const noteItems = sortSavedItems(Object.entries(s.notes ?? {})
    .filter(([, text]) => String(text).trim())
    .map(([key, text], order) => ({ key, text: String(text), order,
      page: refPage(key) }))
    .filter((n) => !query || n.text.toLowerCase().includes(query) ||
      refTitle(n.key).toLowerCase().includes(query)), sort);
  const bookmarkItems = sortSavedItems((s.bookmarks ?? [])
    .map((key: string, order: number) => ({ key, order,
      page: refPage(key) }))
    .filter((b: { key: string; page: number }) => !query ||
      refTitle(b.key).toLowerCase().includes(query) ||
      String(b.page) === query), sort);

  const sectionHead = (label: string) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center',
      marginTop: 16, marginBottom: 6 }}>
      <View style={{ backgroundColor: PILL_BG, borderRadius: 999,
        minHeight: 32, paddingHorizontal: 14, justifyContent: 'center' }}>
        <Text style={{ color: PILL_TEXT, fontSize: 13,
          fontWeight: '800' }}>{label}</Text>
      </View>
      <View style={{ flex: 1, height: 1, backgroundColor: '#EAD9AC',
        marginLeft: 12 }} />
    </View>
  );
  const empty = (title: string, guidance: string) => (
    <View style={{ alignItems: 'center', paddingHorizontal: 28,
      paddingTop: 44 }}>
      <Text style={{ fontSize: 30, color: GOLD, fontWeight: '800' }}>☆</Text>
      <Text style={{ fontSize: 16, fontWeight: '800', color: INK,
        marginTop: 10, textAlign: 'center' }}>{title}</Text>
      <Text style={{ fontSize: 13.5, lineHeight: 20, color: '#9A8655',
        marginTop: 6, textAlign: 'center' }}>{guidance}</Text>
    </View>
  );
  const sortControl = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8,
      marginTop: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: '800', color: PILL_TEXT }}>
        Sort</Text>
      {chip('By date', sort === 'date', () => setSort('date'))}
      {chip('By page', sort === 'page', () => setSort('page'))}
    </View>
  );
  const savedRow = (key: string, title: string, detail: string,
    page: number, onRemove: () => void) => (
    <View key={key} style={{ flexDirection: 'row', alignItems: 'center',
      gap: 8, backgroundColor: CARD, borderRadius: 16,
      paddingHorizontal: 14, paddingVertical: 11, marginVertical: 4 }}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Open ${title}`}
        onPress={() => onOpenPage(page)} style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', fontSize: 15, color: INK }}>
          {title}</Text>
        <Text numberOfLines={2} style={{ color: '#9A8655', fontSize: 12.5,
          marginTop: 2 }}>{detail}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Remove ${title}`}
        onPress={onRemove}
        style={{ width: 44, height: 44, alignItems: 'center',
          justifyContent: 'center' }}>
        <Text style={{ color: '#B9B9BE', fontSize: 18,
          fontWeight: '800' }}>×</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: CREAM }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 21, fontWeight: '800', color: INK }}>
              Index</Text>
            <Text numberOfLines={1} style={{ fontSize: 13,
              color: '#9A8655', marginTop: 1 }}>
              {copyName} · {edition.riwayah}</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Change Quran copy"
            onPress={onChangeCopy} activeOpacity={0.85}
            style={{ backgroundColor: PILL_BG, borderRadius: 999,
              paddingHorizontal: 16, minHeight: 44,
              justifyContent: 'center' }}>
            <Text style={{ color: PILL_TEXT, fontSize: 13.5,
              fontWeight: '800' }}>Change</Text>
          </TouchableOpacity>
          {!!onClose && circleBtn('✕', 'Close Index', onClose)}
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: PILL_BG,
          borderRadius: 999, padding: 3, marginTop: 14 }}>
          {INDEX_TABS.map((t) => (
            <TouchableOpacity accessibilityRole="button" key={t.id} accessibilityLabel={`${t.label} tab`}
              accessibilityState={{ selected: tab === t.id }}
              onPress={() => setTab(t.id)}
              style={{ flex: 1, borderRadius: 999, minHeight: 44,
                alignItems: 'center', justifyContent: 'center',
                paddingHorizontal: 2,
                backgroundColor: tab === t.id ? CARD : 'transparent' }}>
              <Text numberOfLines={1} style={{ color: PILL_TEXT,
                fontWeight: '800', fontSize: 12.5 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput value={q} onChangeText={setQ}
          placeholder={tab === 'parts'
            ? 'Search juz, hizb, page or surah…'
            : tab === 'surahs'
              ? 'Search surah name, number, Arabic, Makki/Madani…'
              : `Search ${tab}…`}
          placeholderTextColor="#B4A276"
          accessibilityLabel="Search the Index"
          style={{ backgroundColor: CARD, borderRadius: 999,
            paddingHorizontal: 18, minHeight: 48, color: INK, fontSize: 15,
            marginTop: 12, borderWidth: 1, borderColor: '#EAD9AC' }} />
        {(tab === 'notes' || tab === 'bookmarks') && sortControl}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16,
        paddingTop: 4, paddingBottom: 40 }}>
        {tab === 'surahs' && (<>
          {surahSections.map((sec) => (
            <View key={sec.juz}>
              {sectionHead(`Juz’ ${sec.juz}`)}
              {sec.items.map((x) => {
                const current = x.n === currentSurah;
                return (
                  <TouchableOpacity accessibilityRole="button" key={x.n}
                    accessibilityLabel={`Read ${surahDisplayName(x.n)}, ${x.ayahs} ayahs, ${revelationPlace(x.n)}, page ${Math.min(604, x.page)}${current ? ', current surah' : ''}`}
                    accessibilityState={{ selected: current }}
                    onPress={() => onOpenPage(Math.min(604, x.page))}
                    style={{ flexDirection: 'row', alignItems: 'center',
                      backgroundColor: CARD, borderRadius: 16,
                      paddingHorizontal: 14, paddingVertical: 11,
                      marginVertical: 4,
                      borderWidth: current ? 1.6 : 0,
                      borderColor: GOLD }}>
                    <View style={{ width: 40, height: 40, borderRadius: 20,
                      borderWidth: 1.4, borderColor: GOLD,
                      backgroundColor: current ? GOLD : '#FBF3DC',
                      alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: current ? '#FFF' : BROWN,
                        fontWeight: '800', fontSize: 13.5 }}>
                        {current ? '●' : x.n}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ fontWeight: '800', fontSize: 15.5,
                        color: INK }}>
                        {current ? `${x.n}. ` : ''}
                        {surahDisplayName(x.n)}
                        {current ? ' · Current' : ''}</Text>
                      <Text style={{ color: '#9A8655', fontSize: 12.5 }}>
                        {x.ayahs} ayahs · {revelationPlace(x.n)} · page{' '}
                        {Math.min(604, x.page)}</Text>
                    </View>
                    <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                      fontSize: 25, color: INK, writingDirection: 'rtl',
                      flexShrink: 1, marginLeft: 8 }}>
                      {SURAH_AR[x.n - 1]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
          {surahHits.length === 0 && empty('No surah matches',
            `Nothing matches “${q}” — try a name, number or Arabic.`)}
        </>)}

        {tab === 'parts' && (<>
          {partSections.map((sec) => (
            <View key={sec.juz}>
              {sectionHead(`Juz’ ${sec.juz}`)}
              {sec.items.map((p) => {
                const surah = surahAtPage(p.page);
                const current = juzForPage(currentPage) === p.juz &&
                  Math.abs(currentPage - p.page) <= 2;
                return (
                  <TouchableOpacity accessibilityRole="button"
                    key={`${p.hizb}-${p.quarter}`}
                    accessibilityLabel={`${FRACTION_LABEL[p.quarter - 1]} of Hizb ${p.hizb}, quarter ${p.quarter}, page ${p.page}${p.exact ? '' : ', nearest page estimate'}`}
                    onPress={() => onOpenPage(p.page)}
                    style={{ flexDirection: 'row', alignItems: 'center',
                      backgroundColor: CARD, borderRadius: 16,
                      paddingHorizontal: 14, paddingVertical: 10,
                      marginVertical: 4,
                      borderWidth: current ? 1.6 : 0, borderColor: GOLD }}>
                    <View style={{ width: 40, height: 40, borderRadius: 20,
                      borderWidth: 1.4, borderColor: GOLD,
                      backgroundColor: '#FBF3DC', alignItems: 'center',
                      justifyContent: 'center' }}>
                      <Text style={{ color: BROWN, fontSize: 19,
                        fontWeight: '800' }}>
                        {FRACTION_GLYPH[p.quarter - 1]}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ fontWeight: '800', fontSize: 15,
                        color: INK }}>
                        Hizb {p.hizb} · {FRACTION_LABEL[p.quarter - 1]}
                        {p.quarter === 4 ? ' hizb' : ''}</Text>
                      <Text style={{ color: '#9A8655', fontSize: 12.5 }}>
                        {surahDisplayName(surah.n)} · page{' '}
                        {p.exact ? p.page : `~${p.page}`}</Text>
                    </View>
                    <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                      fontSize: 20, color: INK, writingDirection: 'rtl',
                      flexShrink: 1, marginLeft: 8 }}>
                      الحزب {p.hizb} · {SURAH_AR[surah.n - 1]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
          {partSections.length === 0 && empty('No part matches',
            `Nothing matches “${q}” — try a juz, hizb or page number.`)}
          <Text style={{ color: '#9A8655', fontSize: 12, lineHeight: 17,
            marginTop: 14, textAlign: 'center' }}>
            Juz’ start pages are exact; quarter pages marked ~ are the
            nearest printed page in this preview until licensed part
            metadata (with Arabic incipits) is bundled.
          </Text>
        </>)}

        {tab === 'notes' && (<>
          {noteItems.map((n) => savedRow(n.key, refTitle(n.key),
            `${n.text} · page ${n.page}`, n.page, () => {
              const notes = { ...s.notes }; delete notes[n.key];
              update({ notes });
            }))}
          {noteItems.length === 0 && empty(
            query ? 'No note matches' : 'No notes yet',
            query
              ? `Nothing matches “${q}”.`
              : 'Tap and hold a verse in the Mushaf, then choose Note ' +
                'to add one here. Notes stay on this device.')}
        </>)}

        {tab === 'bookmarks' && (<>
          {bookmarkItems.map((b) => savedRow(b.key, refTitle(b.key),
            b.key.startsWith('page:')
              ? `Page bookmark · Juz’ ${juzForPage(b.page)}`
              : `Verse bookmark · page ${b.page}`,
            b.page, () => update({ bookmarks: (s.bookmarks ?? [])
              .filter((x: string) => x !== b.key) })))}
          {bookmarkItems.length === 0 && empty(
            query ? 'No bookmark matches' : 'No bookmarks yet',
            query
              ? `Nothing matches “${q}”.`
              : 'Tap the bookmark pill or ribbon on a page, or tap ' +
                'and hold a verse and choose Bookmark. ' +
                '“Page bookmarked” confirms each page you mark.')}
        </>)}
      </ScrollView>
    </View>
  );
}

/* ---------------- Add copy sheet (§5.3) -------------------------- */

export const COPY_CATALOGUE: {
  id: string; segment: 'hafs' | 'other'; title: string; sub: string;
  size: string;
  /** D2: only the licensed Hafs edition in hand is selectable.
   *  Warsh/Qaloon and print-specific Hafs prints are catalogue-only
   *  licence-pending — never opened with substitute artwork. */
  selectable: boolean;
}[] = [
  { id: 'hafs', segment: 'hafs', title: 'Hafs Narration — Madinah print',
    sub: '2001 (1422H)', size: '~52 MB', selectable: true },
  { id: 'hafs-1985', segment: 'hafs',
    title: 'Hafs Narration — Madinah print', sub: '1985 (1405H)',
    size: '~48 MB', selectable: false },
  { id: 'hafs-2017', segment: 'hafs',
    title: 'Hafs Narration — Madinah print', sub: '2017 (1439H)',
    size: '~55 MB', selectable: false },
  { id: 'qaloon', segment: 'other', title: 'Qaloon Narration',
    sub: 'King Fahd print', size: '~50 MB', selectable: false },
  { id: 'warsh', segment: 'other', title: 'Warsh Narration',
    sub: 'Madinah print · Arabic', size: '~50 MB', selectable: false },
];
export const copySubtitle = (id: string): string =>
  COPY_CATALOGUE.find((c) => c.id === id)?.sub ??
  MUSHAFS.find((m) => m.id === id)?.riwayah ?? '';

/** Original two-page spread preview (layout only, not printed art). */
function SpreadPreview({ editionId }: { editionId: string }) {
  const page = (label: string, ar: string) => (
    <View style={{ flex: 1, backgroundColor: CREAM, borderWidth: 1,
      borderColor: '#E3D0A0', padding: 10, alignItems: 'center',
      justifyContent: 'center', minHeight: 168 }}>
      <View style={{ borderWidth: 1.4, borderColor: GOLD, borderRadius: 8,
        alignSelf: 'stretch', paddingVertical: 7, alignItems: 'center',
        backgroundColor: '#FBF0D2' }}>
        <Text style={{ fontFamily: QURAN_FONT, fontSize: 19, color: INK,
          writingDirection: 'rtl' }}>{ar}</Text>
      </View>
      {[0.92, 0.98, 0.88, 0.96, 0.9].map((w, i) => (
        <View key={i} style={{ width: `${w * 100}%`, height: 3,
          borderRadius: 2, marginTop: 11,
          backgroundColor: 'rgba(110,85,24,0.35)' }} />
      ))}
      <Text style={{ fontSize: 10.5, color: '#9A8655', marginTop: 12,
        fontWeight: '700' }}>{label}</Text>
    </View>
  );
  return (
    <View>
      <View style={{ flexDirection: 'row', borderRadius: 14,
        overflow: 'hidden', borderWidth: 1, borderColor: '#D9BC72' }}>
        {page('Page 2 · Al-Baqarah', 'سورة البقرة')}
        <View style={{ width: 3, backgroundColor: 'rgba(92,64,14,0.35)' }} />
        {page('Page 1 · Al-Fatihah', 'سورة الفاتحة')}
      </View>
      <Text style={{ fontSize: 11.5, color: '#9A8655', marginTop: 7,
        textAlign: 'center', lineHeight: 16 }}>
        {editionId.startsWith('hafs')
          ? 'Spread layout preview — the reader shows the printed ' +
            'Madinah page artwork for Hafs copies.'
          : 'Spread layout preview only — licensed printed artwork ' +
            'for this narration is pending, so the reader shows a ' +
            'labelled text fallback, never a substitute print.'}
      </Text>
    </View>
  );
}

type AddStage = 'list' | 'detail' | 'confirm' | 'downloading' | 'done';

export function AddCopySheet({ onClose, onAdded }: {
  onClose: () => void; onAdded?: (id: string) => void;
}) {
  const { s, update, setPref, go } = useApp();
  const [segment, setSegment] = useState<'hafs' | 'other'>('hafs');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [stage, setStage] = useState<AddStage>('list');
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const entry = COPY_CATALOGUE.find((c) => c.id === selectedId);
  const edition = MUSHAFS.find((m) => m.id === selectedId);
  const already = !!selectedId && (s.copies ?? []).includes(selectedId);
  const nameReady = canAddCopy(name);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);
  const startDownload = () => {
    if (!entry?.selectable) return; // D2 licence-pending: never add
    setStage('downloading'); setProgress(0);
    timer.current = setInterval(() => {
      setProgress((p) => {
        const nextP = Math.min(100, p + 4 + Math.round(Math.random() * 5));
        if (nextP >= 100 && timer.current) {
          clearInterval(timer.current); timer.current = null;
          // Simulated preview download: nothing is fetched; the copy
          // is added locally only when the progress completes.
          if (selectedId) {
            update({
              copies: (s.copies ?? []).includes(selectedId)
                ? s.copies : [...(s.copies ?? []), selectedId],
              downloaded: (s.downloaded ?? []).includes(selectedId)
                ? s.downloaded : [...(s.downloaded ?? []), selectedId],
              mushafPositions: { ...s.mushafPositions,
                [selectedId]: s.mushafPositions?.[selectedId] || 1 },
            });
            setPref(copyNamePrefKey(selectedId), sanitiseCopyName(name));
            onAdded?.(selectedId);
          }
          setStage('done');
        }
        return nextP;
      });
    }, 110);
  };
  const cancelDownload = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null; setProgress(0); setStage('detail');
  };
  const primaryBtn = (label: string, onPress: () => void,
    disabled = false) => (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
      accessibilityState={{ disabled }} onPress={onPress}
      activeOpacity={0.85}
      style={{ flex: 1, backgroundColor: disabled ? '#D8C9A3' : BROWN,
        borderRadius: 999, minHeight: 50, alignItems: 'center',
        justifyContent: 'center', paddingHorizontal: 14 }}>
      <Text style={{ color: '#FFF', fontSize: 15,
        fontWeight: '800' }}>{label}</Text>
    </TouchableOpacity>
  );
  const ghostBtn = (label: string, onPress: () => void) => (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      activeOpacity={0.85}
      style={{ borderRadius: 999, minHeight: 50, paddingHorizontal: 18,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: '#E3D0A0', backgroundColor: CARD }}>
      <Text style={{ color: INK, fontSize: 15,
        fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
      bottom: 0, zIndex: 80, backgroundColor: 'rgba(26,21,8,0.42)',
      justifyContent: 'flex-end' }}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancel adding a copy"
        onPress={stage === 'downloading' ? cancelDownload : onClose}
        style={{ flex: 1 }} />
      <View style={{ backgroundColor: '#FFFDF4',
        borderTopLeftRadius: 26, borderTopRightRadius: 26,
        paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30,
        maxHeight: '92%' }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5,
          borderRadius: 3, backgroundColor: '#E3D5AE', marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, minWidth: 0, fontSize: 19,
            fontWeight: '800', color: INK }}>
            {stage === 'list' ? 'Add a Quran Copy'
              : stage === 'done' ? 'Copy added'
              : entry?.title ?? 'Add a Quran Copy'}</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancel"
            onPress={stage === 'downloading' ? cancelDownload : onClose}
            style={{ paddingHorizontal: 12, minHeight: 44, marginLeft: 8,
              justifyContent: 'center' }}>
            <Text style={{ color: BROWN, fontSize: 15,
              fontWeight: '800' }}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 6 }}>
          {stage === 'list' && (<>
            <View style={{ flexDirection: 'row', backgroundColor: PILL_BG,
              borderRadius: 999, padding: 3, marginTop: 12 }}>
              {([['hafs', 'Hafs Narration Prints'],
                ['other', 'Other Narrations']] as const).map(([id, label]) => (
                <TouchableOpacity accessibilityRole="button" key={id} accessibilityLabel={label}
                  accessibilityState={{ selected: segment === id }}
                  onPress={() => setSegment(id)}
                  style={{ flex: 1, borderRadius: 999, minHeight: 44,
                    alignItems: 'center', justifyContent: 'center',
                    paddingHorizontal: 4,
                    backgroundColor: segment === id ? CARD : 'transparent' }}>
                  <Text numberOfLines={1} adjustsFontSizeToFit
                    minimumFontScale={0.85} style={{ color: PILL_TEXT,
                    fontWeight: '800', fontSize: 13 }}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {COPY_CATALOGUE.filter((c) => c.segment === segment)
              .map((c) => {
                const owned = (s.copies ?? []).includes(c.id);
                return (
                  <TouchableOpacity key={c.id} accessibilityRole="button"
                    disabled={!c.selectable}
                    accessibilityState={{ disabled: !c.selectable }}
                    accessibilityLabel={c.selectable
                      ? `${c.title}, ${c.sub}${owned ? ', already in your copies' : ''}`
                      : `${c.title}, ${c.sub}, licence pending, not selectable`}
                    onPress={() => { if (c.selectable) {
                      setSelectedId(c.id); setName(''); setStage('detail');
                    } }}
                    style={{ flexDirection: 'row', alignItems: 'center',
                      gap: 12, backgroundColor: CREAM, borderRadius: 16,
                      padding: 12, marginTop: 10, borderWidth: 1,
                      borderColor: '#EAD9AC' }}>
                    <PhotorealCover width={46} height={64} variant="thumb"
                      radius={6} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: '800',
                        color: INK }}>{c.title}</Text>
                      <Text style={{ fontSize: 12.5, color: '#9A8655',
                        marginTop: 2 }}>
                        {c.selectable
                          ? `${c.sub} · 604 pages · ${c.size}`
                          : `${c.sub} · licence pending · not selectable — no substitute artwork`}</Text>
                      {owned && (
                        <Text style={{ fontSize: 12, color: BROWN,
                          fontWeight: '800', marginTop: 2 }}>
                          ● In your copies</Text>
                      )}
                    </View>
                    <Text style={{ color: '#B9B9BE', fontSize: 19 }}>›</Text>
                  </TouchableOpacity>
                );
              })}
            <Text style={{ fontSize: 12, color: '#9A8655', lineHeight: 17,
              marginTop: 14 }}>
              Only the Hafs edition with artwork in hand is selectable.
              Warsh, Qaloon and print-specific editions are
              licence-pending and cannot be added or opened — Hafs
              pages are never substituted under another riwayah/print.
            </Text>
          </>)}

          {stage !== 'list' && entry && edition && (<>
            <View style={{ alignSelf: 'flex-start', backgroundColor: PILL_BG,
              borderRadius: 999, paddingHorizontal: 14, minHeight: 34,
              justifyContent: 'center', marginTop: 10, marginBottom: 12 }}>
              <Text style={{ color: PILL_TEXT, fontSize: 12.5,
                fontWeight: '800' }}>
                {entry.title} · {entry.sub}</Text>
            </View>
            <SpreadPreview editionId={entry.id} />
          </>)}

          {stage === 'detail' && entry && (<>
            <Text style={{ fontSize: 13, fontWeight: '800', color: PILL_TEXT,
              marginTop: 16 }}>Save this copy as</Text>
            <TextInput value={name} onChangeText={setName} maxLength={40}
              placeholder="Name this copy (required)"
              placeholderTextColor="#B4A276"
              accessibilityLabel="Save name for the new copy, required"
              returnKeyType="done"
              style={{ backgroundColor: '#FFFFFF', borderRadius: 14,
                borderWidth: 1, borderColor: '#E3D0A0', padding: 14,
                minHeight: 52, color: INK, fontSize: 16, marginTop: 8 }} />
            <Text style={{ fontSize: 12.5, color: '#9A8655', marginTop: 7 }}>
              {already
                ? 'This edition is already in your copies — open it ' +
                  'from the copies carousel.'
                : nameReady
                  ? 'Your name shows on the cover and in Books.'
                  : 'Add stays disabled until you enter a name.'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              {ghostBtn('Back', () => setStage('list'))}
              {primaryBtn('Add', () => setStage('confirm'),
                !nameReady || already)}
            </View>
          </>)}

          {stage === 'confirm' && entry && (<>
            <View style={{ backgroundColor: CREAM, borderRadius: 16,
              padding: 16, marginTop: 16, borderWidth: 1,
              borderColor: '#EAD9AC' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: INK }}>
                Download “{sanitiseCopyName(name)}”?</Text>
              <Text style={{ fontSize: 13.5, lineHeight: 20,
                color: '#6E5518', marginTop: 6 }}>
                {entry.title} · {entry.sub} · 604 pages · {entry.size}.
                {'\n'}Simulated preview download (simulated state only,
                not offline) — no file is fetched
                in the web preview; the native app downloads the
                licensed edition for offline reading.
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              {ghostBtn('Back', () => setStage('detail'))}
              {primaryBtn('Download', startDownload)}
            </View>
          </>)}

          {stage === 'downloading' && entry && (<>
            <View style={{ backgroundColor: CREAM, borderRadius: 16,
              padding: 16, marginTop: 16, borderWidth: 1,
              borderColor: '#EAD9AC' }} accessibilityLiveRegion="polite">
              <View style={{ flexDirection: 'row',
                alignItems: 'center' }}>
                <Text style={{ flex: 1, fontSize: 16, fontWeight: '800',
                  color: INK }}>Downloading</Text>
                <Text style={{ fontSize: 16, fontWeight: '800',
                  color: BROWN }}>{progress}%</Text>
              </View>
              <View style={{ height: 10, borderRadius: 5,
                backgroundColor: '#EAD9AC', marginTop: 12,
                overflow: 'hidden' }}>
                <View style={{ width: `${progress}%`, height: 10,
                  borderRadius: 5, backgroundColor: BROWN }} />
              </View>
              <Text style={{ fontSize: 12.5, color: '#9A8655',
                marginTop: 9 }}>
                {entry.title} · {entry.size} · simulated preview
                download — nothing is fetched.
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              {ghostBtn('Cancel download', cancelDownload)}
            </View>
          </>)}

          {stage === 'done' && entry && (<>
            <Text style={{ fontSize: 15, lineHeight: 22, color: '#6E5518',
              marginTop: 16 }} accessibilityLiveRegion="polite">
              “{sanitiseCopyName(name)}” is in My Quran Copies and the
              copies carousel, at page 1 (simulated download — not
              offline in the preview). Your other copies keep their
              own places.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              {ghostBtn('Done', onClose)}
              {primaryBtn('Open copy', () => {
                update({ editionId: entry.id }); onClose(); go('Cover');
              })}
            </View>
          </>)}
        </ScrollView>
      </View>
    </View>
  );
}

/* ---------------- Vertical copies carousel (§5) ------------------ */

export function CopiesCarousel({ onOpenCopy }: {
  onOpenCopy: (editionId: string, mode: 'continue' | 'start' | 'open') => void;
}) {
  const { s, update, setPref, go } = useApp();
  const { width, height } = useWindowDimensions();
  // D2: legacy non-selectable copies never open in the carousel.
  const copies = MUSHAFS.filter(
    (m) => m.selectable && (s.copies ?? []).includes(m.id));
  const list = copies.length ? copies : [MUSHAFS[0]];
  const currentIdx = Math.max(0,
    list.findIndex((m) => m.id === s.editionId));
  const [index, setIndex] = useState(currentIdx);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [adding, setAdding] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);
  // Each copy fills most of the screen; the next cover peeks below.
  const itemH = Math.max(480, height - 148);
  const coverW = Math.min(width - 84, 330);
  const coverH = Math.min(coverW * 1.34, itemH - 196);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollTo(
      { y: currentIdx * itemH, animated: false }), 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const goTo = (i: number) => {
    setIndex(i);
    scrollRef.current?.scrollTo({ y: i * itemH, animated: true });
  };
  const editing = MUSHAFS.find((m) => m.id === editingId);
  const dotsLabel = carouselDotsLabel(index, list.length);

  return (
    <View style={{ flex: 1, overflow: 'hidden',
      ...(Platform.OS === 'web' ? {
        backgroundImage:
          'radial-gradient(120% 90% at 50% 0%, #FBF3DC 0%, #F0E2BC 55%, #E2CD96 100%)',
      } as any : { backgroundColor: '#F0E2BC' }) }}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false}
        snapToInterval={itemH} decelerationRate="fast"
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.y / itemH);
          if (i !== index && i >= 0 && i < list.length) setIndex(i);
        }}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingBottom: height - itemH }}>
        {list.map((m) => {
          const current = m.id === s.editionId;
          const name = resolveCopyName(s.prefs, m.id, m.name);
          const page = s.mushafPositions?.[m.id] || 1;
          return (
            <View key={m.id} style={{ height: itemH,
              alignItems: 'center', paddingTop: 66,
              paddingHorizontal: 24 }}>
              <View style={{ width: coverW }}>
                <TouchableOpacity accessibilityRole="button"
                  accessibilityLabel={current
                    ? `Continue ${name} at page ${page}`
                    : `Open ${name}`}
                  activeOpacity={0.96}
                  onPress={() => onOpenCopy(m.id,
                    current ? 'continue' : 'open')}>
                  <PhotorealCover width={coverW} height={coverH}
                    radius={10} />
                </TouchableOpacity>
                {current && (
                  <View style={{ position: 'absolute', top: -14,
                    alignSelf: 'center', backgroundColor: PILL_BG,
                    borderRadius: 999, paddingHorizontal: 16,
                    minHeight: 30, justifyContent: 'center',
                    borderWidth: 1, borderColor: GOLD }}>
                    <Text style={{ color: PILL_TEXT, fontSize: 12.5,
                      fontWeight: '800' }}>Current</Text>
                  </View>
                )}
                <TouchableOpacity accessibilityRole="button"
                  accessibilityLabel={`Edit copy ${name}`}
                  onPress={() => {
                    setEditingId(m.id); setDraftName(name);
                  }}
                  activeOpacity={0.85}
                  style={[{ position: 'absolute', top: -12, right: -12,
                    width: 44, height: 44, borderRadius: 22,
                    backgroundColor: CREAM, alignItems: 'center',
                    justifyContent: 'center', borderWidth: 1,
                    borderColor: GOLD }, shadow]}>
                  <Text style={{ color: BROWN, fontSize: 17,
                    fontWeight: '800' }}>✎</Text>
                </TouchableOpacity>
              </View>
              <Text numberOfLines={1} style={{ fontSize: 21,
                fontWeight: '800', color: INK, marginTop: 16,
                textAlign: 'center', maxWidth: '100%' }}>{name}</Text>
              <Text numberOfLines={2} style={{ fontSize: 13,
                color: '#7A6430', marginTop: 3, textAlign: 'center' }}>
                {m.riwayah} · {copySubtitle(m.id)}
                {current ? ` · page ${page}` : ''}</Text>
              <View style={{ flexDirection: 'row', gap: 10,
                marginTop: 14, width: '100%', maxWidth: 380 }}>
                {current ? (<>
                  <TouchableOpacity accessibilityRole="button"
                    accessibilityLabel={`Continue reading ${name} at page ${page}`}
                    onPress={() => onOpenCopy(m.id, 'continue')}
                    activeOpacity={0.85}
                    style={{ flex: 1, backgroundColor: BROWN,
                      borderRadius: 999, minHeight: 50,
                      alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#FFF', fontSize: 15,
                      fontWeight: '800' }}>Continue · p.{page}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity accessibilityRole="button"
                    accessibilityLabel={`Start ${name} from Al-Fatihah`}
                    onPress={() => onOpenCopy(m.id, 'start')}
                    activeOpacity={0.85}
                    style={{ flex: 1, backgroundColor: PILL_BG,
                      borderRadius: 999, minHeight: 50,
                      alignItems: 'center', justifyContent: 'center',
                      borderWidth: 1, borderColor: GOLD }}>
                    <Text style={{ color: PILL_TEXT, fontSize: 15,
                      fontWeight: '800' }}>Start</Text>
                  </TouchableOpacity>
                </>) : (
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Open ${name}`}
                    onPress={() => onOpenCopy(m.id, 'open')}
                    activeOpacity={0.85}
                    style={{ flex: 1, backgroundColor: BROWN,
                      borderRadius: 999, minHeight: 50,
                      alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#FFF', fontSize: 15,
                      fontWeight: '800' }}>Open · p.{page}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Top chrome: back to tabs · language pill */}
      <View style={{ position: 'absolute', top: 10, left: 14, right: 14,
        flexDirection: 'row', alignItems: 'center', gap: 12,
        justifyContent: 'space-between' }} pointerEvents="box-none">
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close copies — back to tabs"
          onPress={() => go('Tools')} activeOpacity={0.85}
          style={[{ height: 44, borderRadius: 22, flexDirection: 'row',
            alignItems: 'center', paddingHorizontal: 14,
            backgroundColor: 'rgba(255,249,234,0.92)', borderWidth: 1,
            borderColor: GOLD }, shadow]}>
          <Text style={{ color: PILL_TEXT, fontSize: 14,
            fontWeight: '800' }}>✕ Tabs</Text>
        </TouchableOpacity>
        <LanguagePill />
      </View>

      {/* Carousel dots (vertical, matching the vertical stack) */}
      <View style={{ position: 'absolute', right: 2, top: '38%',
        alignItems: 'center' }}>
        {dotsLabel ? (
          <Text style={{ color: PILL_TEXT, fontSize: 12,
            fontWeight: '800' }}>{dotsLabel}</Text>
        ) : list.map((m, i) => (
          <TouchableOpacity accessibilityRole="button" key={m.id}
            accessibilityLabel={`Copy ${i + 1} of ${list.length}: ${resolveCopyName(s.prefs, m.id, m.name)}`}
            accessibilityState={{ selected: i === index }}
            onPress={() => goTo(i)}
            style={{ width: 44, height: 44, alignItems: 'center',
              justifyContent: 'center' }}>
            <View style={{ width: i === index ? 10 : 7,
              height: i === index ? 10 : 7, borderRadius: 5,
              backgroundColor: i === index ? BROWN
                : 'rgba(110,85,24,0.4)' }} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Add new copy */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 18,
        alignItems: 'center' }} pointerEvents="box-none">
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Add a new Quran Copy"
          onPress={() => setAdding(true)} activeOpacity={0.85}
          style={[{ backgroundColor: PILL_BG, borderRadius: 999,
            paddingHorizontal: 24, minHeight: 50, flexDirection: 'row',
            alignItems: 'center', gap: 8, borderWidth: 1,
            borderColor: GOLD }, shadow]}>
          <Text style={{ color: BROWN, fontSize: 19,
            fontWeight: '800' }}>+</Text>
          <Text style={{ color: PILL_TEXT, fontSize: 15,
            fontWeight: '800' }}>Add a new Quran Copy</Text>
        </TouchableOpacity>
        <Text style={{ color: '#7A6430', fontSize: 11.5, marginTop: 8 }}>
          Scroll vertically through your copies — browsing never
          switches the current copy.
        </Text>
      </View>

      {/* Edit copy sheet: rename · set current · cover · remove */}
      {editing && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0,
          bottom: 0, zIndex: 70, backgroundColor: 'rgba(26,21,8,0.42)',
          alignItems: 'center', justifyContent: 'center', padding: 22 }}>
          <ScrollView style={{ width: '100%', maxWidth: 440,
            maxHeight: '92%' }}
            contentContainerStyle={{ backgroundColor: CREAM,
              borderRadius: 20, padding: 20, borderWidth: 1,
              borderColor: GOLD }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: INK }}>
              Edit copy</Text>
            <Text style={{ fontSize: 13, color: '#6E5518', marginTop: 4 }}>
              {editing.name} · {editing.riwayah} · {copySubtitle(editing.id)}
            </Text>
            <TextInput value={draftName} onChangeText={setDraftName}
              maxLength={40} placeholder={editing.name}
              placeholderTextColor="#9A8655"
              accessibilityLabel="Copy name"
              style={{ backgroundColor: '#FFFFFF', borderRadius: 14,
                borderWidth: 1, borderColor: '#E3D0A0', padding: 14,
                minHeight: 52, color: INK, fontSize: 16, marginTop: 14 }} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14,
              flexWrap: 'wrap' }}>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Save copy name"
                onPress={() => {
                  const clean = sanitiseCopyName(draftName);
                  setPref(copyNamePrefKey(editing.id),
                    clean === editing.name ? '' : clean);
                  setEditingId(null);
                }}
                style={{ backgroundColor: BROWN, borderRadius: 999,
                  paddingHorizontal: 20, minHeight: 46,
                  justifyContent: 'center' }}>
                <Text style={{ color: '#FFF', fontWeight: '800',
                  fontSize: 15 }}>Save</Text>
              </TouchableOpacity>
              {editing.id !== s.editionId && (
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Set as current copy"
                  onPress={() => {
                    update({ editionId: editing.id }); setEditingId(null);
                  }}
                  style={{ backgroundColor: PILL_BG, borderRadius: 999,
                    paddingHorizontal: 18, minHeight: 46,
                    justifyContent: 'center' }}>
                  <Text style={{ color: PILL_TEXT, fontWeight: '800',
                    fontSize: 14 }}>Set current</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancel editing copy"
                onPress={() => setEditingId(null)}
                style={{ paddingHorizontal: 14, minHeight: 46,
                  justifyContent: 'center' }}>
                <Text style={{ color: INK, fontWeight: '700',
                  fontSize: 15 }}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '800',
              color: PILL_TEXT, marginTop: 20, marginBottom: 10 }}>
              Cover edition</Text>
            <CoverEditionPicker />
            {list.length > 1 && editing.id !== s.editionId && (
              <TouchableOpacity accessibilityRole="button"
                accessibilityLabel={`Remove ${resolveCopyName(s.prefs, editing.id, editing.name)} from your copies`}
                onPress={() => {
                  update({
                    copies: (s.copies ?? [])
                      .filter((id: string) => id !== editing.id),
                    downloaded: (s.downloaded ?? [])
                      .filter((id: string) => id !== editing.id),
                  });
                  setEditingId(null); setIndex(0); goTo(0);
                }}
                style={{ marginTop: 20, minHeight: 46,
                  justifyContent: 'center', alignItems: 'center',
                  borderRadius: 999, borderWidth: 1,
                  borderColor: '#D8A7A7', backgroundColor: '#FFF5F5' }}>
                <Text style={{ color: '#9B2C2C', fontWeight: '800',
                  fontSize: 14 }}>Remove this copy</Text>
              </TouchableOpacity>
            )}
            <Text style={{ fontSize: 11.5, color: '#9A8655',
              marginTop: 12, lineHeight: 16 }}>
              Removing a copy keeps its saved page and name on this
              device; the current copy cannot be removed.
            </Text>
          </ScrollView>
        </View>
      )}
      {adding && <AddCopySheet onClose={() => setAdding(false)} />}
    </View>
  );
}
