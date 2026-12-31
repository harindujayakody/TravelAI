import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { placeById } from '@/data/places';
import { DateRange } from '@/date-range';
import { Screen } from '@/menu';
import { ScenePicker } from '@/scene-picker';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { space, type } from '@/theme';
import { Button, Confirm, Field, goBack } from '@/ui';

export default function EditTrip() {
  const { trip, me } = useTrip();
  const { editTrip, deleteTrip, removeMember } = useStore();
  const [form, setForm] = useState({ name: trip.name, dates: trip.dates, photo_id: trip.photoId });

  async function save() {
    if (await editTrip(trip.id, { ...form, name: form.name.trim(), dates: form.dates.trim() })) goBack();
  }

  if (!me.organiser) {
    return (
      <Screen tone="lilac" buddy="pencil" title={t.home.leave} subtitle={trip.name}>
        <Confirm label={t.home.leave} question={t.home.leaveSure} yes={t.home.leave} onYes={() => removeMember(trip.id, me.id)} />
      </Screen>
    );
  }
  return (
    <Screen tone="lilac" buddy="pencil" title={t.home.editTrip} subtitle={trip.name}>
      <View style={{ gap: space.s }}>
        <Text style={type.label}>{t.home.cover}</Text>
        <ScenePicker value={form.photo_id} extra={placeById[trip.photoId]} onChange={(photo_id) => setForm({ ...form, photo_id })} />
      </View>
      <Field label={t.trips.name} icon="bag-suitcase-outline" value={form.name} maxLength={80} onChangeText={(name) => setForm({ ...form, name })} />
      <DateRange label={t.trips.dates} value={form.dates} onChange={(dates) => setForm({ ...form, dates })} />
      <Button kind="main" icon="check" label={t.app.save} disabled={!form.name.trim()} onPress={save} />
      <Confirm label={t.home.deleteTrip} question={t.home.deleteSure} yes={t.home.deleteTrip} onYes={async () => {
        router.dismissTo('/');
        await deleteTrip(trip.id);
      }} />
    </Screen>
  );
}
