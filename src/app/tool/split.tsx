import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { lkr, parseNumber, split } from '@/lib/money';
import { Screen } from '@/menu';
import { Count, Pop, Rise } from '@/motion';
import { t } from '@/strings';
import { color, radius, space, tones, type } from '@/theme';
import { Buddy } from '@/art';
import { Field, Line, s, Segments, Stepper } from '@/ui';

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

  return (
    <Screen tone="sun" buddy="coin" title={t.split.title} subtitle={t.split.subtitle}>
      <Rise><Field label={t.split.amount} icon="receipt-text-outline" placeholder="0" value={bill} error={bill && !ok ? t.money.badAmount : undefined} onChangeText={setBill} keyboardType="number-pad" /></Rise>
      <Stepper label={t.split.people} value={people} min={2} max={50} onChange={setPeople} />
      <View style={{ gap: space.s }}>
        <Text style={type.label}>{t.split.extra}</Text>
        <Segments label={t.split.extra} options={extras.map((value) => ({ value, label: value === '0' ? t.split.none : `${value}%` }))} value={extra} onChange={setExtra} />
      </View>
      <View style={local.result} accessibilityLiveRegion="polite">
        <Pop on={String(people)}><Buddy name="coin" size={92} /></Pop>
        {ok ? (
          <>
            <Text style={[type.label, { color: tones.sun.deep }]}>{t.split.each}</Text>
            <Count value={shares[0]} show={lkr} style={[type.hero, local.big]} />
            {more < people ? <Text style={type.body}>{`${t.split.some(more, lkr(shares[0]))}, ${t.split.some(people - more, lkr(shares[people - 1]))}`}</Text> : null}
            {extra === '0' ? null : <View style={local.wide}><Line label={t.split.total} value={lkr(total)} /></View>}
          </>
        ) : <Text style={[type.label, s.shrink]}>{t.split.fill}</Text>}
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  result: { alignItems: 'center', gap: space.xs, padding: space.xl, borderRadius: radius.card, backgroundColor: tones.sun.bg },
  big: { fontSize: 40, lineHeight: 48, color: color.ink },
  wide: { alignSelf: 'stretch' },
});
