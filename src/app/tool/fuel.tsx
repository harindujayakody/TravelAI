import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { openRoute } from '@/lib/maps';
import { fuelCost, lkr, parseNumber } from '@/lib/money';
import { Screen } from '@/menu';
import { smooth, Touch } from '@/motion';
import { samplePrefs, usePrefs } from '@/prefs';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, radius, space, type } from '@/theme';
import { Card, Field, Icon, type IconName, Panel, s, Segments, Soft } from '@/ui';

type Vehicle = keyof typeof t.fuel.vehicles;
/** Rough km per litre, to start from. */
const vehicles: Record<Vehicle, { icon: IconName; use: string }> = {
  tuk: { icon: 'rickshaw', use: '25' },
  car: { icon: 'car-side', use: '14' },
  van: { icon: 'van-passenger', use: '10' },
  bus: { icon: 'bus-side', use: '4' },
};

export default function FuelTool() {
  const { km: startKm } = useLocalSearchParams<{ km?: string }>();
  const { trips, changeDetails } = useStore();
  const { prefs, setPrefs } = usePrefs();
  const [km, setKm] = useState(startKm ?? '');
  const [way, setWay] = useState<'one' | 'return'>('return');
  const [fuel, setFuel] = useState<'petrol' | 'diesel'>('petrol');
  const [vehicle, setVehicle] = useState<Vehicle | null>('car');
  const [use, setUse] = useState(vehicles.car.use);
  const [chosen, setChosen] = useState<string>();
  const [added, setAdded] = useState<string | null>(null);

  const trip = trips?.find((x) => x.id === chosen);
  const people = trip?.members.filter((m) => m.sharesCosts).length ?? 0;
  const stops = trip?.days.flat() ?? [];
  const price = prefs[fuel];
  const result = fuelCost({ km: parseNumber(km), kmPerLitre: parseNumber(use), price: parseNumber(price), returnTrip: way === 'return' });

  // Any change makes a new result, so it can be added again.
  const edit = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setAdded(null);
  };

  function addToBudget() {
    if (!result || !trip) return;
    const transport = trip.budget.transport + result.cost;
    changeDetails(trip.id, (x) => ({ budget: { ...x.budget, transport } }));
    setAdded(t.fuel.added(lkr(transport)));
  }

  return (
    <Screen object="pump" title={t.fuel.title} subtitle={t.fuel.subtitle}>
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.fuel.vehicle}</Text>
        <View style={local.vehicles} accessibilityRole="radiogroup" accessibilityLabel={t.fuel.vehicle}>
          {(Object.keys(vehicles) as Vehicle[]).map((v) => {
            const on = v === vehicle;
            return (
              <Touch key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => { edit(setVehicle)(v); setUse(vehicles[v].use); }} style={[local.vehicle, on && { backgroundColor: color.navy }]}>
                <Icon name={vehicles[v].icon} size={32} tint={on ? color.onDark : color.cobalt} />
                <Text style={[type.value, on && s.onDark]}>{t.fuel.vehicles[v]}</Text>
              </Touch>
            );
          })}
        </View>
      </View>
      <Field label={t.fuel.distance} icon="map-marker-distance" placeholder="0" value={km} onChangeText={edit(setKm)} keyboardType="decimal-pad" />
      <Segments label={t.fuel.totalKm} options={[{ value: 'one', label: t.fuel.oneWay }, { value: 'return', label: t.fuel.returnTrip }]} value={way} onChange={edit(setWay)} />
      <Field label={t.fuel.use} icon="speedometer" note={vehicle ? t.fuel.rough : undefined} value={use} onChangeText={(text) => { edit(setUse)(text); setVehicle(null); }} keyboardType="decimal-pad" />
      <Segments label={t.fuel.title} options={[{ value: 'petrol', label: t.fuel.petrol }, { value: 'diesel', label: t.fuel.diesel }]} value={fuel} onChange={edit(setFuel)} />
      <Field label={t.fuel.price} icon="gas-station-outline" note={price === samplePrefs[fuel] ? t.fuel.priceNote : undefined} value={price} onChangeText={edit((text: string) => setPrefs({ [fuel]: text }))} keyboardType="decimal-pad" />
      {result ? (
        <Panel label={t.fuel.cost} amount={result.cost} show={lkr} note={t.fuel.litres(result.litres.toFixed(1), String(+result.totalKm.toFixed(1)))}>
          {people > 1 ? <Text style={[type.label, s.onDark]}>{t.fuel.each(people, lkr(Math.ceil(result.cost / people)))}</Text> : null}
        </Panel>
      ) : <Panel label={t.fuel.fill} />}
      {trips?.length ? (
        <Card>
          <Text style={type.label}>{t.fuel.toTrip}</Text>
          <View style={s.wrap}>
            {trips.map((x) => <Soft key={x.id} icon={x.id === chosen ? 'check' : undefined} label={x.name} onPress={() => { smooth(); edit(setChosen)(x.id); }} />)}
          </View>
          {trip ? <Soft icon="plus" label={t.fuel.add} disabled={!result || added !== null} onPress={addToBudget} /> : null}
          {stops.length > 1 ? <Soft icon="directions" label={t.fuel.checkDistance} onPress={() => openRoute(stops)} /> : null}
          {added ? <Text accessibilityLiveRegion="polite" style={[type.label, { color: color.good }]}>{added}</Text> : null}
        </Card>
      ) : null}
    </Screen>
  );
}

const local = StyleSheet.create({
  vehicles: { flexDirection: 'row', gap: 9 },
  vehicle: { flex: 1, minHeight: 82, alignItems: 'center', justifyContent: 'center', gap: space.xs, borderRadius: radius.row, backgroundColor: color.card },
});
