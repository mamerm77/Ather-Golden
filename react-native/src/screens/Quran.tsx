import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Audio } from 'expo-av';
import {
  Screen, Card, ScriptureCard, MihrabArch, Medallion, Band, CoreGrid, Tile,
  ListRow, QuietFooter, Sequence, H, P, Muted, Ar, Btn, Row, Badge,
} from '../components/ui';
import { SURAHS } from '../data/surahs';
import { MUSHAFS } from '../data/content';
import {
  TAYIBA_RECITERS, TAYIBA_TAFSIRS, TAYIBA_TRANSLATIONS,
} from '../data/tayiba';
import { fetchSurah } from '../services/api';
import { useApp } from '../store/AppContext';
import { QURAN_FONT, RADIUS } from '../theme/themes';

/**
 * Quran sequence (blueprint §4.3): Library → Edition → Reader.
 * One reader, many modes; position is kept by surah:ayah across modes and
 * editions. The hub is the four-band pattern (§3.2): Resume → Core grid →
 * Grouped list → Quiet footer. Cream appears only once you reach scripture.
 */
const editionName = (id: string) => MUSHAFS.find((m) => m.id === id)?.name ?? 'Mushaf Hafs';

export function Quran() {
  const { go, theme, s } = useApp();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = SURAHS.filter(
    (x) => x.name.toLowerCase().includes(query) || String(x.n) === query ||
      `juz ${x.juz}` === query,
  );
  return (
    <Screen title="Quran" context={`${editionName(s.editionId)} · Hafs 'an 'Asim · last read ${s.lastRead}`}>
      <Sequence steps={['Library', 'Edition', 'Reader']} active={0} />

      <Band n={1} title="Resume" hint="Exact position, one tap back into the Mushaf." />
      <Card>
        <H style={{ marginTop: 0 }}>{s.lastRead}</H>
        <P>{editionName(s.editionId)} · {s.bookmarks.length} bookmarks · {s.playlist.length} in playlist</P>
        <Row>
          <Btn label="Resume reading" onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
          <Btn ghost label="Choose edition" onPress={() => go('Mushaf')} />
        </Row>
      </Card>

      <Band n={2} title="Read, listen, memorise" />
      <CoreGrid>
        <Tile glyph="▤" label="Mushaf editions" detail="Hafs · Warsh · Qaloon" route="Mushaf" />
        <Tile glyph="◈" label="Ayah Deck" detail="One ayah at a time" route="Deck" />
        <Tile glyph="☰" label="Khatmah & wird" detail="Mercy catch-up" route="Khatmah" />
        <Tile glyph="♪" label="Catalogue" detail="Reciters · tafseer" route="Catalogue" />
        <Tile glyph="☆" label="Bookmarks" detail={`${s.bookmarks.length} saved`}
          onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
        <Tile glyph="◉" label="Hifz marking" detail="Hide & mark verses"
          onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
      </CoreGrid>

      <Band n={3} title="Library — 114 surahs" hint="Search by name, number or juz. Then pick an edition, then read." />
      <TextInput value={q} onChangeText={setQ} placeholder="Search surah, number or juz…"
        placeholderTextColor={theme.muted} accessibilityLabel="Search surahs"
        style={{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1,
          borderRadius: RADIUS.input, padding: 14, minHeight: 52, color: theme.text, fontSize: 15.5 }} />
      {list.length === 0 && (
        <Card><P>No surah matches “{q}”. Try a name like Kahf, a number, or “juz 30”.</P></Card>
      )}
      {list.map((x) => (
        <TouchableOpacity key={x.n} onPress={() => go('Reader', { surah: x.n })}
          accessibilityLabel={`Read ${x.name}`}
          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.card,
            borderColor: theme.border, borderWidth: 1, borderRadius: RADIUS.tile,
            padding: 12, marginVertical: 4, minHeight: 64 }}>
          <Medallion label={String(x.n)} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text }}>{x.name}</Text>
            <Muted>{x.ayahs} ayahs · Juz {x.juz} · Mushaf page {x.page}</Muted>
          </View>
          <Text style={{ color: theme.muted, fontSize: 17 }}>›</Text>
        </TouchableOpacity>
      ))}

      <Band n={4} title="Study & learn" />
      <ListRow glyph="♪" label="Reciters, translations, tafseer" value="Catalogue" route="Catalogue" />
      <ListRow glyph="☰" label="Khatmah planner" value="7–90 days" route="Khatmah" />
      <ListRow glyph="✎" label="Foundations & Qaida" value="Learn" route="Foundations" />
      <QuietFooter>
        <Muted>Unlicensed editions and catalogues are absent from the native
          app until licensed — never substituted, never greyed teasers.
          Warsh/Qaloon page text awaits a licensed source.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function Reader({ params }: any) {
  const n = params?.surah || 1;
  const surah = SURAHS[n - 1];
  const { s, update, theme, go } = useApp();
  const [ayahs, setAyahs] = useState<any[]>([]);
  const [hide, setHide] = useState(false);
  const [sound, setSound] = useState<any>(null);
  useEffect(() => {
    fetchSurah(n).then(setAyahs).catch(() => setAyahs([{
      n: 1, ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      en: 'In the name of Allah, the Most Gracious, the Most Merciful.', audio: '',
    }]));
    update({ lastRead: `${surah.name} ${n}:1`, lastSurah: n });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  const play = async (url: string) => {
    if (!url) return;
    if (sound) await sound.unloadAsync();
    const { sound: so } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: true });
    setSound(so);
  };
  const mark = (key: string) => {
    const cur = s.marks[key];
    const next = cur === 'known' ? 'needs' : cur === 'needs' ? '' : 'known';
    update({ marks: { ...s.marks, [key]: next } });
  };
  return (
    <Screen title={surah.name}
      context={`${editionName(s.editionId)} · Uthmani · Saheeh International · Alafasy audio`}>
      <Sequence steps={['Library', 'Edition', 'Reader']} active={2} />
      {/* Shallow arch band = surah heading (§2.1, second arch place) */}
      <MihrabArch variant="band">
        <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '800',
          textAlign: 'center' }}>{surah.name}</Text>
        <Text style={{ color: '#C8D8CC', textAlign: 'center', marginTop: 2 }}>
          {surah.ayahs} ayahs · Juz {surah.juz} · Mushaf page {surah.page}
        </Text>
      </MihrabArch>
      <Row>
        <Btn label={hide ? 'Show verses' : 'Hide verses (hifz)'} onPress={() => setHide(!hide)} />
        <Btn ghost label="Edition" onPress={() => go('Mushaf')} />
        <Btn ghost label="Ayah Deck" onPress={() => go('Deck')} />
        <Btn ghost label="Catalogue" onPress={() => go('Catalogue')} />
      </Row>
      <Muted>Tap an ayah to mark hifz: known → needs work → clear. Position is
        kept by surah:ayah across modes and editions.</Muted>
      {ayahs.length === 0 && <Card><P>Loading ayahs…</P></Card>}
      {ayahs.map((a) => {
        const key = `${n}:${a.n}`;
        const m = s.marks[key];
        return (
          <ScriptureCard key={a.n} frame="full"
            style={m ? { borderColor: m === 'known' ? theme.primary : theme.goldText } : undefined}>
            <TouchableOpacity onPress={() => mark(key)} accessibilityLabel={`Ayah ${a.n}, tap to mark hifz`}>
              <Ar onCream size={29}>
                {hide ? '••••••••••' : a.ar}{' '}
                <Text style={{ color: theme.goldText, fontSize: 20, fontFamily: QURAN_FONT }}>﴿{String(a.n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])}﴾</Text>
              </Ar>
            </TouchableOpacity>
            <P style={{ color: theme.mushafText, marginTop: 6 }}>{a.en}</P>
            <Muted>
              {m === 'known' ? 'Known ✓' : m === 'needs' ? 'Needs work ○' : 'Tap Arabic to mark'}
              {' · '}Tafseer in the native app is sourced and review-badged; licensed text pending here.
            </Muted>
            <Row>
              <Btn label="▶ Play" onPress={() => play(a.audio)} />
              <Btn ghost label={s.bookmarks.includes(key) ? '★ Bookmarked' : '☆ Bookmark'}
                onPress={() => update({
                  bookmarks: s.bookmarks.includes(key)
                    ? s.bookmarks.filter((b: string) => b !== key)
                    : [...s.bookmarks, key],
                })} />
              <Btn ghost label="+ Playlist"
                onPress={() => update({ playlist: [...s.playlist, key] })} />
            </Row>
          </ScriptureCard>
        );
      })}
      <QuietFooter>
        <Muted>Reader chrome is one toolbar in every mode in the native app:
          Contents · Translation/Tafseer · Audio · Bookmark · Settings · Exit,
          with the exit always visible — no Mushaf trap.</Muted>
      </QuietFooter>
    </Screen>
  );
}

/** Edition step: choose the Mushaf, position preserved, then read. */
export function Mushaf({ params }: any) {
  const { theme, go, s, update } = useApp();
  const ed = MUSHAFS.find((m) => m.id === (params?.edition || s.editionId)) ?? MUSHAFS[0];
  const page = s.mushafPositions?.[ed.id] || 1;
  const setPage = (p: number) =>
    update({ mushafPositions: { ...(s.mushafPositions || {}), [ed.id]: p } });
  const choose = (id: string) => update({ editionId: id });
  return (
    <Screen title="Mushaf editions" context="Library › Edition › Reader — position kept per edition">
      <Sequence steps={['Library', 'Edition', 'Reader']} active={1} />
      <Band n={1} title="Choose edition" hint="Quran Tayiba Mushafs. Hafs shows the printed Madinah page artwork; unlicensed editions are labelled, never substituted." />
      {MUSHAFS.map((m) => {
        const active = m.id === ed.id;
        return (
          <TouchableOpacity key={m.id} onPress={() => choose(m.id)}
            accessibilityLabel={`Choose ${m.name}`} accessibilityState={{ selected: active }}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.card,
              borderColor: active ? theme.gold : theme.border, borderWidth: active ? 2 : 1,
              borderRadius: RADIUS.tile, padding: 14, marginVertical: 4, minHeight: 64 }}>
            <Medallion label={active ? '✓' : '▤'} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text }}>{m.name}</Text>
              <Muted>{m.riwayah} · {m.pages} pages · saved page {s.mushafPositions?.[m.id] || 1}</Muted>
            </View>
            {active && <Badge label="SELECTED" />}
          </TouchableOpacity>
        );
      })}

      <Band n={2} title={`${ed.name} — page ${page} of ${ed.pages}`} />
      <ScriptureCard frame="full" style={{ minHeight: 380 }}>
        <Badge label={ed.riwayah} />
        <Ar onCream size={30} style={{ marginTop: 14 }}>
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝
        </Ar>
        <Muted>
          {ed.note}. Licensed page-image pack plugs in here; no copied Mushaf
          assets are bundled in this preview. Warsh/Qaloon text is never
          replaced with Hafs.
        </Muted>
      </ScriptureCard>
      <Row>
        <Btn label="‹ Prev page" onPress={() => setPage(Math.max(1, page - 1))} />
        <Btn label="Next page ›" onPress={() => setPage(Math.min(ed.pages, page + 1))} />
        <Btn ghost label="Open flowing reader"
          onPress={() => go('Reader', { surah: s.lastSurah || 1 })} />
      </Row>
      <QuietFooter>
        <Muted>Modes in the native reader — Mushaf page, flowing, scroll,
          deck, tadabbur, memorise — all keep the exact ayah centred.</Muted>
      </QuietFooter>
    </Screen>
  );
}

export function Deck() {
  const { theme } = useApp();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const cards = [
    { ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', en: 'Indeed, with hardship comes ease.', ref: 'Ash-Sharh 94:6' },
    { ar: 'فَاذْكُرُونِي أَذْكُرْكُمْ', en: 'So remember Me; I will remember you.', ref: 'Al-Baqara 2:152' },
    { ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', en: 'My Lord, increase me in knowledge.', ref: 'Ta-Ha 20:114' },
  ];
  const c = cards[i % cards.length];
  return (
    <Screen title="Ayah Deck" context="One ayah at a time · no streaks, no counts shared">
      <ScriptureCard frame="half" style={{ minHeight: 300, justifyContent: 'center' }}>
        <Ar onCream size={34} center>{c.ar}</Ar>
        {flip && (
          <>
            <P style={{ color: theme.mushafText, textAlign: 'center', marginTop: 10 }}>{c.en}</P>
            <Muted style={{ textAlign: 'center' }}>{c.ref}</Muted>
          </>
        )}
      </ScriptureCard>
      <Row>
        <Btn label={flip ? 'Hide meaning' : 'Flip for meaning'} onPress={() => setFlip(!flip)} />
        <Btn ghost label="Next card" onPress={() => { setI(i + 1); setFlip(false); }} />
      </Row>
    </Screen>
  );
}

export function Catalogue() {
  const { go } = useApp();
  return (
    <Screen title="Catalogue" context="Quran Tayiba catalogs — pickers apply live in the reader">
      <Band n={1} title={`Reciters (${TAYIBA_RECITERS.length})`} />
      <Card>{TAYIBA_RECITERS.map((r) => (
        <P key={r.id}>• {r.name} — {r.style} · {r.bitrate} kbps</P>))}
        <Muted>Full licensed catalogue ships in the native app; unlicensed entries stay absent.</Muted></Card>
      <Band n={2} title={`Translations (${TAYIBA_TRANSLATIONS.length})`} />
      <Card>{TAYIBA_TRANSLATIONS.map((r) => (
        <P key={r.id}>• {r.language} — {r.author}</P>))}
        <Btn label="Choose translation" onPress={() => go('Translations')} /></Card>
      <Band n={3} title={`Tafsir (${TAYIBA_TAFSIRS.length})`} />
      <Card>{TAYIBA_TAFSIRS.map((r) => <P key={r.id}>• {r.name} — {r.about}</P>)}
        <Btn label="Choose tafsir" onPress={() => go('TafsirPicker')} />
        <Muted>Every annotation in the native app carries its source and review badge.</Muted></Card>
      <Band n={4} title="Playlists & offline" />
      <Card><P>Ayah, passage, hizb and juz repeat ranges; reading lists;
        offline packs with sizes live under Me → Downloads in the native app.</P></Card>
    </Screen>
  );
}
