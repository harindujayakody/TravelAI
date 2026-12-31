import { useState } from 'react';
import { Linking, Text } from 'react-native';
import { Screen } from '@/menu';
import { smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Card, Empty, Field } from '@/ui';

export default function EmergencyPage() {
  const { trip, me, change } = useTrip();
  const { name, phone } = trip.emergency;
  const [form, setForm] = useState<{ name: string; phone: string; error?: string } | null>(null);

  function save() {
    if (!form) return;
    const number = form.phone.trim();
    if (number && !/^\+?[\d\s-]{3,}$/.test(number)) return setForm({ ...form, error: t.home.badPhone });
    change(() => ({ emergency: { name: form.name.trim(), phone: number } }));
    setForm(null);
  }
  const edit = () => { smooth(); setForm({ name, phone }); };

  return (
    <Screen phoneOnly object="kit" title={t.home.emergency} subtitle={t.home.oneContact}>
      {form ? (
        <>
          <Field label={t.home.contactName} icon="account-outline" value={form.name} maxLength={60} onChangeText={(next) => setForm({ ...form, name: next })} />
          <Field label={t.home.phone} icon="phone-outline" value={form.phone} maxLength={20} error={form.error} keyboardType="phone-pad" onChangeText={(next) => setForm({ ...form, phone: next, error: undefined })} />
          <Button kind="main" label={t.app.save} onPress={save} />
          <Button label={t.app.cancel} onPress={() => { smooth(); setForm(null); }} />
        </>
      ) : phone ? (
        <>
          <Card style={{ gap: 4 }}>
            <Text style={type.field}>{t.home.contact}</Text>
            {name ? <Text style={type.title}>{name}</Text> : null}
            <Text selectable style={[type.label, { color: color.inkSoft }]}>{phone}</Text>
          </Card>
          <Button kind="main" icon="phone" label={t.home.call(name || phone)} onPress={() => Linking.openURL('tel:' + phone.replace(/[^\d+]/g, '')).catch(() => {})} />
          {me.organiser ? <Button label={t.home.editContact} onPress={edit} /> : null}
        </>
      ) : (
        <>
          <Empty object="kit" text={t.home.noEmergency} />
          {me.organiser ? <Button kind="main" label={t.home.emergencyNone} onPress={edit} /> : null}
        </>
      )}
    </Screen>
  );
}
