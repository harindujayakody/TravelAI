import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { lkr, parseNumber } from '@/lib/money';
import { Screen } from '@/menu';
import { log } from '@/money-parts';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, Field, goBack } from '@/ui';

export default function Collect() {
  const { trip, change } = useTrip();
  const { who = '' } = useLocalSearchParams<{ who?: string }>();
  const member = trip.members.find((m) => m.id === who);
  const before = trip.collected[who] ?? 0;
  const [text, setText] = useState(String(before || trip.due || ''));
  const [error, setError] = useState<string>();
  if (!member) return <Screen object="wallet" title={t.money.collection}><Text style={type.body}>{t.money.goneRecord}</Text></Screen>;

  function save() {
    const amount = parseNumber(text);
    if (!Number.isSafeInteger(amount)) return setError(t.money.badAmount);
    if (amount !== before) change((x) => ({ collected: { ...x.collected, [who]: amount }, ...log(x, t.money.log.received(member!.name, lkr(before), lkr(amount))) }));
    goBack();
  }

  return (
    <Screen object="wallet" title={t.money.collection} subtitle={member.name} action={<Button kind="main" label={t.money.saveRecord} onPress={save} />}>
      <Field label={t.money.received(member.name)} icon="cash" value={text} error={error} note={trip.due ? t.money.dueNote(lkr(before), lkr(trip.due)) : undefined} keyboardType="number-pad" onChangeText={(next) => { setText(next); setError(undefined); }} />
      <Text style={type.small}>{t.money.totalNote}</Text>
    </Screen>
  );
}
