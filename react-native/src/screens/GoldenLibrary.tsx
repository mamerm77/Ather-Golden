import React, { useEffect, useRef, useState } from 'react';
import { Linking, Switch, Text, TextInput, TouchableOpacity, View, ScrollView, Share } from 'react-native';
import { Audio } from 'expo-av';
import {
  Screen, Card, Btn, Row, Muted, P, Ar, Chip, Badge, BookCover, CoverArt,
  SectionTitle, ListRow, BROWN, LanguagePill,
} from '../components/ui';
import { resolveCopyName } from '../components/goldenGaps';
import { MUSHAFS } from '../data/content';
import { BOOK_CATEGORIES, SUGGESTED_BOOKS, AUDIO_SECTIONS, ALERT_HADITH } from '../data/golden';
import { useApp } from '../store/AppContext';
import { filterAudioSections } from '../data/batchLogic';
import { CoverEditionPicker } from '../components/PhotorealCover';
import { AddCopySheet } from './video1';
import {
  SimulatedDownload, copyTextToClipboard, readGenerations,
  shareCardImage,
} from './video2';
import { PRESET_PLAYLISTS } from '../components/goldenGaps';
import { SURAHS, surahDisplayName } from '../data/surahs';
import { TAYIBA_RECITERS, TAYIBA_TRANSLATIONS } from '../data/tayiba';
import {
  LIBRARY_BOOKS, booksInCategory, searchBooks, ACCESS_LABEL,
  EXTRA_TRANSLATIONS, type LibraryBook,
} from '../data/libraryData';
import { HADITH } from '../data/content';
import { bookData, STATUS_LABEL, realDataCounts } from '../data/booksRealData';
import { reciterAudioUrl, sampleVoiceLabel } from '../services/api';

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

function Shelf({ children }: any) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 8, paddingRight: 8 }}>{children}</ScrollView>
  );
}

const categoryCount = (id: string) => id === 'prints' ? MUSHAFS.length
  : id === 'translations'
    ? TAYIBA_TRANSLATIONS.length + EXTRA_TRANSLATIONS.length
    : booksInCategory(id).length;
const totalBooks = MUSHAFS.length + TAYIBA_TRANSLATIONS.length
  + EXTRA_TRANSLATIONS.length + LIBRARY_BOOKS.length;

/** Books tab: Library — copies, downloaded, suggested, categories. */
export function Books() {
  const { s, update, go, theme, setPref } = useApp();
  const [msg, setMsg] = useState('');
  const [adding, setAdding] = useState(false);
  const [bookQuery, setBookQuery] = useState('');
  const [openBook, setOpenBook] = useState<string | null>(null);
  const addCopy = () => setAdding(true);
  return (<>
    <Screen title="Library" context="Your Quran copies and books — Quran Tayiba study extras live here too">
      <Row style={{ marginTop: 4 }}>
        <LanguagePill />
        <Muted style={{ marginLeft: 10, flex: 1 }}>App language — same
          pill as on the Quran cover; tap to change.</Muted>
      </Row>
      <SectionTitle action="Add copy" onAction={addCopy}>My Quran Copies</SectionTitle>
      {!!msg && <Muted>{msg}</Muted>}
      <Shelf>
        {MUSHAFS.filter((m) => s.copies.includes(m.id)).map((m) => (
          <TouchableOpacity key={m.id} accessibilityRole="button"
            disabled={!m.selectable}
            accessibilityState={{ disabled: !m.selectable }}
            accessibilityLabel={m.selectable
              ? resolveCopyName(s.prefs, m.id, m.name)
              : `${m.name}, licence pending, not selectable`}
            onPress={() => { if (m.selectable) {
              update({ editionId: m.id }); go('Cover'); } }}
            style={{ marginRight: 16, width: 118 }}>
            <CoverArt width={118} sub={resolveCopyName(s.prefs, m.id, m.name)} />
            <Text numberOfLines={2} style={{ fontSize: 13, fontWeight: '800',
              color: theme.text, marginTop: 7 }}>
              {resolveCopyName(s.prefs, m.id, m.name)}</Text>
            <Muted numberOfLines={2}>{!m.selectable
              ? 'Licence pending · not selectable'
              : `${m.id === s.editionId ? '● Current · ' : ''}${m.riwayah}`}</Muted>
          </TouchableOpacity>
        ))}
        <TouchableOpacity accessibilityRole="button" onPress={addCopy}  accessibilityLabel="Add new Quran copy"
          style={[{ width: 118, height: 186, borderRadius: 14, backgroundColor: theme.card,
            alignItems: 'center', justifyContent: 'center' }, shadow]}>
          <Text style={{ fontSize: 34, color: BROWN, fontWeight: '800' }}>+</Text>
          <Text style={{ fontWeight: '700', color: theme.text, textAlign: 'center', paddingHorizontal: 10 }}>
            Add new Quran Copy
          </Text>
        </TouchableOpacity>
      </Shelf>

      <SectionTitle>Download Mushaf copies</SectionTitle>
      <ListRow glyph="↓" label="All Mushaf copies — Madina, Tajweed & more"
        value="51 printed PDFs · 7 Mushafs · 18 Qira'at · 26 translations · via Way2Quran"
        onPress={() => go('MushafDownloads')} />
      <SectionTitle>Cover edition</SectionTitle>
      <Card>
        <CoverEditionPicker />
        <Muted>Choose the cover for your Quran copies — Navy Classic
          or Navy Tall Full Frame. Saved and applied everywhere.</Muted>
      </Card>

      <SectionTitle>Downloaded (simulated in preview)</SectionTitle>
      {MUSHAFS.filter((m) => m.selectable && s.downloaded.includes(m.id)).map((m) => (
        <ListRow key={m.id} glyph="↓" label={resolveCopyName(s.prefs, m.id, m.name)}
          value={`Page ${s.mushafPositions?.[m.id] || 1} · simulated download — not offline`}
          onPress={() => { update({ editionId: m.id }); go('Quran'); }} />
      ))}
      {s.downloaded.length === 0 && <Card><P>Nothing downloaded yet —
        preview downloads are simulated and never offline.</P></Card>}

      <SectionTitle>My generations</SectionTitle>
      <Card>
        <P>Turn verses and their recitation into a video to share.
          {readGenerations(s.prefs).length
            ? ` ${readGenerations(s.prefs).length} saved on this device.`
            : ''}</P>
        <Row>
          <Btn label="+ Create your first video"
            onPress={() => go('Generations')} />
          <Btn ghost label="Media Library" onPress={() => go('Audio')} />
        </Row>
      </Card>

      <SectionTitle>Suggested for you</SectionTitle>
      {SUGGESTED_BOOKS.every((b) => (s.dismissedBooks ?? []).includes(b.title)) ? (
        <Card>
          <P>All suggestions dismissed.</P>
          <Btn ghost label="Show suggestions again"
            onPress={() => update({ dismissedBooks: [] })} />
        </Card>
      ) : (
        <Shelf>
          {SUGGESTED_BOOKS
            .filter((b) => !(s.dismissedBooks ?? []).includes(b.title))
            .map((b) => {
              const saved = (s.savedBooks ?? []).includes(b.title);
              return (
                <View key={b.title} style={{ marginRight: 14, width: 104 }}>
                  <TouchableOpacity accessibilityRole="button" onPress={() => go(b.route)}
                    accessibilityLabel={b.title}>
                    <BookCover title={b.title} color={b.color} width={100}
                      photoreal={b.route === 'Cover'} />
                    <Text numberOfLines={2} style={{ fontSize: 12.5, fontWeight: '700',
                      color: theme.text, marginTop: 6 }}>{b.title}</Text>
                    <Muted numberOfLines={2}>{b.meta}</Muted>
                  </TouchableOpacity>
                  <Row style={{ flexWrap: 'nowrap', marginTop: 4 }}>
                    <TouchableOpacity accessibilityRole="button"
                      accessibilityLabel={saved ? `Remove ${b.title} from saved` : `Save ${b.title} to your list`}
                      accessibilityState={{ selected: saved }}
                      onPress={() => update({ savedBooks: saved
                        ? (s.savedBooks ?? []).filter((x: string) => x !== b.title)
                        : [...(s.savedBooks ?? []), b.title] })}
                      style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
                      <Text style={{ color: BROWN, fontWeight: '800', fontSize: 13 }}>
                        {saved ? '★ Saved' : '☆ Save'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity accessibilityRole="button"
                      accessibilityLabel={`Dismiss suggestion ${b.title}`}
                      onPress={() => update({ dismissedBooks:
                        [...(s.dismissedBooks ?? []), b.title] })}
                      style={{ width: 44, minHeight: 44, alignItems: 'center',
                        justifyContent: 'center' }}>
                      <Text style={{ color: '#9A9AA0', fontWeight: '800', fontSize: 15 }}>×</Text>
                    </TouchableOpacity>
                  </Row>
                  <SimulatedDownload label="Download" doneLabel="Simulated — not offline"
                    size="~24 MB"
                    done={!!s.prefs[`dlBook_${b.title}`]}
                    onDone={() => setPref(`dlBook_${b.title}`, true)} />
                </View>
              );
            })}
        </Shelf>
      )}
      {(s.savedBooks ?? []).length > 0 && (
        <>
          <SectionTitle>Saved to your list</SectionTitle>
          {SUGGESTED_BOOKS.filter((b) => (s.savedBooks ?? []).includes(b.title))
            .map((b) => (
              <ListRow key={b.title} glyph="★" label={b.title}
                value="Saved · not downloaded"
                onPress={() => go(b.route)} />
            ))}
          <Muted>Saving keeps the title in your list on this device.
            Nothing is downloaded in the preview — offline book packs
            are a native-app surface, and no download is faked here.</Muted>
        </>
      )}

      <SectionTitle>Search all books</SectionTitle>
      <TextInput value={bookQuery} onChangeText={setBookQuery}
        placeholder={`Search ${LIBRARY_BOOKS.length} library books, authors, topics…`}
        placeholderTextColor="#9A9AA0" accessibilityLabel="Search all books"
        style={[{ backgroundColor: theme.card, borderRadius: 999,
          paddingHorizontal: 18, minHeight: 52, color: theme.text,
          fontSize: 15.5, marginVertical: 6 }, shadow]} />
      {!!bookQuery.trim() && searchBooks(bookQuery).slice(0, 20).map((b) => (
        <ListRow key={b.id} glyph="▤" label={b.title}
          value={`${b.author} · ${bookData(b.id) ? STATUS_LABEL[bookData(b.id)!.status] : ACCESS_LABEL[b.access]}`}
          route="BookReader" params={{ id: b.id }} />
      ))}
      {!!bookQuery.trim() && searchBooks(bookQuery).length === 0 && (
        <Card><P>No book matches “{bookQuery.trim()}” in the loaded
          catalogue. Try “tafsir”, “Bukhari” or “grammar”.</P></Card>
      )}
      <Muted>{totalBooks} catalogue rows, counted once each:
        {' '}{LIBRARY_BOOKS.length} library books + {MUSHAFS.length} Mushaf
        editions (1 selectable, rest licence-pending) +
        {' '}{TAYIBA_TRANSLATIONS.length + EXTRA_TRANSLATIONS.length} translations.
        Real-data audit: {realDataCounts().realApi} books stream full
        real text from public sources, {realDataCounts().realInApp} are
        real in-app content, {realDataCounts().licencePending} are
        licence-pending with source link-out — none is simulated.</Muted>

      <SectionTitle>Categories</SectionTitle>
      {BOOK_CATEGORIES.map((c) => (
        <ListRow key={c.id} glyph={c.glyph} label={c.name}
          value={c.id === 'prints'
            ? `${categoryCount(c.id)} editions · 1 selectable · rest licence pending`
            : `${categoryCount(c.id)} books loaded`}
          route="BookCategory" params={{ id: c.id }} />
      ))}

      <SectionTitle>Quran Tayiba Study</SectionTitle>
      <ListRow glyph="♪" label="Reciters, translations, tafseer" value="Catalogue" route="Catalogue" />
      <ListRow glyph="文" label="Translations" value="Choose meaning" route="Translations" />
      <ListRow glyph="▤" label="Tafsir" value="Choose commentary" route="TafsirPicker" />
      <ListRow glyph="☆" label="Bookmarks" value="Pages · ayahs" route="Bookmarks" />
      <ListRow glyph="↺" label="Memorise" value="Repeat ranges · review" route="Memorise" />
      <ListRow glyph="ا" label="Qaida" value="Letters to Al-Fatihah" route="Qaida" />
      <ListRow glyph="◈" label="Ayah Deck" value="One ayah at a time" route="Deck" />
      <ListRow glyph="✎" label="Foundations & Learn" value="Learn" route="Foundations" />
      <ListRow glyph="♪" label="Reciters" value="Choose reciter" route="Reciters" />
      <ListRow glyph="☰" label="All Features" value="144 + Tayiba" route="Directory" />
      <Muted style={{ marginTop: 10 }}>Counts are preview catalogue sizes.
        Full texts marked licence-pending await licensed import; metadata above is loaded now.</Muted>
    </Screen>
    {adding && (
      <AddCopySheet onClose={() => setAdding(false)}
        onAdded={(id) => setMsg(
          `${MUSHAFS.find((m) => m.id === id)?.name ?? 'Copy'} ` +
          'added to My Quran Copies.')} />
    )}
  </>);
}

export function BookCategory({ params }: any) {
  const { go, theme } = useApp();
  const cat = BOOK_CATEGORIES.find((c) => c.id === params?.id) ?? BOOK_CATEGORIES[0];
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const books = booksInCategory(cat.id).filter((b) => !q.trim()
    || `${b.title} ${b.author} ${b.about}`.toLowerCase()
      .includes(q.trim().toLowerCase()));
  const detail = (b: LibraryBook) => open === b.id && (
    <Card>
      <Badge label={(bookData(b.id) ? STATUS_LABEL[bookData(b.id)!.status] : ACCESS_LABEL[b.access]).toUpperCase()} />
      <P style={{ marginTop: 8 }}>{b.about}</P>
      <Muted>{b.author} · {b.era} · {b.language}</Muted>
      <SectionTitle>Contents</SectionTitle>
      {b.contents.map((c) => <P key={c}>• {c}</P>)}
      {!!bookData(b.id) && <Muted>{bookData(b.id)!.coverage} ·
        Source: {bookData(b.id)!.sourceName}</Muted>}
      <Btn label={bookData(b.id)?.status === 'real-api'
        ? 'Read real book' : bookData(b.id)?.status === 'licence-pending'
          ? 'Source & licence status' : 'Open in app'}
        onPress={() => go('BookReader', { id: b.id })} />
    </Card>
  );
  return (
    <Screen title={cat.name}
      context={`${categoryCount(cat.id)} books loaded in this category`}>
      <View style={{ alignItems: 'center', marginVertical: 10 }}>
        <BookCover title={cat.name} color={cat.color} width={130}
          photoreal={cat.id === 'prints'} />
      </View>
      {cat.id === 'prints' ? (
        MUSHAFS.map((m) => (
          <ListRow key={m.id} glyph="▤" label={m.name}
            value={m.selectable
              ? `${m.riwayah} · ${m.pages} pages · ${m.note}`
              : `${m.riwayah} · licence pending · not selectable — no substitute print is shown`}
            route={m.selectable ? 'Cover' : undefined} />
        ))
      ) : cat.id === 'translations' ? (
        <>
          <SectionTitle>Selectable now ({TAYIBA_TRANSLATIONS.length})</SectionTitle>
          {TAYIBA_TRANSLATIONS.map((t) => (
            <ListRow key={t.id} glyph="◈"
              label={`${t.language} — ${t.author}`}
              value="Streams in reader · tap to choose" route="Translations" />
          ))}
          <SectionTitle>Catalogue loaded ({EXTRA_TRANSLATIONS.length})</SectionTitle>
          {EXTRA_TRANSLATIONS.map((t) => (
            <ListRow key={`${t.language}-${t.author}`} glyph="◈"
              label={`${t.language} — ${t.author}`}
              value="Catalogue loaded · stream verification pending" />
          ))}
        </>
      ) : (
        <>
          <TextInput value={q} onChangeText={setQ}
            placeholder={`Search ${cat.name}…`}
            placeholderTextColor="#9A9AA0"
            accessibilityLabel={`Search ${cat.name}`}
            style={[{ backgroundColor: theme.card, borderRadius: 999,
              paddingHorizontal: 18, minHeight: 52, color: theme.text,
              fontSize: 15.5, marginVertical: 6 }, shadow]} />
          <Muted>{books.length} shown</Muted>
          {books.map((b) => (
            <View key={b.id}>
              <ListRow glyph={cat.glyph} label={b.title}
                value={`${b.author} · ${b.era} · ${bookData(b.id) ? STATUS_LABEL[bookData(b.id)!.status] : ACCESS_LABEL[b.access]}`}
                onPress={() => setOpen(open === b.id ? null : b.id)} />
              {detail(b)}
            </View>
          ))}
          {books.length === 0 && (
            <Card><P>No {cat.name.toLowerCase()} book matches “{q}”.</P></Card>
          )}
        </>
      )}
    </Screen>
  );
}

/** Audio tab: My Media Library, playlists, recitation styles. */
export function AudioScreen() {
  const { s, update, go, theme, setPref } = useApp();
  const [playing, setPlaying] = useState('');
  const [audioError, setAudioError] = useState('');
  const [newList, setNewList] = useState('');
  const [audioQuery, setAudioQuery] = useState('');
  const audioSections = filterAudioSections(AUDIO_SECTIONS, audioQuery);
  const soundRef = useRef<any>(null);
  useEffect(() => () => { soundRef.current?.unloadAsync().catch(() => {}); }, []);

  const togglePlay = async (key: string, surah: number,
    editionId: string | null, bitrate?: number) => {
    setAudioError('');
    try {
      if (playing === key) {
        await soundRef.current?.pauseAsync();
        setPlaying('');
        return;
      }
      if (soundRef.current) await soundRef.current.unloadAsync();
      // First ayah audio of the surah via the same CDN the reader uses;
      // global ayah number approximated by surah start for preview.
      const ayah = SURAHS.slice(0, Math.max(0, surah - 1))
        .reduce((sum, x) => sum + x.ayahs, 1);
      const { sound } = await Audio.Sound.createAsync(
        { uri: reciterAudioUrl(editionId, bitrate, ayah) },
        { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(key);
    } catch {
      setPlaying('');
      setAudioError('Recitation could not be loaded — check your ' +
        'connection and try again. Nothing is playing.');
    }
  };

  const reciter = TAYIBA_RECITERS.find(
    (r) => r.id === s.prefs.reciterId) ?? TAYIBA_RECITERS[0];
  return (
    <Screen title="My Media Library" context="Recitation by style, generations, playlists kept on device">
      <SectionTitle>My generations</SectionTitle>
      <Card>
        <P>Turn verses and their recitation into a video to share.
          {readGenerations(s.prefs).length
            ? ` ${readGenerations(s.prefs).length} saved on this device.`
            : ''}</P>
        <Row>
          <Btn label="+ Create your first video"
            onPress={() => go('Generations')} />
          <Btn ghost label="▶ Watch" onPress={() =>
            go('Player', { mode: 'watch', surah: 36 })} />
        </Row>
      </Card>
      <SectionTitle>Listen / Watch player</SectionTitle>
      <Card>
        <P>Repeat range, speed, amplifier, Play on TV, Follow and
          Replay verse — over the same recitation item.</P>
        <Row>
          <Btn label="♪ Listen" onPress={() =>
            go('Player', { mode: 'listen' })} />
          <Btn ghost label="▶ Watch Ya-Sin" onPress={() =>
            go('Player', { mode: 'watch', surah: 36 })} />
        </Row>
      </Card>
      <SectionTitle>Audio Settings</SectionTitle>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 15.5,
          color: theme.text }}>Select reciter</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 6, paddingRight: 8 }}>
          {TAYIBA_RECITERS.map((r) => (
            <Chip key={r.id} label={r.name}
              selected={reciter?.id === r.id}
              onPress={() => setPref('reciterId', r.id)} />
          ))}
        </ScrollView>
        <Row>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 15.5,
              color: theme.text }}>Continue</Text>
            <Muted>Resume the last listened surah and ayah when the
              player opens.</Muted>
          </View>
          <Switch value={s.prefs.audioContinue !== false}
            accessibilityLabel="Continue last listened position"
            onValueChange={(v) => setPref('audioContinue', v)} />
        </Row>
      </Card>
      <SectionTitle>My Media Library</SectionTitle>
      <Card>
        <Row>
          <Text style={{ fontSize: 30, color: BROWN, fontWeight: '800', marginRight: 12 }}>♪</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: theme.text }}>
              {s.playlist.length} saved ayahs · {s.playlists.length} playlists
            </Text>
            <Muted>Downloads and offline packs are native-app surfaces;
              streaming preview plays live here.</Muted>
          </View>
        </Row>
        <Btn label="Open Quran reader audio" onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
      </Card>

      <ListRow glyph="♪" label="Reciters" value="Choose reciter" route="Reciters" />
      <TextInput value={audioQuery} onChangeText={setAudioQuery}
        placeholder="Search reciters and categories…"
        placeholderTextColor="#9A9AA0"
        accessibilityLabel="Search the audio library"
        style={[{ backgroundColor: theme.card, borderRadius: 999,
          paddingHorizontal: 18, minHeight: 52, color: theme.text,
          fontSize: 15.5, marginVertical: 6 }, shadow]} />
      {!!audioQuery.trim() && audioSections.length === 0 && (
        <Card><P>No reciter or section matches “{audioQuery.trim()}”
          in the library on this device yet. The licensed reciter
          catalogue lands in the native app.</P></Card>
      )}
      <SectionTitle>Playlists</SectionTitle>
      {s.playlists.map((pl: any) => (
        <Card key={pl.name}>
          <Text style={{ fontSize: 16.5, fontWeight: '800', color: theme.text }}>{pl.name}</Text>
          <Muted>{pl.items.join(' · ') || 'Empty — add from the reader.'}</Muted>
          <Row style={{ flexWrap: 'wrap' }}>
            {pl.items.map((item: string) => (
              <Chip key={item} label={`${item} ×`} onPress={() =>
                update({ playlists: s.playlists.map((x: any) =>
                  x.name === pl.name
                    ? { ...x, items: x.items.filter(
                        (i: string) => i !== item) }
                    : x) })} />
            ))}
          </Row>
          <Row>
            <Btn label="▶ Play" onPress={() => {
              const surahs = pl.items.map((name: string) =>
                SURAHS.find((x) => surahDisplayName(x.n) === name ||
                  x.name === name)?.n).filter(Boolean);
              go('Player', { surahs: surahs.length ? surahs : [1],
                surah: surahs[0] || 1, playlistName: pl.name });
            }} />
            <Btn ghost label="Delete" onPress={() =>
              update({ playlists: s.playlists.filter((x: any) => x.name !== pl.name) })} />
          </Row>
        </Card>
      ))}
      <Row>
        <TextInput value={newList} onChangeText={setNewList} placeholder="New playlist name…"
          placeholderTextColor="#9A9AA0" accessibilityLabel="New playlist name"
          style={{ flex: 1, backgroundColor: theme.card, borderRadius: 14, padding: 14,
            minHeight: 50, color: theme.text, fontSize: 15 }} />
        <Btn label="+ Add" onPress={() => {
          if (newList.trim())
            update({ playlists: [...s.playlists, { name: newList.trim(), items: [] }] });
          setNewList('');
        }} />
      </Row>

      <SectionTitle>Preset playlists</SectionTitle>
      <Muted>Names observed in Video 2; surah selections are our own
        authored defaults until the real contents are captured.</Muted>
      {PRESET_PLAYLISTS.map((preset) => (
        <Card key={preset.name}>
          <Text style={{ fontWeight: '800', fontSize: 15.5,
            color: theme.text }}>{preset.name}</Text>
          <Muted>{preset.surahs.length} surahs ·{' '}
            {preset.surahs.slice(0, 4)
              .map((n) => surahDisplayName(n)).join(' · ')}
            {preset.surahs.length > 4 ? '…' : ''}</Muted>
          <Row style={{ marginTop: 8 }}>
            <Btn label="Apply & Play" onPress={() => go('Player', {
              surahs: preset.surahs, surah: preset.surahs[0],
              playlistName: preset.name })} />
            <Btn ghost label="Save" onPress={() => {
              if (!s.playlists.some((x: any) => x.name === preset.name)) {
                update({ playlists: [...s.playlists, {
                  name: preset.name,
                  items: preset.surahs.map((n) => surahDisplayName(n)),
                }] });
              }
            }} />
          </Row>
        </Card>
      ))}
      <SectionTitle>Reciters by category</SectionTitle>
      {!!audioError && <Card><P>{audioError}</P></Card>}
      {audioSections.map((sec) => (
        <View key={sec.id}>
          <SectionTitle>{sec.title}</SectionTitle>
          {sec.reciters.map((r) => {
            const key = `${sec.id}:${r.name}`;
            return (
              <View key={key} style={[{ flexDirection: 'row', alignItems: 'center',
                backgroundColor: theme.card, borderRadius: 16, padding: 14,
                marginVertical: 4, minHeight: 68 }, shadow]}>
                <TouchableOpacity accessibilityRole="button"
                  onPress={() => togglePlay(key, r.surah, r.editionId, r.bitrate)}
                  accessibilityLabel={`${playing === key ? 'Pause' : 'Play'} ${r.name}${r.editionId ? '' : ', sample voice Mishary Rashid Alafasy'}`}
                  style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: BROWN,
                    alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFF', fontSize: 17, fontWeight: '800' }}>
                    {playing === key ? '❚❚' : '▶'}
                  </Text>
                </TouchableOpacity>
                <View style={{ flex: 1, marginLeft: 13, paddingRight: 6 }}>
                  <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 15.5, color: theme.text }}>{r.name}</Text>
                  <Muted>{r.meta}{sampleVoiceLabel(r.editionId)
                    ? ` · ${sampleVoiceLabel(r.editionId)}` : ''}</Muted>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 8 }}>
                  <TouchableOpacity accessibilityRole="button"
                    accessibilityLabel={`Visit ${r.name}`}
                    onPress={() => go('Player', { surah: r.surah,
                      ...(r.editionId && TAYIBA_RECITERS.some(
                        (t) => t.id === r.editionId)
                        ? { reciterId: r.editionId } : {}) })}
                    style={{ backgroundColor: '#FBF3DC', borderRadius: 999,
                      paddingHorizontal: 12, minHeight: 44,
                      justifyContent: 'center' }}>
                    <Text style={{ color: BROWN, fontSize: 12.5,
                      fontWeight: '800' }}>Visit</Text>
                  </TouchableOpacity>
                  <SimulatedDownload label="Download"
                    doneLabel="Simulated — not offline" size="~96 MB"
                    done={!!s.prefs[`dlReciter_${r.name}`]}
                    onDone={() => setPref(`dlReciter_${r.name}`, true)} />
                </View>
              </View>
            );
          })}
        </View>
      ))}
      <Muted style={{ marginTop: 12 }}>Rows with a verified public
        islamic.network edition stream that reciter; rows without one
        play the labelled Alafasy sample voice. Full licensed audio
        lands in the native app.</Muted>
    </Screen>
  );
}

/** Alerts tab: hadith cards with Arabic, source, Share / Open. */
const ALERT_FEED = [...ALERT_HADITH,
  ...HADITH.slice(5, 17).map((h, i) => ({
    id: `hx${i + 6}`, ar: h.ar, text: h.text, src: h.src,
    grade: h.grade, surah: 1,
  }))];

export function Alerts() {
  const { s, update, go, theme } = useApp();
  const [shared, setShared] = useState('');
  const [status, setStatus] = useState<Record<string, string>>({});
  const [webOpen, setWebOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(8);
  const share = (h: typeof ALERT_FEED[number]) => {
    Share.share({ message: `${h.text}\n— ${h.src}` }).catch(() => {});
    setShared(h.id);
  };
  return (
    <Screen title="Notifications" context="Hadith feed — sourced, graded, never noisy">
      <Row>
        <Chip label={`${Math.max(0, ALERT_FEED.length - s.alertsRead.length)} unread · ${ALERT_FEED.length} loaded`} selected />
        <Chip label="Notification settings" onPress={() => go('NotificationsSettings')} />
      </Row>
      {ALERT_FEED.slice(0, shown).map((h) => {
        const read = s.alertsRead.includes(h.id);
        return (
          <Card key={h.id} style={read ? { opacity: 0.72 } : undefined}>
            <Row>
              <Badge label={read ? 'READ' : 'NEW'} />
              <Text numberOfLines={1} style={{ marginLeft: 'auto', color: BROWN,
                fontWeight: '800', fontSize: 12.5, flexShrink: 1,
                paddingLeft: 10, textAlign: 'right' }}>
                {h.grade}
              </Text>
            </Row>
            <Ar size={27} style={{ marginTop: 10 }}>{h.ar}</Ar>
            <P style={{ marginTop: 6 }}>{h.text}</P>
            <View style={{ backgroundColor: '#FBF3DC', borderRadius: 12,
              padding: 12, marginTop: 10 }}>
              <Text style={{ fontSize: 11, fontWeight: '800',
                color: BROWN, letterSpacing: 0.6 }}>EXPLANATION</Text>
              <Muted style={{ marginTop: 4 }}>
                Licensed explanation (sharh) is pending — no commentary
                is invented here. Open the source to read it in full.
              </Muted>
            </View>
            <Muted style={{ marginTop: 8 }}>
              Source: {h.src} · dorar.net pattern (preview sample;
              dorar.net content is not copied)</Muted>
            <Row style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <Btn label="Share" onPress={() => share(h)} />
              <Btn ghost label="Copy Text" onPress={async () => {
                const ok = await copyTextToClipboard(
                  `${h.ar}\n${h.text}\n— ${h.src} (${h.grade})`);
                setStatus((v) => ({ ...v, [h.id]: ok
                  ? 'Hadith text copied with its source line.'
                  : 'Clipboard unavailable here — use Share instead.' }));
              }} />
              <Btn ghost label="Copy Image" onPress={async () => {
                const result = await shareCardImage(
                  'Hadith', h.text, `${h.src} · ${h.grade}`);
                setStatus((v) => ({ ...v, [h.id]: result }));
              }} />
              <Btn ghost label="Open" onPress={() => {
                if (!read) update({ alertsRead: [...s.alertsRead, h.id] });
                setWebOpen(h.id);
              }} />
              <Btn ghost label="Read in Quran" onPress={() => {
                if (!read) update({ alertsRead: [...s.alertsRead, h.id] });
                go('Reader', { surah: h.surah });
              }} />
              {!read && (
                <Btn ghost label="Mark read"
                  onPress={() => update({ alertsRead: [...s.alertsRead, h.id] })} />
              )}
            </Row>
            {shared === h.id && <Muted>Share sheet opened.</Muted>}
            {!!status[h.id] && <Muted>{status[h.id]}</Muted>}
            {webOpen === h.id && (
              <View style={{ marginTop: 12, borderRadius: 16,
                overflow: 'hidden', borderWidth: 1,
                borderColor: theme.border }}>
                <Row style={{ padding: 10, backgroundColor: '#FBF3DC' }}>
                  <Text style={{ flex: 1, fontWeight: '800', color: BROWN,
                    fontSize: 13 }}>
                    In-app web · dorar.net (third-party source)</Text>
                  <TouchableOpacity accessibilityRole="button"
                    accessibilityLabel="Close source web view"
                    onPress={() => setWebOpen(null)}
                    style={{ width: 44, height: 44, alignItems: 'center',
                      justifyContent: 'center', flexShrink: 0 }}>
                    <Text style={{ color: BROWN, fontWeight: '800' }}>✕</Text>
                  </TouchableOpacity>
                </Row>
                {(globalThis as any).document
                  ? React.createElement('iframe', {
                      src: 'https://dorar.net/',
                      title: 'dorar.net hadith source',
                      style: { width: '100%', height: 420, border: 'none' },
                    })
                  : (
                    <View style={{ padding: 16 }}>
                      <P>The source opens in your browser on this
                        platform.</P>
                      <Btn label="Open dorar.net" onPress={() =>
                        Linking.openURL('https://dorar.net/')
                          .catch(() => {})} />
                    </View>
                  )}
                <Muted style={{ padding: 10 }}>
                  External content is dorar.net's, not Quran Tayiba's.
                  Search the hadith there by its source: {h.src}.
                </Muted>
              </View>
            )}
          </Card>
        );
      })}
      {shown < ALERT_FEED.length && (
        <Btn ghost label={`Show more hadith (${shown} of ${ALERT_FEED.length} sample shown)`}
          onPress={() => setShown((v) => v + 8)} />
      )}
      <Muted>{ALERT_FEED.length} of {HADITH.length} sourced hadith sample
        in this feed — full collections are licence-pending.</Muted>
      <ListRow glyph="▤" label="Hadith collections" value="Grading shown" route="Hadith" />
    </Screen>
  );
}
