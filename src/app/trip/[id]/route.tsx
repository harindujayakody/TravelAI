import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { placeById } from '@/data/places';
import { dayTitle } from '@/lib/dates';
import { openRoute } from '@/lib/maps';
import { roughKm } from '@/lib/plan';
import { Screen } from '@/menu';
import { PlaceMap } from '@/place-map';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, Panel, Row, s } from '@/ui';

export default function RoutePage() {
  const { trip } = useTrip();
  const { day = '1' } = useLocalSearchParams<{ day?: string }>();
  const [picked, setPicked] = useState<string | null>(null);
  const index = Number(day) - 1;
  const stops = trip.days[index] ?? [];
  const placed = stops.flatMap((x) => (x.placeId && placeById[x.placeId]) || []);
  const onMap = [...new Set(placed)];
  const km = roughKm(placed.map((p) => p.id));
  return (
    <Screen object="map" title={t.tour.preview} subtitle={dayTitle(trip.dates, index) || t.tour.day(index + 1)} action={<Button kind="main" label={t.tour.route} disabled={!stops.length} onPress={() => openRoute(stops)} />}>
      {onMap.length ? <PlaceMap shown={onMap} route={placed.map((p) => p.id)} picked={picked} onPick={setPicked} /> : null}
      {picked && placeById[picked] ? <Text accessibilityLiveRegion="polite" style={type.label}>{`${placeById[picked].name}, ${placeById[picked].area}`}</Text> : null}
      {km ? <Panel label={t.distance.guess} amount={km} show={t.distance.result} note={t.distance.note} /> : null}
      <View style={s.list}>
        {stops.map((stop, i) => <Row key={stop.id} name={String(i + 1)} label={stop.name} detail={stop.time || undefined} />)}
      </View>
      {onMap.length < stops.length ? <Text style={type.small}>{t.tour.onMapNote}</Text> : null}
    </Screen>
  );
}
