import { StyleSheet, Text, View } from 'react-native';
import { Buddy } from '@/art';
import { Screen } from '@/menu';
import { Bob, Pop } from '@/motion';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { radius, space, tones, type } from '@/theme';
import { Bar, CheckRow, s } from '@/ui';

export default function Board() {
  const { trip } = useTrip();
  const { editMember } = useStore();
  const going = trip.members.filter((m) => m.status === 'going');
  const on = going.filter((m) => m.onBoard).length;
  const all = going.length > 0 && on === going.length;
  return (
    <Screen tone="sky" title={t.home.board} subtitle={trip.name}>
      <View style={local.card}>
        <Bob by={all ? 12 : 4} duration={all ? 500 : 1700}><Buddy name="bus" size={112} /></Bob>
        <View style={[s.fill, { gap: space.s }]} accessibilityLiveRegion="polite">
          <Pop on={String(on)}><Text style={type.headline}>{all ? t.home.allAboard : t.home.boardCount(on, going.length)}</Text></Pop>
          <Bar tone="sky" part={going.length ? on / going.length : 0} />
        </View>
      </View>
      <View style={s.list}>
        {going.map((m) => <CheckRow key={m.id} label={m.name} on={m.onBoard} onPress={() => editMember(trip.id, m.id, { on_board: !m.onBoard })} />)}
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.l, padding: space.l, borderRadius: radius.card, backgroundColor: tones.sky.bg },
});
