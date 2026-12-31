import { useState } from 'react';
import { Text, View } from 'react-native';
import { lkr, parseNumber, split } from '@/lib/money';
import { Screen } from '@/menu';
import { t } from '@/strings';
import { type } from '@/theme';
import { Field, Panel, s, Segments, Stepper } from '@/ui';

const extras = ['0', '5', '10', '15'] as const;

export default function SplitTool() {
  const [bill, setBill] = useState('');
  const [people, setPeople] = useState(4);
  const [extra, setExtra] = useState<(typeof extras)[number]>('0');
  const amount = parseNumber(bill);
  const ok = Number.isSafeInteger(amount) && amount > 0;
  const total = ok ? Math.round(amount * (1 + Number(extra) / 100)) : 0;
  const shares = Object.values(split(total, Array.from({ length: people }, (_, i) => String(i))));
  const more = shares.filter((x) => x === shares[0]).length;
  const notes = [
    more < people ? `${t.split.some(more, lkr(shares[0]))}, ${t.split.some(people - more, lkr(shares[people - 1]))}.` : '',
    extra === '0' ? '' : t.split.total(lkr(total)),
  ].filter(Boolean).join(' ');

  return (
    <Screen object="calculator" title={t.split.title} subtitle={t.split.subtitle}>
      <Field label={t.split.amount} icon="receipt-text-outline" placeholder="0" value={bill} error={bill && !ok ? t.money.badAmount : undefined} onChangeText={setBill} keyboardType="number-pad" />
      <Stepper label={t.split.people} value={people} min={2} max={50} onChange={setPeople} />
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.split.extra}</Text>
        <Segments label={t.split.extra} options={extras.map((value) => ({ value, label: value === '0' ? t.split.none : `${value}%` }))} value={extra} onChange={setExtra} />
      </View>
      {ok ? <Panel label={t.split.each} amount={shares[0]} show={lkr} note={notes || undefined} /> : <Panel label={t.split.fill} />}
    </Screen>
  );
}
