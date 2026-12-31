import { Text, View } from 'react-native';
import { Screen } from '@/menu';
import { useStore, useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Bar, Button, Empty, Row, s } from '@/ui';

export default function Board() {
  const { trip } = useTrip();
  const { editMember } = useStore();
  const going = trip.members.filter((m) => m.status === 'going');
  const on = going.filter((m) => m.onBoard).length;
  const all = going.length > 0 && on === going.length;
  const mark = (on_board: boolean) => going.filter((m) => m.onBoard !== on_board).forEach((m) => editMember(trip.id, m.id, { on_board }));
  return (
    <Screen object="van" title={t.home.board} subtitle={trip.name} action={going.length ? <Button kind={all ? 'white' : 'main'} label={all ? t.home.boardAgain : t.home.boardAll} onPress={() => mark(!all)} /> : undefined}>
      <View style={s.fieldWrap}>
        <Text accessibilityLiveRegion="polite" style={type.title}>{all ? t.home.allAboard : t.home.boardCount(on, going.length)}</Text>
        <Bar part={going.length ? on / going.length : 0} />
      </View>
      {going.length ? null : <Empty object="people" text={t.home.nobodyHere.going} />}
      <View style={s.list}>
        {going.map((m) => (
          <Row
            key={m.id}
            name={m.name}
            label={m.name}
            value={m.onBoard ? t.home.aboard : t.home.markAboard}
            tint={m.onBoard ? color.good : color.cobalt}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: m.onBoard }}
            aria-checked={m.onBoard}
            onPress={() => editMember(trip.id, m.id, { on_board: !m.onBoard })}
          />
        ))}
      </View>
    </Screen>
  );
}
