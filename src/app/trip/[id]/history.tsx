import { View } from 'react-native';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { Empty, Row, s } from '@/ui';

export default function History() {
  const { trip } = useTrip();
  return (
    <Screen phoneOnly object="coins" title={t.money.history} subtitle={t.money.historySub}>
      {trip.history.length ? null : <Empty object="coins" text={t.money.noHistory} />}
      <View style={s.list}>
        {trip.history.map((h, i) => <Row key={h.id + i} icon="history" label={h.text} detail={new Date(h.at).toLocaleString()} />)}
      </View>
    </Screen>
  );
}
