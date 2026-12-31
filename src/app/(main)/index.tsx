import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Guide } from '@/art';
import { Idea, NextTrip, PlaceCarousel } from '@/cards';
import type { Kind } from '@/data/places';
import { HomeScene } from '@/home-scene';
import { countdown, dayPart, formatDates, nextTrip } from '@/lib/dates';
import { MenuButton } from '@/menu';
import { Bob, Rise } from '@/motion';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { BAR } from '@/tab-bar';
import { color, radius, space, tones, type } from '@/theme';
import { ToolTiles } from '@/tool-tiles';
import { Button, Chip, Problem, RoundButton, s, Section, useReload } from '@/ui';

const kinds: { value: Kind | 'all'; icon: 'star' | 'image-filter-hdr' | 'beach' | 'elephant' | 'castle' }[] = [
  { value: 'all', icon: 'star' },
  { value: 'beach', icon: 'beach' },
  { value: 'nature', icon: 'image-filter-hdr' },
  { value: 'wildlife', icon: 'elephant' },
  { value: 'history', icon: 'castle' },
];

export default function Home() {
  const { trips } = useStore();
  const name = useMyName();
  const reload = useReload();
  const focused = useIsFocused();
  const { top, bottom } = useSafeAreaInsets();
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const part = dayPart(new Date().getHours());
  const night = part === 'night';
  const next = nextTrip(trips ?? []);
  const when = next && (countdown(next.dates) || formatDates(next.dates));
  const hello = t.greet[part];

  return (
    <View style={s.page}>
      {focused ? <StatusBar style={night ? 'light' : 'dark'} /> : null}
      <ScrollView refreshControl={reload} showsVerticalScrollIndicator={false}>
        <HomeScene part={part}>
          <View style={[local.top, { paddingTop: top + space.s }]}>
            <MenuButton />
            <RoundButton icon="cog-outline" label={t.settings.title} onPress={() => router.push('/settings')} />
          </View>
          <View style={local.hello}>
            <Text accessibilityRole="header" numberOfLines={2} style={[type.hero, night && s.onDark]}>{name ? t.greet.named(hello, name) : hello}</Text>
            <Text numberOfLines={2} style={[type.label, night && s.onDark]}>{next && when ? t.greet.next(next.name, when) : t.greet.none}</Text>
          </View>
        </HomeScene>
        <View style={local.sheet}>
          <View style={[s.column, local.content, { paddingBottom: BAR + bottom + space.l }]}>
            <Problem />
            {next ? (
              <Rise><Section title={t.front.next} action={{ label: t.front.all, onPress: () => router.navigate('/trips') }}><NextTrip trip={next} /></Section></Rise>
            ) : trips ? (
              <Rise style={local.first}>
                <View style={local.firstTop}>
                  <View style={s.fill}>
                    <Text style={type.headline}>{t.front.firstTitle}</Text>
                    <Text style={type.body}>{t.front.firstText}</Text>
                  </View>
                  <Bob><Guide size={112} /></Bob>
                </View>
                <Button kind="main" icon="plus" label={t.trips.create} onPress={() => router.push('/new')} />
              </Rise>
            ) : <Text style={type.body}>{t.trips.loading}</Text>}
            <Rise order={1}>
              <Section title={t.front.tools} action={{ label: t.front.all, onPress: () => router.navigate('/tools') }}>
                <ToolTiles />
              </Section>
            </Rise>
            <Rise order={2}>
              <Section title={t.front.popular} action={{ label: t.front.all, onPress: () => router.navigate('/explore') }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={local.chips} contentContainerStyle={local.chipRow} accessibilityRole="radiogroup" accessibilityLabel={t.places.byKind}>
                  {kinds.map((k) => <Chip key={k.value} icon={k.icon} label={t.places.kind[k.value]} on={kind === k.value} onPress={() => setKind(k.value)} />)}
                </ScrollView>
                <PlaceCarousel kind={kind} />
              </Section>
            </Rise>
            <Idea />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.l },
  hello: { paddingHorizontal: space.xl - 4, paddingTop: space.l, gap: 2, maxWidth: 420 },
  sheet: { marginTop: -32, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l + 2, paddingTop: space.m, gap: space.xl },
  first: { gap: space.l, marginTop: space.m, padding: space.l + 2, borderRadius: radius.card + 4, backgroundColor: tones.lilac.bg },
  firstTop: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  chips: { marginHorizontal: -(space.l + 2), flexGrow: 0 },
  chipRow: { gap: space.s, paddingHorizontal: space.l + 2 },
});
