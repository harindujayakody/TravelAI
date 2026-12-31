import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { placeById } from '@/data/places';
import type { Trip } from '@/data/trips';
import { countdown, formatDates, nextTrip } from '@/lib/dates';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { Rise, Touch } from '@/motion';
import { objectFor, Thing } from '@/objects';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Empty, Row, s, Section } from '@/ui';

const going = (trip: Trip) => t.trips.going(trip.members.filter((m) => m.status === 'going').length);

export default function Trips() {
  const { trips, failed } = useStore();
  const next = nextTrip(trips ?? []);
  const others = trips?.filter((x) => x !== next) ?? [];
  return (
    <Screen main object="suitcase" title={t.trips.title} subtitle={trips ? t.trips.count(trips.length) : undefined} action={<Button kind="main" label={t.trips.create} onPress={() => router.push('/new')} />}>
      {!trips && !failed ? <Text style={type.body}>{t.trips.loading}</Text> : null}
      {trips?.length === 0 ? <Empty object="map" text={cloud ? t.trips.none : t.trips.empty} /> : null}
      {next ? (
        <Rise>
          <Section title={t.trips.upcoming}>
            <Touch accessibilityRole="button" accessibilityLabel={t.trips.open(next.name)} onPress={() => router.push(`/trip/${next.id}`)} style={[s.card, local.next]}>
              <View style={[s.fill, { gap: 5 }]}>
                <Text numberOfLines={2} style={[type.title, { fontSize: 22, lineHeight: 28 }]}>{next.name}</Text>
                <Text style={type.body}>{formatDates(next.dates) || t.trips.noDates}</Text>
                <Text style={type.body}>{[going(next), countdown(next.dates)].filter(Boolean).join(' · ')}</Text>
                <Text style={[type.label, { color: color.cobalt, marginTop: 10 }]}>{t.trips.itinerary}</Text>
              </View>
              <Thing name={objectFor(placeById[next.photoId])} size={136} height={132} />
            </Touch>
            <Row object="notepad" label={t.home.editTrip} detail={t.home.editShort} onPress={() => router.push(`/trip/${next.id}/edit`)} />
            <Row object="paperplane" label={t.home.sharePlan} detail={t.home.sharePlanNote} onPress={() => router.push(`/trip/${next.id}/share`)} />
          </Section>
        </Rise>
      ) : null}
      {others.length ? (
        <Section title={t.trips.others}>
          <View style={s.list}>
            {others.map((trip) => <Row key={trip.id} object={objectFor(placeById[trip.photoId])} label={trip.name} detail={`${formatDates(trip.dates) || t.trips.noDates} · ${going(trip)}`} onPress={() => router.push(`/trip/${trip.id}`)} />)}
          </View>
        </Section>
      ) : null}
      {cloud ? null : <Text style={type.small}>{t.trips.phoneOnly}</Text>}
    </Screen>
  );
}

const local = StyleSheet.create({ next: { flexDirection: 'row', alignItems: 'center', paddingRight: 10, minHeight: 172 } });
