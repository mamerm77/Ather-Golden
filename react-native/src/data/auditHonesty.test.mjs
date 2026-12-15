// Audit 2026-12-16 honesty guards: counts in code must not outrun data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('surah start pages are monotonic 1..604', () => {
  const src = read('./surahs.ts');
  const pages = [...src.matchAll(/\{n:(\d+),name:"[^"]*",ayahs:\d+,page:(\d+)/g)]
    .map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(pages.length, 114);
  for (let i = 1; i < pages.length; i++)
    assert.ok(pages[i][1] >= pages[i - 1][1],
      `surah ${pages[i][0]} page ${pages[i][1]} < previous ${pages[i - 1][1]}`);
  assert.equal(pages[0][1], 1);
  assert.equal(pages[113][1], 604);
});

test('no inflated Hisn/themes claims in preview data', () => {
  for (const f of ['./features.ts', './featureDoors.ts', './golden.ts']) {
    const src = read(f);
    assert.ok(!src.includes('132 chapters'), `${f} still claims 132 chapters`);
    assert.ok(!src.includes('Themes 20'), `${f} still claims Themes 20`);
  }
});

test('simulated downloads never end as plain Downloaded', () => {
  for (const f of ['../screens/GoldenLibrary.tsx', '../screens/video2.tsx'])
    assert.ok(!read(f).includes('doneLabel="Downloaded"'), f);
});

test('D2/D3/M12 guards in screens', () => {
  const v1 = read('../screens/video1.tsx');
  assert.ok(v1.includes('selectable: false'));
  assert.ok(!read('../screens/GoldenTools.tsx').includes('Internal QA'));
  const v4 = read('../data/video4Logic.ts');
  assert.ok(!v4.includes('HISN_SAMPLES') && !v4.includes('189'));
  assert.ok(read('../services/mushafSvg.ts').includes('MAX_MEMORY_PAGES'));
});
