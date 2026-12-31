import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PlaceCard, useHalf } from '@/cards';
import { type Kind, places, type Region } from '@/data/places';
import { Screen } from '@/menu';
import { smooth } from '@/motion';
import { PlaceMap } from '@/place-map';
import { t } from '@/strings';
import { space, type } from '@/theme';
import { Button, Empty, Field, type IconName, Pill, s } from '@/ui';

const regions = Object.keys(t.places.region) as (Region | 'all')[];
const kinds: Record<Kind | 'all', IconName> = { all: 'star-outline', nature: 'image-filter-hdr', beach: 'beach', wildlife: 'elephant', history: 'castle', town: 'home-city-outline' };
/** Shown first, more on a tap, so the page opens fast on older phones. */
const PAGE = 10;
// Places with a photo come first.
const ordered = [...places].sort((a, b) => Number(!!b.photo) - Number(!!a.photo));

/** Every place, as cards or on the map. */
export function Explore({ startOnMap }: { startOnMap?: boolean }) {
  const [map, setMap] = useState(!!startOnMap);
  const [filters, setFilters] = useState(false);
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [count, setCount] = useState(PAGE);
  const half = useHalf();
  const find = search.trim().toLowerCase();
  const shown = ordered.filter((p) => (region === 'all' || p.region === region) && (kind === 'all' || p.kind === kind) && `${p.name} ${p.area}`.toLowerCase().includes(find));
  const pin = shown.find((p) => p.id === picked);
  // Pins close together can hide each other, so a tap lists the neighbours too.
  const near = pin ? [pin, ...shown.filter((p) => p !== pin && Math.hypot(p.lat - pin.lat, p.lng - pin.lng) < 0.15)] : [];
  const cards = map ? near : shown.slice(0, count);
  const used = Number(region !== 'all') + Number(kind !== 'all');
  const filter = (change: () => void) => () => {
    change();
    setCount(PAGE);
  };
  const view = (on: boolean) => () => { smooth(); setMap(on); };

  return (
    <Screen main object="binoculars" title={t.nav.explore} subtitle={t.places.subtitle(places.length)}>
      <Field label={t.places.search} icon="magnify" value={search} onChangeText={(text) => { setSearch(text); setCount(PAGE); }} returnKeyType="search" />
      <View style={s.segments}>
        <View style={s.segment}><Pill label={t.places.cards} on={!map} onPress={view(false)} /></View>
        <View style={s.segment}><Pill label={t.places.map} on={map} onPress={view(true)} /></View>
        <View style={s.segment}><Pill role="button" icon="tune-variant" label={used ? t.places.filtersOn(used) : t.places.filters} on={false} onPress={() => { smooth(); setFilters(!filters); }} /></View>
      </View>
      {filters ? (
        <View style={{ gap: space.s }}>
          <Text style={type.field}>{t.places.byKind}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.chips} accessibilityRole="radiogroup" accessibilityLabel={t.places.byKind}>
            {(Object.keys(kinds) as (Kind | 'all')[]).map((k) => <Pill key={k} icon={kinds[k]} label={t.places.kind[k]} on={kind === k} onPress={filter(() => setKind(k))} />)}
          </ScrollView>
          <Text style={type.field}>{t.places.byArea}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.chips} accessibilityRole="radiogroup" accessibilityLabel={t.places.byArea}>
            {regions.map((r) => <Pill key={r} label={t.places.region[r]} on={region === r} onPress={filter(() => setRegion(r))} />)}
          </ScrollView>
        </View>
      ) : null}
      {shown.length === 0 ? <Empty object="pin" text={t.places.none} /> : null}
      {map && shown.length ? (
        <>
          <PlaceMap shown={shown} picked={picked} onPick={setPicked} />
          {pin ? null : <Text style={type.body}>{t.places.mapHint}</Text>}
        </>
      ) : null}
      <View style={s.grid}>{cards.map((p) => <PlaceCard key={p.id} place={p} width={half} />)}</View>
      {!map && shown.length > count ? <Button label={t.places.moreOf(shown.length - count)} onPress={() => setCount(count + PAGE)} /> : null}
    </Screen>
  );
}

const local = StyleSheet.create({
  strip: { marginHorizontal: -space.l, flexGrow: 0 },
  chips: { gap: space.s, paddingHorizontal: space.l },
});
