import { BlurTargetView, BlurView } from 'expo-blur';
import { type Href, router } from 'expo-router';
import { type ComponentRef, createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { nextTrip } from '@/lib/dates';
import { cloud } from '@/lib/supabase';
import { Arrive, glide, Touch } from '@/motion';
import { type ObjectName, Thing } from '@/objects';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { AppBar, useBarSpace, useOpenTrip } from '@/tab-bar';
import { color, font, radius, space, type } from '@/theme';
import { goBack, Icon, type IconName, initials, PhoneOnly, Problem, s, useReload } from '@/ui';

const OpenMenu = createContext(() => {});

/** Holds every page, so the menu can slide over any of them and blur what is behind it. */
export function MenuProvider({ children }: { children: ReactNode }) {
  const page = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const slide = useRef(new Animated.Value(0)).current;

  function show() {
    setOpen(true);
    glide(slide, 1, 420).start();
  }
  function hide(then?: () => void) {
    glide(slide, 0, 220).start(() => {
      setOpen(false);
      then?.();
    });
  }
  useEffect(() => {
    if (!open) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      hide();
      return true;
    });
    return () => back.remove();
  }, [open]);

  return (
    <OpenMenu.Provider value={show}>
      <BlurTargetView ref={page} style={s.fill} aria-hidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
        <View style={s.fill}>{children}</View>
        <AppBar />
      </BlurTargetView>
      {open ? (
        <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: slide }]}>
            <BlurView blurTarget={page} blurMethod="dimezisBlurView" intensity={38} tint="dark" style={StyleSheet.absoluteFill} />
            <Pressable accessibilityRole="button" accessibilityLabel={t.menu.close} onPress={() => hide()} style={s.fill} />
          </Animated.View>
          <Drawer slide={slide} hide={hide} />
        </View>
      ) : null}
    </OpenMenu.Provider>
  );
}

function Drawer({ slide, hide }: { slide: Animated.Value; hide: (then?: () => void) => void }) {
  const { trips } = useStore();
  const name = useMyName();
  const { top, bottom } = useSafeAreaInsets();
  const size = Math.min(useWindowDimensions().width * 0.82, 340);
  const openTrip = useOpenTrip();
  const trip = trips?.find((x) => x.id === openTrip) ?? nextTrip(trips ?? []) ?? trips?.[0];
  const go = (href: Href) => () => hide(() => router.dismissTo(href));
  let order = 0;
  /** Rows arrive one after the other, a little behind the drawer. */
  const row = (icon: IconName, label: string, href: Href) => {
    const from = -30 - 22 * Math.min(order++, 9);
    return (
      <Animated.View key={label} style={{ transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }}>
        <Touch accessibilityRole="button" onPress={go(href)} style={[s.row, local.item]}>
          <Icon name={icon} tint={color.cobalt} />
          <Text numberOfLines={1} style={[type.label, s.fill]}>{label}</Text>
          <Icon name="chevron-right" size={20} tint={color.inkSoft} />
        </Touch>
      </Animated.View>
    );
  };

  return (
    <Animated.View style={[local.drawer, { width: size, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-size, 0] }) }] }]}>
      <View style={[local.drawerHead, { paddingTop: top + space.s }]}>
        <View style={local.drawerTop}>
          <Text style={[type.screen, s.fill, { fontSize: 23, lineHeight: 29 }]}>{t.app.name}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t.menu.close} onPress={() => hide()} style={local.close}><Icon name="close" size={26} tint={color.onDark} /></Pressable>
        </View>
        <View style={local.drawerTop}>
          <View style={s.fill}>
            <Text numberOfLines={1} style={[type.title, s.onDark]}>{name || t.greet.hello}</Text>
            <Text style={[type.small, s.onDark]}>{t.trips.count(trips?.length ?? 0)}</Text>
          </View>
          <Thing name="plane" size={118} height={62} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ gap: 8, padding: space.m, paddingBottom: bottom + space.xl }}>
        {row('home-outline', t.nav.home, '/')}
        {row('bag-suitcase-outline', t.trips.title, '/trips')}
        {row('compass-outline', t.nav.explore, '/explore')}
        {row('view-grid-outline', t.nav.tools, '/tools')}
        {trip ? (
          <>
            <Text accessibilityRole="header" numberOfLines={1} style={[type.field, local.group]}>{trip.name}</Text>
            {row('map-marker-path', t.tabs.tour, `/trip/${trip.id}`)}
            {row('account-multiple-outline', t.tabs.people, `/trip/${trip.id}/people`)}
            {row('wallet-outline', t.tabs.money, `/trip/${trip.id}/money`)}
            {row('bag-personal-outline', t.tabs.packing, `/trip/${trip.id}/packing`)}
            {row('dots-grid', t.more.title, `/trip/${trip.id}/more`)}
            <View style={{ height: space.s }} />
          </>
        ) : null}
        {cloud ? row('account-circle-outline', t.account.title, '/account') : null}
        {row('cog-outline', t.settings.title, '/settings')}
        {row('navigation-variant-outline', t.about.title, '/about')}
      </ScrollView>
    </Animated.View>
  );
}

/** Menu, name and initials, in the same place on every page. The page title takes the middle once it has scrolled away. */
export function Header({ small, title }: { small?: Animated.AnimatedInterpolation<number>; title?: string }) {
  const { top } = useSafeAreaInsets();
  const name = useMyName();
  return (
    <View style={[local.header, { paddingTop: top + space.s }]}>
      <Touch accessibilityRole="button" accessibilityLabel={t.menu.open} onPress={useContext(OpenMenu)} style={local.burger}><Icon name="menu" size={24} tint={color.onDark} /></Touch>
      <View style={s.fill}>
        <Animated.View style={[local.word, small && { opacity: small.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
          <Icon name="navigation" size={22} tint={color.onDark} />
          <Text allowFontScaling={false} style={[type.screen, local.wordText]}>{t.app.name}</Text>
        </Animated.View>
        {small ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, local.word]}><Animated.Text numberOfLines={1} aria-hidden importantForAccessibility="no" style={[type.title, s.onDark, { opacity: small }]}>{title}</Animated.Text></View> : null}
      </View>
      <Touch accessibilityRole="button" accessibilityLabel={t.settings.title} onPress={() => router.navigate('/settings')} style={local.me}>
        {name ? <Text allowFontScaling={false} style={[type.value, { fontFamily: font.bold }]}>{initials(name)}</Text> : <Icon name="account-outline" />}
      </Touch>
    </View>
  );
}

type ScreenProps = {
  title: string;
  subtitle?: string;
  object?: ObjectName;
  /** Main pages have no page to go back to. */
  main?: boolean;
  onBack?: () => void;
  /** Stays above the bottom bar while the page scrolls. */
  action?: ReactNode;
  phoneOnly?: boolean;
  children: ReactNode;
};

/** A cobalt top with an object, and a pale sheet that slides over it. */
export function Screen({ title, subtitle, object, main, onBack = goBack, action, phoneOnly, children }: ScreenProps) {
  const bar = useBarSpace();
  const reload = useReload();
  const scroll = useRef(new Animated.Value(0)).current;
  const small = scroll.interpolate({ inputRange: [38, 78], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View style={[s.page, { backgroundColor: color.cobalt }]}>
      <Header small={small} title={title} />
      <Animated.ScrollView
        refreshControl={reload}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: Platform.OS !== 'web' })}
        contentContainerStyle={local.grow}
      >
        <View style={[s.column, local.head]}>
          <View style={[s.fill, { gap: 4 }]}>
            {main ? null : (
              <Pressable accessibilityRole="button" onPress={onBack} hitSlop={{ top: 14, bottom: 6, left: 18, right: 18 }} style={({ pressed }) => [local.back, pressed && s.pressed]}>
                <Icon name="arrow-left" size={18} tint={color.onDark} />
                <Text style={[type.value, s.onDark]}>{t.app.back}</Text>
              </Pressable>
            )}
            <Text accessibilityRole="header" style={[type.screen, title.length > 16 && { fontSize: 24, lineHeight: 30 }]}>{title}</Text>
            {subtitle ? <Text numberOfLines={2} style={[type.small, s.onDark]}>{subtitle}</Text> : null}
          </View>
          {object ? <Arrive><Thing name={object} size={118} height={108} /></Arrive> : null}
        </View>
        <View style={local.body}>
          <View style={[s.column, local.content, { paddingBottom: action ? space.m : bar }]}>
            <Problem />
            {phoneOnly ? <PhoneOnly /> : null}
            {children}
          </View>
        </View>
      </Animated.ScrollView>
      {action ? <View style={[local.foot, { paddingBottom: bar }]}><View style={s.column}>{action}</View></View> : null}
    </View>
  );
}

const local = StyleSheet.create({
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden', backgroundColor: color.page },
  drawerHead: { paddingLeft: space.l + 2, paddingBottom: space.l, backgroundColor: color.cobalt },
  drawerTop: { flexDirection: 'row', alignItems: 'center', paddingRight: space.s },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  item: { minHeight: 48, paddingVertical: 4, paddingHorizontal: space.l },
  group: { paddingHorizontal: space.s, paddingTop: space.s },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingBottom: space.xs, backgroundColor: color.cobalt, zIndex: 1 },
  burger: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)' },
  me: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: color.cobalt, backgroundColor: color.card },
  word: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  wordText: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  grow: { flexGrow: 1 },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: 122, gap: space.s, paddingLeft: space.l + 2, paddingRight: space.l, paddingTop: 2, paddingBottom: space.m },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4 },
  body: { flexGrow: 1, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l, paddingTop: space.l + 2, gap: space.l },
  foot: { paddingHorizontal: space.l, paddingTop: space.s, backgroundColor: color.page },
});
