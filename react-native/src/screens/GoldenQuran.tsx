import React, { useEffect, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, CoverArt, BookCover,
  SectionTitle, ListRow, BROWN, TopBar,
} from '../components/ui';
import { SURAHS } from '../data/surahs';
import { MUSHAFS, RECITERS } from '../data/content';
import { SURAH_AR, SUGGESTED_BOOKS, ARABIC_TOPICS } from '../data/golden';
import { fetchSurah } from '../services/api';
import { useApp } from '../store/AppContext';

const shadow = { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 3 } as const;

export const surahForPage = (page: number) => {
  let cur = SURAHS[0];
  for (const s of SURAHS) if (s.page <= page) cur = s;
  return cur;
};
export const juzForPage = (page: number) => Math.min(30, Math.max(1, Math.ceil(page / 20)));
export const hizbForPage = (page: number) => Math.min(60, Math.max(1, Math.ceil(page / 10)));

/** Ornate surah header band — original geometric ornament, navy/gold. */
function SurahBand({ n }: { n: number }) {
  const s = SURAHS[n - 1];
  const diamond = (pos: any) => (
    <View style={[{ position: 'absolute', width: 8, height: 8, backgroundColor: '#E8C766',
      transform: [{ rotate: '45deg' }] }, pos]} />
  );
  return (
    <View style={{ backgroundColor: '#1B2A4A', borderWidth: 1.5, borderColor: '#C29A3B',
      borderRadius: 14, paddingVertical: 12, paddingHorizontal: 18, marginBottom: 16,
      alignItems: 'center' }}>
      {diamond({ top: 8, left: 10 })}{diamond({ top: 8, right: 10 })}
      {diamond({ bottom: 8, left: 10 })}{diamond({ bottom: 8, right: 10 })}
      <Text style={{ color: '#E8C766', fontFamily: 'AmiriQuran', fontSize: 30,
        lineHeight: 52, writingDirection: 'rtl' }}>سورة {SURAH_AR[n - 1]}</Text>
      <Text style={{ color: '#C9D2E4', fontSize: 12, fontWeight: '700' }}>
        {s.name} · {s.ayahs} ayahs · Juz’ {s.juz}
      </Text>
    </View>
  );
}

/**
 * Quran tab root: the Mushaf page itself. Cream page, top pills
 * (bookmark · Juz’ · grid · surah name), ornate surah band, bottom
 * page/hizb pill, swipe to turn pages (RTL: swipe right = next page).
 */
export function MushafPage() {
  const { s, update, go } = useApp();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const page = Math.min(604, Math.max(1, s.mushafPositions?.[edition.id] || 1));
  const surah = surahForPage(page);
  const [ayahs, setAyahs] = useState<any[] | null>(null);
  const [failed, setFailed] = useState(false);
  const touchX = useRef<number | null>(null);
  const fontSize = Number(s.prefs.fontSize) || 30;
  const tint = String(s.prefs.mushafTint || '#FDF6E0');
  const bookmarkKey = `page:${page}`;
  const bookmarked = s.bookmarks.includes(bookmarkKey);

  const setPage = (p: number) => {
    const next = Math.min(604, Math.max(1, p));
    const ns = surahForPage(next);
    update({
      mushafPositions: { ...s.mushafPositions, [edition.id]: next },
      lastRead: `${ns.name} · page ${next}`, lastSurah: ns.n,
    });
  };

  useEffect(() => {
    let live = true;
    setAyahs(null); setFailed(false);
    fetchSurah(surah.n)
      .then((a) => { if (live) setAyahs(a); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [surah.n]);

  // Approximate flowing-text window for this page (licensed page image
  // pack replaces this in the native app — labelled below, never faked).
  const pagesInSurah = Math.max(1,
    (SURAHS[surah.n]?.page ?? 605) - surah.page);
  const offsetInSurah = page - surah.page;
  const perPage = Math.max(3, Math.ceil(surah.ayahs / pagesInSurah));
  const windowAyahs = ayahs
    ? ayahs.slice(offsetInSurah * perPage, offsetInSurah * perPage + perPage)
    : [];

  const pill = (label: string, a11y: string, onPress: () => void, active = false) => (
    <TouchableOpacity onPress={onPress} accessibilityLabel={a11y}
      style={[{ backgroundColor: active ? BROWN : '#FFF', borderRadius: 999,
        paddingHorizontal: 14, paddingVertical: 9, marginRight: 8, minHeight: 40,
        justifyContent: 'center' }, shadow]}>
      <Text style={{ color: active ? '#FFF' : '#111', fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F2F2F4' }}>
      <TopBar />
      <View style={{ paddingHorizontal: 16, maxWidth: 560, width: '100%', alignSelf: 'center', flex: 1 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }} contentContainerStyle={{ paddingVertical: 8, paddingRight: 8 }}>
          {pill(bookmarked ? '★' : '☆', bookmarked ? 'Remove bookmark' : 'Bookmark this page',
            () => update({ bookmarks: bookmarked
              ? s.bookmarks.filter((b: string) => b !== bookmarkKey)
              : [...s.bookmarks, bookmarkKey] }), bookmarked)}
          {pill(`Juz’ ${juzForPage(page)}`, 'Browse by juz', () => go('Search', { mode: 'Surah' }))}
          {pill('▦', 'Contents grid', () => go('Search', { mode: 'Surah' }))}
          {pill(`${SURAH_AR[surah.n - 1]} · ${surah.name}`, 'Open surah reader',
            () => go('Reader', { surah: surah.n }))}
        </ScrollView>

        <View
          onTouchStart={(e) => { touchX.current = e.nativeEvent.pageX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.nativeEvent.pageX - touchX.current;
            touchX.current = null;
            if (dx > 56) setPage(page + 1);       // RTL: swipe right, next page
            else if (dx < -56) setPage(page - 1);
          }}
          style={[{ flex: 1, backgroundColor: tint, borderWidth: 1, borderColor: '#C29A3B',
            borderRadius: 18, padding: 6, marginBottom: 10 }, shadow]}>
          <ScrollView style={{ borderWidth: 2.5, borderColor: '#C29A3B', borderRadius: 13 }}
            contentContainerStyle={{ padding: 22, paddingBottom: 30 }}>
            {page === surah.page && <SurahBand n={surah.n} />}
            {page === surah.page && surah.n !== 1 && surah.n !== 9 && (
              <Ar onCream center size={fontSize}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Ar>
            )}
            {ayahs === null && !failed && (
              <Text style={{ textAlign: 'center', color: '#6E6E73', marginTop: 30 }}>
                Loading page {page}…
              </Text>
            )}
            {failed && (
              <>
                <Ar onCream center size={fontSize}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Ar>
                <Muted style={{ textAlign: 'center' }}>
                  Live text unavailable — showing the opening only, not a
                  substitute page. Check connection and swipe to retry.
                </Muted>
              </>
            )}
            {windowAyahs.map((a) => (
              <View key={a.n} style={{ marginTop: 6 }}>
                <Ar onCream size={fontSize}>
                  {a.ar}{' '}
                  <Text style={{ color: BROWN, fontSize: fontSize * 0.62 }}>﴿{a.n}﴾</Text>
                </Ar>
                {!!s.prefs.showTranslation && (
                  <Text style={{ color: '#4A4232', fontSize: 14.5, lineHeight: 21, marginTop: 2 }}>
                    {a.en}
                  </Text>
                )}
              </View>
            ))}
            <Muted style={{ textAlign: 'center', marginTop: 18 }}>
              {edition.name} · {edition.riwayah} — flowing-text preview;
              licensed page images plug in here in the native app.
              {s.prefs.tajweed ? ' Tajweed colours on.' : ''}
              {s.prefs.topicMarkers ? ' Topic markers on.' : ''}
            </Muted>
          </ScrollView>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingBottom: 96 }}>
          <TouchableOpacity onPress={() => setPage(page - 1)} accessibilityLabel="Previous page"
            style={[{ backgroundColor: '#FFF', borderRadius: 999, width: 46, height: 46,
              alignItems: 'center', justifyContent: 'center' }, shadow]}>
            <Text style={{ fontSize: 20, color: BROWN, fontWeight: '800' }}>‹</Text>
          </TouchableOpacity>
          <View style={[{ backgroundColor: '#FFF', borderRadius: 999, paddingHorizontal: 20,
            paddingVertical: 11 }, shadow]}>
            <Text style={{ fontWeight: '800', color: '#111', fontSize: 14.5 }}>
              Page {page} · Hizb {hizbForPage(page)}
            </Text>
          </View>
          <TouchableOpacity onPress={() => setPage(page + 1)} accessibilityLabel="Next page"
            style={[{ backgroundColor: '#FFF', borderRadius: 999, width: 46, height: 46,
              alignItems: 'center', justifyContent: 'center' }, shadow]}>
            <Text style={{ fontSize: 20, color: BROWN, fontWeight: '800' }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/** Quran cover: navy/gold original cover, Current badge, continue/start/add. */
export function Cover() {
  const { s, update, go } = useApp();
  const edition = MUSHAFS.find((m) => m.id === s.editionId) ?? MUSHAFS[0];
  const page = s.mushafPositions?.[edition.id] || 1;
  const [added, setAdded] = useState('');
  const addCopy = () => {
    const next = MUSHAFS.find((m) => !s.copies.includes(m.id));
    if (!next) { setAdded('All preview copies are already in your library.'); return; }
    update({ copies: [...s.copies, next.id] });
    setAdded(`${next.name} added to My Quran Copies.`);
  };
  return (
    <Screen title="" chrome="standard">
      <View style={{ alignItems: 'center', marginTop: 6 }}>
        <CoverArt width={210} sub={edition.name} />
        <View style={{ marginTop: 16 }}><Badge label="● CURRENT" /></View>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#111', marginTop: 10 }}>
          {edition.name}
        </Text>
        <Muted style={{ textAlign: 'center' }}>
          {edition.riwayah} · {edition.pages} pages · last read {s.lastRead}
        </Muted>
        <Btn label={`Continue reading · page ${page}`} onPress={() => go('Quran')}
          style={{ alignSelf: 'stretch', marginTop: 18, paddingVertical: 15 }} />
        <Btn ghost label="Start Al-Fatihah" style={{ alignSelf: 'stretch' }}
          onPress={() => {
            update({ mushafPositions: { ...s.mushafPositions, [edition.id]: 1 },
              lastRead: 'Al-Faatiha · page 1', lastSurah: 1 });
            go('Quran');
          }} />
        <Btn ghost label="+ Add new Quran Copy" style={{ alignSelf: 'stretch' }} onPress={addCopy} />
        {!!added && <Muted style={{ textAlign: 'center' }}>{added}</Muted>}
      </View>
      <SectionTitle>My Quran Copies</SectionTitle>
      {MUSHAFS.filter((m) => s.copies.includes(m.id)).map((m) => (
        <ListRow key={m.id} glyph="▤" label={m.name}
          value={m.id === edition.id ? 'Current' : m.riwayah}
          onPress={() => update({ editionId: m.id })} />
      ))}
      <Muted>Unlicensed editions stay absent from the native app until
        licensed — never substituted, never greyed teasers.</Muted>
    </Screen>
  );
}

/** Search: Page/Surah/Reciter, filter chips, books, juz, suggestions. */
export function Search({ params }: any) {
  const { go, s, update } = useApp();
  const [mode, setMode] = useState(params?.mode || 'Surah');
  const [chip, setChip] = useState('All');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const surahHits = SURAHS.filter((x) =>
    !query || x.name.toLowerCase().includes(query) || String(x.n) === query ||
    SURAH_AR[x.n - 1].includes(q.trim()));
  const openPage = (p: number) => {
    const page = Math.min(604, Math.max(1, p || 1));
    update({ mushafPositions: { ...s.mushafPositions, [s.editionId]: page } });
    go('Quran');
  };
  return (
    <Screen title="Search" context="Page, surah or reciter — then straight into the Mushaf">
      <View style={{ flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 999,
        padding: 4, marginVertical: 8 }}>
        {['Page', 'Surah', 'Reciter'].map((m) => (
          <TouchableOpacity key={m} onPress={() => setMode(m)} accessibilityLabel={`${m} search`}
            style={{ flex: 1, borderRadius: 999, paddingVertical: 10, alignItems: 'center',
              backgroundColor: mode === m ? BROWN : 'transparent' }}>
            <Text style={{ fontWeight: '800', color: mode === m ? '#FFF' : '#111' }}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput value={q} onChangeText={setQ}
        keyboardType={mode === 'Page' ? 'numeric' : 'default'}
        placeholder={mode === 'Page' ? 'Go to page (1–604)…' :
          mode === 'Reciter' ? 'Search reciters…' : 'Search surah name or number…'}
        placeholderTextColor="#9A9AA0" accessibilityLabel="Search"
        style={{ backgroundColor: '#FFF', borderRadius: 16, padding: 16, minHeight: 54,
          color: '#111', fontSize: 16 }} />
      {mode === 'Page' && (
        <Btn label={`Open page ${Math.min(604, Math.max(1, parseInt(q) || 1))}`}
          onPress={() => openPage(parseInt(q) || 1)} style={{ marginTop: 10 }} />
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 6 }}>
        {['All', 'Surah', 'Quran Text', 'Arabic Topics'].map((c) => (
          <Chip key={c} label={c} selected={chip === c} onPress={() => setChip(c)} />
        ))}
      </ScrollView>

      {mode === 'Reciter' ? (
        <>
          <SectionTitle>Reciters</SectionTitle>
          {RECITERS.filter((r) => !query || r.toLowerCase().includes(query)).map((r) => (
            <ListRow key={r} glyph="♪" label={r} value="Audio" route="Audio" />
          ))}
        </>
      ) : chip === 'Arabic Topics' ? (
        <>
          <SectionTitle>Arabic Topics</SectionTitle>
          <Row>
            {ARABIC_TOPICS.map((t) => (
              <TouchableOpacity key={t} accessibilityLabel={`Topic ${t}`}
                onPress={() => { setQ(t); setChip('Quran Text'); }}
                style={[{ backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 18,
                  paddingVertical: 14, margin: 4 }, shadow]}>
                <Text style={{ fontFamily: 'AmiriQuran', fontSize: 24, color: '#111' }}>{t}</Text>
              </TouchableOpacity>
            ))}
          </Row>
          <Muted>Topic index is sourced and review-badged in the native app.</Muted>
        </>
      ) : (
        <>
          <SectionTitle action="Books" onAction={() => go('Books')}>Books</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 6, paddingRight: 8 }}>
            {SUGGESTED_BOOKS.map((b) => (
              <TouchableOpacity key={b.title} onPress={() => go(b.route)}
                accessibilityLabel={b.title} style={{ marginRight: 14, width: 96 }}>
                <BookCover title={b.title} color={b.color} width={96} />
                <Text numberOfLines={2} style={{ fontSize: 12, fontWeight: '700',
                  color: '#111', marginTop: 6 }}>{b.title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <SectionTitle>Juz’</SectionTitle>
          <Row>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
              <Chip key={j} label={String(j)} onPress={() => openPage((j - 1) * 20 + 1)} />
            ))}
          </Row>

          <SectionTitle>Suggestions</SectionTitle>
          <TouchableOpacity onPress={() => go('Reader', { surah: 2 })}
            accessibilityLabel="Ayat Al-Kursi">
            <Card style={{ backgroundColor: '#FDF6E0', borderWidth: 1, borderColor: '#C29A3B' }}>
              <Badge label="AYAT AL-KURSI · 2:255" />
              <Ar onCream size={26} style={{ marginTop: 8 }}>
                اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ
              </Ar>
              <Muted>Open in the reader with translation and audio.</Muted>
            </Card>
          </TouchableOpacity>
          {(chip === 'All' || chip === 'Surah' || chip === 'Quran Text') &&
            surahHits.slice(0, query ? 30 : 12).map((x) => (
              <TouchableOpacity key={x.n} onPress={() => openPage(x.page)}
                accessibilityLabel={`Read ${x.name}`}
                style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
                  borderRadius: 16, padding: 14, marginVertical: 4, minHeight: 64 }, shadow]}>
                <View style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1.5,
                  borderColor: '#C29A3B', backgroundColor: '#FBF3DC', alignItems: 'center',
                  justifyContent: 'center' }}>
                  <Text style={{ color: BROWN, fontWeight: '800' }}>{x.n}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>{x.name}</Text>
                  <Muted>{x.ayahs} ayahs · Juz’ {x.juz} · page {x.page}</Muted>
                </View>
                <Text style={{ fontFamily: 'AmiriQuran', fontSize: 26, color: '#111' }}>
                  {SURAH_AR[x.n - 1]}
                </Text>
              </TouchableOpacity>
            ))}
          {surahHits.length === 0 && <Card><P>No surah matches “{q}”.</P></Card>}
        </>
      )}
    </Screen>
  );
}
