import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { inMoney, type Member, type Status } from '@/data/trips';
import { inviteLink } from '@/lib/invite';
import { cloud, supabase } from '@/lib/supabase';
import { Screen } from '@/menu';
import { Rise, smooth } from '@/motion';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { shareText } from '@/trip-extras';
import { Avatar, Button, Card, Confirm, Field, Icon, type IconName, s, Section, Segments } from '@/ui';

const statuses: Status[] = ['going', 'maybe', 'no'];
const statusOptions = statuses.map((value) => ({ value, label: t.home.status[value] }));
const statusLook: Record<Status, { name: IconName; tint: string }> = {
  going: { name: 'check-circle', tint: color.good },
  maybe: { name: 'help-circle', tint: color.inkSoft },
  no: { name: 'close-circle', tint: color.warn },
};

export default function People() {
  const { trip, me } = useTrip();
  const [editing, setEditing] = useState<string | null>(null);
  const people = [...trip.members].sort((a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status));
  return (
    <Screen tone="lilac" buddy="people" title={t.home.people} subtitle={t.home.peopleShort(people.filter((m) => m.status === 'going').length, people.length)}>
      <View style={s.list}>
        {people.map((m, i) => (
          <Rise key={m.id} order={i}><Person member={m} open={editing === m.id} onToggle={() => { smooth(); setEditing(editing === m.id ? null : m.id); }} /></Rise>
        ))}
      </View>
      {me.organiser ? <AddPerson /> : null}
      {me.organiser && cloud ? <Invite /> : null}
    </Screen>
  );
}

function Person({ member, open, onToggle }: { member: Member; open: boolean; onToggle: () => void }) {
  const { trip, me } = useTrip();
  const { editMember, removeMember } = useStore();
  const detail = member.organiser ? t.home.organiser : member.userId || member.former ? null : t.home.byName;
  const food = me.organiser || member.id === me.id ? trip.food[member.id] : '';
  return (
    <View style={s.list}>
      <View style={s.row}>
        <Avatar name={member.name} size={48} />
        <View style={s.fill}>
          <Text style={type.label}>{member.id === me.id ? `${member.name} (${t.app.you})` : member.name}</Text>
          {detail ? <Text style={type.small}>{detail}</Text> : null}
          {food ? <Text style={type.small}>{food}</Text> : null}
        </View>
        <View style={{ alignItems: 'center' }}>
          <Icon {...statusLook[member.status]} />
          <Text style={[type.small, { color: statusLook[member.status].tint }]}>{t.home.status[member.status]}</Text>
        </View>
        {me.organiser && !member.former ? <Button kind="white" icon={open ? 'chevron-up' : 'pencil'} hint={t.home.edit(member.name)} onPress={onToggle} /> : null}
      </View>
      {open ? (
        <Card tone="lilac">
          <PersonForm key={member.id} member={member} onDone={onToggle} />
          {member.id === me.id ? null : <Segments label={member.name} options={statusOptions} value={member.status} onChange={(status) => editMember(trip.id, member.id, { status })} />}
          {member.id === me.id ? null : inMoney(trip, member.id) ? <Text style={type.small}>{t.home.keepName(member.name)}</Text> : <Confirm
            label={t.home.remove(member.name)}
            question={t.home.removeSure(member.name)}
            yes={t.home.remove(member.name)}
            onYes={() => removeMember(trip.id, member.id)}
          />}
        </Card>
      ) : null}
    </View>
  );
}

function Invite() {
  const { trip } = useTrip();
  const [code, setCode] = useState<string>();

  useEffect(() => {
    supabase.from('invites').select('code').eq('trip_id', trip.id).single().then(({ data }) => setCode(data?.code));
  }, [trip.id]);

  async function newLink() {
    const { data } = await supabase.rpc('reset_invite', { trip: trip.id });
    if (data) setCode(data);
  }

  if (!code) return null;
  return (
    <Section title={t.home.invite}>
      <Text style={type.body}>{t.home.inviteNote}</Text>
      <Text selectable style={type.small}>{inviteLink(code)}</Text>
      <Button kind="main" icon="share-variant" label={t.home.shareLink} onPress={() => shareText(t.home.inviteMessage(trip.name, inviteLink(code)))} />
      <Confirm label={t.home.newLink} question={t.home.newLinkSure} yes={t.home.newLink} onYes={newLink} />
    </Section>
  );
}

function AddPerson() {
  const { trip } = useTrip();
  const { addMember } = useStore();
  const [name, setName] = useState('');

  async function addPerson() {
    if (name.trim() && (await addMember(trip.id, name.trim()))) setName('');
  }

  return (
    <Section title={t.home.addName}>
      <Field label={t.home.personName} icon="account-plus-outline" note={cloud ? t.home.addNameNote : undefined} value={name} maxLength={60} onChangeText={setName} onSubmitEditing={addPerson} submitBehavior="submit" returnKeyType="done" />
      <Button kind="main" icon="plus" label={t.home.addPerson} disabled={!name.trim()} onPress={addPerson} />
    </Section>
  );
}

function PersonForm({ member, onDone }: { member: Member; onDone: () => void }) {
  const { trip, change } = useTrip();
  const { editMember } = useStore();
  const [name, setName] = useState(member.name);
  const [food, setFood] = useState(trip.food[member.id] ?? '');

  function save() {
    if (name.trim() !== member.name) editMember(trip.id, member.id, { name: name.trim() });
    change((x) => ({ food: { ...x.food, [member.id]: food.trim() } }));
    onDone();
  }

  return (
    <>
      <Field label={t.home.personName} value={name} maxLength={60} onChangeText={setName} />
      <Field label={t.home.food} icon="silverware-fork-knife" placeholder={t.home.foodHint} value={food} maxLength={200} onChangeText={setFood} />
      <Button kind="main" label={t.app.save} disabled={!name.trim()} onPress={save} />
    </>
  );
}
