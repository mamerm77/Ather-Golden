/**
 * Reachability tests for the feature directory. Run from react-native/:
 *   node --test src/data/featureDoors.test.mjs
 * Proves: 144 registry features, each with a door to a real App route
 * or an honest status-only entry; Tayiba doors all resolve; the
 * Directory/Me/Reciters doors exist in product navigation.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FEATURE_DOORS, TAYIBA_DOORS } from './featureDoors.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const app = read('../../App.tsx');
const ctx = read('../store/AppContext.tsx');
const routes = new Set([...app.matchAll(/case '(\w+)':/g)].map((m) => m[1]));
routes.add('LookFeel'); // fallthrough alias of Designs
const canonicalBlock = ctx.split('CANONICAL_TAB')[1].split('};')[0];
const canonical = new Set(
  [...canonicalBlock.matchAll(/(\w+): '(?:Books|Audio|Alerts|Tools|Quran)'/g)]
    .map((m) => m[1]));

test('144 features, unique, status counts match registry', () => {
  assert.equal(FEATURE_DOORS.length, 144);
  assert.equal(new Set(FEATURE_DOORS.map((f) => `${f.app}|${f.name}`)).size, 144);
  const by = (s) => FEATURE_DOORS.filter((f) => f.status === s).length;
  assert.deepEqual([by('working'), by('ui'), by('placeholder')], [13, 66, 65]);
  assert.equal(new Set(FEATURE_DOORS.map((f) => f.app)).size, 16);
});

test('featureDoors matches native/shared/feature-registry.csv', () => {
  const csv = read('../../../native/shared/feature-registry.csv')
    .trim().split('\n').slice(1);
  assert.equal(csv.length, 144);
  const names = new Set(FEATURE_DOORS.map((f) => f.name));
  for (const line of csv) {
    const name = line.split(',')[1];
    assert.ok(names.has(name), `registry feature missing from doors: ${name}`);
  }
});

test('every door resolves to a routed, canonical-tab screen', () => {
  for (const f of [...FEATURE_DOORS, ...TAYIBA_DOORS]) {
    if (!f.door) continue;
    assert.ok(routes.has(f.door), `${f.name} -> unknown route ${f.door}`);
    assert.ok(canonical.has(f.door), `${f.name} -> ${f.door} has no tab`);
  }
  const withDoor = FEATURE_DOORS.filter((f) => f.door).length;
  assert.ok(withDoor >= 90, `only ${withDoor} features open a real screen`);
});

test('Directory, Me and Reciters are reachable from product doors', () => {
  const tools = read('../screens/GoldenTools.tsx');
  const library = read('../screens/GoldenLibrary.tsx');
  assert.match(tools, /route="Directory"/);
  assert.match(tools, /route="Me"/);
  assert.match(library, /route="Reciters"/);
  assert.match(library, /route="Directory"/);
  assert.ok(routes.has('Directory') && routes.has('Reciters'));
});
