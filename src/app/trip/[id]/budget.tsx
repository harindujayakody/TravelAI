import { View } from 'react-native';
import type { Category } from '@/data/trips';
import { lkr, sum } from '@/lib/money';
import { Screen } from '@/menu';
import { AmountField } from '@/money-parts';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, space } from '@/theme';
import { Bar, type IconName, Panel, Row, s, Section } from '@/ui';

const icons: Record<Category, IconName> = { transport: 'bus', stay: 'bed-outline', food: 'silverware-fork-knife', tickets: 'ticket-confirmation-outline' };

export default function Budget() {
  const { trip, change } = useTrip();
  const total = sum(Object.values(trip.budget));
  const spent = sum(trip.expenses.map((e) => e.amount));
  const people = trip.members.filter((m) => m.sharesCosts).length;
  const left = total - spent;
  return (
    <Screen phoneOnly object="pig" title={t.money.budget} subtitle={t.money.budgetNote(people)}>
      <Panel label={t.money.tripBudget} amount={total} show={lkr} note={t.money.each(lkr(people ? Math.ceil(total / people) : 0))} />
      {total ? (
        <Section title={t.money.spentPart(Math.round((spent / total) * 100))}>
          <Bar part={spent / total} />
          <View style={s.list}>
            <Row object="coins" label={t.money.spent} detail={t.money.spentNote} value={lkr(spent)} />
            <Row object="wallet" label={left < 0 ? t.money.overLabel : t.money.remaining} detail={left < 0 ? t.money.overNote : t.money.remainingNote} value={lkr(Math.abs(left))} tint={left < 0 ? color.warn : color.good} />
          </View>
        </Section>
      ) : null}
      <Section title={t.money.plan}>
        <View style={{ gap: space.m }}>
          {(Object.keys(trip.budget) as Category[]).map((c) => <AmountField key={c} icon={icons[c]} label={t.money.category[c]} value={trip.budget[c]} onSave={(amount) => change((x) => ({ budget: { ...x.budget, [c]: amount } }))} />)}
        </View>
      </Section>
    </Screen>
  );
}
