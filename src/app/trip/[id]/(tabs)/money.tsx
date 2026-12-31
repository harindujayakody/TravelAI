import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { balances, FUND, lkr, settle, shareOf, sum } from '@/lib/money';
import { Screen } from '@/menu';
import { SharingNotices, useNames } from '@/money-parts';
import { Count, Rise, Touch } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Icon, Panel, Row, s } from '@/ui';

export default function Money() {
  const { trip, me } = useTrip();
  const name = useNames();
  const collected = sum(Object.values(trip.collected));
  const spent = sum(trip.expenses.map((e) => e.amount));
  const budget = sum(Object.values(trip.budget));
  const transfers = settle(balances(trip.collected, trip.expenses));
  const owe = transfers.filter((x) => x.from === me.id);
  const owed = transfers.filter((x) => x.to === me.id);
  const mine = owe.length ? owe : owed;
  const paid = (trip.collected[me.id] ?? 0) + sum(trip.expenses.filter((e) => e.paidBy === me.id).map((e) => e.amount));
  const who = owe.length === 1 ? (owe[0].to === FUND ? t.money.theFund : name(owe[0].to)) : t.money.persons(owe.length);
  const open = (page: 'budget' | 'balances' | 'collections' | 'expenses' | 'history' | 'record') => () => router.push(`/trip/${trip.id}/${page}`);

  return (
    <Screen phoneOnly object="wallet" title={t.money.title} subtitle={trip.name} onBack={() => router.dismissTo('/')} action={<Button kind="main" label={t.money.addRecord} onPress={open('record')} />}>
      <Rise>
        <Panel label={owe.length ? t.money.youOwe(who) : owed.length ? t.money.owedToYou : t.money.youEven} amount={sum(mine.map((x) => x.amount))} show={lkr} note={t.money.shareNote(lkr(shareOf(me.id, trip.expenses)), lkr(paid))} />
      </Rise>
      <View style={s.pair}>
        <Total label={t.money.collected} amount={collected} onPress={open('collections')} />
        <Total label={t.money.expenses} amount={spent} onPress={open('expenses')} />
      </View>
      <SharingNotices />
      <Rise order={1} style={s.list}>
        <Row object="pig" label={t.money.budget} detail={budget ? (spent > budget ? t.money.over(lkr(spent - budget)) : t.money.remains(lkr(budget - spent))) : t.money.budgetNone} onPress={open('budget')} />
        <Row object="people" label={t.money.balances} detail={transfers.length ? t.money.openBalances(transfers.length) : t.money.evenShort} onPress={open('balances')} />
        <Row object="coins" label={t.money.history} detail={t.money.historyNote} onPress={open('history')} />
      </Rise>
    </Screen>
  );
}

function Total({ label, amount, onPress }: { label: string; amount: number; onPress: () => void }) {
  return (
    <Touch accessibilityRole="button" accessibilityLabel={`${label}, ${lkr(amount)}`} onPress={onPress} style={[s.card, local.total]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[type.small, s.fill]}>{label}</Text>
        <Icon name="chevron-right" size={18} tint={color.inkSoft} />
      </View>
      <Count value={amount} show={lkr} numberOfLines={1} adjustsFontSizeToFit style={type.title} />
    </Touch>
  );
}

const local = StyleSheet.create({ total: { flex: 1, gap: 3, padding: 14 } });
