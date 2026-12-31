import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { Status } from '@/data/trips';
import { inviteLink } from '@/lib/invite';
import { cloud, supabase } from '@/lib/supabase';
import { Screen } from '@/menu';
import { Rise, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { shareText } from '@/trip-extras';
import { Button, Confirm, Empty, Row, s, Section, Segments } from '@/ui';

const statuses: Status[] = ['going', 'maybe', 'no'];
const tints: Record<Status, string> = { going: color.good, maybe: color.inkSoft, no: color.warn };

export default function People() {
  const { trip, me } = useTrip();
  const [shown, setShown] = useState<Status>('going');
  const count = (status: Status) => trip.members.filter((m) => m.status === status).length;
  const people = trip.members.filter((m) => m.status === shown);
  return (
    <Screen
      object="people"
      title={t.home.people}
      subtitle={trip.name}
      onBack={() => router.dismissTo('/')}
      action={me.organiser ? <Button kind="main" label={t.home.addPerson} onPress={() => router.push(`/trip/${trip.id}/person`)} /> : undefined}
    >
      <Segments label={t.home.people} options={statuses.map((value) => ({ value, label: `${count(value)} ${t.home.short[value]}` }))} value={shown} onChange={(next) => { smooth(); setShown(next); }} />
      <Section title={t.home.travellers} action={me.organiser ? { label: t.home.boardShort, onPress: () => router.push(`/trip/${trip.id}/board`) } : undefined}>
        {people.length ? null : <Empty object="people" text={t.home.nobodyHere[shown]} />}
        <View style={s.list}>
          {people.map((m, i) => {
            const mine = m.id === me.id;
            const food = me.organiser || mine ? trip.food[m.id] : '';
            return (
              <Rise key={m.id} order={i}>
                <Row
                  name={m.name}
                  label={mine ? `${m.name} (${t.app.you.toLowerCase()})` : m.name}
                  detail={[m.organiser ? t.home.organiser : '', food].filter(Boolean).join(' · ') || undefined}
                  value={t.home.status[m.status]}
                  tint={tints[m.status]}
                  onPress={(me.organiser || mine) && !m.former ? () => router.push({ pathname: '/trip/[id]/person', params: { id: trip.id, who: m.id } }) : undefined}
                />
              </Rise>
            );
          })}
        </View>
      </Section>
      {me.organiser && cloud ? <Invite /> : null}
    </Screen>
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
      <Button label={t.home.shareLink} onPress={() => shareText(t.home.inviteMessage(trip.name, inviteLink(code)))} />
      <Confirm label={t.home.newLink} question={t.home.newLinkSure} yes={t.home.newLink} onYes={newLink} />
    </Section>
  );
}
