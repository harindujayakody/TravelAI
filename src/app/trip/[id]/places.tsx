import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ORIGIN, outline } from '@/data/outline';
import { type Place, places, type Region } from '@/data/places';
import { openPlace } from '@/lib/maps';
import { lkr } from '@/lib/money';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, space, type } from '@/theme';
import { Button, Chip, Field, Icon, s, Screen, Segments } from '@/ui';

const regions = Object.keys(t.places.region) as (Region | 'all')[];

export default function Places() {
  const { trip } = useTrip();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [search, setSearch] = useState('');
  const find = search.trim().toLowerCase();
  const shown = places.filter((p) => (region === 'all' || p.region === region) && `${p.name} ${p.area}`.toLowerCase().includes(find));

  return (
    <Screen title={t.places.title} subtitle={trip.name}>
      <Segments label={t.places.title} options={[{ value: 'list', label: t.places.list }, { value: 'map', label: t.places.map }]} value={view} onChange={setView} />
      <Field label={t.places.search} value={search} onChangeText={setSearch} returnKeyType="search" />
      <View style={s.wrap} accessibilityRole="radiogroup">
        {regions.map((r) => <Chip key={r} label={t.places.region[r]} on={region === r} onPress={() => setRegion(r)} />)}
      </View>
      {shown.length === 0 ? <Text style={type.body}>{t.places.none}</Text> : view === 'list' ? shown.map((p) => <PlaceItem key={p.id} place={p} />) : <PlaceMap shown={shown} />}
    </Screen>
  );
}

function PlaceItem({ place }: { place: Place }) {
  const { trip, change } = useTrip();
  const [choosing, setChoosing] = useState(false);
  const [added, setAdded] = useState<number | null>(null);

  function addTo(day: number) {
    const stop = { id: 's' + Date.now(), placeId: place.id, name: place.name, time: '' };
    change((x) => ({ days: x.days.map((stops, i) => (i === day ? [...stops, stop] : stops)) }));
    setChoosing(false);
    setAdded(day + 1);
  }

  return (
    <View style={local.place}>
      <Image source={place.photo} style={local.photo} accessibilityLabel={place.name} />
      <View>
        <Text style={type.title}>{place.name}</Text>
        <Text style={type.small}>{`${place.area}. ${t.places.best(place.best)}`}</Text>
      </View>
      <Text style={type.body}>{place.about}</Text>
      <View>
        <Text style={type.label}>{t.places.room(lkr(place.room[0]), lkr(place.room[1]))}</Text>
        <Text style={type.small}>{t.places.sample}</Text>
      </View>
      {choosing ? (
        <View style={s.form}>
          <Text style={type.label}>{t.places.whichDay}</Text>
          <View style={s.wrap}>
            {trip.days.map((_, i) => <Button key={i} label={t.places.addTo(i + 1)} onPress={() => addTo(i)} />)}
          </View>
          <Button kind="text" label={t.app.cancel} onPress={() => setChoosing(false)} />
        </View>
      ) : (
        <View style={s.wrap}>
          <Button icon="plus" label={t.places.add} onPress={() => (trip.days.length === 1 ? addTo(0) : setChoosing(true))} />
          <Button kind="text" icon="map-marker" label={t.places.maps} onPress={() => openPlace(place.id)} />
        </View>
      )}
      {added ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: color.good }]}>{t.places.added(added)}</Text> : null}
    </View>
  );
}

const MAP = { width: 260, height: 420 }; // outline units: 100 = 1 degree

// shortcut: outline map with pins, replace with MapLibre and OpenStreetMap in Phase 3
function PlaceMap({ shown }: { shown: Place[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const place = shown.find((p) => p.id === picked);
  return (
    <>
      <View style={local.sea}>
        <View style={local.map}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
            <Path d={outline} fill={color.sand} stroke={color.teal} strokeWidth={1} />
          </Svg>
          {shown.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${p.area}`}
              accessibilityState={{ selected: p.id === picked }}
              onPress={() => setPicked(p.id)}
              style={[local.pin, { left: `${((p.lng - ORIGIN.lng) * 10000) / MAP.width}%`, top: `${((ORIGIN.lat - p.lat) * 10000) / MAP.height}%` }]}
            >
              <Icon name="map-marker" size={p.id === picked ? 44 : 34} tint={p.id === picked ? color.warn : color.teal} />
            </Pressable>
          ))}
        </View>
      </View>
      {place ? <PlaceItem key={place.id} place={place} /> : <Text style={type.body}>{t.places.mapHint}</Text>}
    </>
  );
}

const local = StyleSheet.create({
  place: { gap: space.m, paddingBottom: space.xl, borderBottomWidth: 1, borderBottomColor: color.line },
  photo: { width: '100%', height: 200, borderRadius: 12 },
  sea: { alignItems: 'center', paddingVertical: space.l, borderRadius: 12, backgroundColor: color.tealSoft },
  map: { width: 280, aspectRatio: MAP.width / MAP.height },
  pin: { position: 'absolute', width: 48, height: 48, marginLeft: -24, marginTop: -46, alignItems: 'center', justifyContent: 'flex-end' },
});
