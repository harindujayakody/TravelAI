import { Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '@/menu';
import { reduceMotion } from '@/motion';
import { TripId, useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';

export default function TripLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trips, failed } = useStore();
  if (!trips?.some((trip) => trip.id === id)) {
    return (
      <Screen tone="lilac" buddy="bag" title={t.tabs.home}>
        {trips ? <Text style={type.body}>{t.trips.gone}</Text> : failed ? null : <Text style={type.body}>{t.trips.loading}</Text>}
      </Screen>
    );
  }
  return (
    <TripId value={id}>
      <Stack screenOptions={{ headerShown: false, animation: reduceMotion() ? 'fade' : 'ios_from_right', contentStyle: { backgroundColor: color.page } }} />
    </TripId>
  );
}
