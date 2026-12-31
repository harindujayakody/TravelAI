import { router } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Guide, Scene, type SceneName, sceneFor, sceneTone } from '@/art';
import { type Kind, type Place, placeById, places } from '@/data/places';
import type { Trip } from '@/data/trips';
import { countdown, formatDates } from '@/lib/dates';
import { Bob, Pop, reduceMotion, Touch } from '@/motion';
import { t } from '@/strings';
import { color, font, radius, shadow, space, tones, type } from '@/theme';
import { Avatars, Bar, Button, Icon, s } from '@/ui';

/** A card whose island picture rises out of the top, with its button cut into the bottom edge. */
export function IslandCard({ scene, title, line, note, tag, action, label, width, big, onPress }: { scene: SceneName; title: string; line?: string; note?: string; tag?: string; action: string; label: string; width: number; big?: boolean; onPress: () => void }) {
  const art = Math.min(width - (big ? 8 : 4), big ? 270 : 210);
  const high = art * 0.87;
  return (
    <Touch accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width }}>
      <View style={[local.back, { top: high * 0.24, backgroundColor: tones[sceneTone[scene]].bg }]} />
      <View style={{ height: high, alignItems: 'center' }}><Scene name={scene} width={art} height={high} /></View>
      {tag ? <View style={[local.tag, { top: high * 0.24 + 10 }]}><Text style={[type.small, { color: color.ink, fontFamily: font.bold }]}>{tag}</Text></View> : null}
      <View style={[local.words, { minHeight: big ? 116 : 92 }]}>
        <Text numberOfLines={2} style={[big ? type.headline : type.label, local.centre]}>{title}</Text>
        {line ? <Text numberOfLines={1} style={[type.small, local.centre, { color: tones[sceneTone[scene]].deep, fontFamily: font.bold }]}>{line}</Text> : null}
        {note ? <Text numberOfLines={2} style={[type.small, local.centre, { color: color.ink }]}>{note}</Text> : null}
      </View>
      <View style={[local.notch, big && local.notchBig]}><Text style={[big ? type.label : type.small, { color: color.onDark, fontFamily: font.bold }]}>{action}</Text></View>
    </Touch>
  );
}

export function TripCard({ trip, width }: { trip: Trip; width: number }) {
  return (
    <IslandCard
      scene={sceneFor(placeById[trip.photoId])}
      title={trip.name}
      line={countdown(trip.dates) || t.trips.going(trip.members.filter((m) => m.status === 'going').length)}
      note={formatDates(trip.dates) || t.trips.noDates}
      action={t.trips.openShort}
      label={t.trips.open(trip.name)}
      width={width}
      onPress={() => router.push(`/trip/${trip.id}`)}
    />
  );
}

export function PlaceCard({ place, width, big, tripId }: { place: Place; width: number; big?: boolean; tripId?: string }) {
  return (
    <IslandCard
      big={big}
      scene={sceneFor(place)}
      title={place.name}
      line={place.area}
      note={big ? place.about : undefined}
      tag={big ? place.best : undefined}
      action={t.front.see}
      label={`${place.name}, ${place.area}`}
      width={width}
      onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id, trip: tripId } })}
    />
  );
}

/** Big cards to swipe through. The one in the middle stands up, its neighbours lean back. */
export function PlaceCarousel({ kind }: { kind: Kind | 'all' }) {
  const width = Math.min(useWindowDimensions().width * 0.74, 310);
  const step = width + space.l;
  const scroll = useRef(new Animated.Value(0)).current;
  const list = useRef<{ scrollTo: (to: { x: number; animated: boolean }) => void }>(null);
  const shown = places.filter((p) => (kind === 'all' ? p.photo : p.kind === kind)).slice(0, 8);
  useEffect(() => list.current?.scrollTo({ x: 0, animated: false }), [kind]);
  return (
    <Animated.ScrollView
      ref={list as never}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={step}
      decelerationRate="fast"
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scroll } } }], { useNativeDriver: Platform.OS !== 'web' })}
      style={local.row}
      contentContainerStyle={local.cards}
    >
      {shown.map((p, i) => {
        const range = { inputRange: [(i - 1) * step, i * step, (i + 1) * step], extrapolate: 'clamp' as const };
        const scale = reduceMotion() ? 1 : scroll.interpolate({ ...range, outputRange: [0.9, 1, 0.9] });
        const rotate = reduceMotion() ? '0deg' : scroll.interpolate({ ...range, outputRange: ['2.5deg', '0deg', '-2.5deg'] });
        return <Animated.View key={p.id} style={{ transform: [{ scale }, { rotate }] }}><PlaceCard big place={p} width={width} /></Animated.View>;
      })}
    </Animated.ScrollView>
  );
}

/** The next trip, wide, with who is coming and how the money stands. */
export function NextTrip({ trip }: { trip: Trip }) {
  const scene = sceneFor(placeById[trip.photoId]);
  const going = trip.members.filter((m) => m.status === 'going');
  const due = trip.due * trip.members.filter((m) => m.sharesCosts).length;
  const paid = Object.values(trip.collected).reduce((a, b) => a + b, 0);
  return (
    <Touch accessibilityRole="button" accessibilityLabel={t.trips.open(trip.name)} onPress={() => router.push(`/trip/${trip.id}`)} style={local.next}>
      <Scene name={scene} shape="wide" width="100%" height={176} />
      {countdown(trip.dates) ? <View style={local.count}><Text style={[type.label, s.onDark]}>{countdown(trip.dates)}</Text></View> : null}
      <View style={local.nextWords}>
        <View style={local.between}>
          <View style={s.fill}>
            <Text numberOfLines={1} style={type.headline}>{trip.name}</Text>
            <Text style={type.small}>{formatDates(trip.dates) || t.trips.noDates}</Text>
          </View>
          <View style={local.arrow}><Icon name="arrow-right" size={24} tint={color.onDark} /></View>
        </View>
        <View style={local.between}>
          <Avatars names={going.map((m) => m.name)} />
          <Text style={[type.small, s.fill]}>{t.front.going(going.length, trip.members.length)}</Text>
        </View>
        {due ? <Bar part={paid / due} tone="leaf" track={tones.leaf.bg} /> : null}
      </View>
    </Touch>
  );
}

/** The elephant suggests a place, and another one on each tap. */
export function Idea() {
  const [at, setAt] = useState(() => Math.floor(Math.random() * places.length));
  const place = places[at];
  return (
    <View style={local.idea}>
      <View style={local.bubble}>
        <Text accessibilityLiveRegion="polite" style={type.title}>{t.front.ideaTitle(place.name)}</Text>
        <Text style={type.body}>{place.about}</Text>
      </View>
      <View style={local.speaker}>
        <Pop on={String(at)}><Bob><Guide size={116} /></Bob></Pop>
        <View style={[s.fill, { gap: space.s }]}>
          <Button kind="main" label={t.front.show} onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })} />
          <Button kind="white" icon="shuffle-variant" label={t.front.another} onPress={() => setAt((at + 1 + Math.floor(Math.random() * (places.length - 1))) % places.length)} />
        </View>
      </View>
    </View>
  );
}

/** Two cards a row, however wide the phone is. */
export function useHalf() {
  return (Math.min(useWindowDimensions().width, 640) - (space.l + 2) * 2 - space.m) / 2;
}

export const Grid = ({ children }: { children: ReactNode }) => <View style={local.grid}>{children}</View>;

const local = StyleSheet.create({
  back: { position: 'absolute', left: 0, right: 0, bottom: 0, borderRadius: radius.card + 4 },
  tag: { position: 'absolute', left: 12, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: color.page, ...shadow },
  words: { gap: 3, paddingHorizontal: space.m, paddingTop: 2, paddingBottom: space.m },
  centre: { textAlign: 'center' },
  notch: { alignSelf: 'center', minWidth: 96, alignItems: 'center', paddingHorizontal: space.l, paddingTop: 9, paddingBottom: 8, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: color.action },
  notchBig: { minWidth: 140, paddingTop: 13, paddingBottom: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  row: { marginHorizontal: -(space.l + 2), flexGrow: 0 },
  cards: { gap: space.l, paddingHorizontal: space.l + 2, paddingBottom: space.s },
  next: { borderRadius: radius.card + 4, overflow: 'hidden', backgroundColor: color.page, borderWidth: 1, borderColor: color.line, ...shadow },
  nextWords: { gap: space.m, padding: space.l + 2 },
  between: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  arrow: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: color.action },
  count: { position: 'absolute', top: 14, left: 14, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: color.night },
  idea: { padding: space.l, borderRadius: radius.card + 4, backgroundColor: tones.lilac.bg, gap: space.s },
  bubble: { gap: 2, padding: space.l, borderRadius: 22, borderBottomLeftRadius: 6, backgroundColor: color.page },
  speaker: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m, rowGap: space.l },
});
