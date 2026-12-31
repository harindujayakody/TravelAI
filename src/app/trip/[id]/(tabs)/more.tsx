import { router } from 'expo-router';
import { Screen } from '@/menu';
import { Rise } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { s, Tile } from '@/ui';

export default function More() {
  const { trip, me } = useTrip();
  const going = trip.members.filter((m) => m.status === 'going');
  const open = (page: 'notices' | 'emergency' | 'share' | 'board' | 'edit') => () => router.push(`/trip/${trip.id}/${page}`);
  return (
    <Screen object="suitcase" title={t.more.title} subtitle={trip.name} onBack={() => router.dismissTo('/')}>
      <Rise style={s.grid}>
        <Tile object="megaphone" title={t.home.notices} detail={t.home.noticeCount(trip.notices.length)} onPress={open('notices')} />
        <Tile object="kit" title={t.home.emergency} detail={trip.emergency.name || trip.emergency.phone || t.home.emergencyNone} onPress={open('emergency')} />
        <Tile object="paperplane" title={t.home.sharePlan} detail={t.home.sharePlanNote} onPress={open('share')} />
        <Tile object="calculator" title={t.tools.title} detail={t.more.tools} onPress={() => router.push('/tools')} />
        {me.organiser ? <Tile object="van" title={t.home.boardShort} detail={t.home.boardCount(going.filter((m) => m.onBoard).length, going.length)} onPress={open('board')} /> : null}
        <Tile object="notepad" title={me.organiser ? t.home.editTrip : t.home.leave} detail={me.organiser ? t.home.editShort : undefined} onPress={open('edit')} />
      </Rise>
    </Screen>
  );
}
