import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Buddy, Scene, sceneFor } from '@/art';
import { placeById } from '@/data/places';
import type { Status } from '@/data/trips';
import { countdown, formatDates } from '@/lib/dates';
import { lkr } from '@/lib/money';
import { tripSummary } from '@/lib/summary';
import { MenuButton } from '@/menu';
import { Bob, reduceMotion, Rise, Touch } from '@/motion';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { BAR } from '@/tab-bar';
import { color, radius, space, tones, type } from '@/theme';
import { shareText } from '@/trip-extras';
import { Avatars, BackButton, Bar, Button, Card, Icon, Problem, s, Section, Segments, Tile, useReload } from '@/ui';

const statusOptions = (['going', 'maybe', 'no'] as Status[]).map((value) => ({ value, label: t.home.status[value] }));
const HERO = 330;

export default function TripHome() {
  const { trip, me } = useTrip();
  const { editMember, refresh } = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const reload = useReload();
  const scroll = useRef(new Animated.Value(0)).current;
  // The picture moves slower than the page, so the sheet slides over it.
  const drift = reduceMotion() ? 0 : scroll.interpolate({ inputRange: [-120, 0, HERO], outputRange: [-60, 0, 150], extrapolate: 'clamp' });
  const paid = trip.collected[me.id] ?? 0;
  const going = trip.members.filter((m) => m.status === 'going');
  const shared = trip.items.filter((i) => !i.mine || i.who === me.id);
  const pinned = trip.notices.find((n) => n.pinned) ?? trip.notices[0];
  const open = (page: 'people' | 'packing' | 'notices' | 'emergency' | 'edit' | 'board') => () => router.push(`/trip/${trip.id}/${page}`);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <View style={s.page}>
      <Animated.ScrollView onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: Platform.OS !== 'web' })} scrollEventThrottle={16} refreshControl={reload} showsVerticalScrollIndicator={false}>
        <View style={local.frame}>
          <Animated.View style={{ transform: [{ translateY: drift }] }}><Scene name={sceneFor(placeById[trip.photoId])} shape="wide" width="100%" height={HERO} /></Animated.View>
        </View>
        <View style={local.sheet}>
          <View style={[s.column, local.content, { paddingBottom: BAR + bottom + space.l }]}>
            <View style={local.words}>
              {countdown(trip.dates) ? <View style={local.count}><Text style={[type.label, s.onDark]}>{countdown(trip.dates)}</Text></View> : null}
              <Text accessibilityRole="header" style={[type.hero, local.centre]}>{trip.name}</Text>
              <Text style={[type.label, local.centre, { color: color.inkSoft }]}>{formatDates(trip.dates) || t.trips.noDates}</Text>
              {going.length ? <Avatars names={going.map((m) => m.name)} size={40} /> : null}
            </View>
            <Problem />
            <Rise order={1} style={{ gap: space.s }}>
              <Text style={type.label}>{t.home.coming}</Text>
              <Segments label={t.home.coming} options={statusOptions} value={me.status} onChange={(status) => editMember(trip.id, me.id, { status })} />
            </Rise>
            <Rise order={2}>
              <Touch accessibilityRole="button" onPress={() => router.navigate(`/trip/${trip.id}/money`)} style={local.money}>
                <View style={[s.fill, { gap: space.s }]}>
                  <Text style={type.title}>{t.home.share}</Text>
                  <Text style={[type.label, { color: tones.leaf.deep }]}>
                    {trip.due === 0 ? t.home.shareNone : paid >= trip.due ? t.home.sharePaid(lkr(paid)) : t.home.shareLeft(lkr(trip.due - paid), lkr(trip.due))}
                  </Text>
                  <Bar tone="leaf" part={trip.due ? paid / trip.due : 0} />
                </View>
                <Bob><Buddy name="purse" size={92} /></Bob>
              </Touch>
            </Rise>
            {pinned ? (
              <Touch accessibilityRole="button" onPress={open('notices')} style={local.notice}>
                <Icon name="bullhorn" size={24} tint={tones.sun.deep} />
                <Text numberOfLines={3} style={[type.label, s.fill]}>{pinned.text}</Text>
                <Icon name="chevron-right" size={22} />
              </Touch>
            ) : null}
            <Rise order={3}>
              <Section title={t.home.more}>
                <View style={s.grid}>
                  <Tile tone="lilac" buddy="people" title={t.home.people} detail={t.home.peopleShort(going.length, trip.members.length)} onPress={open('people')} />
                  <Tile tone="sun" buddy="bag" title={t.home.packing} detail={t.home.packed(shared.filter((i) => i.packed).length, shared.length)} onPress={open('packing')} />
                  <Tile tone="coral" buddy="bell" title={t.home.notices} detail={t.home.noticeCount(trip.notices.length)} onPress={open('notices')} />
                  {me.organiser ? <Tile tone="sky" buddy="bus" title={t.home.board} detail={t.home.boardShort} onPress={open('board')} /> : null}
                  <Tile tone="leaf" buddy="heart" title={t.home.emergencyShort} detail={trip.emergency.name || trip.emergency.phone || t.home.emergencyNone} onPress={open('emergency')} />
                  <Tile tone="lilac" buddy="pencil" title={me.organiser ? t.home.editTrip : t.home.leave} detail={me.organiser ? t.home.editShort : ''} onPress={open('edit')} />
                </View>
              </Section>
            </Rise>
            <Card tone="sky">
              <Text style={type.title}>{t.home.shareTrip}</Text>
              <Text style={type.body}>{t.home.shareTripNote}</Text>
              <Button kind="white" icon="share-variant" label={t.home.shareTrip} onPress={() => shareText(tripSummary(trip))} />
            </Card>
          </View>
        </View>
      </Animated.ScrollView>
      <View pointerEvents="box-none" style={[local.top, { top: top + space.s }]}>
        <BackButton onPress={() => router.dismissTo('/')} />
        <MenuButton />
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  top: { position: 'absolute', left: space.l, right: space.l, flexDirection: 'row', justifyContent: 'space-between' },
  frame: { height: HERO, overflow: 'hidden' },
  sheet: { marginTop: -56, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l + 2, gap: space.l },
  words: { alignItems: 'center', gap: 6 },
  centre: { textAlign: 'center' },
  count: { marginTop: -40, marginBottom: space.s, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 24, borderWidth: 4, borderColor: color.page, backgroundColor: color.violet },
  money: { flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.l + 2, borderRadius: radius.card, backgroundColor: tones.leaf.bg },
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.l, borderRadius: 22, backgroundColor: tones.sun.bg },
});
