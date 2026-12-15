import React, { useRef, useState } from 'react';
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
import { TAYIBA_RECITERS } from '../data/tayiba';

const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;

function Shelf({ children }: any) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 8, paddingRight: 8 }}>{children}</ScrollView>
  );
}

/** Books tab: Library — copies, downloaded, suggested, categories. */
export function Books() {
  const { s, update, go, theme, setPref } = useApp();
  const [msg, setMsg] = useState('');
  const [adding, setAdding] = useState(false);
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
          <TouchableOpacity key={m.id}
            accessibilityLabel={resolveCopyName(s.prefs, m.id, m.name)}
            onPress={() => { update({ editionId: m.id }); go('Cover'); }}
            style={{ marginRight: 16, width: 118 }}>
            <CoverArt width={118} sub={resolveCopyName(s.prefs, m.id, m.name)} />
            <Text numberOfLines={2} style={{ fontSize: 13, fontWeight: '800',
              color: theme.text, marginTop: 7 }}>
              {resolveCopyName(s.prefs, m.id, m.name)}</Text>
            <Muted numberOfLines={2}>{m.id === s.editionId ? '● Current · ' : ''}{m.riwayah}</Muted>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={addCopy} accessibilityLabel="Add new Quran copy"
          style={[{ width: 118, height: 186, borderRadius: 14, backgroundColor: theme.card,
            alignItems: 'center', justifyContent: 'center' }, shadow]}>
          <Text style={{ fontSize: 34, color: BROWN, fontWeight: '800' }}>+</Text>
          <Text style={{ fontWeight: '700', color: theme.text, textAlign: 'center', paddingHorizontal: 10 }}>
            Add new Quran Copy
          </Text>
        </TouchableOpacity>
      </Shelf>

      <SectionTitle>Cover edition</SectionTitle>
      <Card>
        <CoverEditionPicker />
        <Muted>Choose the cover for your Quran copies — Navy Classic
          or Navy Tall Full Frame. Saved and applied everywhere.</Muted>
      </Card>

      <SectionTitle>Downloaded</SectionTitle>
      {MUSHAFS.filter((m) => s.downloaded.includes(m.id)).map((m) => (
        <ListRow key={m.id} glyph="↓" label={resolveCopyName(s.prefs, m.id, m.name)}
          value={`Page ${s.mushafPositions?.[m.id] || 1} · offline`}
          onPress={() => { update({ editionId: m.id }); go('Quran'); }} />
      ))}
      {s.downloaded.length === 0 && <Card><P>Nothing downloaded yet.</P></Card>}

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
                  <TouchableOpacity onPress={() => go(b.route)}
                    accessibilityLabel={b.title}>
                    <BookCover title={b.title} color={b.color} width={100}
                      photoreal={b.route === 'Cover'} />
                    <Text numberOfLines={2} style={{ fontSize: 12.5, fontWeight: '700',
                      color: theme.text, marginTop: 6 }}>{b.title}</Text>
                    <Muted numberOfLines={2}>{b.meta}</Muted>
                  </TouchableOpacity>
                  <Row style={{ flexWrap: 'nowrap', marginTop: 4 }}>
                    <TouchableOpacity
                      accessibilityLabel={saved ? `Remove ${b.title} from saved` : `Save ${b.title} to your list`}
                      accessibilityState={{ selected: saved }}
                      onPress={() => update({ savedBooks: saved
                        ? (s.savedBooks ?? []).filter((x: string) => x !== b.title)
                        : [...(s.savedBooks ?? []), b.title] })}
                      style={{ paddingVertical: 6, paddingRight: 10 }}>
                      <Text style={{ color: BROWN, fontWeight: '800', fontSize: 13 }}>
                        {saved ? '★ Saved' : '☆ Save'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      accessibilityLabel={`Dismiss suggestion ${b.title}`}
                      onPress={() => update({ dismissedBooks:
                        [...(s.dismissedBooks ?? []), b.title] })}
                      style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
                      <Text style={{ color: '#9A9AA0', fontWeight: '800', fontSize: 15 }}>×</Text>
                    </TouchableOpacity>
                  </Row>
                  <SimulatedDownload label="Download" doneLabel="Downloaded"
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

      <SectionTitle>Categories</SectionTitle>
      {BOOK_CATEGORIES.map((c) => (
        <ListRow key={c.id} glyph={c.glyph} label={c.name} value={`${c.count} books`}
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
        Licensed texts ship in the native app; unlicensed entries stay absent.</Muted>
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
  const { go } = useApp();
  const cat = BOOK_CATEGORIES.find((c) => c.id === params?.id) ?? BOOK_CATEGORIES[0];
  const samples = SUGGESTED_BOOKS.filter(() => true).slice(0, 4);
  return (
    <Screen title={cat.name} context={`${cat.count} books in the licensed catalogue`}>
      <View style={{ alignItems: 'center', marginVertical: 10 }}>
        <BookCover title={cat.name} color={cat.color} width={130}
          photoreal={cat.id === 'prints'} />
      </View>
      {cat.id === 'prints' ? (
        MUSHAFS.map((m) => (
          <ListRow key={m.id} glyph="▤" label={m.name} value={m.riwayah} route="Cover" />
        ))
      ) : (
        samples.map((b) => (
          <ListRow key={b.title} glyph={cat.glyph} label={b.title} value={b.meta}
            onPress={() => go(b.route)} />
        ))
      )}
      <Card>
        <P>Full {cat.name.toLowerCase()} texts are licensed and
          source-badged in the native app. This preview shows the shelf and
          flow only — no copied text is bundled.</P>
      </Card>
    </Screen>
  );
}

/** Audio tab: My Media Library, playlists, recitation styles. */
export function AudioScreen() {
  const { s, update, go, theme, setPref } = useApp();
  const [playing, setPlaying] = useState('');
  const [newList, setNewList] = useState('');
  const [audioQuery, setAudioQuery] = useState('');
  const audioSections = filterAudioSections(AUDIO_SECTIONS, audioQuery);
  const soundRef = useRef<any>(null);

  const togglePlay = async (key: string, surah: number) => {
    try {
      if (playing === key) {
        await soundRef.current?.pauseAsync();
        setPlaying('');
        return;
      }
      if (soundRef.current) await soundRef.current.unloadAsync();
      // First ayah audio of the surah via the same CDN the reader uses;
      // global ayah number approximated by surah start for preview.
      const starts = [1, 8, 294, 494, 670, 790, 955, 1161, 1236, 1365];
      const ayah = starts[surah - 1] ?? 1;
      const { sound } = await Audio.Sound.createAsync(
        { uri: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah}.mp3` },
        { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(key);
    } catch {
      setPlaying('');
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
      {audioSections.map((sec) => (
        <View key={sec.id}>
          <SectionTitle>{sec.title}</SectionTitle>
          {sec.reciters.map((r) => {
            const key = `${sec.id}:${r.name}`;
            return (
              <View key={key} style={[{ flexDirection: 'row', alignItems: 'center',
                backgroundColor: theme.card, borderRadius: 16, padding: 14,
                marginVertical: 4, minHeight: 68 }, shadow]}>
                <TouchableOpacity onPress={() => togglePlay(key, r.surah)}
                  accessibilityLabel={`${playing === key ? 'Pause' : 'Play'} ${r.name}`}
                  style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: BROWN,
                    alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFF', fontSize: 17, fontWeight: '800' }}>
                    {playing === key ? '❚❚' : '▶'}
                  </Text>
                </TouchableOpacity>
                <View style={{ flex: 1, marginLeft: 13, paddingRight: 6 }}>
                  <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 15.5, color: theme.text }}>{r.name}</Text>
                  <Muted>{r.meta}</Muted>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <TouchableOpacity
                    accessibilityLabel={`Visit ${r.name}`}
                    onPress={() => go('Player', { surah: r.surah })}
                    style={{ backgroundColor: '#FBF3DC', borderRadius: 999,
                      paddingHorizontal: 12, minHeight: 36,
                      justifyContent: 'center' }}>
                    <Text style={{ color: BROWN, fontSize: 12.5,
                      fontWeight: '800' }}>Visit</Text>
                  </TouchableOpacity>
                  <SimulatedDownload label="Download"
                    doneLabel="Downloaded" size="~96 MB"
                    done={!!s.prefs[`dlReciter_${r.name}`]}
                    onDone={() => setPref(`dlReciter_${r.name}`, true)} />
                </View>
              </View>
            );
          })}
        </View>
      ))}
      <Muted style={{ marginTop: 12 }}>Reciter catalogue is licensed in the
        native app; preview streams a sample ayah per row.</Muted>
    </Screen>
  );
}

/** Alerts tab: hadith cards with Arabic, source, Share / Open. */
export function Alerts() {
  const { s, update, go, theme } = useApp();
  const [shared, setShared] = useState('');
  const [status, setStatus] = useState<Record<string, string>>({});
  const [webOpen, setWebOpen] = useState<string | null>(null);
  const share = (h: typeof ALERT_HADITH[number]) => {
    Share.share({ message: `${h.text}\n— ${h.src}` }).catch(() => {});
    setShared(h.id);
  };
  return (
    <Screen title="Notifications" context="Hadith feed — sourced, graded, never noisy">
      <Row>
        <Chip label={`${ALERT_HADITH.length - s.alertsRead.length} unread`} selected />
        <Chip label="Notification settings" onPress={() => go('NotificationsSettings')} />
      </Row>
      {ALERT_HADITH.map((h) => {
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
                  <TouchableOpacity
                    accessibilityLabel="Close source web view"
                    onPress={() => setWebOpen(null)} style={{ padding: 6 }}>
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
      <ListRow glyph="▤" label="Hadith collections" value="Grading shown" route="Hadith" />
    </Screen>
  );
}
