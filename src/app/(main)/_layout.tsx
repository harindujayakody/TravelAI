import { Tabs } from 'expo-router/js-tabs';
import { reduceMotion } from '@/motion';
import { t } from '@/strings';
import { BAR, BarSpace, TabBar, type TabLook } from '@/tab-bar';

const look: TabLook = {
  index: { label: t.nav.home, on: 'home-variant', off: 'home-variant-outline' },
  trips: { label: t.nav.trips, on: 'bag-suitcase', off: 'bag-suitcase-outline' },
  explore: { label: t.nav.explore, on: 'compass', off: 'compass-outline' },
  tools: { label: t.nav.tools, on: 'calculator-variant', off: 'calculator-variant-outline' },
};

export default function MainTabs() {
  return (
    <BarSpace value={BAR}>
      <Tabs tabBar={(props) => <TabBar {...props} look={look} create />} screenOptions={{ headerShown: false, animation: reduceMotion() ? 'none' : 'shift' }}>
        {Object.keys(look).map((name) => <Tabs.Screen key={name} name={name} />)}
      </Tabs>
    </BarSpace>
  );
}
