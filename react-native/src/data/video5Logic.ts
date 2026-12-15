/**
 * Video5 map-picker preview logic — pure, unit-tested
 * (video5Logic.test.mjs). Satellite-style map pins, “Search this
 * area”, nearby count, categories (Mosques / Islamic Schools /
 * Halal / Shops), list sorting (Closest / Highest rating / Name)
 * and place cards/detail.
 *
 * Honesty rules: every place, rating, review count, opening state,
 * address and phone number here is a labelled SAMPLE — no live
 * search, no fake “open now” claim about a real business. Map data
 * attribution (OpenStreetMap) is carried for the native map; this
 * preview draws an original placeholder, not OSM tiles.
 */
export const OSM_ATTRIBUTION =
  'Map data © OpenStreetMap contributors (ODbL) — preview shows a ' +
  'sample placeholder map, not live tiles.';
export const SAMPLE_PLACE_NOTE =
  'Sample place — name, rating, reviews, hours, address and phone ' +
  'are illustrative only, not live data.';

export type PlaceCategory = 'mosques' | 'schools' | 'halal' | 'shops';
export const PLACE_CATEGORIES: {
  id: PlaceCategory; label: string; glyph: string;
}[] = [
  { id: 'mosques', label: 'Mosques', glyph: '☾' },
  { id: 'schools', label: 'Islamic Schools', glyph: '▤' },
  { id: 'halal', label: 'Halal', glyph: '♡' },
  { id: 'shops', label: 'Shops', glyph: '▣' },
];

export type SamplePlace = {
  id: string; name: string; category: PlaceCategory;
  /** Pin position on the placeholder map, % of width/height. */
  x: number; y: number;
  distKm: number; bearing: number;
  /** Sample rating/reviews — labelled sample wherever shown. */
  rating: number; reviews: number;
  /** Sample opening state — never a live claim. */
  openNow: boolean; hoursLabel: string;
  address: string; phone: string;
  sample: true;
};
const P = (
  id: string, name: string, category: PlaceCategory, x: number, y: number,
  distKm: number, bearing: number, rating: number, reviews: number,
  openNow: boolean, hoursLabel: string, address: string,
): SamplePlace => ({
  id, name, category, x, y, distKm, bearing, rating, reviews,
  openNow, hoursLabel, address, phone: '+971 4 000 0000 (sample)',
  sample: true,
});
export const SAMPLE_PLACES: SamplePlace[] = [
  P('m1', 'Sample Mosque — Riverside', 'mosques', 30, 38, 0.6, 285, 4.9, 412, true, 'Open for prayers · sample hours', 'Sample Street 1, near the river (sample address)'),
  P('m2', 'Sample Mosque — Old Town', 'mosques', 62, 55, 1.4, 240, 4.8, 268, true, 'Open for prayers · sample hours', 'Sample Lane 4, Old Town (sample address)'),
  P('m3', 'Sample Mosque — Garden District', 'mosques', 45, 70, 2.4, 200, 4.7, 191, false, 'Opens at Fajr · sample hours', 'Sample Road 9, Garden District (sample address)'),
  P('m4', 'Sample Mosque — Harbour', 'mosques', 74, 30, 3.8, 315, 4.6, 97, true, 'Open for prayers · sample hours', 'Sample Quay 2, Harbour (sample address)'),
  P('m5', 'Sample Mosque — University', 'mosques', 20, 62, 4.6, 160, 4.5, 64, true, 'Open for prayers · sample hours', 'Sample Campus Gate, University (sample address)'),
  P('s1', 'Sample Islamic School — Noor', 'schools', 38, 26, 1.1, 300, 4.8, 156, true, 'Open now · sample hours 7:30–15:30', 'Sample Avenue 12 (sample address)'),
  P('s2', 'Sample Islamic School — Safa', 'schools', 68, 44, 2.9, 230, 4.6, 88, false, 'Closed · sample hours 7:30–15:30', 'Sample Street 7, Safa (sample address)'),
  P('s3', 'Sample Quran School — Weekend', 'schools', 52, 80, 5.2, 180, 4.9, 203, false, 'Weekends · sample hours 9:00–13:00', 'Sample Hall 3 (sample address)'),
  P('h1', 'Sample Halal Kitchen', 'halal', 42, 48, 0.4, 265, 4.7, 521, true, 'Open now · sample hours 11:00–23:00', 'Sample Food Street 5 (sample address)'),
  P('h2', 'Sample Halal Grill House', 'halal', 78, 64, 1.9, 215, 4.5, 340, true, 'Open now · sample hours 12:00–00:00', 'Sample Market Row 8 (sample address)'),
  P('h3', 'Sample Halal Bakery & Café', 'halal', 24, 22, 3.1, 330, 4.8, 276, false, 'Opens 7:00 · sample hours', 'Sample Corner 2 (sample address)'),
  P('h4', 'Sample Halal Butcher', 'halal', 58, 18, 4.0, 20, 4.4, 119, true, 'Open now · sample hours 8:00–22:00', 'Sample Souk Unit 14 (sample address)'),
  P('sh1', 'Sample Islamic Bookshop', 'shops', 48, 34, 0.9, 290, 4.9, 187, true, 'Open now · sample hours 9:00–21:00', 'Sample Arcade 6 (sample address)'),
  P('sh2', 'Sample Prayer Essentials Shop', 'shops', 70, 78, 2.2, 190, 4.6, 92, true, 'Open now · sample hours 10:00–22:00', 'Sample Mall Level 1 (sample address)'),
  P('sh3', 'Sample Modest Clothing Store', 'shops', 16, 44, 3.5, 250, 4.7, 143, false, 'Opens 10:00 · sample hours', 'Sample Boutique Row 3 (sample address)'),
  P('sh4', 'Sample Dates & Gifts Shop', 'shops', 84, 46, 5.8, 140, 4.8, 231, true, 'Open now · sample hours 9:00–23:00', 'Sample Souk Unit 21 (sample address)'),
];

/** “Search this area” / nearby count: sample places within a radius. */
export function placesInArea(
  places: SamplePlace[], category: PlaceCategory | 'all', radiusKm: number,
): SamplePlace[] {
  return places.filter((p) =>
    (category === 'all' || p.category === category) && p.distKm <= radiusKm);
}
export const nearbyCount = (
  places: SamplePlace[], category: PlaceCategory | 'all', radiusKm: number,
) => placesInArea(places, category, radiusKm).length;

export type PlaceSort = 'closest' | 'rating' | 'name';
export const PLACE_SORTS: { id: PlaceSort; label: string }[] = [
  { id: 'closest', label: 'Closest' },
  { id: 'rating', label: 'Highest rating' },
  { id: 'name', label: 'Name' },
];
/** Sort a copy; ties fall back to distance, then name — stable and
 *  deterministic for tests. */
export function sortPlaces(places: SamplePlace[], sort: PlaceSort): SamplePlace[] {
  const byDistThenName = (a: SamplePlace, b: SamplePlace) =>
    a.distKm - b.distKm || a.name.localeCompare(b.name);
  return [...places].sort((a, b) => {
    if (sort === 'rating')
      return b.rating - a.rating || b.reviews - a.reviews || byDistThenName(a, b);
    if (sort === 'name')
      return a.name.localeCompare(b.name) || byDistThenName(a, b);
    return byDistThenName(a, b);
  });
}
/** Full picker pipeline: category + radius (“search this area”) + sort. */
export function pickerList(
  category: PlaceCategory | 'all', radiusKm: number, sort: PlaceSort,
  places: SamplePlace[] = SAMPLE_PLACES,
): SamplePlace[] {
  return sortPlaces(placesInArea(places, category, radiusKm), sort);
}
export const categoryCounts = (radiusKm: number, places: SamplePlace[] = SAMPLE_PLACES) =>
  Object.fromEntries(PLACE_CATEGORIES.map((c) => [
    c.id, nearbyCount(places, c.id, radiusKm)])) as Record<PlaceCategory, number>;

export const formatDist = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
export const starsLabel = (rating: number) => {
  const full = Math.round(Math.min(5, Math.max(0, rating)));
  return '★'.repeat(full) + '☆'.repeat(5 - full);
};
export const placeShareText = (p: SamplePlace) =>
  `${p.name} — ${formatDist(p.distKm)} away · ${p.address}\n` +
  '(Sample place shared from Quran Tayiba preview)';
export const placeDirectionsNote = (p: SamplePlace) =>
  `Sample directions to ${p.name}: ${formatDist(p.distKm)} at ` +
  `${Math.round(p.bearing)}° from here. Live routing opens in the ` +
  'native app — this sample map makes no live claim.';
