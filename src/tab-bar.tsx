import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { createContext, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pop, Touch, useFollow, useKeyboardOpen } from '@/motion';
import { t } from '@/strings';
import { color, font } from '@/theme';
import { Icon, type IconName, s } from '@/ui';

/** How much room pages leave at the bottom so the bar never covers them. */
export const BarSpace = createContext(0);
export const BAR = 100;

export type TabLook = Record<string, { label: string; on: IconName; off: IconName }>;

/** A floating bar. The orange button in the middle starts a new trip. */
export function TabBar({ state, emitter, navigateToTab, look, create }: BottomTabBarProps & { look: TabLook; create?: boolean }) {
  const { bottom } = useSafeAreaInsets();
  const typing = useKeyboardOpen();
  const [width, setWidth] = useState(0);
  const slots = state.routes.length + (create ? 1 : 0);
  const middle = create ? Math.floor(state.routes.length / 2) : slots;
  const slot = width / slots;
  const at = useFollow(state.index >= middle ? state.index + 1 : state.index, true);
  if (typing) return null;

  const tabs = state.routes.map((route, i) => {
    const on = state.index === i;
    const { label, ...icon } = look[route.name];
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: on }}
        aria-selected={on}
        onPress={() => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !event.defaultPrevented) navigateToTab(route.key);
        }}
        style={local.tab}
      >
        <Pop on={on}><Icon name={on ? icon.on : icon.off} size={24} tint={on ? color.onDark : color.onDarkSoft} /></Pop>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.15} style={[local.label, on && s.onDark]}>{label}</Text>
      </Pressable>
    );
  });
  if (create) {
    tabs.splice(
      middle,
      0,
      <View key="create" style={local.tab}>
        <Touch accessibilityRole="button" accessibilityLabel={t.trips.create} onPress={() => router.push('/new')} style={local.create}>
          <Icon name="plus" size={32} tint={color.onDark} />
        </Touch>
      </View>,
    );
  }

  return (
    <View pointerEvents="box-none" style={[local.wrap, { bottom: Math.max(bottom, 12) }]}>
      <View accessibilityRole="tablist" style={local.bar}>
        <View style={local.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          <Animated.View style={[local.spot, { width: slot, transform: [{ translateX: Animated.multiply(at, slot) }] }]}><View style={local.dot} /></Animated.View>
          {tabs}
        </View>
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: { width: '100%', maxWidth: 520, height: 72, borderRadius: 36, paddingHorizontal: 8, backgroundColor: color.night, boxShadow: '0 12px 28px rgba(26, 19, 51, 0.32)' },
  row: { flex: 1, flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5 },
  label: { fontFamily: font.bold, fontSize: 12, lineHeight: 15, color: color.onDarkSoft },
  spot: { position: 'absolute', top: 7, left: 0, alignItems: 'center' },
  dot: { width: 50, height: 34, borderRadius: 17, backgroundColor: color.violet },
  create: { width: 62, height: 62, marginTop: -30, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: color.action, borderWidth: 4, borderColor: color.page, boxShadow: '0 8px 18px rgba(207, 69, 16, 0.35)' },
});
