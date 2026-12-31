import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { placeById } from '@/data/places';
import { newTrip } from '@/data/trips';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, space, type } from '@/theme';
import { Button, Field, Icon, s } from '@/ui';

export default function MyTrips() {
  const { trips, add } = useStore();
  const { top } = useSafeAreaInsets();
  const [form, setForm] = useState<{ name: string; dates: string; error?: string } | null>(null);

  function create() {
    if (!form) return;
    if (!form.name.trim()) return setForm({ ...form, error: t.trips.needName });
    const trip = newTrip(form.name.trim(), form.dates.trim());
    add(trip);
    setForm(null);
    router.push(`/trip/${trip.id}`);
  }

  return (
    <View style={s.page}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <View style={[s.band, { paddingTop: top + space.xl, paddingBottom: space.xl }]}>
          <View style={s.column}>
            <Text accessibilityRole="header" style={[type.headline, s.onTeal]}>{t.trips.title}</Text>
            <Text style={[type.body, { color: color.onTealSoft }]}>{t.trips.intro}</Text>
          </View>
        </View>
        <View style={[s.column, s.content]}>
          {form ? (
            <View style={s.form}>
              <Field label={t.trips.name} placeholder={t.trips.nameHint} value={form.name} error={form.error} onChangeText={(name) => setForm({ ...form, name, error: undefined })} autoFocus />
              <Field label={t.trips.dates} placeholder={t.trips.datesHint} value={form.dates} onChangeText={(dates) => setForm({ ...form, dates })} />
              <Button kind="main" label={t.trips.save} onPress={create} />
              <Button kind="text" label={t.app.cancel} onPress={() => setForm(null)} />
            </View>
          ) : (
            <Button kind="main" icon="plus" label={t.trips.create} onPress={() => setForm({ name: '', dates: '' })} />
          )}
          {trips.map((trip) => (
            <Pressable key={trip.id} accessibilityRole="button" accessibilityLabel={t.trips.open(trip.name)} onPress={() => router.push(`/trip/${trip.id}`)} style={({ pressed }) => [local.trip, pressed && s.pressed]}>
              <Image source={placeById[trip.photoId].photo} style={local.photo} />
              <View style={local.caption}>
                <View style={s.fill}>
                  <Text style={type.title}>{trip.name}</Text>
                  {trip.dates ? <Text style={type.body}>{trip.dates}</Text> : null}
                  <Text style={type.body}>{t.trips.going(trip.members.filter((m) => m.status === 'going').length)}</Text>
                </View>
                <Icon name="chevron-right" size={28} tint={color.teal} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  trip: { borderRadius: 12, overflow: 'hidden', backgroundColor: color.sand },
  photo: { width: '100%', height: 260 },
  caption: { flexDirection: 'row', alignItems: 'center', padding: space.l },
});
