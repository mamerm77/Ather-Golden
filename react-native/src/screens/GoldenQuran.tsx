import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, BookCover,
  SectionTitle, ListRow, BROWN,
} from '../components/ui';
import { SURAHS } from '../data/surahs';
import { RECITERS } from '../data/content';
import { SURAH_AR, SUGGESTED_BOOKS, ARABIC_TOPICS } from '../data/golden';
import { useApp } from '../store/AppContext';
import { QURAN_FONT } from '../theme/themes';
import { fetchJson } from '../services/api';
import { juzStartPage } from '../services/prayerTime';

// Mushaf reader / cover / surah index live in MushafReader.tsx (layout
// matched to the Golden Quran recording); re-exported for compatibility.
export { MushafPage, Cover, SurahIndex } from './MushafReader';

const shadow = { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 3 } as const;

/** Search: Page/Surah/Reciter, filter chips, books, juz, suggestions. */
export function Search({ params }: any) {
  const { go, s, update } = useApp();
  const [mode, setMode] = useState(params?.mode || 'Surah');
  const [chip, setChip] = useState('All');
  const [q, setQ] = useState('');
  // Ayah text search (merged from Quran Tayiba): Arabic or English
  // words, matched across the whole Quran (AlQuran Cloud search).
  const [hits, setHits] = useState<any[]>([]);
  const [hitCount, setHitCount] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hitsShown, setHitsShown] = useState(20);
  useEffect(() => {
    if (mode !== 'Ayah' || q.trim().length < 2) {
      setHits([]); setHitCount(null); return;
    }
    let live = true;
    setSearching(true);
    const t = setTimeout(() => {
      const arabic = /[\u0600-\u06FF]/.test(q);
      const edition = arabic ? 'quran-uthmani'
        : String(s.prefs.translationId || 'en.sahih');
      setSearchError(''); setHitsShown(20);
      fetchJson(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q.trim())}/all/${edition}`)
        .then((j) => {
          if (!live) return;
          if (!Array.isArray(j.data?.matches)) throw new Error('shape');
          setHits(j.data.matches.slice(0, 50));
          setHitCount(j.data.count ?? j.data.matches.length);
        })
        .catch(() => { if (live) {
          setHits([]); setHitCount(null);
          setSearchError('Ayah search could not be loaded — check ' +
            'your connection and try again.');
        } })
        .finally(() => { if (live) setSearching(false); });
    }, 450);
    return () => { live = false; clearTimeout(t); };
  }, [mode, q, s.prefs.translationId]);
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
        {['Page', 'Surah', 'Ayah', 'Reciter'].map((m) => (
          <TouchableOpacity accessibilityRole="button" key={m} onPress={() => setMode(m)} accessibilityLabel={`${m} search`}
            style={{ flex: 1, borderRadius: 999, paddingVertical: 10, alignItems: 'center',
              backgroundColor: mode === m ? BROWN : 'transparent' }}>
            <Text numberOfLines={1} style={{ fontWeight: '800', fontSize: 14.5,
              color: mode === m ? '#FFF' : '#111' }}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput value={q} onChangeText={setQ}
        keyboardType={mode === 'Page' ? 'numeric' : 'default'}
        placeholder={mode === 'Page' ? 'Go to page (1–604)…' :
          mode === 'Reciter' ? 'Search reciters…' :
          mode === 'Ayah' ? 'Search ayah text — Arabic or English…' :
          'Search surah name or number…'}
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

      {mode === 'Ayah' ? (
        <>
          <SectionTitle>Ayah results</SectionTitle>
          {searching && <Muted>Searching the Quran…</Muted>}
          {!searching && hitCount !== null && (
            <Muted>{hitCount} match{hitCount === 1 ? '' : 'es'}
              {hitCount > hits.length ? ` · showing ${hits.length}` : ''}</Muted>
          )}
          {q.trim().length < 2 && (
            <Muted>Type at least two letters — e.g. “patience” or “الصبر”.</Muted>
          )}
          {!!searchError && <Card><P>{searchError}</P></Card>}
          {hits.slice(0, hitsShown).map((h: any) => (
            <TouchableOpacity accessibilityRole="button" key={h.number}
              accessibilityLabel={`Open ${h.surah.englishName} ${h.surah.number}:${h.numberInSurah}`}
              onPress={() => openPage(SURAHS[h.surah.number - 1].page)}
              style={[{ backgroundColor: '#FFF', borderRadius: 16,
                padding: 14, marginVertical: 4 }, shadow]}>
              <Badge label={`${h.surah.englishName.toUpperCase()} · ${h.surah.number}:${h.numberInSurah}`} />
              {/[\u0600-\u06FF]/.test(h.text)
                ? <Ar size={24} style={{ marginTop: 8 }}>{h.text}</Ar>
                : <P style={{ marginTop: 8 }}>{h.text}</P>}
            </TouchableOpacity>
          ))}
          {hitsShown < hits.length && (
            <Btn ghost label={`Show more results (${hitsShown} of ${hits.length} loaded)`}
              onPress={() => setHitsShown((v) => v + 20)} />
          )}
          {!searching && hitCount === 0 && q.trim().length >= 2 && (
            <Card><P>No ayah matches “{q}”.</P></Card>
          )}
        </>
      ) : mode === 'Reciter' ? (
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
              <TouchableOpacity accessibilityRole="button" key={t} accessibilityLabel={`Topic ${t}`}
                onPress={() => { setQ(t); setChip('Quran Text'); }}
                style={[{ backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 18,
                  paddingVertical: 14, margin: 4 }, shadow]}>
                <Text style={{ fontFamily: QURAN_FONT, fontSize: 24, color: '#111' }}>{t}</Text>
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
              <TouchableOpacity accessibilityRole="button" key={b.title} onPress={() => go(b.route)}
                accessibilityLabel={b.title} style={{ marginRight: 14, width: 96 }}>
                <BookCover title={b.title} color={b.color} width={96}
                  photoreal={b.route === 'Cover'} />
                <Text numberOfLines={2} style={{ fontSize: 12, fontWeight: '700',
                  color: '#111', marginTop: 6 }}>{b.title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <SectionTitle>Juz’</SectionTitle>
          <Row>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
              <Chip key={j} label={String(j)} onPress={() => openPage(juzStartPage(j))} />
            ))}
          </Row>

          <SectionTitle>Suggestions</SectionTitle>
          <TouchableOpacity accessibilityRole="button" onPress={() => go('Reader', { surah: 2 })}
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
              <TouchableOpacity accessibilityRole="button" key={x.n} onPress={() => openPage(x.page)}
                accessibilityLabel={`Read ${x.name}`}
                style={[{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
                  borderRadius: 16, padding: 14, marginVertical: 4, minHeight: 64 }, shadow]}>
                <View style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 1.5,
                  borderColor: '#C29A3B', backgroundColor: '#FBF3DC', alignItems: 'center',
                  justifyContent: 'center' }}>
                  <Text style={{ color: BROWN, fontWeight: '800' }}>{x.n}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12, paddingRight: 8 }}>
                  <Text numberOfLines={1} style={{ fontWeight: '800', fontSize: 16, color: '#111' }}>{x.name}</Text>
                  <Muted numberOfLines={1}>{x.ayahs} ayahs · Juz’ {x.juz} · page {x.page}</Muted>
                </View>
                <Text numberOfLines={1} style={{ fontFamily: QURAN_FONT,
                  fontSize: 26, color: '#111', writingDirection: 'rtl',
                  flexShrink: 1 }}>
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
