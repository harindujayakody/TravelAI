import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { type Place, placeById, places } from '@/data/places';
import { openRoute } from '@/lib/maps';
import { roughKm } from '@/lib/plan';
import { Screen } from '@/menu';
import { smooth, Touch } from '@/motion';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Field, Icon, Panel, Row, s } from '@/ui';

export default function DistanceTool() {
  const [from, setFrom] = useState<Place>(placeById.negombo);
  const [to, setTo] = useState<Place>();
  const same = from === to;
  const ready = to && !same;
  const km = ready ? roughKm([from.id, to.id]) : 0;
  const stop = (p: Place) => ({ id: p.id, placeId: p.id, name: p.name, time: '' });

  return (
    <Screen object="map" title={t.distance.title} subtitle={t.distance.subtitle}>
      <PlaceField label={t.distance.from} value={from} onChange={setFrom} />
      <PlaceField label={t.distance.to} value={to} onChange={setTo} />
      {!ready ? <Panel label={same ? t.distance.same : t.distance.fill} /> : km ? (
        <Panel label={t.distance.guess} amount={km} show={t.distance.result} note={t.distance.note} />
      ) : <Panel label={t.distance.near} note={t.distance.note} />}
      {ready ? (
        <>
          <Button kind="main" label={t.distance.fuel} disabled={!km} onPress={() => router.push({ pathname: '/tool/fuel', params: { km: String(km) } })} />
          <Button label={t.places.maps} onPress={() => openRoute([stop(from), stop(to)])} />
          <Button label={t.distance.swap} onPress={() => { setFrom(to); setTo(from); }} />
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
    <View style={s.fieldWrap}>
      <Text style={type.field}>{label}</Text>
      <Touch accessibilityRole="button" accessibilityLabel={`${label}, ${value?.name ?? t.distance.choose}`} accessibilityState={{ expanded: open }} aria-expanded={open} onPress={toggle} style={s.field}>
        <Icon name="map-marker-outline" tint={color.cobalt} />
        <Text style={[type.body, s.fill, { fontSize: 16 }, value && { color: color.ink }]}>{value ? `${value.name}, ${value.area}` : t.distance.choose}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} tint={color.cobalt} />
      </Touch>
      {open ? (
        <View style={s.list}>
          <Field label={t.places.search} icon="magnify" value={search} onChangeText={setSearch} autoFocus returnKeyType="search" />
          {found.map((p) => <Row key={p.id} icon="map-marker-outline" label={p.name} detail={p.area} onPress={() => { onChange(p); toggle(); }} />)}
          {found.length ? null : <Text style={type.body}>{t.places.none}</Text>}
        </View>
      ) : null}
    </View>
  );
}
