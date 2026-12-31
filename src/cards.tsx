import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop as Shade } from 'react-native-svg';
import { type Place, placeById, withPhoto } from '@/data/places';
import { smooth, Touch } from '@/motion';
import { objectFor, Thing } from '@/objects';
import { t } from '@/strings';
import { color, radius, space, type } from '@/theme';
import { Button, Icon, s } from '@/ui';

/** Darkens the foot of a picture so white words on it can be read. */
const Fade = () => (
  <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}>
    <Defs>
      <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
        <Shade offset="0.25" stopColor={color.navy} stopOpacity="0" />
        <Shade offset="1" stopColor={color.navy} stopOpacity="0.92" />
      </LinearGradient>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#fade)" />
  </Svg>
);

/** The place's own photo. Without one it shows an object, never someone else's photo. */
export function Picture({ place, height, size = 96, children }: { place?: Place; height: number; size?: number; children?: ReactNode }) {
  return (
    <View style={[local.picture, { height }]}>
      {place?.photo ? <Image source={place.photo} resizeMode="cover" resizeMethod="resize" style={local.photo} accessible={false} /> : <View style={local.object}><Thing name={objectFor(place)} size={size} /></View>}
      {children}
    </View>
  );
}

export function PlaceCard({ place, width, height = 176 }: { place: Place; width: number; height?: number }) {
  return (
    <Touch accessibilityRole="button" accessibilityLabel={`${place.name}, ${place.area}`} onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })} style={{ width }}>
      <Picture place={place} height={height}>
        {place.photo ? <Fade /> : null}
        <View style={local.words}>
          <Text numberOfLines={3} style={[type.title, s.onDark]}>{place.name}</Text>
          <Text numberOfLines={1} style={[type.small, s.onDark]}>{place.area}</Text>
        </View>
      </Picture>
    </Touch>
  );
}

/** A trip's picture with a grid to change it. `extra` is a place that is not in the usual set. */
export function Cover({ value, extra, onChange }: { value: string; extra?: Place; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(10);
  const half = useHalf();
  const all = extra && !withPhoto.includes(extra) ? [extra, ...withPhoto] : withPhoto;
  return (
    <>
      <Touch accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open} accessibilityLabel={t.trips.changePicture} onPress={() => { smooth(); setOpen(!open); }}>
        <Picture place={placeById[value]} height={128}>
          <Fade />
          <View style={[local.words, local.change]}>
            <Text style={[type.label, s.fill, s.onDark]}>{open ? t.dates.done : t.trips.changePicture}</Text>
            <Icon name={open ? 'chevron-up' : 'chevron-down'} tint={color.onDark} />
          </View>
        </Picture>
      </Touch>
      {open ? (
        <View style={s.grid} accessibilityRole="radiogroup" accessibilityLabel={t.trips.picture}>
          {all.slice(0, count).map((p) => {
            const on = p.id === value;
            return (
              <Touch key={p.id} accessibilityRole="radio" accessibilityLabel={p.name} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(p.id)} style={{ width: half }}>
                <Picture place={p} height={104} size={64}>
                  <Fade />
                  <Text numberOfLines={1} style={[type.value, s.onDark, local.words]}>{p.name}</Text>
                  {on ? <View style={local.tick}><Icon name="check-bold" size={16} tint={color.onDark} /></View> : null}
                </Picture>
              </Touch>
            );
          })}
        </View>
      ) : null}
      {open && all.length > count ? <Button label={t.places.moreOf(all.length - count)} onPress={() => setCount(count + 10)} /> : null}
    </>
  );
}

/** Two cards a row, however wide the phone is. */
export function useHalf() {
  return Math.floor((Math.min(useWindowDimensions().width - space.l * 2, 640 - space.l * 2) - space.m) / 2);
}

const local = StyleSheet.create({
  picture: { width: '100%', borderRadius: radius.card, overflow: 'hidden', backgroundColor: color.cobalt },
  photo: { width: '100%', height: '100%' },
  object: { flex: 1, alignItems: 'center', paddingTop: space.s },
  words: { position: 'absolute', left: space.m + 2, right: space.m, bottom: space.m },
  change: { flexDirection: 'row', alignItems: 'center' },
  tick: { position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.cobalt },
});
