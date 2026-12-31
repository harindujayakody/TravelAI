import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Grid, PlaceCard, useHalf } from '@/cards';
import { type Kind, places, type Region } from '@/data/places';
import { Screen } from '@/menu';
import { smooth } from '@/motion';
import { PlaceMap } from '@/place-map';
import { t } from '@/strings';
import { space, type } from '@/theme';
import { Button, Chip, Empty, Field, type IconName } from '@/ui';

const regions = Object.keys(t.places.region) as (Region | 'all')[];
const kinds: Record<Kind | 'all', IconName> = { all: 'star', nature: 'image-filter-hdr', beach: 'beach', wildlife: 'elephant', history: 'castle', town: 'home-city' };
/** Shown first, more on a tap, so the page opens fast on older phones. */
const PAGE = 10;

/** Every place, as cards or on the map. With a trip, places are added to it. */
export function Explore({ trip, startOnMap }: { trip?: { id: string; name: string }; startOnMap?: boolean }) {
  const [map, setMap] = useState(!!startOnMap);
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [count, setCount] = useState(PAGE);
  const half = useHalf();
  const find = search.trim().toLowerCase();
  const shown = places.filter((p) => (region === 'all' || p.region === region) && (kind === 'all' || p.kind === kind) && `${p.name} ${p.area}`.toLowerCase().includes(find));
  const pin = shown.find((p) => p.id === picked);
  // Pins close together can hide each other, so a tap lists the neighbours too.
  const near = pin ? [pin, ...shown.filter((p) => p !== pin && Math.hypot(p.lat - pin.lat, p.lng - pin.lng) < 0.15)] : [];
  const cards = map ? near : shown.slice(0, count);
  const filter = (change: () => void) => () => {
    change();
    setCount(PAGE);
  };

  return (
    <Screen main={!trip} tone="sky" buddy="route" title={trip ? t.places.title : t.nav.explore} subtitle={trip ? t.places.adding(trip.name) : t.places.subtitle(places.length)}>
      <View style={local.search}>
        <View style={{ flex: 1 }}><Field label={t.places.search} icon="magnify" value={search} onChangeText={(text) => { setSearch(text); setCount(PAGE); }} returnKeyType="search" /></View>
        <Button kind={map ? 'main' : 'soft'} icon={map ? 'view-grid' : 'map'} hint={map ? t.places.showList : t.places.showMap} onPress={() => { smooth(); setMap(!map); }} />
      </View>
      <View style={{ gap: space.s }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.chips} accessibilityRole="radiogroup" accessibilityLabel={t.places.byKind}>
          {(Object.keys(kinds) as (Kind | 'all')[]).map((k) => <Chip key={k} icon={kinds[k]} label={t.places.kind[k]} on={kind === k} onPress={filter(() => setKind(k))} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.chips} accessibilityRole="radiogroup" accessibilityLabel={t.places.byArea}>
          {regions.map((r) => <Chip key={r} label={t.places.region[r]} on={region === r} onPress={filter(() => setRegion(r))} />)}
        </ScrollView>
      </View>
      {shown.length === 0 ? <Empty buddy="pin" tone="sky" text={t.places.none} /> : null}
      {map && shown.length ? (
        <>
          <PlaceMap shown={shown} picked={picked} onPick={setPicked} />
          {pin ? null : <Text style={type.body}>{t.places.mapHint}</Text>}
        </>
      ) : null}
      <Grid>{cards.map((p) => <PlaceCard key={p.id} place={p} width={half} tripId={trip?.id} />)}</Grid>
      {!map && shown.length > count ? <Button icon="chevron-down" label={t.places.moreOf(shown.length - count)} onPress={() => setCount(count + PAGE)} /> : null}
    </Screen>
  );
}

const local = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'flex-end', gap: space.s },
  strip: { marginHorizontal: -(space.l + 2), flexGrow: 0 },
  chips: { gap: space.s, paddingHorizontal: space.l + 2 },
});
