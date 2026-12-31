import { Text, View } from 'react-native';
import { balances, FUND, lkr, settle } from '@/lib/money';
import { Screen } from '@/menu';
import { useNames } from '@/money-parts';
import { Rise } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Badge, Empty, Row, s, Section } from '@/ui';

export default function Balances() {
  const { trip, me } = useTrip();
  const name = useNames();
  const transfers = settle(balances(trip.collected, trip.expenses));
  const about = (x: (typeof transfers)[number]) => x.from === me.id || x.to === me.id;
  const list = (rows: typeof transfers) => (
    <View style={s.list}>
      {rows.map((x, i) => (
        <Rise key={x.from + x.to} order={i}>
          <Row front={x.from === FUND ? <Badge icon="wallet-outline" /> : undefined} name={name(x.from)} label={x.from === me.id ? t.app.you : name(x.from)} detail={t.money.pays(x.to === me.id ? t.app.you.toLowerCase() : x.to === FUND ? t.money.theFund : name(x.to))} value={lkr(x.amount)} />
        </Rise>
      ))}
    </View>
  );
  const mine = transfers.filter(about);
  const others = transfers.filter((x) => !about(x));
  return (
    <Screen phoneOnly object="wallet" title={t.money.balances} subtitle={trip.name}>
      {transfers.length ? <Text style={type.body}>{t.money.settleNote}</Text> : <Empty object="pig" text={t.money.even} />}
      {mine.length ? <Section title={t.money.yours}>{list(mine)}</Section> : null}
      {others.length ? <Section title={mine.length ? t.money.others : t.money.everyone}>{list(others)}</Section> : null}
      {transfers.length ? <Text style={type.small}>{t.money.outside}</Text> : null}
    </Screen>
  );
}
