import React, { useEffect, useState } from 'react';
import { Linking, TextInput } from 'react-native';
import {
  Screen, Card, Btn, Muted, P, Ar, Badge, ListRow, SectionTitle,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { LIBRARY_BOOKS } from '../data/libraryData';
import { bookData, STATUS_LABEL } from '../data/booksRealData';
import {
  fetchChapters, fetchEntries, searchEntries,
  type BookChapter, type BookEntry,
} from '../services/booksApi';
import { SURAHS, surahDisplayName } from '../data/surahs';

/**
 * Real book reader: chapters -> entries streamed from the book's
 * real public source and cached on device. Licence-pending books
 * show the honest status + source link-out; nothing is simulated.
 */
export function BookReader({ params }: any) {
  const { go, theme } = useApp();
  const book = LIBRARY_BOOKS.find((b) => b.id === params?.id);
  const data = book ? bookData(book.id) : undefined;
  const [chapters, setChapters] = useState<BookChapter[]>([]);
  const [chapter, setChapter] = useState<BookChapter | null>(null);
  const [entries, setEntries] = useState<BookEntry[]>([]);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(30);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!data || data.status !== 'real-api') { setState('ready'); return; }
    if (data.provider === 'alquran-cloud') { setState('ready'); return; }
    let live = true;
    setState('loading');
    fetchChapters(data, SURAHS.map((s) => surahDisplayName(s.n)))
      .then((r) => {
        if (!live) return;
        setChapters(r.data);
        setNote(r.fromCache
          ? `Offline copy cached ${r.fetchedAt.slice(0, 10)}`
          : `Live from ${data.sourceName}`);
        setState('ready');
        if (r.data.length === 1) openChapter(r.data[0]);
      })
      .catch((e) => {
        if (!live) return;
        setNote(`Could not load real data: ${e?.message || e}. ` +
          'Nothing simulated is shown instead.');
        setState('error');
      });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id]);

  const openChapter = (c: BookChapter) => {
    if (!data) return;
    setChapter(c); setEntries([]); setQ(''); setShown(30);
    setState('loading');
    fetchEntries(data, c.id)
      .then((r) => {
        setEntries(r.data);
        setNote(r.fromCache
          ? `Offline copy cached ${r.fetchedAt.slice(0, 10)} · ${r.data.length} entries`
          : `Live from ${data.sourceName} · ${r.data.length} entries`);
        setState('ready');
      })
      .catch((e) => {
        setNote(`Could not load this chapter: ${e?.message || e}. ` +
          'Nothing simulated is shown instead.');
        setState('error');
      });
  };

  if (!book || !data) {
    return (<Screen title="Book" context="Not found">
      <Card><P>This book is not in the loaded catalogue.</P>
      <Btn label="Back to Library" onPress={() => go('Books')} /></Card>
    </Screen>);
  }

  const filtered = searchEntries(entries, q);
  return (
    <Screen title={chapter ? chapter.title : book.title}
      context={`${book.author} · ${book.era} · ${book.language}`}>
      <Card>
        <Badge label={STATUS_LABEL[data.status].toUpperCase()} />
        <P style={{ marginTop: 8 }}>{book.about}</P>
        <Muted>Coverage: {data.coverage}</Muted>
        <Muted>Source: {data.sourceName}</Muted>
        <Muted>{data.licence}</Muted>
        {!!note && <Muted>{note}</Muted>}
      </Card>

      {data.status === 'licence-pending' && (
        <Card>
          <P>The full text of this book is not bundled yet: deep
            search found no lawful machine-readable source, so we
            link to the source instead of simulating the book.</P>
          <Btn label="Open source (link-out)"
            onPress={() => Linking.openURL(data.sourceUrl)} />
          <Btn ghost label="Open related screen in app"
            onPress={() => go(book.route)} />
        </Card>
      )}
      {data.status === 'real-inapp' && (
        <Card>
          <P>Real original content built into Quran Tayiba.</P>
          <Btn label="Open in app" onPress={() => go(book.route)} />
        </Card>
      )}
      {data.provider === 'alquran-cloud' && (
        <Card>
          <P>Real Quran text streamed by reference in the app.</P>
          <Btn label="Open in app" onPress={() => go(book.route)} />
        </Card>
      )}

      {state === 'loading' && <Card><P>Loading real data…</P></Card>}
      {state === 'error' && (
        <Card><P>{note}</P>
          <Btn label="Retry" onPress={() => chapter
            ? openChapter(chapter) : go('BookReader', { id: book.id })} />
          <Btn ghost label="Open source"
            onPress={() => Linking.openURL(data.sourceUrl)} />
        </Card>
      )}

      {!chapter && chapters.length > 0 && (
        <>
          <SectionTitle>Chapters ({chapters.length})</SectionTitle>
          {chapters.map((c) => (
            <ListRow key={c.id} glyph="▤" label={c.title}
              value={c.count ? `${c.count} entries` : 'Tap to read'}
              onPress={() => openChapter(c)} />
          ))}
        </>
      )}

      {chapter && (
        <>
          <Btn ghost label="← All chapters"
            onPress={() => { setChapter(null); setEntries([]); }} />
          <TextInput value={q} onChangeText={setQ}
            placeholder={`Search in ${chapter.title}…`}
            placeholderTextColor="#9A9AA0"
            accessibilityLabel="Search in chapter"
            style={{ backgroundColor: theme.card, borderRadius: 999,
              paddingHorizontal: 18, minHeight: 52, color: theme.text,
              fontSize: 15.5, marginVertical: 6 }} />
          <Muted>{filtered.length} of {entries.length} entries</Muted>
          {filtered.slice(0, shown).map((e) => (
            <Card key={e.id}>
              <P style={{ fontWeight: '800' }}>{e.title}
                {e.repeat ? ` · ×${e.repeat}` : ''}</P>
              {!!e.arabic && <Ar size={24}>{e.arabic}</Ar>}
              {!!e.text && <P>{e.text}</P>}
              {!!e.source && <Muted>{e.source}</Muted>}
            </Card>
          ))}
          {filtered.length > shown && (
            <Btn label={`Show more (${filtered.length - shown} remaining)`}
              onPress={() => setShown(shown + 30)} />
          )}
          {state === 'ready' && entries.length === 0 && (
            <Card><P>No entries returned by the source for this
              chapter. Nothing simulated is shown instead.</P></Card>
          )}
        </>
      )}
      <Muted style={{ marginTop: 10 }}>
        Attribution: {data.sourceName} — {data.sourceUrl}
      </Muted>
    </Screen>
  );
}
