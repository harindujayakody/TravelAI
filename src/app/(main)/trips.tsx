import { router } from 'expo-router';
import { Text } from 'react-native';
import { Grid, TripCard, useHalf } from '@/cards';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { Rise } from '@/motion';
import { useStore } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, Empty } from '@/ui';

export default function Trips() {
  const { trips, failed } = useStore();
  const half = useHalf();
  return (
    <Screen main tone="lilac" buddy="bag" title={t.trips.title} subtitle={trips ? t.trips.count(trips.length) : undefined}>
      {!trips && !failed ? <Text style={type.body}>{t.trips.loading}</Text> : null}
      {trips?.length === 0 ? <Empty buddy="island" tone="leaf" text={cloud ? t.trips.none : t.trips.empty} /> : null}
      <Grid>{trips?.map((trip, i) => <Rise key={trip.id} order={i}><TripCard trip={trip} width={half} /></Rise>)}</Grid>
      <Button kind="main" icon="plus" label={t.trips.create} onPress={() => router.push('/new')} />
      {cloud ? null : <Text style={type.small}>{t.trips.phoneOnly}</Text>}
    </Screen>
  );
}
