import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Picture } from '@/cards';
import { placeById } from '@/data/places';
import type { Stop } from '@/data/trips';
import { ai } from '@/lib/ai';
import { dayTitle, formatDates } from '@/lib/dates';
import { Screen } from '@/menu';
import { Rise, Touch } from '@/motion';
import { objectFor, Thing } from '@/objects';
import { PlanWithAI } from '@/plan-with-ai';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { color, radius, space, type } from '@/theme';
import { Button, Empty, Icon, Pill, Row, s, Section, TextLink } from '@/ui';

export default function Tour() {
  const { trip, change } = useTrip();
  const { refresh } = useStore();
  // The chosen day is part of the address, so adding a stop can return to its day.
  const { day: asked } = useLocalSearchParams<{ day?: string }>();
  const [planning, setPlanning] = useState(false);
  const count = trip.days.length;
  const day = Math.min(Math.max(Number(asked) || 1, 1), count);
  const stops = trip.days[day - 1];
  const show = (n: number) => router.setParams({ day: String(n) });
  const params = { id: trip.id, day: String(day) };

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (planning) return <PlanWithAI onClose={() => setPlanning(false)} />;
  return (
    <Screen
      phoneOnly
      object="van"
      title={trip.name}
      subtitle={formatDates(trip.dates) || t.trips.noDates}
      onBack={() => router.dismissTo('/')}
      action={<Button kind="main" label={t.tour.addStop} onPress={() => router.push({ pathname: '/trip/[id]/add', params })} />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.strip} contentContainerStyle={local.days} accessibilityRole="radiogroup" accessibilityLabel={t.tour.title}>
        {trip.days.map((_, i) => <View key={i} style={local.day}><Pill label={t.tour.day(i + 1)} on={day === i + 1} onPress={() => show(i + 1)} /></View>)}
        <View style={local.day}><Pill role="button" icon="plus" label={t.tour.addDay} on={false} onPress={() => { change((x) => ({ days: [...x.days, []] })); show(count + 1); }} /></View>
      </ScrollView>
      <Section title={dayTitle(trip.dates, day - 1) || t.tour.day(day)} action={trip.days.flat().length > 1 ? { label: t.tour.reorder, onPress: () => router.push(`/trip/${trip.id}/order`) } : undefined}>
        {stops.length === 0 ? <Empty object="map" text={t.tour.empty} /> : null}
        <View style={s.list}>
          {stops.map((stop, i) => <Rise key={stop.id} order={i}><StopRow stop={stop} onPress={() => router.push({ pathname: '/trip/[id]/stop', params: { ...params, stop: stop.id } })} /></Rise>)}
        </View>
        {!stops.length && count > 1 ? <TextLink tint={color.warn} label={t.tour.removeDay(day)} onPress={() => { show(Math.max(day - 1, 1)); change((x) => ({ days: x.days.filter((_, n) => n !== day - 1) })); }} /> : null}
      </Section>
      {stops.length ? <Button label={t.tour.preview} onPress={() => router.push({ pathname: '/trip/[id]/route', params })} /> : null}
      {ai ? <Row object="plane" label={t.ai.title} detail={t.ai.offer} onPress={() => setPlanning(true)} /> : null}
    </Screen>
  );
}

function StopRow({ stop, onPress }: { stop: Stop; onPress: () => void }) {
  const place = stop.placeId ? placeById[stop.placeId] : undefined;
  return (
    <Touch accessibilityRole="button" onPress={onPress} style={local.stop}>
      <View style={local.photo}>{place?.photo ? <Picture place={place} height={64} /> : <View style={local.thing}><Thing name={place ? objectFor(place) : 'pin'} size={52} /></View>}</View>
      <View style={[s.fill, { gap: 2 }]}>
        {stop.time ? <Text style={[type.value, { color: color.cobalt }]}>{stop.time}</Text> : null}
        <Text style={type.label}>{stop.name}</Text>
        {stop.note ? <Text numberOfLines={2} style={type.small}>{stop.note}</Text> : null}
      </View>
      <Icon name="chevron-right" size={22} tint={color.inkSoft} />
    </Touch>
  );
}

const local = StyleSheet.create({
  strip: { marginHorizontal: -space.l, flexGrow: 0 },
  days: { gap: 6, paddingHorizontal: space.l, flexGrow: 1 },
  day: { minWidth: 86, flexGrow: 1 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.s, paddingRight: space.m, borderRadius: radius.row, backgroundColor: color.card },
  photo: { width: 78 },
  thing: { height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: color.page },
});
