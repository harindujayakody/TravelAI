import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Category, Details, Member } from '@/data/trips';
import { balances, type Expense, FUND, lkr, parseNumber, settle, sum } from '@/lib/money';
import { Screen } from '@/menu';
import { Count, Rise, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, radius, space, type Tone, tones, type } from '@/theme';
import { Avatar, Badge, Bar, Button, Card, Chip, Confirm, Empty, Field, Icon, type IconName, Line, s, Section, Segments } from '@/ui';

/** Adds a line to the money history, newest first. */
const log = (x: Details, text: string) => ({ history: [{ id: 'h' + Date.now(), at: Date.now(), text }, ...x.history] });

type Tab = keyof typeof t.money.tabs;
const tabs = Object.entries(t.money.tabs).map(([value, label]) => ({ value: value as Tab, label }));

export default function Money() {
  const { trip } = useTrip();
  const [tab, setTab] = useState<Tab>('collect');
  const collected = sum(Object.values(trip.collected));
  const spent = sum(trip.expenses.filter((e) => e.paidBy === FUND).map((e) => e.amount));

  const due = trip.due * trip.members.filter((m) => m.sharesCosts).length;

  return (
    <Screen
      phoneOnly
      tone="leaf"
      buddy="purse"
      title={t.money.title}
      subtitle={t.money.subtitle}
      band={
        <View style={local.fund}>
          <Text style={[type.label, { color: color.onDarkSoft }]}>{t.money.left}</Text>
          <Count value={collected - spent} show={lkr} style={[type.hero, s.onDark, local.big]} />
          {due ? (
            <>
              <Bar tone="leaf" track="#3B3163" part={collected / due} light />
              <Text style={[type.small, { color: color.onDarkSoft }]}>{t.money.of(Math.round((collected / due) * 100))}</Text>
            </>
          ) : null}
          <View style={local.flows}>
            <Flow icon="arrow-down-bold" tone="leaf" label={t.money.collected} amount={collected} />
            <Flow icon="arrow-up-bold" tone="coral" label={t.money.spent} amount={spent} />
          </View>
        </View>
      }
    >
      <Segments label={t.money.title} options={tabs} value={tab} onChange={setTab} />
      <Rise key={tab} style={{ gap: space.l }}>{tab === 'budget' ? <Budget /> : tab === 'collect' ? <Collect /> : tab === 'expenses' ? <Expenses /> : <Settle />}</Rise>
      {tab === 'collect' || tab === 'expenses' ? <History /> : null}
    </Screen>
  );
}

function Flow({ icon, tone, label, amount }: { icon: IconName; tone: Tone; label: string; amount: number }) {
  return (
    <View style={local.flow}>
      <Badge icon={icon} tone={tone} size={36} />
      <View style={s.fill}>
        <Text style={[type.small, { color: color.onDarkSoft }]}>{label}</Text>
        <Text style={[type.money, s.onDark]}>{lkr(amount)}</Text>
      </View>
    </View>
  );
}

const looks: Record<Category, { icon: IconName; tone: Tone }> = {
  transport: { icon: 'bus', tone: 'sky' },
  stay: { icon: 'bed', tone: 'lilac' },
  food: { icon: 'silverware-fork-knife', tone: 'coral' },
  tickets: { icon: 'ticket-confirmation', tone: 'sun' },
};

/** A rupee field that keeps what is typed, and saves only valid whole amounts. */
function AmountField({ label, value, icon, onSave }: { label: string; value: number; icon?: IconName; onSave: (amount: number) => void }) {
  const [text, setText] = useState(value ? String(value) : '');
  const amount = text.trim() === '' ? 0 : parseNumber(text);
  const valid = Number.isSafeInteger(amount);
  // The amount can also change elsewhere, such as from the fuel calculator.
  const shown = valid && amount !== value ? String(value) : text;
  return (
    <Field
      label={label}
      icon={icon}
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
      <Card tone="leaf">
        <Line label={t.app.total} value={lkr(total)} />
        {total ? (
          <View style={local.parts}>
            {(Object.keys(trip.budget) as Category[]).map((c) => (trip.budget[c] ? <View key={c} style={{ flex: trip.budget[c], backgroundColor: tones[looks[c].tone].mid }} /> : null))}
          </View>
        ) : null}
        <Line strong label={t.app.perPerson} value={lkr(people ? Math.ceil(total / people) : 0)} />
        <Text style={[type.small, { color: tones.leaf.deep }]}>{t.money.budgetNote(people)}</Text>
      </Card>
      {(Object.keys(trip.budget) as Category[]).map((c) => (
        <View key={c} style={local.category}>
          <Badge {...looks[c]} size={56} />
          <View style={s.fill}><AmountField label={t.money.category[c]} value={trip.budget[c]} onSave={(amount) => change((x) => ({ budget: { ...x.budget, [c]: amount } }))} /></View>
        </View>
      ))}
      <DropoutNotice />
      {trip.members
        .filter((m) => !m.sharesCosts && !m.former && m.status !== 'no')
        .map((m) => (
          <Card key={m.id}>
            <Text style={type.body}>{t.money.backIn(m.name)}</Text>
            <Button kind="white" label={t.money.backInAction(m.name)} onPress={() => change((x) => ({ noShare: x.noShare.filter((id) => id !== m.id) }))} />
          </Card>
        ))}
    </>
  );
}

function History() {
  const { trip } = useTrip();
  const [open, setOpen] = useState(false);
  if (!trip.history.length) return null;
  return (
    <>
      <Button kind="text" icon="history" label={open ? t.money.hideHistory : t.money.showHistory} onPress={() => { smooth(); setOpen(!open); }} />
      {open ? (
        <View accessibilityLabel={t.money.history} style={s.list}>
          {trip.history.map((h, i) => (
            <View key={h.id + i} style={s.row}>
              <Icon name="history" tint={color.inkSoft} />
              <View style={s.fill}>
                <Text style={type.body}>{h.text}</Text>
                <Text style={type.small}>{new Date(h.at).toLocaleString()}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

function DropoutNotice() {
  const { trip, change } = useTrip();
  // Shares only change when the organiser confirms, never automatically.
  return trip.members
    .filter((m) => m.status === 'no' && m.sharesCosts)
    .map((m) => (
      <Card key={m.id} tone="coral">
        <Text style={type.body}>{t.money.dropout(m.name)}</Text>
        <Button kind="white" label={t.money.dropoutAction(m.name)} onPress={() => change((x) => ({ noShare: [...x.noShare, m.id] }))} />
      </Card>
    ));
}

function Collect() {
  const { trip, change } = useTrip();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <DropoutNotice />
      <AmountField icon="account-cash-outline" label={t.money.due} value={trip.due} onSave={(due) => change(() => ({ due }))} />
      <Section title={t.money.people}>
      <View style={s.list}>
        {trip.members
          .filter((m) => m.sharesCosts || trip.collected[m.id])
          .map((m) => (
            <CollectRow
              key={m.id}
              member={m}
              paid={trip.collected[m.id] ?? 0}
              due={trip.due}
              open={open === m.id}
              onToggle={() => { smooth(); setOpen(open === m.id ? null : m.id); }}
              onSave={(amount) => {
                const before = trip.collected[m.id] ?? 0;
                if (amount !== before) change((x) => ({ collected: { ...x.collected, [m.id]: amount }, ...log(x, t.money.log.received(m.name, lkr(before), lkr(amount))) }));
                setOpen(null);
              }}
            />
          ))}
      </View>
      </Section>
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
    <View style={s.list}>
      <View style={[s.row, done && { backgroundColor: tones.leaf.bg }]}>
        <View>
          <Avatar name={member.name} size={48} />
          {done ? <View style={local.paid}><Icon name="check-bold" size={14} tint={color.onDark} /></View> : null}
        </View>
        <View style={[s.fill, { gap: 3 }]}>
          <Text style={type.label}>{member.name}</Text>
          {!done && due ? <Bar tone="coral" part={paid / due} /> : null}
          <Text style={[type.small, { color: done ? color.good : color.warn }]}>
            {done ? `${t.money.paid} ${lkr(paid)}` : paid ? t.money.part(lkr(paid), lkr(due)) : t.money.notPaid}
          </Text>
        </View>
        <Button
          kind="white"
          label={open ? t.app.cancel : t.money.update}
          onPress={() => {
            setText(String(due));
            setError(undefined);
            onToggle();
          }}
        />
      </View>
      {open ? (
        <Card tone="leaf">
          <Field label={t.money.received(member.name)} icon="cash" value={text} error={error} keyboardType="number-pad" onChangeText={setText} />
          <Button kind="main" label={t.app.save} onPress={save} />
        </Card>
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
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <>
      {adding ? <ExpenseForm onDone={() => { smooth(); setAdding(false); }} /> : <Button kind="main" icon="plus" label={t.money.add} onPress={() => { smooth(); setAdding(true); }} />}
      {trip.expenses.length === 0 && !adding ? <Empty buddy="coin" tone="sun" text={t.money.noExpenses} /> : null}
      <View style={s.list}>
        {trip.expenses.map((e) => editing === e.id ? <ExpenseForm key={e.id} expense={e} onDone={() => { smooth(); setEditing(null); }} /> : (
          <View key={e.id} style={s.row}>
            {e.paidBy === FUND ? <Badge icon="wallet" tone="leaf" size={48} /> : <Avatar name={name(e.paidBy)} size={48} />}
            <View style={s.fill}>
              <Text style={type.label}>{e.title}</Text>
              <Text style={type.small}>{t.money.paidBy(name(e.paidBy), e.sharedBy.length)}</Text>
            </View>
            <Text style={type.money}>{lkr(e.amount)}</Text>
            <Button kind="white" icon="pencil" hint={t.money.edit(e.title)} onPress={() => { smooth(); setEditing(e.id); }} />
          </View>
        ))}
      </View>
    </>
  );
}

function ExpenseForm({ expense, onDone }: { expense?: Expense; onDone: () => void }) {
  const { trip, change } = useTrip();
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

  function save() {
    setTried(true);
    if (errors.title || errors.amount || errors.people) return;
    const next = { id: expense?.id ?? 'e' + Date.now(), title: title.trim(), amount: value, paidBy, sharedBy };
    change((x) =>
      expense
        ? { expenses: x.expenses.map((e) => (e.id === next.id ? next : e)), ...log(x, t.money.log.edited(next.title, lkr(expense.amount), lkr(value))) }
        : { expenses: [next, ...x.expenses], ...log(x, t.money.log.added(next.title, lkr(value))) },
    );
    onDone();
  }

  async function remove({ id, title: name, amount: was }: Expense) {
    change((x) => ({ expenses: x.expenses.filter((e) => e.id !== id), ...log(x, t.money.log.deleted(name, lkr(was))) }));
  }

  return (
    <Card>
      <Field icon="receipt-text-outline" label={t.money.what} placeholder={t.money.whatHint} value={title} onChangeText={setTitle} error={tried ? errors.title : undefined} />
      <Field icon="cash" label={t.money.amount} value={amount} onChangeText={setAmount} keyboardType="number-pad" error={tried ? errors.amount : undefined} />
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
      <Button kind="main" label={expense ? t.money.saveEdit : t.money.add} onPress={save} />
      {expense ? <Confirm label={t.money.remove} question={t.money.removeSure(expense.title)} yes={t.money.remove} onYes={() => remove(expense)} /> : null}
      <Button kind="white" label={t.app.cancel} onPress={onDone} />
    </Card>
  );
}

function Settle() {
  const { trip } = useTrip();
  const name = useNames();
  const transfers = settle(balances(trip.collected, trip.expenses));
  if (transfers.length === 0) return <Empty buddy="heart" tone="leaf" text={t.money.even} />;
  return (
    <>
      <Text style={type.body}>{t.money.settleNote}</Text>
      <View style={{ gap: space.m }}>
        {transfers.map((x) => (
          <View key={x.from + x.to} accessible accessibilityLabel={`${t.money.pays(name(x.from), name(x.to))} ${lkr(x.amount)}`} style={local.transfer}>
            <Side id={x.from} name={name(x.from)} />
            <View style={local.middle}>
              <Text style={type.money}>{lkr(x.amount)}</Text>
              <View style={local.arrow}><View style={local.dash} /><Icon name="arrow-right-circle" size={26} tint={color.action} /></View>
            </View>
            <Side id={x.to} name={name(x.to)} />
          </View>
        ))}
      </View>
    </>
  );
}

function Side({ id, name }: { id: string; name: string }) {
  return (
    <View style={local.side}>
      {id === FUND ? <Badge icon="wallet" tone="leaf" size={52} /> : <Avatar name={name} size={52} />}
      <Text numberOfLines={1} style={type.small}>{name}</Text>
    </View>
  );
}

const local = StyleSheet.create({
  fund: { gap: space.s, padding: space.xl - 4, borderRadius: radius.card, backgroundColor: color.night },
  big: { fontSize: 38, lineHeight: 46 },
  flows: { flexDirection: 'row', gap: space.m, marginTop: space.xs },
  flow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s },
  parts: { height: 18, flexDirection: 'row', gap: 3, borderRadius: 9, overflow: 'hidden' },
  category: { flexDirection: 'row', alignItems: 'flex-end', gap: space.m },
  paid: { position: 'absolute', right: -4, bottom: -4, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.page, backgroundColor: color.good },
  transfer: { flexDirection: 'row', alignItems: 'center', padding: space.l, borderRadius: radius.card, backgroundColor: tones.lilac.bg },
  side: { width: 78, alignItems: 'center', gap: space.xs },
  middle: { flex: 1, alignItems: 'center', gap: 2 },
  arrow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center' },
  dash: { flex: 1, borderTopWidth: 2, borderStyle: 'dashed', borderColor: tones.lilac.mid },
});
