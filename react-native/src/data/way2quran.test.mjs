import test from 'node:test'; import assert from 'node:assert';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./way2quran.ts', import.meta.url), 'utf8');
const entries = [...src.matchAll(/category: "(mushaf|qiraat|translation)"/g)].map(m=>m[1]);
test('51 copies: 7 mushafs, 18 qiraat, 26 translations', () => {
  assert.equal(entries.length, 51);
  assert.equal(entries.filter(c=>c==='mushaf').length, 7);
  assert.equal(entries.filter(c=>c==='qiraat').length, 18);
  assert.equal(entries.filter(c=>c==='translation').length, 26);
});
test('Madina and Tajweed present with verified sizes, source URLs only', () => {
  assert.match(src, /Madina Mushaf/); assert.match(src, /134126939/);
  assert.match(src, /Tajweed Quran/); assert.match(src, /201651504/);
  const urls = [...src.matchAll(/url: "(https:[^"]+)"/g)].map(m=>m[1]);
  assert.equal(urls.length, 51);
  assert.ok(urls.every(u => u.startsWith('https://media.way2quran.com/') && u.endsWith('.pdf')));
});
