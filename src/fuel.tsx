import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Trip } from '@/data/trips';
import { openRoute } from '@/lib/maps';
import { fuelCost, lkr, parseNumber } from '@/lib/money';
import { Screen } from '@/menu';
import { Count, Rise, Touch } from '@/motion';
import { samplePrefs, usePrefs } from '@/prefs';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, radius, space, tones, type } from '@/theme';
import { Button, Card, Chip, Field, Icon, type IconName, Line, s, Segments } from '@/ui';

type Vehicle = keyof typeof t.fuel.vehicles;
/** Rough km per litre, to start from. */
const vehicles: Record<Vehicle, { icon: IconName; use: string }> = {
  tuk: { icon: 'rickshaw', use: '25' },
  car: { icon: 'car-side', use: '14' },
  van: { icon: 'van-passenger', use: '10' },
  bus: { icon: 'bus-side', use: '4' },
};

/** Inside a trip the cost goes to that trip. On its own, it can go to any of them. */
export function Fuel({ trip: inside, startKm }: { trip?: Trip; startKm?: string }) {
  const { trips, changeDetails } = useStore();
  const { prefs, setPrefs } = usePrefs();
  const [km, setKm] = useState(startKm ?? '');
  const [way, setWay] = useState<'one' | 'return'>('return');
  const [fuel, setFuel] = useState<'petrol' | 'diesel'>('petrol');
  const [vehicle, setVehicle] = useState<Vehicle | null>('car');
  const [use, setUse] = useState(vehicles.car.use);
  const [chosen, setChosen] = useState<string>();
  const [added, setAdded] = useState<string | null>(null);

  const trip = inside ?? trips?.find((x) => x.id === chosen);
  const people = inside?.members.filter((m) => m.sharesCosts).length ?? 0;
  const stops = inside?.days.flat() ?? [];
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
    <Screen phoneOnly={!!inside} tone="coral" buddy="fuel" title={t.fuel.title} subtitle={inside?.name ?? t.fuel.subtitle}>
      <Rise style={local.group}>
        <Text style={type.label}>{t.fuel.vehicle}</Text>
        <View style={local.vehicles} accessibilityRole="radiogroup" accessibilityLabel={t.fuel.vehicle}>
          {(Object.keys(vehicles) as Vehicle[]).map((v) => {
            const on = v === vehicle;
            return (
              <Touch key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => { edit(setVehicle)(v); setUse(vehicles[v].use); }} style={[local.vehicle, on && local.vehicleOn]}>
                <Icon name={vehicles[v].icon} size={34} tint={on ? color.onDark : tones.coral.deep} />
                <Text style={[type.small, { color: on ? color.onDark : color.ink }]}>{t.fuel.vehicles[v]}</Text>
              </Touch>
            );
          })}
        </View>
      </Rise>
      <Field label={t.fuel.distance} icon="map-marker-distance" placeholder="0" value={km} onChangeText={edit(setKm)} keyboardType="decimal-pad" />
      {stops.length > 1 ? <Button kind="text" icon="directions" label={t.fuel.checkDistance} onPress={() => openRoute(stops)} /> : null}
      <Segments label={t.fuel.totalKm} options={[{ value: 'one', label: t.fuel.oneWay }, { value: 'return', label: t.fuel.returnTrip }]} value={way} onChange={edit(setWay)} />
      <Field label={t.fuel.use} icon="speedometer" note={vehicle ? t.fuel.rough : undefined} value={use} onChangeText={(text) => { edit(setUse)(text); setVehicle(null); }} keyboardType="decimal-pad" />
      <Segments label={t.fuel.title} options={[{ value: 'petrol', label: t.fuel.petrol }, { value: 'diesel', label: t.fuel.diesel }]} value={fuel} onChange={edit(setFuel)} />
      <Field label={t.fuel.price} icon="gas-station" note={price === samplePrefs[fuel] ? t.fuel.priceNote : undefined} value={price} onChangeText={edit((text: string) => setPrefs({ [fuel]: text }))} keyboardType="decimal-pad" />

      <View style={local.ticket} accessibilityLiveRegion="polite">
        {result ? (
          <>
            <Text style={[type.label, { color: color.onDarkSoft }]}>{t.fuel.cost}</Text>
            <Count value={result.cost} show={lkr} style={[type.hero, s.onDark, local.big]} />
            <View style={local.tear} />
            <Line onDark label={t.fuel.totalKm} value={`${+result.totalKm.toFixed(1)} km`} />
            <Line onDark label={t.fuel.litres} value={`${result.litres.toFixed(1)} L`} />
            {people > 1 ? <Line onDark strong label={t.fuel.each(people)} value={lkr(Math.ceil(result.cost / people))} /> : null}
          </>
        ) : (
          <Text style={[type.label, s.onDark]}>{t.fuel.fill}</Text>
        )}
      </View>
      {!inside && trips?.length ? (
        <Card tone="lilac">
          <Text style={type.label}>{t.fuel.toTrip}</Text>
          <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.fuel.toTrip}>
            {trips.map((x) => <Chip key={x.id} label={x.name} on={x.id === chosen} onPress={() => edit(setChosen)(x.id)} />)}
          </View>
        </Card>
      ) : null}
      {inside || trips?.length ? <Button kind="main" icon="plus" label={t.fuel.add} disabled={!result || !trip || added !== null} onPress={addToBudget} /> : null}
      {added ? <Text accessibilityLiveRegion="polite" style={[type.label, { color: color.good }]}>{added}</Text> : null}
    </Screen>
  );
}

const local = StyleSheet.create({
  group: { gap: space.s },
  vehicles: { flexDirection: 'row', gap: space.s },
  vehicle: { flex: 1, minHeight: 88, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 22, backgroundColor: tones.coral.bg },
  vehicleOn: { backgroundColor: color.night },
  ticket: { gap: space.xs, padding: space.xl, borderRadius: radius.card, backgroundColor: color.night },
  big: { fontSize: 38, lineHeight: 46 },
  tear: { height: 0, marginVertical: space.s, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#5A4F85' },
});
