import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { inMoney, type Status } from '@/data/trips';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, Confirm, Field, goBack, s, Segments } from '@/ui';

const options = (['going', 'maybe', 'no'] as Status[]).map((value) => ({ value, label: t.home.status[value] }));

/** One traveller. Without `who` in the address it adds a new one. */
export default function PersonPage() {
  const { trip, me, change } = useTrip();
  const { addMember, editMember, removeMember } = useStore();
  const { who } = useLocalSearchParams<{ who?: string }>();
  // Kept from the first look, so the page stays whole while it closes after a removal.
  const [member] = useState(() => trip.members.find((m) => m.id === who));
  const [name, setName] = useState(member?.name ?? '');
  const [food, setFood] = useState((member && trip.food[member.id]) ?? '');
  const [status, setStatus] = useState<Status>(member?.status ?? 'maybe');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!member) {
      setBusy(true);
      if (await addMember(trip.id, name.trim())) return goBack();
      return setBusy(false);
    }
    const edit = { ...(name.trim() !== member.name && { name: name.trim() }), ...(status !== member.status && { status }) };
    if (Object.keys(edit).length) editMember(trip.id, member.id, edit);
    if (me.organiser) change((x) => ({ food: { ...x.food, [member.id]: food.trim() } }));
    goBack();
  }

  return (
    <Screen object="people" title={member ? t.home.traveller : t.home.addPerson} subtitle={trip.name} action={<Button kind="main" label={member ? t.app.save : t.home.addPerson} disabled={!name.trim() || busy} onPress={save} />}>
      {me.organiser ? <Field label={t.home.personName} icon="account-outline" note={member ? undefined : cloud ? t.home.addNameNote : t.home.startsMaybe} value={name} maxLength={60} onChangeText={setName} /> : <Text style={type.title}>{name}</Text>}
      {member ? (
        <View style={s.fieldWrap}>
          <Text style={type.field}>{t.home.attendance}</Text>
          <Segments label={t.home.attendance} options={options} value={status} onChange={setStatus} />
        </View>
      ) : null}
      {member && me.organiser ? <Field label={t.home.food} icon="silverware-fork-knife" placeholder={t.home.foodHint} value={food} maxLength={200} onChangeText={setFood} /> : null}
      {!member || member.id === me.id || !me.organiser ? null : inMoney(trip, member.id) ? <Text style={type.small}>{t.home.keepName(member.name)}</Text> : (
        <Confirm label={t.home.remove(member.name)} question={t.home.removeSure(member.name)} yes={t.home.removeYes} onYes={async () => { if (await removeMember(trip.id, member.id)) goBack(); }} />
      )}
    </Screen>
  );
}
