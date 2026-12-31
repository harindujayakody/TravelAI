import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Picture } from '@/cards';
import { placeById } from '@/data/places';
import { openPlace } from '@/lib/maps';
import { lkr } from '@/lib/money';
import { Screen } from '@/menu';
import { Rise, smooth } from '@/motion';
import { objectFor } from '@/objects';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Card, Pill, Row, s, Section, Soft } from '@/ui';

/** Opened from a trip's "Add stop", it knows the trip and the day. Opened from Explore, it asks. */
export default function PlacePage() {
  const { id, trip: tripId, day } = useLocalSearchParams<{ id: string; trip?: string; day?: string }>();
  const { trips, changeDetails } = useStore();
  const [chosen, setChosen] = useState<string>();
  const [added, setAdded] = useState<number | null>(null);
  const place = placeById[id];
  if (!place) return <Screen object="pin" title={t.places.title}><Text style={type.body}>{t.place.gone}</Text></Screen>;
  const trip = trips?.find((x) => x.id === (tripId ?? chosen));
  const target = Number(day ?? 1);

  function addTo(n: number) {
    const stop = { id: 's' + Date.now(), placeId: place.id, name: place.name, time: '' };
    changeDetails(trip!.id, (x) => ({ days: x.days.map((stops, i) => (i === n - 1 ? [...stops, stop] : stops)) }));
    setAdded(n);
  }

  return (
    <Screen
      object={place.photo ? undefined : objectFor(place)}
      title={place.name}
      subtitle={`${place.area} · ${t.places.kind[place.kind]}`}
      action={tripId && trip ? (
        <Button kind="main" label={t.places.addTo(target)} onPress={() => { addTo(target); router.dismissTo(`/trip/${trip.id}?day=${target}`); }} />
      ) : <Button kind="main" label={t.place.newTrip} onPress={() => router.push({ pathname: '/new', params: { place: place.id } })} />}
    >
      {place.photo ? <Rise><Picture place={place} height={190} /></Rise> : null}
      <Section title={t.place.aboutIt(place.name)}><Text style={type.body}>{place.about}</Text></Section>
      <View style={s.list}>
        <Row icon="calendar-blank-outline" label={t.place.best} detail={place.best || t.place.anyTime} />
        {place.room ? <Row icon="bed-outline" label={t.place.rooms} detail={t.place.night(lkr(place.room[0]), lkr(place.room[1]))} /> : null}
        <Row icon="map-marker-outline" label={t.places.maps} detail={t.place.mapsNote} onPress={() => openPlace(place.id)} />
      </View>
      {tripId || !trips?.length ? null : (
        <Card>
          <Text accessibilityRole="header" style={type.title}>{t.place.toTrip}</Text>
          <View style={s.wrap}>
            {trips.map((x) => <Soft key={x.id} icon={x.id === chosen ? 'check' : undefined} label={x.name} onPress={() => { smooth(); setChosen(x.id); setAdded(null); }} />)}
          </View>
          {trip ? (
            <>
              <Text style={type.body}>{t.places.whichDay}</Text>
              <View style={s.wrap}>{trip.days.map((_, i) => <Pill key={i} role="button" on label={t.tour.day(i + 1)} onPress={() => addTo(i + 1)} />)}</View>
            </>
          ) : null}
          {added ? <Text accessibilityLiveRegion="polite" style={[type.label, { color: color.good }]}>{t.places.added(added)}</Text> : null}
        </Card>
      )}
    </Screen>
  );
}
