import { router } from 'expo-router';
import { View } from 'react-native';
import { t } from '@/strings';
import { s, Tile } from '@/ui';

/** The calculators and the map. The Tools page shows them too. */
export function ToolTiles() {
  return (
    <View style={s.grid}>
      <Tile tone="coral" buddy="fuel" title={t.tools.fuel} detail={t.tools.fuelNote} onPress={() => router.push('/tool/fuel')} />
      <Tile tone="sun" buddy="coin" title={t.tools.split} detail={t.tools.splitNote} onPress={() => router.push('/tool/split')} />
      <Tile tone="sky" buddy="pin" title={t.tools.distance} detail={t.tools.distanceNote} onPress={() => router.push('/tool/distance')} />
      <Tile tone="leaf" buddy="island" title={t.tools.map} detail={t.tools.mapNote} onPress={() => router.navigate({ pathname: '/explore', params: { view: 'map' } })} />
    </View>
  );
}
