import { router } from 'expo-router';
import { Text, View } from 'react-native';
import type { Notice } from '@/data/trips';
import { Screen } from '@/menu';
import { Rise } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { shareText } from '@/trip-extras';
import { Avatar, Button, Card, Empty, s, Section, Soft } from '@/ui';

export default function NoticesPage() {
  const { trip, me } = useTrip();
  const pinned = trip.notices.filter((n) => n.pinned);
  const others = trip.notices.filter((n) => !n.pinned);
  return (
    <Screen phoneOnly object="megaphone" title={t.home.notices} subtitle={trip.name} action={me.organiser ? <Button kind="main" label={t.home.addNotice} onPress={() => router.push(`/trip/${trip.id}/notice`)} /> : undefined}>
      {trip.notices.length ? null : <Empty object="megaphone" text={t.home.noNotices} />}
      {pinned.length ? <Section title={t.home.pinned}>{pinned.map((n, i) => <Rise key={n.id} order={i}><NoticeCard notice={n} /></Rise>)}</Section> : null}
      {others.length ? <Section title={pinned.length ? t.home.otherNotices : t.home.notices}>{others.map((n, i) => <Rise key={n.id} order={i}><NoticeCard notice={n} /></Rise>)}</Section> : null}
    </Screen>
  );
}

function NoticeCard({ notice }: { notice: Notice }) {
  const { trip, me, change } = useTrip();
  return (
    <Card>
      <Text style={[type.body, { color: color.ink, fontSize: 16 }]}>{notice.text}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Avatar name={notice.by} size={32} />
        <Text numberOfLines={1} style={[type.small, s.fill]}>{notice.by}</Text>
        <Soft icon="share-variant-outline" hint={t.home.shareNotice(notice.text)} onPress={() => shareText(`${trip.name}: ${notice.text}`)} />
        {me.organiser ? (
          <>
            <Soft
              icon={notice.pinned ? 'pin-off-outline' : 'pin-outline'}
              hint={(notice.pinned ? t.home.unpin : t.home.pin)(notice.text)}
              onPress={() => change((x) => ({ notices: x.notices.map((n) => (n.id === notice.id ? { ...n, pinned: !n.pinned } : n)) }))}
            />
            <Soft danger icon="trash-can-outline" hint={t.home.deleteNotice(notice.text)} onPress={() => change((x) => ({ notices: x.notices.filter((n) => n.id !== notice.id) }))} />
          </>
        ) : null}
      </View>
    </Card>
  );
}
