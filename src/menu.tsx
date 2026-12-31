import { BlurTargetView, BlurView } from 'expo-blur';
import { type Href, router } from 'expo-router';
import { type ComponentRef, createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { nextTrip } from '@/lib/dates';
import { cloud } from '@/lib/supabase';
import { Arrive, glide, Touch, useLayers } from '@/motion';
import { type ObjectName, Standing, Thing } from '@/objects';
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

/** The one button at the top left: the menu on main pages, back on the others. */
function Round({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return <Touch accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={local.round}><Icon name={icon} size={24} tint={color.onDark} /></Touch>;
}

/** Home's top: menu, logo and initials. */
export function HomeHeader() {
  const { top } = useSafeAreaInsets();
  const name = useMyName();
  return (
    <View style={[local.header, { paddingTop: top + space.s }]}>
      <Round icon="menu" label={t.menu.open} onPress={useContext(OpenMenu)} />
      <View style={local.word}>
        <Icon name="navigation" size={22} tint={color.onDark} />
        <Text allowFontScaling={false} style={[type.screen, local.wordText]}>{t.app.name}</Text>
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

/** One round button, a title, and an object that stands on the pale sheet. The sheet slides over the title and the object. */
export function Screen({ title, subtitle, object, main, onBack = goBack, action, phoneOnly, children }: ScreenProps) {
  const bar = useBarSpace();
  const reload = useReload();
  const { top: inset } = useSafeAreaInsets();
  const openMenu = useContext(OpenMenu);
  const { scroll, list, top } = useLayers();
  const [head, setHead] = useState(HEAD);
  const small = scroll.interpolate({ inputRange: [head - 30, head], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View style={[s.page, { backgroundColor: color.cobalt }]}>
      {/* Behind the list, so it can reach up beside the button and the sheet still covers it. */}
      {object ? (
        <View pointerEvents="none" style={[local.stage, { height: inset + BAR + head + 2 }]}>
          <View style={[s.column, local.stand]}><Arrive><Standing name={object} width={OBJECT} height={OBJECT} /></Arrive></View>
        </View>
      ) : null}
      <View style={[local.header, { paddingTop: inset + space.s }]}>
        {main ? <Round icon="menu" label={t.menu.open} onPress={openMenu} /> : <Round icon="arrow-left" label={t.app.back} onPress={onBack} />}
        <Animated.Text numberOfLines={1} aria-hidden importantForAccessibility="no" style={[type.title, s.onDark, s.fill, { opacity: small, marginRight: object ? OBJECT : 0 }]}>{title}</Animated.Text>
      </View>
      <Animated.ScrollView
        refreshControl={reload}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        {...list}
        contentContainerStyle={local.grow}
      >
        <Animated.View onLayout={(e) => setHead(e.nativeEvent.layout.height)} style={[s.column, local.head, object && { paddingRight: OBJECT + space.l + space.s }, top]}>
          <Text accessibilityRole="header" style={[type.screen, object && title.length > 16 && { fontSize: 24, lineHeight: 30 }]}>{title}</Text>
          {subtitle ? <Text numberOfLines={2} style={[type.small, { color: color.onDarkSoft }]}>{subtitle}</Text> : null}
        </Animated.View>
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

const BAR = 60;
const HEAD = 80;
const OBJECT = 112;

const local = StyleSheet.create({
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden', backgroundColor: color.page },
  drawerHead: { paddingLeft: space.l + 2, paddingBottom: space.l, backgroundColor: color.cobalt },
  drawerTop: { flexDirection: 'row', alignItems: 'center', paddingRight: space.s },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  item: { minHeight: 48, paddingVertical: 4, paddingHorizontal: space.l },
  group: { paddingHorizontal: space.s, paddingTop: space.s },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingBottom: space.xs },
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)' },
  me: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: color.cobalt, backgroundColor: color.card },
  word: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  wordText: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  grow: { flexGrow: 1 },
  head: { minHeight: HEAD, gap: 2, paddingHorizontal: space.l + 2, paddingTop: space.xs, paddingBottom: space.l },
  stage: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'flex-end' },
  stand: { alignItems: 'flex-end', paddingRight: space.l },
  body: { flexGrow: 1, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l, paddingTop: space.l + 2, gap: space.l },
  foot: { paddingHorizontal: space.l, paddingTop: space.s, backgroundColor: color.page },
});
