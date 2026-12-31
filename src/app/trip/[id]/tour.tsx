import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Stop } from '@/data/trips';
import { openRoute } from '@/lib/maps';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, space, type } from '@/theme';
import { Button, Field, Icon, type IconName, s, Screen, Section } from '@/ui';

/** Moves a stop one place. Past the end of a day it goes into the next one. */
function move(days: Stop[][], day: number, index: number, step: -1 | 1): Stop[][] {
  const next = days.map((stops) => [...stops]);
  const [stop] = next[day].splice(index, 1);
  const to = index + step;
  if (to < 0) next[day - 1].push(stop);
  else if (to > next[day].length) next[day + 1].unshift(stop);
  else next[day].splice(to, 0, stop);
  return next;
}

export default function Tour() {
  const { trip, change } = useTrip();
  const [adding, setAdding] = useState<number | null>(null);
  const last = trip.days.length - 1;

  return (
    <Screen title={t.tour.title} subtitle={trip.name}>
      {trip.days.map((stops, day) => (
        <Section key={day} title={t.tour.day(day + 1)}>
          {stops.length === 0 ? <Text style={type.body}>{t.tour.empty}</Text> : null}
          <View>
            {stops.map((stop, i) => (
              <View key={stop.id} style={s.row}>
                <View style={s.fill}>
                  <Text style={type.body}>{stop.name}</Text>
                  {stop.time ? <Text style={type.small}>{stop.time}</Text> : null}
                </View>
                <View style={local.tools}>
                  <Tool icon="arrow-up" label={t.tour.earlier(stop.name)} disabled={day === 0 && i === 0} onPress={() => change((x) => ({ days: move(x.days, day, i, -1) }))} />
                  <Tool icon="arrow-down" label={t.tour.later(stop.name)} disabled={day === last && i === stops.length - 1} onPress={() => change((x) => ({ days: move(x.days, day, i, 1) }))} />
                  <Tool icon="close" label={t.tour.remove(stop.name)} onPress={() => change((x) => ({ days: x.days.map((d) => d.filter((y) => y.id !== stop.id)) }))} />
                </View>
              </View>
            ))}
          </View>
          {adding === day ? (
            <StopForm
              onCancel={() => setAdding(null)}
              onSave={(stop) => {
                change((x) => ({ days: x.days.map((d, i) => (i === day ? [...d, stop] : d)) }));
                setAdding(null);
              }}
            />
          ) : (
            <View style={s.wrap}>
              <Button icon="image-filter-hdr" label={t.tour.addPlace} onPress={() => router.navigate(`/trip/${trip.id}/places`)} />
              <Button icon="plus" label={t.tour.addStop} onPress={() => setAdding(day)} />
            </View>
          )}
          {stops.length ? <Button kind="text" icon="directions" label={t.tour.route} onPress={() => openRoute(stops)} /> : null}
        </Section>
      ))}
      <Button kind="main" icon="calendar-plus" label={t.tour.addDay} onPress={() => change((x) => ({ days: [...x.days, []] }))} />
    </Screen>
  );
}

function Tool({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [local.tool, pressed && s.pressed, disabled && local.off]}>
      <Icon name={icon} tint={color.teal} />
    </Pressable>
  );
}

function StopForm({ onSave, onCancel }: { onSave: (stop: Stop) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState<string>();
  function save() {
    if (!name.trim()) return setError(t.tour.needStop);
    onSave({ id: 's' + Date.now(), name: name.trim(), time: time.trim() });
  }
  return (
    <View style={s.form}>
      <Field label={t.tour.stop} placeholder={t.tour.stopHint} value={name} onChangeText={setName} error={error} />
      <Field label={t.tour.time} placeholder={t.tour.timeHint} value={time} onChangeText={setTime} />
      <Button kind="main" label={t.tour.addStop} onPress={save} />
      <Button kind="text" label={t.app.cancel} onPress={onCancel} />
    </View>
  );
}

const local = StyleSheet.create({
  tools: { flexDirection: 'row', marginRight: -space.m },
  tool: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
});
