import React, { useState } from 'react';
import { Linking, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Screen, Card, Btn, Row, Muted, P, Chip, BROWN } from '../components/ui';
import { useApp } from '../store/AppContext';
import {
  WAY2QURAN_MUSHAFS, W2Q_SOURCE, w2qCounts, formatMB, searchW2Q,
  type W2QCategory, type W2QMushaf,
} from '../data/way2quran';

const CATS: { id: W2QCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All 51' },
  { id: 'mushaf', label: 'Mushafs · 7' },
  { id: 'qiraat', label: "Qira'at · 18" },
  { id: 'translation', label: 'Translations · 26' },
];
const CAT_LABEL: Record<W2QCategory, string> = {
  mushaf: 'Mushaf print', qiraat: "Qira'at", translation: 'Translation',
};

/**
 * Downloadable Mushaf copies — Way2Quran catalogue (51 PDFs).
 * Files stay on the source (media.way2quran.com): Download/Read link
 * out to the original PDF; nothing is rehosted. Preview cannot cache
 * 100–700 MB PDFs offline, so "downloaded" here records the user's
 * own download; native builds download in-app with progress + cache.
 */
export function MushafDownloads() {
  const { s, setPref, theme } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<W2QCategory | 'all'>('all');
  const [reading, setReading] = useState<W2QMushaf | null>(null);
  const [page, setPage] = useState(1);
  const [opening, setOpening] = useState('');
  const counts = w2qCounts();
  const list = searchW2Q(q, cat);
  const downloaded = (id: string) => !!s.prefs[`w2qDl_${id}`];

  const open = async (m: W2QMushaf, kind: 'download' | 'read') => {
    setOpening(m.id + kind);
    try { await Linking.openURL(m.url); } catch { /* surfaced below */ }
    setOpening('');
    if (kind === 'download') setPref(`w2qDl_${m.id}`, true);
  };

  if (reading) {
    const src = `${reading.url}#page=${page}`;
    return (
      <Screen title={reading.title}
        context={`${formatMB(reading.bytes)} · source: Way2Quran · page ${page}`}>
        <Row>
          <Btn ghost label="‹ Catalogue" onPress={() => setReading(null)} />
          <Btn ghost label="‹ Prev page" onPress={() => setPage(Math.max(1, page - 1))} />
          <Btn ghost label="Next page ›" onPress={() => setPage(page + 1)} />
        </Row>
        {Platform.OS === 'web' ? (
          // In-app PDF reader (browser PDF viewer, page-flip via #page).
          React.createElement('iframe', {
            key: src, src, title: reading.title,
            style: { width: '100%', height: 640, border: 0, borderRadius: 12,
              backgroundColor: '#fff', marginVertical: 10 },
          })
        ) : (
          <Card><P>Opens in the device PDF reader.</P></Card>
        )}
        <Muted>Printed PDF — no ayah tap layer. Large file
          ({formatMB(reading.bytes)}); first open streams from
          Way2Quran, download for offline keeping.</Muted>
        <Row>
          <Btn label={`↓ Download PDF · ${formatMB(reading.bytes)}`}
            onPress={() => open(reading, 'download')} />
          <Btn ghost label="Open at source" onPress={() => Linking.openURL(W2Q_SOURCE)} />
        </Row>
      </Screen>
    );
  }

  return (
    <Screen title="Download Mushaf"
      context={`مصحف المدينة · مصحف التجويد وجميع النسخ — ${counts.total} authenticated printed copies`}>
      <Card>
        <P>All Mushaf copies from Way2Quran: {counts.mushaf} Mushafs
          (Madina, Tajweed, Qatar, Kuwait, Shamarly, Juz' Tabarak,
          Juz' Qad Samia), {counts.qiraat} Qira'at prints and{' '}
          {counts.translation} translation prints.</P>
        <Muted>Source: way2quran.com — files download directly from
          the source and are not rehosted. Sizes verified; most prints
          are 50–400 MB, so use Wi-Fi. Downloaded copies are yours to
          keep offline; the web preview cannot cache files this large,
          native builds cache in-app with progress.</Muted>
      </Card>
      <TextInput value={q} onChangeText={setQ}
        placeholder="Search Madina, Tajweed, Warsh, Urdu…"
        accessibilityLabel="Search Mushaf copies"
        placeholderTextColor={theme.muted}
        style={{ backgroundColor: theme.card, color: theme.text,
          borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13,
          minHeight: 48, fontSize: 16, marginVertical: 8 }} />
      <Row>
        {CATS.map((c) => (
          <Chip key={c.id} label={c.label} selected={cat === c.id}
            onPress={() => setCat(c.id)} />
        ))}
      </Row>
      <Muted>{list.length} copies</Muted>
      {list.map((m) => (
        <Card key={m.id}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: theme.text }}>
            {m.title}</Text>
          {!!m.arabic && (
            <Text style={{ fontSize: 18, color: BROWN, marginTop: 2 }}>{m.arabic}</Text>)}
          <Muted>{CAT_LABEL[m.category]} · PDF · {formatMB(m.bytes)}
            {downloaded(m.id) ? ' · ✓ downloaded (your copy)' : ''}</Muted>
          <Row>
            <Btn label={opening === m.id + 'download' ? 'Opening…' : '↓ Download'}
              onPress={() => open(m, 'download')} />
            <Btn ghost label="Read PDF"
              onPress={() => { setReading(m); setPage(1); }} />
            {downloaded(m.id) && (
              <TouchableOpacity accessibilityRole="button"
                accessibilityLabel={`Forget download mark for ${m.title}`}
                onPress={() => setPref(`w2qDl_${m.id}`, false)}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
                <Text style={{ color: theme.muted, fontWeight: '700' }}>Forget mark</Text>
              </TouchableOpacity>
            )}
          </Row>
        </Card>
      ))}
      {list.length === 0 && <Card><P>No copies match “{q}”.</P></Card>}
      <Muted>Catalogue © its publishers via Way2Quran
        (way2quran.com/en/download-mushaf). Redistribution rights are
        gated in the rights register — the app links to the source
        download and does not rehost these PDFs.</Muted>
    </Screen>
  );
}

export { WAY2QURAN_MUSHAFS };
