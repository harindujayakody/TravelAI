import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Details } from '@/data/trips';
import { FUND, parseNumber } from '@/lib/money';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Card, Field, type IconName, s, Soft } from '@/ui';

/** Adds a line to the money history, newest first. */
export const log = (x: Details, text: string) => ({ history: [{ id: 'h' + Date.now(), at: Date.now(), text }, ...x.history] });

export function useNames() {
  const { trip } = useTrip();
  return (id: string) => (id === FUND ? t.money.fund : (trip.members.find((m) => m.id === id)?.name ?? id));
}

/** A rupee field that keeps what is typed, and saves only valid whole amounts. */
export function AmountField({ label, value, icon, note, onSave }: { label: string; value: number; icon?: IconName; note?: string; onSave: (amount: number) => void }) {
  const [text, setText] = useState(value ? String(value) : '');
  const amount = text.trim() === '' ? 0 : parseNumber(text);
  const valid = Number.isSafeInteger(amount);
  // The amount can also change elsewhere, such as from the fuel calculator.
  const shown = valid && amount !== value ? String(value) : text;
  return (
    <Field
      label={label}
      icon={icon}
      note={note}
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

/** Who shares the costs only changes when the organiser confirms it, never by itself. */
export function SharingNotices() {
  const { trip, change } = useTrip();
  const out = trip.members.filter((m) => m.status === 'no' && m.sharesCosts);
  const back = trip.members.filter((m) => !m.sharesCosts && !m.former && m.status !== 'no');
  if (!out.length && !back.length) return null;
  return (
    <View style={s.list}>
      {out.map((m) => (
        <Card key={m.id}>
          <Text style={type.label}>{t.money.dropout(m.name)}</Text>
          <Soft label={t.money.dropoutAction(m.name)} onPress={() => change((x) => ({ noShare: [...x.noShare, m.id] }))} />
        </Card>
      ))}
      {back.map((m) => (
        <Card key={m.id}>
          <Text style={type.label}>{t.money.backIn(m.name)}</Text>
          <Soft label={t.money.backInAction(m.name)} onPress={() => change((x) => ({ noShare: x.noShare.filter((id) => id !== m.id) }))} />
        </Card>
      ))}
    </View>
  );
}
