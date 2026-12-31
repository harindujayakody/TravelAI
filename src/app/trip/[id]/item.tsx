import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Field, goBack, Pill, s, Segments } from '@/ui';

type List = keyof typeof t.home.lists;
const lists = Object.entries(t.home.lists).map(([value, label]) => ({ value: value as List, label }));

export default function NewItem() {
  const { trip, me, change } = useTrip();
  const { list: from } = useLocalSearchParams<{ list?: List }>();
  const [list, setList] = useState<List>(from ?? 'shared');
  const [name, setName] = useState('');
  const [who, setWho] = useState('');
  const [added, setAdded] = useState('');
  const mine = list === 'mine';

  function add() {
    if (!name.trim()) return;
    change((x) => ({ items: [...x.items, { id: 'i' + Date.now(), name: name.trim(), who: mine ? me.id : who, packed: false, mine }] }));
    setAdded(name.trim());
    setName('');
  }

  return (
    <Screen object="clipboard" title={t.home.newItem} subtitle={t.home.items} action={<Button kind="main" label={t.home.addToList} disabled={!name.trim()} onPress={() => { add(); goBack(); }} />}>
      <Field label={t.home.item} icon="bag-personal-outline" note={t.home.itemNote} value={name} maxLength={80} autoFocus onChangeText={setName} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" />
      {added ? <Text accessibilityLiveRegion="polite" style={[type.value, { color: color.good }]}>{t.home.itemAdded(added)}</Text> : null}
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.home.list}</Text>
        <Segments label={t.home.list} options={lists} value={list} onChange={setList} />
      </View>
      {mine ? null : (
        <View style={s.fieldWrap}>
          <Text style={type.field}>{t.home.whoBrings}</Text>
          <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.home.whoBrings}>
            <Pill label={t.home.nobody} on={who === ''} onPress={() => setWho('')} />
            {trip.members.filter((m) => m.status !== 'no').map((m) => <Pill key={m.id} label={m.name} on={who === m.id} onPress={() => setWho(m.id)} />)}
          </View>
        </View>
      )}
    </Screen>
  );
}
