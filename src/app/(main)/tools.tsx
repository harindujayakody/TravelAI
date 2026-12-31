import { router } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '@/menu';
import { Rise } from '@/motion';
import { t } from '@/strings';
import { type } from '@/theme';
import { Card, Row, s } from '@/ui';

export default function Tools() {
  return (
    <Screen main object="tuktuk" title={t.tools.title} subtitle={t.tools.intro}>
      <Rise style={s.list}>
        <Row tall object="pump" label={t.tools.fuel} detail={t.tools.fuelNote} onPress={() => router.push('/tool/fuel')} />
        <Row tall object="calculator" label={t.tools.split} detail={t.tools.splitNote} onPress={() => router.push('/tool/split')} />
        <Row tall object="map" label={t.tools.distance} detail={t.tools.distanceNote} onPress={() => router.push('/tool/distance')} />
        <Row tall object="pin" label={t.tools.map} detail={t.tools.mapNote} onPress={() => router.navigate({ pathname: '/explore', params: { view: 'map' } })} />
      </Rise>
      <Card style={{ gap: 4 }}>
        <Text style={type.label}>{t.tools.friends}</Text>
        <Text style={type.body}>{t.tools.friendsNote}</Text>
      </Card>
    </Screen>
  );
}
