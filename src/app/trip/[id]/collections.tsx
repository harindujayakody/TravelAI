import { router } from 'expo-router';
import { View } from 'react-native';
import { FUND, lkr, sum } from '@/lib/money';
import { Screen } from '@/menu';
import { AmountField, SharingNotices } from '@/money-parts';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color } from '@/theme';
import { Bar, Panel, Row, s, Section } from '@/ui';

export default function Collections() {
  const { trip, change } = useTrip();
  const collected = sum(Object.values(trip.collected));
  const fromFund = sum(trip.expenses.filter((e) => e.paidBy === FUND).map((e) => e.amount));
  const due = trip.due * trip.members.filter((m) => m.sharesCosts).length;
  const left = collected - fromFund;
  return (
    <Screen phoneOnly object="wallet" title={t.money.collections} subtitle={trip.name}>
      <Panel label={t.money.collected} amount={collected} show={lkr} note={left < 0 ? t.money.fundShort(lkr(-left)) : t.money.fundLeft(lkr(left))} />
      <AmountField icon="account-cash-outline" label={t.money.due} value={trip.due} onSave={(next) => change(() => ({ due: next }))} />
      <SharingNotices />
      <Section title={due ? t.money.of(Math.round((collected / due) * 100)) : t.money.people}>
        {due ? <Bar part={collected / due} /> : null}
        <View style={s.list}>
          {trip.members.filter((m) => m.sharesCosts || trip.collected[m.id]).map((m) => {
            const paid = trip.collected[m.id] ?? 0;
            const done = paid > 0 && paid >= trip.due;
            return (
              <Row
                key={m.id}
                name={m.name}
                label={m.name}
                detail={!done && paid ? t.money.toCome(lkr(trip.due - paid)) : undefined}
                value={paid ? lkr(paid) : t.money.notPaid}
                tint={done ? color.good : paid ? color.ink : color.warn}
                onPress={() => router.push({ pathname: '/trip/[id]/collect', params: { id: trip.id, who: m.id } })}
              />
            );
          })}
        </View>
      </Section>
    </Screen>
  );
}
