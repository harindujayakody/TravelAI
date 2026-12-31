import { router } from 'expo-router';
import { Animated, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { PlaceCard, useHalf } from '@/cards';
import { placeById, withPhoto } from '@/data/places';
import { countdown, formatDates, nextTrip } from '@/lib/dates';
import { HomeHeader } from '@/menu';
import { Arrive, Rise, Touch, useLayers } from '@/motion';
import { objectFor, Standing } from '@/objects';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { useBarSpace } from '@/tab-bar';
import { color, radius, space, type } from '@/theme';
import { Problem, s, Section, Tile, useReload } from '@/ui';

// The most recognisable places first.
const first = ['sigiriya', 'galle', 'mirissa'];
const shown = [...first.map((id) => placeById[id]), ...withPhoto.filter((p) => !first.includes(p.id))].slice(0, 10);

export default function Home() {
  const { trips } = useStore();
  const name = useMyName();
  const reload = useReload();
  const bar = useBarSpace();
  const half = useHalf();
  const { list, top } = useLayers();
  const { width } = useWindowDimensions();
  const next = nextTrip(trips ?? []);
  const title = next?.name ?? t.front.firstTitle;
  const scene = next ? objectFor(placeById[next.photoId]) : 'ella';
  const size = title.length <= 10 ? 42 : title.length <= 18 ? 35 : 28;

  return (
    <View style={[s.page, { backgroundColor: color.cobalt }]}>
      <HomeHeader />
      <Animated.ScrollView {...list} refreshControl={reload} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <Animated.View style={[s.column, local.hero, top]}>
          <Text style={[type.label, { color: color.onDarkSoft }]}>{name ? t.greet.named(name) : t.greet.hello}</Text>
          <Text accessibilityRole="header" numberOfLines={2} style={[type.hero, { fontSize: size, lineHeight: size * 1.15 }]}>{title}</Text>
          <Text style={[type.body, s.onDark]}>{next ? formatDates(next.dates) || t.trips.noDates : trips ? t.front.firstText : t.trips.loading}</Text>
          <View style={local.stage}>
            <View style={local.next}>
              {next ? <Text style={[type.label, s.onDark]}>{countdown(next.dates) || t.trips.going(next.members.filter((m) => m.status === 'going').length)}</Text> : null}
              {trips ? (
                <Touch accessibilityRole="button" onPress={() => router.push(next ? `/trip/${next.id}` : '/new')} style={local.open}>
                  <Text style={[type.label, { color: color.cobalt }]}>{next ? t.front.view : t.trips.create}</Text>
                </Touch>
              ) : null}
            </View>
            <Arrive><Standing name={scene} width={Math.min(width - 190, 210)} height={150} /></Arrive>
          </View>
        </Animated.View>
        <View style={local.sheet}>
          <View style={[s.column, local.content, { paddingBottom: bar }]}>
            <Problem />
            <Rise>
              <Section title={t.tools.title} action={{ label: t.front.allTools, onPress: () => router.navigate('/tools') }}>
                <View style={local.tools}>
                  <Tile small object="pump" title={t.tools.fuel} onPress={() => router.push('/tool/fuel')} />
                  <Tile small object="calculator" title={t.tools.split} onPress={() => router.push('/tool/split')} />
                  <Tile small object="map" title={t.tools.distance} onPress={() => router.push('/tool/distance')} />
                </View>
              </Section>
            </Rise>
            <Rise order={1}>
              <Section title={t.front.explore} action={{ label: t.front.all, onPress: () => router.navigate('/explore') }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={half + space.m} decelerationRate="fast" style={local.strip} contentContainerStyle={local.places}>
                  {shown.map((p) => <PlaceCard key={p.id} place={p} width={half} height={150} />)}
                </ScrollView>
              </Section>
            </Rise>
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  hero: { paddingHorizontal: space.l + 2, paddingTop: space.s, gap: 2 },
  stage: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', minHeight: 150, marginBottom: -2 },
  next: { flexShrink: 1, gap: space.m, paddingBottom: space.xl + 2 },
  open: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingHorizontal: 30, borderRadius: 24, backgroundColor: color.card },
  sheet: { flexGrow: 1, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l, paddingTop: space.l, gap: space.l },
  tools: { flexDirection: 'row', gap: 9 },
  strip: { marginHorizontal: -space.l, flexGrow: 0 },
  places: { gap: space.m, paddingHorizontal: space.l },
});
