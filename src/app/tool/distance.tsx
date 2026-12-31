import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Island } from '@/art';
import { type Place, placeById, places } from '@/data/places';
import { openRoute } from '@/lib/maps';
import { roughKm } from '@/lib/plan';
import { Screen } from '@/menu';
import { smooth, Touch } from '@/motion';
import { t } from '@/strings';
import { color, space, type } from '@/theme';
import { Badge, Button, Card, Field, Icon, s } from '@/ui';

export default function DistanceTool() {
  const [from, setFrom] = useState<Place>(placeById.negombo);
  const [to, setTo] = useState<Place>();
  const same = from === to;
  const ready = to && !same;
  const km = ready ? roughKm([from.id, to.id]) : 0;
  const stop = (p: Place) => ({ id: p.id, placeId: p.id, name: p.name, time: '' });

  return (
    <Screen tone="sky" buddy="pin" title={t.distance.title} subtitle={t.distance.subtitle}>
      <PlaceField label={t.distance.from} value={from} onChange={setFrom} />
      <PlaceField label={t.distance.to} value={to} onChange={setTo} />
      <Card tone="sky" style={local.result}>
        <Island places={to ? [from, to] : [from]} height={210} />
        <View accessibilityLiveRegion="polite" style={[s.fill, { gap: space.s }]}>
          {ready ? (
            <>
              <Text style={type.headline}>{km ? t.distance.result(km) : t.distance.near}</Text>
              <Text style={type.small}>{t.distance.note}</Text>
            </>
          ) : <Text style={type.label}>{same ? t.distance.same : t.distance.fill}</Text>}
        </View>
      </Card>
      {ready ? (
        <>
          <Button kind="main" icon="gas-station" label={t.distance.fuel} disabled={!km} onPress={() => router.push({ pathname: '/tool/fuel', params: { km: String(km) } })} />
          <View style={s.wrap}>
            <Button icon="directions" label={t.places.maps} onPress={() => openRoute([stop(from), stop(to)])} />
            <Button icon="swap-vertical" label={t.distance.swap} onPress={() => { setFrom(to); setTo(from); }} />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function PlaceField({ label, value, onChange }: { label: string; value?: Place; onChange: (place: Place) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const find = search.trim().toLowerCase();
  const found = places.filter((p) => `${p.name} ${p.area}`.toLowerCase().includes(find)).slice(0, 6);
  function toggle() {
    smooth();
    setSearch('');
    setOpen(!open);
  }
  return (
    <View style={{ gap: space.s }}>
      <Text style={type.label}>{label}</Text>
      <Touch accessibilityRole="button" accessibilityLabel={`${label}, ${value?.name ?? t.distance.choose}`} accessibilityState={{ expanded: open }} aria-expanded={open} onPress={toggle} style={s.row}>
        <Badge icon="map-marker" tone="sky" />
        <View style={s.fill}>
          <Text style={[type.label, !value && { color: color.inkSoft }]}>{value?.name ?? t.distance.choose}</Text>
          {value ? <Text style={type.small}>{value.area}</Text> : null}
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} />
      </Touch>
      {open ? (
        <View style={local.found}>
          <Field label={t.places.search} icon="magnify" value={search} onChangeText={setSearch} autoFocus returnKeyType="search" />
          {found.map((p) => (
            <Touch key={p.id} accessibilityRole="button" onPress={() => { onChange(p); toggle(); }} style={local.option}>
              <Text style={type.label}>{p.name}</Text>
              <Text style={type.small}>{p.area}</Text>
            </Touch>
          ))}
          {found.length ? null : <Text style={type.body}>{t.places.none}</Text>}
        </View>
      ) : null}
    </View>
  );
}

const local = StyleSheet.create({
  result: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  found: { gap: space.xs, paddingLeft: space.m },
  option: { minHeight: 52, justifyContent: 'center', paddingHorizontal: space.m },
});
