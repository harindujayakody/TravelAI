import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Category, Member } from '@/data/trips';
import { balances, FUND, lkr, parseNumber, settle, sum } from '@/lib/money';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Chip, Field, Icon, Line, s, Screen, Segments } from '@/ui';

type Tab = keyof typeof t.money.tabs;
const tabs = Object.entries(t.money.tabs).map(([value, label]) => ({ value: value as Tab, label }));

export default function Money() {
  const { trip } = useTrip();
  const [tab, setTab] = useState<Tab>('collect');
  const collected = sum(Object.values(trip.collected));
  const spent = sum(trip.expenses.filter((e) => e.paidBy === FUND).map((e) => e.amount));

  return (
    <Screen
      title={t.money.title}
      subtitle={trip.name}
      band={
        <>
          <Line onTeal label={t.money.collected} value={lkr(collected)} />
          <Line onTeal label={t.money.spent} value={lkr(spent)} />
          <Line onTeal strong label={t.money.left} value={lkr(collected - spent)} />
        </>
      }
    >
      <Segments label={t.money.title} options={tabs} value={tab} onChange={setTab} />
      {tab === 'budget' ? <Budget /> : tab === 'collect' ? <Collect /> : tab === 'expenses' ? <Expenses /> : <Settle />}
    </Screen>
  );
}

/** A rupee field that keeps what is typed, and saves only valid whole amounts. */
function AmountField({ label, value, onSave }: { label: string; value: number; onSave: (amount: number) => void }) {
  const [text, setText] = useState(value ? String(value) : '');
  const amount = text.trim() === '' ? 0 : parseNumber(text);
  const valid = Number.isSafeInteger(amount);
  // The amount can also change elsewhere, such as from the fuel calculator.
  const shown = valid && amount !== value ? String(value) : text;
  return (
    <Field
      label={label}
      value={shown}
      keyboardType="number-pad"
      placeholder="0"
      error={valid ? undefined : t.money.badAmount}
      onChangeText={(next) => {
        setText(next);
        const n = next.trim() === '' ? 0 : parseNumber(next);
        if (Number.isSafeInteger(n)) onSave(n);
      }}
    />
  );
}

function Budget() {
  const { trip, change } = useTrip();
  const total = sum(Object.values(trip.budget));
  const people = trip.members.filter((m) => m.sharesCosts).length;
  return (
    <>
      {(Object.keys(trip.budget) as Category[]).map((c) => (
        <AmountField key={c} label={t.money.category[c]} value={trip.budget[c]} onSave={(amount) => change((x) => ({ budget: { ...x.budget, [c]: amount } }))} />
      ))}
      <View style={s.sand}>
        <Line label={t.app.total} value={lkr(total)} />
        <Line strong label={t.app.perPerson} value={lkr(Math.ceil(total / people))} />
        <Text style={type.small}>{t.money.budgetNote(people)}</Text>
      </View>
      <DropoutNotice />
    </>
  );
}

function DropoutNotice() {
  const { trip, change } = useTrip();
  // Shares only change when the organiser confirms, never automatically.
  return trip.members
    .filter((m) => m.status === 'no' && m.sharesCosts)
    .map((m) => (
      <View key={m.id} style={[s.form, { backgroundColor: color.warnSoft }]}>
        <Text style={type.body}>{t.money.dropout(m.name)}</Text>
        <Button label={t.money.dropoutAction(m.name)} onPress={() => change((x) => ({ members: x.members.map((y) => (y.id === m.id ? { ...y, sharesCosts: false } : y)) }))} />
      </View>
    ));
}

function Collect() {
  const { trip, change } = useTrip();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <DropoutNotice />
      <AmountField label={t.money.due} value={trip.due} onSave={(due) => change(() => ({ due }))} />
      <View>
        {trip.members
          .filter((m) => m.sharesCosts || trip.collected[m.id])
          .map((m) => (
            <CollectRow
              key={m.id}
              member={m}
              paid={trip.collected[m.id] ?? 0}
              due={trip.due}
              open={open === m.id}
              onToggle={() => setOpen(open === m.id ? null : m.id)}
              onSave={(amount) => {
                change((x) => ({ collected: { ...x.collected, [m.id]: amount } }));
                setOpen(null);
              }}
            />
          ))}
      </View>
    </>
  );
}

function CollectRow({ member, paid, due, open, onToggle, onSave }: { member: Member; paid: number; due: number; open: boolean; onToggle: () => void; onSave: (amount: number) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const done = paid > 0 && paid >= due;

  function save() {
    const amount = parseNumber(text);
    if (!Number.isSafeInteger(amount)) return setError(t.money.badAmount);
    onSave(amount);
  }

  return (
    <View>
      <View style={s.row}>
        <Icon name={done ? 'check-circle' : paid ? 'circle-half-full' : 'circle-outline'} tint={done ? color.good : color.warn} />
        <View style={s.fill}>
          <Text style={type.body}>{member.name}</Text>
          <Text style={[type.small, { color: done ? color.good : color.warn }]}>
            {done ? `${t.money.paid} ${lkr(paid)}` : paid ? t.money.part(lkr(paid), lkr(due)) : t.money.notPaid}
          </Text>
        </View>
        <Button
          kind="text"
          label={open ? t.app.cancel : t.money.update}
          onPress={() => {
            setText(String(due));
            setError(undefined);
            onToggle();
          }}
        />
      </View>
      {open ? (
        <View style={s.form}>
          <Field label={t.money.received(member.name)} value={text} error={error} keyboardType="number-pad" onChangeText={setText} />
          <Button kind="main" label={t.app.save} onPress={save} />
        </View>
      ) : null}
    </View>
  );
}

function useNames() {
  const { trip } = useTrip();
  return (id: string) => (id === FUND ? t.money.fund : (trip.members.find((m) => m.id === id)?.name ?? id));
}

function Expenses() {
  const { trip } = useTrip();
  const name = useNames();
  const [adding, setAdding] = useState(false);
  return (
    <>
      {adding ? <ExpenseForm onDone={() => setAdding(false)} /> : <Button kind="main" icon="plus" label={t.money.add} onPress={() => setAdding(true)} />}
      {trip.expenses.length === 0 ? <Text style={type.body}>{t.money.noExpenses}</Text> : null}
      <View>
        {trip.expenses.map((e) => (
          <View key={e.id} style={s.row}>
            <View style={s.fill}>
              <Text style={type.body}>{e.title}</Text>
              <Text style={type.small}>{t.money.paidBy(name(e.paidBy), e.sharedBy.length)}</Text>
            </View>
            <Text style={type.money}>{lkr(e.amount)}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function ExpenseForm({ onDone }: { onDone: () => void }) {
  const { trip, change } = useTrip();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(FUND);
  const [sharedBy, setSharedBy] = useState(trip.members.filter((m) => m.sharesCosts).map((m) => m.id));
  const [tried, setTried] = useState(false);

  const value = parseNumber(amount);
  const errors = {
    title: title.trim() ? undefined : t.money.needWhat,
    amount: Number.isSafeInteger(value) && value > 0 ? undefined : t.money.badAmount,
    people: sharedBy.length ? undefined : t.money.needPeople,
  };

  function save() {
    setTried(true);
    if (errors.title || errors.amount || errors.people) return;
    change((x) => ({ expenses: [{ id: 'e' + Date.now(), title: title.trim(), amount: value, paidBy, sharedBy }, ...x.expenses] }));
    onDone();
  }

  return (
    <View style={s.form}>
      <Field label={t.money.what} placeholder={t.money.whatHint} value={title} onChangeText={setTitle} error={tried ? errors.title : undefined} />
      <Field label={t.money.amount} value={amount} onChangeText={setAmount} keyboardType="number-pad" error={tried ? errors.amount : undefined} />
      <Text style={type.label}>{t.money.whoPaid}</Text>
      <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.money.whoPaid}>
        <Chip label={t.money.fund} on={paidBy === FUND} onPress={() => setPaidBy(FUND)} />
        {trip.members.map((m) => <Chip key={m.id} label={m.name} on={paidBy === m.id} onPress={() => setPaidBy(m.id)} />)}
      </View>
      <Text style={type.label}>{t.money.sharedBy}</Text>
      <View style={s.wrap}>
        {trip.members.map((m) => (
          <Chip
            key={m.id}
            role="checkbox"
            label={m.name}
            on={sharedBy.includes(m.id)}
            onPress={() => setSharedBy((all) => (all.includes(m.id) ? all.filter((x) => x !== m.id) : [...all, m.id]))}
          />
        ))}
      </View>
      {tried && errors.people ? <Text accessibilityRole="alert" style={[type.small, { color: color.warn }]}>{errors.people}</Text> : null}
      <Button kind="main" label={t.money.add} onPress={save} />
      <Button kind="text" label={t.app.cancel} onPress={onDone} />
    </View>
  );
}

function Settle() {
  const { trip } = useTrip();
  const name = useNames();
  const transfers = settle(balances(trip.collected, trip.expenses));
  if (transfers.length === 0) return <Text style={type.body}>{t.money.even}</Text>;
  return (
    <>
      <Text style={type.body}>{t.money.settleNote}</Text>
      <View>
        {transfers.map((x) => (
          <View key={x.from + x.to} style={s.row}>
            <Text style={[type.body, s.fill]}>{t.money.pays(name(x.from), name(x.to))}</Text>
            <Text style={type.money}>{lkr(x.amount)}</Text>
          </View>
        ))}
      </View>
    </>
  );
}
