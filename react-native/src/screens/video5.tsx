import React, { useMemo, useState } from 'react';
import { Share, Text, TouchableOpacity, View } from 'react-native';
import {
  Screen, Card, Btn, Row, Muted, P, Chip, Badge, SectionTitle, BROWN,
} from '../components/ui';
import { useApp } from '../store/AppContext';
import { PRAYER_CITIES, prayerCity } from '../data/imuslim360';
import {
  PLACE_CATEGORIES, PLACE_SORTS, SAMPLE_PLACES, OSM_ATTRIBUTION,
  SAMPLE_PLACE_NOTE, pickerList, nearbyCount, categoryCounts,
  formatDist, starsLabel, placeShareText, placeDirectionsNote,
  type PlaceCategory, type PlaceSort, type SamplePlace,
} from '../data/video5Logic';

/**
 * Video5 map picker (preview only): satellite-style placeholder map
 * with sample pins, “Search this area”, nearby count, categories
 * Mosques / Islamic Schools / Halal / Shops, list sorting Closest /
 * Highest rating / Name, place cards (photo placeholder, sample
 * rating, distance, sample Open now, address) and a detail card
 * (photo, rating, reviews, Open now, phone, Directions, Share).
 * Every place/rating/hour/phone is a labelled sample — no live
 * search and no fake live claim. OpenStreetMap attribution is shown
 * for the native map data; this preview draws an original
 * placeholder, not OSM tiles.
 */
const shadow = { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 }, elevation: 2 } as const;
const shareText = (m: string) => { Share.share({ message: m }).catch(() => {}); };
const CAT_COLOR: Record<PlaceCategory, string> = {
  mosques: '#8A5A12', schools: '#14532D', halal: '#6D1B4E', shops: '#004D5A',
};
const catLabel = (id: PlaceCategory) =>
  PLACE_CATEGORIES.find((c) => c.id === id)?.label ?? id;
const catGlyph = (id: PlaceCategory) =>
  PLACE_CATEGORIES.find((c) => c.id === id)?.glyph ?? '⌖';

function PhotoPlaceholder({ place, large }: { place: SamplePlace; large?: boolean }) {
  return (
    <View style={{ width: large ? '100%' : 84, height: large ? 170 : 84,
      borderRadius: 16, backgroundColor: CAT_COLOR[place.category],
      alignItems: 'center', justifyContent: 'center', padding: 8,
      flexShrink: 0 }}>
      <Text style={{ fontSize: large ? 52 : 32, color: '#E8C766', fontWeight: '800' }}>
        {catGlyph(place.category)}
      </Text>
      <Text style={{ color: '#FFF', fontSize: 10.5, fontWeight: '700',
        textAlign: 'center', marginTop: 4 }}>
        Photo placeholder (sample)
      </Text>
    </View>
  );
}
function RatingLine({ place }: { place: SamplePlace }) {
  return (
    <Text style={{ color: '#111', fontWeight: '700', fontSize: 13.5 }}>
      <Text style={{ color: '#C29A3B' }}>{starsLabel(place.rating)}</Text>
      {' '}{place.rating.toFixed(1)} ({place.reviews} reviews · sample rating)
    </Text>
  );
}
function OpenLine({ place }: { place: SamplePlace }) {
  return (
    <Text style={{ fontSize: 13, fontWeight: '700',
      color: place.openNow ? '#1E7A34' : '#B3261E' }}>
      {place.openNow ? '● Open now' : '○ Closed'} · {place.hoursLabel}
    </Text>
  );
}

export function MapPickerV5() {
  const { s, update, go } = useApp();
  const city = prayerCity(s.location).name;
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all');
  const [radius, setRadius] = useState(5);
  const [sort, setSort] = useState<PlaceSort>('closest');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [areaDirty, setAreaDirty] = useState(false);
  const [note, setNote] = useState('');
  const list = useMemo(
    () => pickerList(category, radius, sort), [category, radius, sort]);
  const counts = useMemo(() => categoryCounts(radius), [radius]);
  const nearby = nearbyCount(SAMPLE_PLACES, category, radius);
  const selected = SAMPLE_PLACES.find((p) => p.id === selectedId) ?? null;
  const move = (dx: number, dy: number) => {
    setPan({ x: Math.max(-24, Math.min(24, pan.x + dx)),
      y: Math.max(-24, Math.min(24, pan.y + dy)) });
    setAreaDirty(true);
  };
  const searchArea = () => {
    setAreaDirty(false);
    setNote(`Searched this area (sample): ${nearby} ` +
      `${category === 'all' ? 'places' : catLabel(category).toLowerCase()} ` +
      `within ${radius} km of ${city}. Sample data — not a live search.`);
  };

  return (
    <Screen title="Map Picker"
      context={`${city} · sample places — mosques, schools, halal, shops`}>
      <Row>
        {PRAYER_CITIES.map((c) => (
          <Chip key={c.name} label={c.name} selected={city === c.name}
            onPress={() => update({ location: c.name })} />
        ))}
      </Row>
      <Row>
        <Chip label={`All (${nearbyCount(SAMPLE_PLACES, 'all', radius)})`}
          selected={category === 'all'} onPress={() => setCategory('all')} />
        {PLACE_CATEGORIES.map((c) => (
          <Chip key={c.id} label={`${c.glyph} ${c.label} (${counts[c.id]})`}
            selected={category === c.id} onPress={() => setCategory(c.id)} />
        ))}
      </Row>
      <Row>
        {[1, 3, 5, 10].map((r) => (
          <Chip key={r} label={`${r} km`} selected={radius === r}
            onPress={() => { setRadius(r); setAreaDirty(true); }} />
        ))}
        <Chip label="◎ My location"
          onPress={() => setNote('Location permission is a native-app surface; preview searches the sample area around the picked city.')} />
      </Row>

      {/* Satellite-style placeholder map with sample pins */}
      <View style={[{ height: 320, borderRadius: 20, overflow: 'hidden',
        backgroundColor: '#2E3B2A', marginVertical: 10 }, shadow]}>
        {[...Array(7)].map((_, i) => (
          <View key={`h${i}`} style={{ position: 'absolute', left: 0, right: 0,
            top: 20 + i * 44 + pan.y, height: 7,
            backgroundColor: 'rgba(214,198,160,0.55)' }} />
        ))}
        {[...Array(6)].map((_, i) => (
          <View key={`v${i}`} style={{ position: 'absolute', top: 0, bottom: 0,
            left: 24 + i * 72 + pan.x, width: 7,
            backgroundColor: 'rgba(214,198,160,0.45)' }} />
        ))}
        <View style={{ position: 'absolute', left: '12%', top: '10%',
          width: 96, height: 62, borderRadius: 12,
          backgroundColor: 'rgba(70,110,70,0.8)' }} />
        <View style={{ position: 'absolute', right: '8%', bottom: '14%',
          width: 116, height: 70, borderRadius: 12,
          backgroundColor: 'rgba(120,96,64,0.75)' }} />
        <View style={{ position: 'absolute', left: '50%', top: '50%',
          marginLeft: -9, marginTop: -9, width: 18, height: 18,
          borderRadius: 9, backgroundColor: '#2E7CF6', borderWidth: 3,
          borderColor: '#FFF' }} />
        {list.map((p) => {
          const active = p.id === selectedId;
          const size = active ? 38 : 30;
          return (
            <TouchableOpacity key={p.id} accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${formatDist(p.distKm)}, sample`}
              accessibilityState={{ selected: active }}
              onPress={() => setSelectedId(p.id)}
              style={{ position: 'absolute',
                left: `${Math.min(94, Math.max(6, p.x + pan.x / 4))}%` as any,
                top: `${Math.min(90, Math.max(10, p.y + pan.y / 4))}%` as any,
                marginLeft: -22, marginTop: -22, width: 44, height: 44,
                alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: size, height: size,
                borderRadius: size / 2,
                backgroundColor: CAT_COLOR[p.category],
                alignItems: 'center', justifyContent: 'center',
                borderWidth: active ? 3 : 2,
                borderColor: active ? '#E8C766' : '#FFF' }}>
                <Text style={{ color: '#FFF', fontSize: active ? 16 : 13,
                  fontWeight: '800' }}>{catGlyph(p.category)}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
        <View style={{ position: 'absolute', top: 10, left: 10,
          backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999,
          paddingHorizontal: 12, paddingVertical: 5, maxWidth: '92%' }}>
          <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '800', color: '#111' }}>
            SATELLITE (SAMPLE) · {nearby} nearby (sample) · {radius} km
          </Text>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Search this area"
          onPress={searchArea}
          style={{ position: 'absolute', bottom: 12, alignSelf: 'center',
            left: '24%', right: '24%', backgroundColor: areaDirty ? BROWN : '#FFF',
            borderRadius: 999, minHeight: 44, paddingVertical: 11,
            alignItems: 'center', justifyContent: 'center',
            borderWidth: 1, borderColor: '#C29A3B' }}>
          <Text style={{ fontWeight: '800', fontSize: 14,
            color: areaDirty ? '#FFF' : BROWN }}>
            ⌕ Search this area
          </Text>
        </TouchableOpacity>
      </View>
      <Row style={{ justifyContent: 'center' }}>
        <Chip label="◀ Move map" onPress={() => move(-8, 0)} />
        <Chip label="▲" onPress={() => move(0, -8)} />
        <Chip label="▼" onPress={() => move(0, 8)} />
        <Chip label="Move map ▶" onPress={() => move(8, 0)} />
      </Row>
      {!!note && <Muted>{note}</Muted>}
      <Muted>{SAMPLE_PLACE_NOTE} {OSM_ATTRIBUTION}</Muted>

      {selected ? (
        <>
          <SectionTitle>Place detail</SectionTitle>
          <Card>
            <PhotoPlaceholder place={selected} large />
            <Row style={{ marginTop: 12, flexWrap: 'nowrap' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontSize: 19, fontWeight: '800', color: '#111' }}>
                  {selected.name}
                </Text>
                <Muted>{catLabel(selected.category)} · {formatDist(selected.distKm)} away</Muted>
              </View>
              <Badge label="SAMPLE" />
            </Row>
            <View style={{ marginTop: 6 }}><RatingLine place={selected} /></View>
            <View style={{ marginTop: 4 }}><OpenLine place={selected} /></View>
            <Muted style={{ marginTop: 6 }}>⌖ {selected.address}</Muted>
            <Muted>☎ {selected.phone}</Muted>
            <Row style={{ marginTop: 10 }}>
              <Btn label="Directions"
                style={{ flex: 1, minWidth: 110, marginHorizontal: 0 }}
                onPress={() => setNote(placeDirectionsNote(selected))} />
              <Btn ghost label="⇪ Share"
                style={{ flex: 1, minWidth: 110, marginHorizontal: 0 }}
                onPress={() => shareText(placeShareText(selected))} />
              <Btn ghost label="☎ Call"
                style={{ flex: 1, minWidth: 110, marginHorizontal: 0 }}
                onPress={() => setNote(
                  'Sample phone number — calling opens in the native app with a real listing.')} />
            </Row>
            <Btn ghost label="‹ Back to list" onPress={() => setSelectedId(null)} />
          </Card>
        </>
      ) : (
        <>
          <SectionTitle>
            {nearby} nearby (sample) — {category === 'all'
              ? 'all categories' : catLabel(category)}
          </SectionTitle>
          <Row>
            <Muted style={{ marginRight: 6 }}>Sort:</Muted>
            {PLACE_SORTS.map((o) => (
              <Chip key={o.id} label={o.label} selected={sort === o.id}
                onPress={() => setSort(o.id)} />
            ))}
          </Row>
          {list.length === 0 && (
            <Card><P>No sample {category === 'all' ? 'places'
              : catLabel(category).toLowerCase()} within {radius} km.
              Widen the radius or search this area again — sample data
              only, never a live result.</P></Card>
          )}
          {list.map((p) => (
            <TouchableOpacity accessibilityRole="button" key={p.id} accessibilityLabel={p.name}
              onPress={() => setSelectedId(p.id)}
              style={[{ flexDirection: 'row', backgroundColor: '#FFF',
                borderRadius: 18, padding: 12, marginVertical: 5 }, shadow]}>
              <PhotoPlaceholder place={p} />
              <View style={{ flex: 1, paddingLeft: 12 }}>
                <Row style={{ flexWrap: 'nowrap' }}>
                  <Text numberOfLines={2} style={{ flex: 1, fontWeight: '800',
                    fontSize: 15.5, color: '#111', paddingRight: 6 }}>{p.name}</Text>
                  <Badge label="SAMPLE" />
                </Row>
                <RatingLine place={p} />
                <Muted>{catLabel(p.category)} · {formatDist(p.distKm)} away</Muted>
                <OpenLine place={p} />
                <Muted numberOfLines={2}>⌖ {p.address}</Muted>
              </View>
              <Text style={{ color: '#B9B9BE', fontSize: 19, alignSelf: 'center' }}>›</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
      <Btn ghost label="➤ Qibla & Mosques" onPress={() => go('QiblaMosques')} />
      <Muted style={{ marginTop: 8 }}>{OSM_ATTRIBUTION}</Muted>
    </Screen>
  );
}
