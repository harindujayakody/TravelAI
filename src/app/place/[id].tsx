import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Island, Scene, sceneFor } from '@/art';
import { placeById } from '@/data/places';
import { monthsOf } from '@/lib/dates';
import { openPlace } from '@/lib/maps';
import { lkr } from '@/lib/money';
import { Screen } from '@/menu';
import { Rise, smooth } from '@/motion';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, font, radius, space, tones, type } from '@/theme';
import { BackButton, Button, Card, Chip, Icon, s } from '@/ui';

export default function PlacePage() {
  const { id, trip: tripId } = useLocalSearchParams<{ id: string; trip?: string }>();
  const { trips, changeDetails } = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const [chosen, setChosen] = useState(tripId);
  const [added, setAdded] = useState<number | null>(null);
  const place = placeById[id];
  if (!place) return <Screen tone="sky" buddy="pin" title={t.places.title}><Text style={type.body}>{t.place.gone}</Text></Screen>;
  const trip = trips?.find((x) => x.id === chosen);
  const months = monthsOf(place.best);

  function addTo(day: number) {
    const stop = { id: 's' + Date.now(), placeId: place.id, name: place.name, time: '' };
    changeDetails(trip!.id, (x) => ({ days: x.days.map((stops, i) => (i === day ? [...stops, stop] : stops)) }));
    setAdded(day + 1);
  }

  return (
    <View style={s.page}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {place.photo ? <Image source={place.photo} style={local.hero} accessible={false} /> : <Scene name={sceneFor(place)} shape="wide" width="100%" height={360} />}
        <View style={local.sheet}>
          <View style={[s.column, local.content, { paddingBottom: bottom + space.xxl }]}>
            <View style={local.island}><Scene name={sceneFor(place)} width={148} height={128} /></View>
            <View style={local.words}>
              <Text accessibilityRole="header" style={[type.hero, local.centre]}>{place.name}</Text>
              <Text style={[type.label, local.centre, { color: tones.sky.deep }]}>{`${place.area} · ${t.places.kind[place.kind]}`}</Text>
              <Text style={[type.body, local.centre]}>{place.about}</Text>
            </View>
            <Rise style={local.tiles}>
              <Card tone="sky" style={local.map}>
                <Text style={type.label}>{t.place.where}</Text>
                <View style={local.centred}><Island places={[place]} height={158} /></View>
              </Card>
              <View style={local.side}>
                <Card tone="sun" style={s.fill}>
                  <Text style={type.label}>{t.place.best}</Text>
                  {months.length ? (
                    <View accessible accessibilityLabel={place.best} style={local.months}>
                      {t.dates.months.map((m, i) => {
                        const on = months.includes(i);
                        return <View key={m} style={[local.month, on && local.monthOn]}><Text allowFontScaling={false} style={[local.monthText, on && s.onDark]}>{m[0]}</Text></View>;
                      })}
                    </View>
                  ) : <Text style={type.small}>{t.place.anyTime}</Text>}
                </Card>
                {place.room ? (
                  <Card tone="coral">
                    <Text style={type.label}>{t.place.rooms}</Text>
                    <Text style={type.money}>{`${lkr(place.room[0])} – ${lkr(place.room[1]).replace('LKR ', '')}`}</Text>
                    <Text style={[type.small, { color: tones.coral.deep }]}>{t.places.sample}</Text>
                  </Card>
                ) : null}
              </View>
            </Rise>
            <Button icon="google-maps" label={t.places.maps} onPress={() => openPlace(place.id)} />

            <Card tone="lilac">
              <Text accessibilityRole="header" style={type.title}>{t.place.toTrip}</Text>
              {tripId || !trips?.length ? null : (
                <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.place.toTrip}>
                  {trips.map((x) => <Chip key={x.id} label={x.name} on={x.id === chosen} onPress={() => { smooth(); setChosen(x.id); setAdded(null); }} />)}
                </View>
              )}
              {trip ? (
                <>
                  <Text style={type.body}>{trip.days.length > 1 ? t.places.whichDay : trip.name}</Text>
                  <View style={s.wrap}>
                    {trip.days.map((_, i) => <Button key={i} kind="white" icon="plus" label={t.places.addTo(i + 1)} onPress={() => addTo(i)} />)}
                  </View>
                  {added ? (
                    <View accessibilityLiveRegion="polite" style={local.added}>
                      <Icon name="check-circle" tint={color.good} />
                      <Text style={[type.label, { color: color.good }]}>{t.places.added(added)}</Text>
                    </View>
                  ) : null}
                </>
              ) : null}
              {tripId ? null : <Button kind="main" icon="bag-suitcase" label={t.place.newTrip} onPress={() => router.push({ pathname: '/new', params: { place: place.id } })} />}
            </Card>
          </View>
        </View>
      </ScrollView>
      <View style={[local.back, { top: top + space.s }]}><BackButton /></View>
    </View>
  );
}

const local = StyleSheet.create({
  hero: { width: '100%', height: 360 },
  sheet: { marginTop: -70, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { paddingHorizontal: space.l + 2, gap: space.l },
  island: { alignItems: 'center', marginTop: -76 },
  words: { gap: space.xs + 2 },
  centre: { textAlign: 'center' },
  centred: { alignItems: 'center' },
  tiles: { flexDirection: 'row', gap: space.m, marginTop: space.s },
  map: { flex: 1 },
  side: { flex: 1.25, gap: space.m },
  months: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  month: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.75)' },
  monthOn: { backgroundColor: color.action },
  monthText: { fontFamily: font.bold, fontSize: 13, color: color.inkSoft },
  added: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  back: { position: 'absolute', left: space.l },
});
