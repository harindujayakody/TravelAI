import { type Href, router, useGlobalSearchParams, usePathname } from 'expo-router';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pop, Touch, useFollow, useKeyboardOpen } from '@/motion';
import { t } from '@/strings';
import { color, font, space } from '@/theme';
import { Icon, type IconName } from '@/ui';

const HEIGHT = 73;
type Tab = { label: string; icon: IconName; href: Href };

/** How much room a page leaves at the bottom so the bar never covers it. While typing, the bar is away. */
export function useBarSpace() {
  const { bottom } = useSafeAreaInsets();
  return useKeyboardOpen() ? space.m : HEIGHT + Math.max(bottom, 14) + space.l;
}

const main: Tab[] = [
  { label: t.nav.home, icon: 'home-outline', href: '/' },
  { label: t.nav.explore, icon: 'compass-outline', href: '/explore' },
  { label: t.trips.create, icon: 'plus', href: '/new' },
  { label: t.nav.trips, icon: 'bag-suitcase-outline', href: '/trips' },
  { label: t.nav.tools, icon: 'view-grid-outline', href: '/tools' },
];
const mainAt: Record<string, number> = { explore: 1, place: 1, new: 2, trips: 3, tools: 4, tool: 4 };

const inTrip = (id: string): Tab[] => [
  { label: t.tabs.tour, icon: 'map-marker-path', href: `/trip/${id}` },
  { label: t.tabs.people, icon: 'account-multiple-outline', href: `/trip/${id}/people` },
  { label: t.tabs.money, icon: 'wallet-outline', href: `/trip/${id}/money` },
  { label: t.tabs.packing, icon: 'bag-personal-outline', href: `/trip/${id}/packing` },
  { label: t.tabs.more, icon: 'dots-grid', href: `/trip/${id}/more` },
];
/** Pages that open from a tab keep that tab lit. */
const tripAt: Record<string, number> = {
  people: 1, person: 1, board: 1,
  money: 2, budget: 2, balances: 2, record: 2, collections: 2, collect: 2, expenses: 2, expense: 2, history: 2,
  packing: 3, item: 3,
  more: 4, notices: 4, notice: 4, emergency: 4, share: 4, edit: 4,
};

/** The trip whose bar shows. A place opened from a trip still belongs to that trip. */
export function useOpenTrip() {
  const [root, id] = usePathname().split('/').slice(1);
  const { trip } = useGlobalSearchParams<{ trip?: string }>();
  return root === 'trip' ? id : root === 'place' ? trip : undefined;
}

/** One navy bar over every page. Inside a trip it shows the trip's own tabs. */
export function AppBar() {
  const [root, , page] = usePathname().split('/').slice(1);
  const trip = useOpenTrip();
  const { bottom } = useSafeAreaInsets();
  const typing = useKeyboardOpen();
  const [width, setWidth] = useState(0);
  const tabs = trip ? inTrip(trip) : main;
  const here = (trip ? tripAt[page] : mainAt[root]) ?? 0;
  const at = useFollow(here, true);
  if (typing || ['sign-in', 'auth', 'join'].includes(root)) return null;
  const slot = width / tabs.length;

  return (
    <View pointerEvents="box-none" style={[local.wrap, { bottom: Math.max(bottom, 14) }]}>
      <View accessibilityRole="tablist" style={local.bar} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Animated.View style={[local.spot, { width: slot, transform: [{ translateX: Animated.multiply(at, slot) }] }]}><View style={local.line} /></Animated.View>
        {tabs.map(({ label, icon, href }, i) => {
          const on = i === here;
          const go = () => router.dismissTo(href);
          if (icon === 'plus') {
            return (
              <View key={label} style={local.tab}>
                <Touch accessibilityRole="button" accessibilityLabel={label} onPress={() => (root === 'new' ? undefined : router.push(href))} style={local.create}><Icon name="plus" size={28} tint={color.onDark} /></Touch>
              </View>
            );
          }
          return (
            <Pressable key={label} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} aria-selected={on} onPress={go} style={local.tab}>
              <Pop on={on}><Icon name={icon} size={23} tint={color.onDark} /></Pop>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.15} style={[local.label, on && { fontFamily: font.bold }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: { width: '100%', maxWidth: 520, height: HEIGHT, flexDirection: 'row', borderRadius: 24, backgroundColor: color.navy },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5, paddingTop: 4 },
  label: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: color.onDark },
  spot: { position: 'absolute', top: 8, left: 0, alignItems: 'center' },
  line: { width: 26, height: 3, borderRadius: 2, backgroundColor: color.onDark },
  create: { width: 48, height: 48, borderRadius: 24, marginBottom: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: color.cobalt },
});
