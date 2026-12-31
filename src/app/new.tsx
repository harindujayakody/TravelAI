import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { sceneFor, sceneTone } from '@/art';
import { placeById } from '@/data/places';
import { DateRange } from '@/date-range';
import { Screen } from '@/menu';
import { usePrefs } from '@/prefs';
import { ScenePicker } from '@/scene-picker';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Field } from '@/ui';

export default function NewTrip() {
  const { place: from } = useLocalSearchParams<{ place?: string }>();
  const { createTrip, editTrip } = useStore();
  const { prefs, setPrefs } = usePrefs();
  const place = from ? placeById[from] : undefined;
  const [photoId, setPhotoId] = useState(place?.id ?? 'ella');
  const [name, setName] = useState(place ? t.trips.placeTrip(place.area) : '');
  const [dates, setDates] = useState('');
  const [myName, setMyName] = useState(useMyName());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function create() {
    if (!name.trim() || !myName.trim()) return setError(t.trips.needName);
    setBusy(true);
    setError(undefined);
    const id = await createTrip(name, dates, myName);
    if (!id) {
      setBusy(false);
      return setError(t.app.saveFailed);
    }
    await editTrip(id, { name: name.trim(), dates, photo_id: photoId });
    if (!prefs.name) setPrefs({ name: myName.trim() });
    router.dismissTo('/');
    router.push(`/trip/${id}`);
  }

  return (
    <Screen tone={sceneTone[sceneFor(placeById[photoId])]} buddy="bag" title={t.trips.create} subtitle={t.trips.newNote}>
      <View style={local.gap}>
        <Text style={type.label}>{t.trips.picture}</Text>
        <ScenePicker value={photoId} extra={place} onChange={setPhotoId} />
      </View>
      <Field label={t.trips.name} icon="bag-suitcase-outline" placeholder={t.trips.nameHint} value={name} maxLength={80} onChangeText={(text) => { setName(text); setError(undefined); }} />
      <DateRange label={t.trips.dates} value={dates} onChange={setDates} />
      <Field label={t.trips.myName} icon="account-outline" value={myName} maxLength={60} onChangeText={(text) => { setMyName(text); setError(undefined); }} />
      {error ? <Text accessibilityRole="alert" style={[type.label, { color: color.warn }]}>{error}</Text> : null}
      <Button kind="main" icon="check" label={t.trips.save} disabled={busy} onPress={create} />
    </Screen>
  );
}

const local = StyleSheet.create({ gap: { gap: 8 } });
