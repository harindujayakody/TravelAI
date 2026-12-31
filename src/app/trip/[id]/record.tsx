import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Card, Row, s } from '@/ui';

export default function AddRecord() {
  const { trip } = useTrip();
  return (
    <Screen object="coins" title={t.money.addRecord} subtitle={t.money.recordType}>
      <View style={s.list}>
        <Row tall object="wallet" label={t.money.collection} detail={t.money.collectionNote} onPress={() => router.push(`/trip/${trip.id}/collections`)} />
        <Row tall object="coins" label={t.money.expense} detail={t.money.expenseNote} onPress={() => router.push(`/trip/${trip.id}/expense`)} />
      </View>
      <Card style={{ gap: 4 }}>
        <Text style={type.label}>{t.money.recordsOnly}</Text>
        <Text style={type.body}>{t.money.recordsNote}</Text>
      </Card>
    </Screen>
  );
}
