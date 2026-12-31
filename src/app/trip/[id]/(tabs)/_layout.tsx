import { Tabs } from 'expo-router/js-tabs';
import { reduceMotion } from '@/motion';

/** The bar itself is drawn over every page, in tab-bar.tsx. */
export default function TripTabs() {
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, animation: reduceMotion() ? 'none' : 'shift' }}>
      {['index', 'people', 'money', 'packing', 'more'].map((name) => <Tabs.Screen key={name} name={name} />)}
    </Tabs>
  );
}
