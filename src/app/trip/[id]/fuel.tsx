import { useState } from 'react';
import { Text, View } from 'react-native';
import { openRoute } from '@/lib/maps';
import { fuelCost, lkr, parseNumber } from '@/lib/money';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Field, Line, s, Screen, Segments } from '@/ui';

// Made-up prices. The app owner sets the real ones from Phase 2.
const samplePrice = { petrol: '300', diesel: '280' };
type Fuel = keyof typeof samplePrice;

export default function FuelCost() {
  const { trip, change } = useTrip();
  const [km, setKm] = useState('');
  const [way, setWay] = useState<'one' | 'return'>('return');
  const [fuel, setFuel] = useState<Fuel>('petrol');
  const [use, setUse] = useState('');
  const [prices, setPrices] = useState(samplePrice);
  const [added, setAdded] = useState<string | null>(null);

  const stops = trip.days.flat();
  const result = fuelCost({ km: parseNumber(km), kmPerLitre: parseNumber(use), price: parseNumber(prices[fuel]), returnTrip: way === 'return' });

  // Any change makes a new result, so it can be added again.
  const edit = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setAdded(null);
  };

  function addToBudget() {
    if (!result) return;
    const transport = trip.budget.transport + result.cost;
    change((x) => ({ budget: { ...x.budget, transport } }));
    setAdded(t.fuel.added(lkr(transport)));
  }

  return (
    <Screen title={t.fuel.title} subtitle={trip.name}>
      <Field label={t.fuel.distance} value={km} onChangeText={edit(setKm)} keyboardType="decimal-pad" />
      {stops.length > 1 ? <Button kind="text" icon="directions" label={t.fuel.checkDistance} onPress={() => openRoute(stops)} /> : null}
      <Segments label={t.fuel.totalKm} options={[{ value: 'one', label: t.fuel.oneWay }, { value: 'return', label: t.fuel.returnTrip }]} value={way} onChange={edit(setWay)} />
      <Field label={t.fuel.use} value={use} onChangeText={edit(setUse)} keyboardType="decimal-pad" />
      <Segments label={t.fuel.title} options={[{ value: 'petrol', label: t.fuel.petrol }, { value: 'diesel', label: t.fuel.diesel }]} value={fuel} onChange={edit(setFuel)} />
      <Field label={t.fuel.price} note={t.fuel.priceNote} value={prices[fuel]} onChangeText={edit((price: string) => setPrices({ ...prices, [fuel]: price }))} keyboardType="decimal-pad" />
      <View style={s.sand} accessibilityLiveRegion="polite">
        {result ? (
          <>
            <Line label={t.fuel.totalKm} value={`${+result.totalKm.toFixed(1)} km`} />
            <Line label={t.fuel.litres} value={`${result.litres.toFixed(1)} L`} />
            <Line strong label={t.fuel.cost} value={lkr(result.cost)} />
          </>
        ) : (
          <Text style={type.body}>{t.fuel.fill}</Text>
        )}
      </View>
      <Button kind="main" label={t.fuel.add} disabled={!result || added !== null} onPress={addToBudget} />
      {added ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: color.good }]}>{added}</Text> : null}
    </Screen>
  );
}
