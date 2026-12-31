import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { FUND, lkr, parseNumber, split } from '@/lib/money';
import { Screen } from '@/menu';
import { log } from '@/money-parts';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Confirm, Field, goBack, Pill, s } from '@/ui';

/** Without an `expense` in the address it adds a new one. */
export default function ExpensePage() {
  const { trip, change } = useTrip();
  const { expense: id } = useLocalSearchParams<{ expense?: string }>();
  // Kept from the first look, so the page stays whole while it closes after a delete.
  const [expense] = useState(() => trip.expenses.find((e) => e.id === id));
  const [title, setTitle] = useState(expense?.title ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? FUND);
  const [sharedBy, setSharedBy] = useState(expense?.sharedBy ?? trip.members.filter((m) => m.sharesCosts).map((m) => m.id));
  const [tried, setTried] = useState(false);

  const value = parseNumber(amount);
  const errors = {
    title: title.trim() ? undefined : t.money.needWhat,
    amount: Number.isSafeInteger(value) && value > 0 ? undefined : t.money.badAmount,
    people: sharedBy.length ? undefined : t.money.needPeople,
  };
  const shares = errors.amount || errors.people ? [] : Object.values(split(value, sharedBy));

  function save() {
    setTried(true);
    if (errors.title || errors.amount || errors.people) return;
    const next = { id: expense?.id ?? 'e' + Date.now(), title: title.trim(), amount: value, paidBy, sharedBy };
    change((x) =>
      expense
        ? { expenses: x.expenses.map((e) => (e.id === next.id ? next : e)), ...log(x, t.money.log.edited(next.title, lkr(expense.amount), lkr(value))) }
        : { expenses: [next, ...x.expenses], ...log(x, t.money.log.added(next.title, lkr(value))) },
    );
    if (expense) goBack();
    else router.dismissTo(`/trip/${trip.id}/money`);
  }

  return (
    <Screen object="coins" title={expense ? t.money.expense : t.money.add} subtitle={t.money.expenseSub} action={<Button kind="main" label={expense ? t.money.saveEdit : t.money.add} onPress={save} />}>
      <Field icon="receipt-text-outline" label={t.money.what} placeholder={t.money.whatHint} value={title} maxLength={80} onChangeText={setTitle} error={tried ? errors.title : undefined} />
      <Field icon="cash" label={t.money.amount} placeholder="0" value={amount} onChangeText={setAmount} keyboardType="number-pad" error={tried ? errors.amount : undefined} />
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.money.whoPaid}</Text>
        <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.money.whoPaid}>
          <Pill label={t.money.fund} on={paidBy === FUND} onPress={() => setPaidBy(FUND)} />
          {trip.members.map((m) => <Pill key={m.id} label={m.name} on={paidBy === m.id} onPress={() => setPaidBy(m.id)} />)}
        </View>
      </View>
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.money.sharedBy}</Text>
        <View style={s.wrap}>
          {trip.members.map((m) => (
            <Pill key={m.id} role="checkbox" label={m.name} on={sharedBy.includes(m.id)} onPress={() => setSharedBy((all) => (all.includes(m.id) ? all.filter((x) => x !== m.id) : [...all, m.id]))} />
          ))}
        </View>
        {tried && errors.people ? <Text accessibilityRole="alert" style={[type.small, { color: color.warn }]}>{errors.people}</Text> : null}
        {shares.length ? <Text accessibilityLiveRegion="polite" style={type.small}>{shares[0] === shares.at(-1) ? t.money.each(lkr(shares[0])) : t.money.about(lkr(shares.at(-1)!), lkr(shares[0]))}</Text> : null}
      </View>
      {expense ? (
        <Confirm label={t.money.remove} question={t.money.removeSure(expense.title)} yes={t.money.remove} onYes={async () => {
          goBack();
          change((x) => ({ expenses: x.expenses.filter((e) => e.id !== expense.id), ...log(x, t.money.log.deleted(expense.title, lkr(expense.amount))) }));
        }} />
      ) : null}
    </Screen>
  );
}
