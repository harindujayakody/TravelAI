import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Picture } from '@/cards';
import { places } from '@/data/places';
import { dayTitle } from '@/lib/dates';
import { Screen } from '@/menu';
import { objectFor } from '@/objects';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Button, Empty, Field, Row, s, Section } from '@/ui';

const PAGE = 10;
const ordered = [...places].sort((a, b) => Number(!!b.photo) - Number(!!a.photo));

export default function AddStop() {
  const { trip } = useTrip();
  const { day = '1' } = useLocalSearchParams<{ day?: string }>();
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(PAGE);
  const find = search.trim().toLowerCase();
  const found = ordered.filter((p) => `${p.name} ${p.area} ${t.places.kind[p.kind]}`.toLowerCase().includes(find));
  return (
    <Screen object="pin" title={t.tour.addStop} subtitle={[t.tour.day(Number(day)), dayTitle(trip.dates, Number(day) - 1)].filter(Boolean).join(' · ')}>
      <Row object="notepad" label={t.tour.custom} detail={t.tour.customNote} onPress={() => router.push({ pathname: '/trip/[id]/stop', params: { id: trip.id, day } })} />
      <Section title={t.tour.choose}>
        <Field label={t.places.search} icon="magnify" value={search} onChangeText={(text) => { setSearch(text); setCount(PAGE); }} returnKeyType="search" />
        {found.length ? null : <Empty object="pin" text={t.places.none} />}
        <View style={s.list}>
          {found.slice(0, count).map((p) => (
            <Row
              key={p.id}
              object={objectFor(p)}
              front={p.photo ? <View style={{ width: 52 }}><Picture place={p} height={44} /></View> : undefined}
              label={p.name}
              detail={`${p.area} · ${t.places.kind[p.kind]}`}
              onPress={() => router.push({ pathname: '/place/[id]', params: { id: p.id, trip: trip.id, day } })}
            />
          ))}
        </View>
        {found.length > count ? <Button label={t.places.moreOf(found.length - count)} onPress={() => setCount(count + PAGE)} /> : null}
      </Section>
    </Screen>
  );
}
