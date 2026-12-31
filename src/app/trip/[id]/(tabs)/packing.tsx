import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import type { Item } from '@/data/trips';
import { Screen } from '@/menu';
import { Rise, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color } from '@/theme';
import { Badge, Bar, Button, Empty, Row, s, Section, Segments, Soft } from '@/ui';

type List = keyof typeof t.home.lists;
const lists = Object.entries(t.home.lists).map(([value, label]) => ({ value: value as List, label }));

export default function Packing() {
  const { trip, me, change } = useTrip();
  const [list, setList] = useState<List>('shared');
  const [editing, setEditing] = useState(false);
  const mine = list === 'mine';
  const items = trip.items.filter((i) => i.mine === mine);
  const packed = items.filter((i) => i.packed).length;

  function detail(item: Item) {
    if (mine) return undefined;
    const person = trip.members.find((m) => m.id === item.who);
    return person ? t.home.broughtBy(person.id === me.id ? t.app.you : person.name) : t.home.nobodyYet;
  }

  return (
    <Screen phoneOnly object="backpack" title={t.home.packing} subtitle={trip.name} onBack={() => router.dismissTo('/')} action={<Button kind="main" label={t.home.addItem} onPress={() => router.push({ pathname: '/trip/[id]/item', params: { id: trip.id, list } })} />}>
      <Segments label={t.home.items} options={lists} value={list} onChange={(next) => { smooth(); setList(next); setEditing(false); }} />
      {items.length ? (
        <Section title={t.home.packed(packed, items.length)} action={{ label: editing ? t.dates.done : t.app.edit, onPress: () => { smooth(); setEditing(!editing); } }}>
          <Bar part={packed / items.length} />
        </Section>
      ) : <Empty object="clipboard" text={mine ? t.home.noMine : t.home.noItems} />}
      <View style={s.list}>
        {items.map((i, order) => (
          <Rise key={i.id} order={order}>
            {editing ? (
              <Row label={i.name} detail={detail(i)} end={<Soft danger icon="trash-can-outline" hint={t.home.deleteItem(i.name)} onPress={() => change((x) => ({ items: x.items.filter((y) => y.id !== i.id) }))} />} />
            ) : (
              <Row
                front={<Badge icon={i.packed ? 'check' : 'plus'} />}
                label={i.name}
                detail={detail(i)}
                value={i.packed ? t.home.isPacked : t.home.toPack}
                tint={i.packed ? color.good : color.inkSoft}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: i.packed }}
                aria-checked={i.packed}
                onPress={() => change((x) => ({ items: x.items.map((y) => (y.id === i.id ? { ...y, packed: !y.packed } : y)) }))}
              />
            )}
          </Rise>
        ))}
      </View>
    </Screen>
  );
}
