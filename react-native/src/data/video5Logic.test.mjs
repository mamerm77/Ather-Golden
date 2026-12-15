/**
 * Unit tests for video5Logic.ts. Run from react-native/:
 *   node --test src/data/video5Logic.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_PLACES, PLACE_CATEGORIES, PLACE_SORTS, OSM_ATTRIBUTION,
  SAMPLE_PLACE_NOTE, placesInArea, nearbyCount, sortPlaces, pickerList,
  categoryCounts, formatDist, starsLabel, placeShareText,
  placeDirectionsNote,
} from './video5Logic.ts';

test('sample places: all categories present, everything sample-labelled', () => {
  assert.deepEqual(PLACE_CATEGORIES.map((c) => c.label),
    ['Mosques', 'Islamic Schools', 'Halal', 'Shops']);
  for (const c of PLACE_CATEGORIES)
    assert.ok(SAMPLE_PLACES.some((p) => p.category === c.id), c.id);
  for (const p of SAMPLE_PLACES) {
    assert.equal(p.sample, true);
    assert.ok(p.name.startsWith('Sample'));
    assert.ok(p.address.includes('sample'));
    assert.ok(p.phone.includes('sample'));
    assert.ok(p.hoursLabel.includes('sample'));
    assert.ok(p.rating > 0 && p.rating <= 5 && p.reviews > 0);
    assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
  }
  assert.ok(OSM_ATTRIBUTION.includes('OpenStreetMap'));
  assert.ok(SAMPLE_PLACE_NOTE.includes('not live data'));
});

test('filter: category + radius (“search this area”) and nearby count', () => {
  assert.equal(nearbyCount(SAMPLE_PLACES, 'all', 10), SAMPLE_PLACES.length);
  assert.equal(nearbyCount(SAMPLE_PLACES, 'mosques', 10), 5);
  assert.equal(nearbyCount(SAMPLE_PLACES, 'mosques', 1), 1);
  assert.equal(nearbyCount(SAMPLE_PLACES, 'halal', 0.1), 0);
  const near = placesInArea(SAMPLE_PLACES, 'all', 1);
  assert.ok(near.every((p) => p.distKm <= 1));
  const counts = categoryCounts(3);
  assert.equal(counts.mosques, 3);
  assert.equal(counts.schools, 2);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0),
    nearbyCount(SAMPLE_PLACES, 'all', 3));
});

test('sort: Closest / Highest rating / Name, deterministic, no mutation', () => {
  assert.deepEqual(PLACE_SORTS.map((s) => s.label),
    ['Closest', 'Highest rating', 'Name']);
  const input = [...SAMPLE_PLACES];
  const closest = sortPlaces(input, 'closest');
  assert.ok(closest.every((p, i) => i === 0 || closest[i - 1].distKm <= p.distKm));
  assert.equal(closest[0].distKm, 0.4);
  const rated = sortPlaces(input, 'rating');
  assert.ok(rated.every((p, i) => i === 0 || rated[i - 1].rating >= p.rating));
  assert.equal(rated[0].rating, 4.9);
  // 4.9 ties break by review count: mosque (412) before school (203)
  assert.ok(rated.findIndex((p) => p.id === 'm1')
    < rated.findIndex((p) => p.id === 's3'));
  const byName = sortPlaces(input, 'name');
  assert.deepEqual(byName.map((p) => p.name),
    [...byName.map((p) => p.name)].sort((a, b) => a.localeCompare(b)));
  assert.deepEqual(input, SAMPLE_PLACES); // input untouched
});

test('picker pipeline combines filter + sort', () => {
  const list = pickerList('mosques', 3, 'rating');
  assert.deepEqual(list.map((p) => p.id), ['m1', 'm2', 'm3']);
  assert.deepEqual(pickerList('shops', 1, 'closest').map((p) => p.id), ['sh1']);
  assert.equal(pickerList('all', 10, 'name').length, SAMPLE_PLACES.length);
});

test('card/detail helpers: distance, stars, share, directions note', () => {
  assert.equal(formatDist(0.4), '400 m');
  assert.equal(formatDist(2.4), '2.4 km');
  assert.equal(starsLabel(4.9), '★★★★★');
  assert.equal(starsLabel(3.2), '★★★☆☆');
  const p = SAMPLE_PLACES[0];
  assert.ok(placeShareText(p).includes('Sample place'));
  const note = placeDirectionsNote(p);
  assert.ok(note.includes('Sample directions'));
  assert.ok(note.includes('no live claim'));
});
