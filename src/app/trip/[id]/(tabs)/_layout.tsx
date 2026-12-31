import { Tabs } from 'expo-router/js-tabs';
import { reduceMotion } from '@/motion';
import { t } from '@/strings';
import { BAR, BarSpace, TabBar, type TabLook } from '@/tab-bar';

const look: TabLook = {
  index: { label: t.tabs.home, on: 'bag-suitcase', off: 'bag-suitcase-outline' },
  money: { label: t.tabs.money, on: 'wallet', off: 'wallet-outline' },
  tour: { label: t.tabs.tour, on: 'map-marker-path', off: 'map-marker-path' },
  places: { label: t.tabs.places, on: 'compass', off: 'compass-outline' },
  fuel: { label: t.tabs.fuel, on: 'gas-station', off: 'gas-station-outline' },
};

export default function TripTabs() {
  return (
    <BarSpace value={BAR}>
      <Tabs tabBar={(props) => <TabBar {...props} look={look} />} screenOptions={{ headerShown: false, animation: reduceMotion() ? 'none' : 'shift' }}>
        {Object.keys(look).map((name) => <Tabs.Screen key={name} name={name} />)}
      </Tabs>
    </BarSpace>
  );
}
