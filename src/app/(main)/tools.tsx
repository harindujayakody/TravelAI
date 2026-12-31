import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Scene, sceneFor } from '@/art';
import { placeById } from '@/data/places';
import { formatDates } from '@/lib/dates';
import { Screen } from '@/menu';
import { Rise, Touch } from '@/motion';
import { useStore } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { ToolTiles } from '@/tool-tiles';
import { Icon, s, Section } from '@/ui';

export default function Tools() {
  const { trips } = useStore();
  return (
    <Screen main tone="sun" buddy="coin" title={t.tools.title} subtitle={t.tools.intro}>
      <Rise><ToolTiles /></Rise>
      {trips?.length ? (
        <Section title={t.tools.inTrip}>
          <Text style={type.body}>{t.tools.inTripNote}</Text>
          <View style={s.list}>
            {trips.map((trip) => (
              <Touch key={trip.id} accessibilityRole="button" accessibilityLabel={t.trips.open(trip.name)} onPress={() => router.push(`/trip/${trip.id}`)} style={s.row}>
                <Scene name={sceneFor(placeById[trip.photoId])} width={58} height={52} />
                <View style={s.fill}>
                  <Text numberOfLines={1} style={type.label}>{trip.name}</Text>
                  <Text style={type.small}>{formatDates(trip.dates) || t.trips.noDates}</Text>
                </View>
                <Icon name="chevron-right" size={24} />
              </Touch>
            ))}
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}
