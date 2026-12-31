import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/strings';
import { color } from '@/theme';
import { Icon, type IconName } from '@/ui';

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color: tint }: { color: unknown }) => <Icon name={icon} size={24} tint={tint as string} />,
});

export default function TripTabs() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.teal, tabBarInactiveTintColor: color.inkSoft, tabBarStyle: { height: 64 + bottom, paddingTop: 6 }, tabBarLabelStyle: { fontSize: 12, fontWeight: '600' } }}>
      <Tabs.Screen name="index" options={tab(t.tabs.home, 'bag-suitcase')} />
      <Tabs.Screen name="money" options={tab(t.tabs.money, 'cash-multiple')} />
      <Tabs.Screen name="places" options={tab(t.tabs.places, 'image-filter-hdr')} />
      <Tabs.Screen name="tour" options={tab(t.tabs.tour, 'map-marker-path')} />
      <Tabs.Screen name="fuel" options={tab(t.tabs.fuel, 'gas-station')} />
    </Tabs>
  );
}
