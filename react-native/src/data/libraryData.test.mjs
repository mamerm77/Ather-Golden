/** Data-loaded audit tests (2026-12-16: "features missing, data and
 *  books not loaded"). Run: node --test src/data/libraryData.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LIBRARY_BOOKS, booksInCategory, searchBooks,
  EXTRA_TRANSLATIONS, EXTRA_RECITERS, EXTRA_TAFSIRS,
} from './libraryData.ts';
import { RABBANA, HADITH, MUSHAFS } from './content.ts';
import { ATHKAR_SETS, BOOK_CATEGORIES } from './golden.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const app = read('../../App.tsx');
const routes = new Set([...app.matchAll(/case '(\w+)':/g)].map((m) => m[1]));
const ctx = read('../store/AppContext.tsx');
const canonBlock = ctx.split('CANONICAL_TAB')[1].split('};')[0];
const canonical = new Set(
  [...canonBlock.matchAll(/(\w+): '(?:Dashboard|Books|Audio|Alerts|Tools|Quran)'/g)]
    .map((m) => m[1]));

test('every book category shelf is loaded with distinct real records', () => {
  assert.ok(LIBRARY_BOOKS.length >= 79, `only ${LIBRARY_BOOKS.length} books`);
  assert.equal(new Set(LIBRARY_BOOKS.map((b) => b.id)).size, LIBRARY_BOOKS.length);
  assert.equal(new Set(LIBRARY_BOOKS.map((b) => b.title)).size, LIBRARY_BOOKS.length);
  for (const cat of BOOK_CATEGORIES) {
    if (cat.id === 'prints' || cat.id === 'translations') continue;
    const shelf = booksInCategory(cat.id);
    assert.ok(shelf.length >= 6, `${cat.id} shelf has ${shelf.length}`);
    for (const b of shelf) {
      assert.ok(b.title && b.author && b.about && b.contents.length >= 3, b.id);
      assert.ok(routes.has(b.route), `${b.id} -> unknown route ${b.route}`);
    }
  }
  // No category reuses another category's shelf (the old bug).
  const shelves = BOOK_CATEGORIES
    .filter((c) => !['prints', 'translations'].includes(c.id))
    .map((c) => booksInCategory(c.id).map((b) => b.title).join('|'));
  assert.equal(new Set(shelves).size, shelves.length);
  assert.ok(searchBooks('Bukhari').length >= 2);
  assert.ok(searchBooks('grammar').length >= 1);
});

test('Rabbana is 40 distinct duas, Hadith 24 sourced, Athkar expanded', () => {
  assert.equal(RABBANA.length, 40);
  assert.equal(new Set(RABBANA.map((d) => d.ref)).size, 40);
  assert.equal(new Set(RABBANA.map((d) => d.title)).size, 40);
  assert.ok(HADITH.length >= 24);
  assert.equal(new Set(HADITH.map((h) => h.src)).size, HADITH.length,
    'hadith refs must be unique (Muslim 223 de-duplicated)');
  for (const h of HADITH) assert.ok(h.text && h.src && h.grade && h.ar);
  const byId = Object.fromEntries(ATHKAR_SETS.map((s) => [s.id, s.items.length]));
  assert.ok(byId.morning >= 8 && byId.evening >= 7
    && byId.sleep >= 6 && byId['after-salah'] >= 7, JSON.stringify(byId));
  for (const s of ATHKAR_SETS)
    for (const i of s.items) assert.ok(i.ar && i.tr && i.src && i.count >= 1);
});

test('catalogue metadata de-duplicated (D8), counts honest', () => {
  assert.ok(EXTRA_TRANSLATIONS.length >= 16);
  assert.ok(EXTRA_RECITERS.length >= 9);
  assert.ok(EXTRA_TAFSIRS.length >= 5);
  const shelf = new Set(LIBRARY_BOOKS.map((b) => b.title.toLowerCase()));
  for (const t of EXTRA_TAFSIRS)
    assert.ok(!shelf.has(t.name.toLowerCase()), `double-counted ${t.name}`);
  for (const cat of BOOK_CATEGORIES) {
    if (cat.id === 'prints' || cat.id === 'translations') continue;
    assert.equal(cat.count, booksInCategory(cat.id).length, cat.id);
  }
  const names = JSON.parse(read('./tayiba/names.json'));
  const duas = JSON.parse(read('./tayiba/duas.json'));
  const reciters = JSON.parse(read('./tayiba/reciters.json'));
  const translations = JSON.parse(read('./tayiba/translations.json'));
  assert.equal(names.length, 99);
  assert.ok(names.every((n) => n.ar && n.tr && n.en));
  assert.ok(duas.length >= 33 && reciters.length >= 8 && translations.length >= 14);
});

test('every App route has a canonical tab (no stranded tiles)', () => {
  for (const r of routes) assert.ok(canonical.has(r), `${r} has no canonical tab`);
});

test('D2: only Hafs selectable; Warsh/Qaloon licence-pending', () => {
  assert.deepEqual(MUSHAFS.filter((m) => m.selectable).map((m) => m.id),
    ['hafs']);
  for (const id of ['warsh', 'qaloon', 'indopak', 'fahd'])
    assert.ok(MUSHAFS.find((m) => m.id === id).licencePending, id);
});
