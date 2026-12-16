/** Real-books audit tests (2026-12-16): every one of the 79 books
 *  has a real-data descriptor; none is simulated. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIBRARY_BOOKS } from './libraryData.ts';
import { BOOK_DATA, realDataCounts } from './booksRealData.ts';
import {
  parseTafsirSurah, parseHadithBooks, parseHadiths, parseHisnChapters,
  parseHisnEntries, parseQuranWords, searchEntries, stripHtml,
} from './booksParsers.ts';

test('all 79 books have real-data status, counts honest', () => {
  assert.equal(LIBRARY_BOOKS.length, 79);
  for (const b of LIBRARY_BOOKS) {
    const d = BOOK_DATA[b.id];
    assert.ok(d, `${b.id} ${b.title} has no real-data descriptor`);
    assert.ok(['real-api', 'real-inapp', 'licence-pending'].includes(d.status), b.id);
    assert.ok(d.sourceName && d.sourceUrl.startsWith('http'), b.id);
    assert.ok(d.licence && d.coverage, b.id);
    if (d.status === 'real-api' && d.provider !== 'alquran-cloud'
        && d.provider !== 'quran-com-words' && d.provider !== 'opendua-hisn')
      assert.ok(d.slug, `${b.id} real-api needs provider slug`);
  }
  assert.equal(Object.keys(BOOK_DATA).length, 79);
  const c = realDataCounts();
  assert.equal(c.total, 79);
  assert.equal(c.realApi + c.realInApp + c.licencePending, 79);
  assert.ok(c.realApi >= 35, `only ${c.realApi} real-api books`);
  // All 12 hadith + 9 tafsir + Hisn + Shamail stream full text.
  for (let i = 1; i <= 12; i++)
    assert.equal(BOOK_DATA[`hadith-${i}`].status, 'real-api', `hadith-${i}`);
  for (let i = 1; i <= 9; i++)
    assert.equal(BOOK_DATA[`tafsir-${i}`].status, 'real-api', `tafsir-${i}`);
  assert.equal(BOOK_DATA['dua-1'].status, 'real-api');
  assert.equal(BOOK_DATA['seerah-3'].slug, 'shamail');
  // Copyrighted / unverified stay licence-pending, never simulated.
  for (const id of ['tafsir-10', 'tafsir-11', 'tafsir-12', 'seerah-1', 'dua-2'])
    assert.equal(BOOK_DATA[id].status, 'licence-pending', id);
});

test('parsers turn provider payloads into real entries', () => {
  const t = parseTafsirSurah(
    [{ text: '<p>Meaning</p>', ayah: 1, surah: 1 }, { text: '', ayah: 2 }], 1);
  assert.equal(t.length, 1); assert.equal(t[0].title, 'Ayah 1:1');
  assert.equal(t[0].text, 'Meaning');

  const books = parseHadithBooks({ data: [
    { bookNumber: 'introduction', name: { en: 'Miscellany', ar: 'x' }, hadithCount: 679 }] });
  assert.equal(books[0].count, 679);

  const h = parseHadiths({ data: [{
    hadithNumber: '1',
    english: { narrator: 'Umar', text: '<b>Actions</b> are by intentions' },
    arabic: { text: 'إنما الأعمال بالنيات' },
    grades: [{ graded_by: 'Al-Albani', grade: 'Sahih' }],
  }] });
  assert.equal(h.length, 1);
  assert.ok(h[0].text.includes('Actions'));
  assert.ok(h[0].arabic.includes('الأعمال'));
  assert.ok(h[0].source.includes('Sahih'));
  assert.equal(searchEntries(h, 'intentions').length, 1);
  assert.equal(searchEntries(h, 'zzz').length, 0);

  const ch = parseHisnChapters({ items: [
    { id: 'chapter-000027', number: 27, title: 'Morning and evening', entryCount: 24 }] });
  assert.equal(ch[0].count, 24);
  const e = parseHisnEntries({ items: [{ id: 'entry-1', title: 'Ayat al-Kursi',
    dua: { arabic: 'الله لا إله إلا هو', english: 'Allah, none worthy…',
      repeatCount: 1 }, sourceReference: 'Hisn 27' }] });
  assert.equal(e.length, 1); assert.ok(e[0].arabic); assert.equal(e[0].repeat, 1);

  const w = parseQuranWords({ verses: [{ verse_key: '1:1', verse_number: 1,
    text_uthmani: 'بسم الله',
    words: [{ text_uthmani: 'بِسْمِ', char_type_name: 'word',
      translation: { text: 'In the name' }, transliteration: { text: 'bismi' } },
    { text_uthmani: '١', char_type_name: 'end' }] }] }, 1);
  assert.equal(w.length, 1); assert.ok(w[0].text.includes('In the name'));
  assert.equal(stripHtml('<p>a&nbsp;&amp; b</p>'), 'a & b');
  assert.throws(() => parseTafsirSurah({}, 1));
  assert.throws(() => parseHadiths({}));
});

test('reader route wired, no simulated book text in reader', () => {
  const app = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("case 'BookReader'"));
  const reader = readFileSync(
    new URL('../screens/BookReader.tsx', import.meta.url), 'utf8');
  assert.ok(reader.includes('fetchChapters') && reader.includes('fetchEntries'));
  assert.ok(!/simulated download|sample text/i.test(reader));
  const api = readFileSync(
    new URL('../services/booksApi.ts', import.meta.url), 'utf8');
  for (const host of ['cdn.jsdelivr.net/gh/spa5k/tafsir_api',
    'api.islamic.app/v1/hadith', 'api.opendua.org/v2',
    'api.quran.com/api/v4/verses'])
    assert.ok(api.includes(host), host);
  assert.ok(api.includes('AsyncStorage'), 'on-device cache');
});
