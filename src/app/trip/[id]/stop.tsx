import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Picture } from '@/cards';
import { placeById } from '@/data/places';
import { dayTitle } from '@/lib/dates';
import { openPlace } from '@/lib/maps';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Button, Confirm, Field, goBack, Row } from '@/ui';

/** One stop of the tour. Without a `stop` in the address it makes a new one for that day. */
export default function StopPage() {
  const { trip, change } = useTrip();
  const { day = '1', stop: stopId } = useLocalSearchParams<{ day?: string; stop?: string }>();
  // Kept from the first look, so the page stays whole while it closes after a delete.
  const [stop] = useState(() => trip.days.flat().find((x) => x.id === stopId));
  const [name, setName] = useState(stop?.name ?? '');
  const [time, setTime] = useState(stop?.time ?? '');
  const [note, setNote] = useState(stop?.note ?? '');
  const [error, setError] = useState<string>();
  const place = stop?.placeId ? placeById[stop.placeId] : undefined;
  const index = Number(day) - 1;

  function save() {
    if (!name.trim()) return setError(t.tour.needStop);
    const next = { id: stop?.id ?? 's' + Date.now(), placeId: stop?.placeId, name: name.trim(), time: time.trim(), note: note.trim() };
    if (stop) {
      change((x) => ({ days: x.days.map((d) => d.map((y) => (y.id === stop.id ? next : y))) }));
      return goBack();
    }
    change((x) => ({ days: x.days.map((d, i) => (i === index ? [...d, next] : d)) }));
    router.dismissTo(`/trip/${trip.id}?day=${day}`);
  }

  return (
    <Screen
      object={stop ? 'pin' : 'notepad'}
      title={stop ? t.tour.details : t.tour.custom}
      subtitle={dayTitle(trip.dates, index) || t.tour.day(index + 1)}
      action={<Button kind="main" label={stop ? t.app.save : t.places.addTo(index + 1)} onPress={save} />}
    >
      {place?.photo ? <Picture place={place} height={158} /> : null}
      <Field icon="map-marker-outline" label={t.tour.stop} placeholder={t.tour.stopHint} value={name} maxLength={80} onChangeText={(text) => { setName(text); setError(undefined); }} error={error} />
      <Field icon="clock-outline" label={t.tour.time} placeholder={t.tour.timeHint} value={time} maxLength={20} onChangeText={setTime} />
      <Field icon="text" label={t.tour.note} placeholder={t.tour.noteHint} value={note} maxLength={200} onChangeText={setNote} />
      {place ? <Row icon="map-outline" label={t.places.maps} detail={`${place.name}, ${place.area}`} onPress={() => openPlace(place.id)} /> : null}
      {stop ? (
        <View>
          <Confirm label={t.tour.remove} question={t.tour.removeSure(stop.name)} yes={t.tour.removeYes} onYes={async () => {
            goBack();
            change((x) => ({ days: x.days.map((d) => d.filter((y) => y.id !== stop.id)) }));
          }} />
        </View>
      ) : null}
    </Screen>
  );
}
