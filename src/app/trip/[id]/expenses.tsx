import { router } from 'expo-router';
import { View } from 'react-native';
import { FUND, lkr, sum } from '@/lib/money';
import { Screen } from '@/menu';
import { useNames } from '@/money-parts';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Badge, Button, Empty, Panel, Row, s } from '@/ui';

export default function Expenses() {
  const { trip } = useTrip();
  const name = useNames();
  return (
    <Screen phoneOnly object="coins" title={t.money.expenses} subtitle={trip.name} action={<Button kind="main" label={t.money.add} onPress={() => router.push(`/trip/${trip.id}/expense`)} />}>
      <Panel label={t.app.total} amount={sum(trip.expenses.map((e) => e.amount))} show={lkr} note={t.money.expenseCount(trip.expenses.length)} />
      {trip.expenses.length ? null : <Empty object="coins" text={t.money.noExpenses} />}
      <View style={s.list}>
        {trip.expenses.map((e) => (
          <Row
            key={e.id}
            front={e.paidBy === FUND ? <Badge icon="wallet-outline" /> : undefined}
            name={name(e.paidBy)}
            label={e.title}
            detail={t.money.paidBy(e.paidBy === FUND ? t.money.theFund : name(e.paidBy), e.sharedBy.length)}
            value={lkr(e.amount)}
            onPress={() => router.push({ pathname: '/trip/[id]/expense', params: { id: trip.id, expense: e.id } })}
          />
        ))}
      </View>
    </Screen>
  );
}
