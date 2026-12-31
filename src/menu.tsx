import { BlurTargetView, BlurView } from 'expo-blur';
import { type Href, router } from 'expo-router';
import { type ComponentRef, createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Buddy, type BuddyName, Guide, Scene, sceneFor, sceneTone } from '@/art';
import { placeById } from '@/data/places';
import { countdown, formatDates } from '@/lib/dates';
import { cloud } from '@/lib/supabase';
import { Bob, glide } from '@/motion';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { BarSpace } from '@/tab-bar';
import { color, radius, space, type Tone, tones, type } from '@/theme';
import { BackButton, Badge, type IconName, PhoneOnly, Problem, RoundButton, s, useReload } from '@/ui';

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
      <BlurTargetView ref={page} style={s.fill} aria-hidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>{children}</BlurTargetView>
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

export function MenuButton() {
  return <RoundButton icon="menu" label={t.menu.open} onPress={useContext(OpenMenu)} />;
}

function Drawer({ slide, hide }: { slide: Animated.Value; hide: (then?: () => void) => void }) {
  const { trips } = useStore();
  const name = useMyName();
  const { top, bottom } = useSafeAreaInsets();
  const size = Math.min(useWindowDimensions().width * 0.84, 350);
  const go = (href: Href) => () => hide(() => {
    router.dismissTo('/');
    if (href !== '/') router.navigate(href);
  });
  let order = 0;
  /** Rows arrive one after the other, a little behind the drawer. */
  const row = (key: string, picture: ReactNode, label: string, href: Href, detail?: string) => {
    const from = -40 - 26 * Math.min(order++, 9);
    return (
      <Animated.View key={key} style={{ transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }}>
        <Pressable accessibilityRole="button" onPress={go(href)} style={({ pressed }) => [local.row, pressed && local.rowOn]}>
          {picture}
          <View style={s.fill}>
            <Text numberOfLines={1} style={type.label}>{label}</Text>
            {detail ? <Text numberOfLines={1} style={type.small}>{detail}</Text> : null}
          </View>
        </Pressable>
      </Animated.View>
    );
  };
  const badge = (icon: IconName, tone: Tone) => <Badge icon={icon} tone={tone} size={42} />;

  return (
    <Animated.View style={[local.drawer, { width: size, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-size, 0] }) }] }]}>
      <View style={{ height: 176 + top }}>
        <Scene name="tea" shape="wide" width={size} height={176 + top} />
        <View style={[local.close, { top: top + space.s }]}><RoundButton icon="close" label={t.menu.close} onPress={() => hide()} /></View>
        <Bob style={local.guide}><Guide size={108} /></Bob>
      </View>
      <View style={local.sheet}>
        <ScrollView contentContainerStyle={{ padding: space.m, paddingTop: space.l, paddingBottom: bottom + space.xl }}>
          <Text style={[type.headline, local.hello]}>{name ? t.menu.hello(name) : t.menu.helloYou}</Text>
          {row('home', badge('home-variant', 'coral'), t.nav.home, '/')}
          {row('trips', badge('bag-suitcase', 'lilac'), t.nav.trips, '/trips')}
          {row('explore', badge('compass', 'sky'), t.nav.explore, '/explore')}
          <Text accessibilityRole="header" style={[type.small, local.group]}>{t.tools.title}</Text>
          {row('fuel', badge('gas-station', 'sun'), t.tools.fuel, '/tool/fuel')}
          {row('split', badge('hand-coin', 'leaf'), t.tools.split, '/tool/split')}
          {row('distance', badge('map-marker-distance', 'sky'), t.tools.distance, '/tool/distance')}
          {trips?.length ? <Text accessibilityRole="header" style={[type.small, local.group]}>{t.menu.trips}</Text> : null}
          {trips?.map((trip) => {
            const scene = sceneFor(placeById[trip.photoId]);
            return row(trip.id, <View style={[local.thumb, { backgroundColor: tones[sceneTone[scene]].bg }]}><Scene name={scene} width={42} height={42} /></View>, trip.name, `/trip/${trip.id}`, countdown(trip.dates) || formatDates(trip.dates));
          })}
          <View style={local.rule} />
          {cloud ? row('account', badge('account-circle', 'lilac'), t.account.open, '/account') : null}
          {row('settings', badge('cog', 'lilac'), t.settings.title, '/settings')}
          <Image source={require('../assets/TravelAI-Brand-Kit/logos/travelai-lockup-horizontal.png')} style={local.logo} accessibilityLabel={t.app.name} />
        </ScrollView>
      </View>
    </Animated.View>
  );
}

type ScreenProps = {
  title: string;
  subtitle?: string;
  tone: Tone;
  buddy?: BuddyName;
  /** Sits in the coloured area, under the title. */
  band?: ReactNode;
  /** Main pages open the menu where other pages go back. */
  main?: boolean;
  onBack?: () => void;
  phoneOnly?: boolean;
  children: ReactNode;
};

/** A coloured top with a character, and a white sheet that slides over it. */
export function Screen({ title, subtitle, tone, buddy, band, main, onBack, phoneOnly, children }: ScreenProps) {
  const { top, bottom } = useSafeAreaInsets();
  const bar = useContext(BarSpace);
  const reload = useReload();
  const scroll = useRef(new Animated.Value(0)).current;
  const { bg, deep } = tones[tone];
  // The small title takes over once the big one has scrolled away.
  const small = scroll.interpolate({ inputRange: [34, 74], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View style={[s.page, { backgroundColor: bg }]}>
      <View style={[local.top, { paddingTop: top + space.s }]}>
        {main ? <MenuButton /> : <BackButton onPress={onBack} />}
        <Animated.Text numberOfLines={1} aria-hidden importantForAccessibility="no" style={[type.label, local.small, { opacity: small }]}>{title}</Animated.Text>
        {main ? <View style={{ width: 48 }} /> : <MenuButton />}
      </View>
      <Animated.ScrollView
        refreshControl={reload}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: Platform.OS !== 'web' })}
        contentContainerStyle={local.grow}
      >
        <View style={[s.column, local.head]}>
          <View style={s.fill}>
            <Text accessibilityRole="header" style={type.hero}>{title}</Text>
            {subtitle ? <Text numberOfLines={2} style={[type.label, { color: deep }]}>{subtitle}</Text> : null}
          </View>
          {buddy ? <Bob style={local.buddy}><Buddy name={buddy} size={104} /></Bob> : null}
        </View>
        {band ? <View style={[s.column, local.band]}>{band}</View> : null}
        <View style={local.body}>
          <View style={[s.column, local.content, { paddingBottom: bar + bottom + space.xl }]}>
            <Problem />
            {phoneOnly ? <PhoneOnly /> : null}
            {children}
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden', backgroundColor: color.page, borderTopRightRadius: radius.sheet, borderBottomRightRadius: radius.sheet },
  sheet: { flex: 1, marginTop: -26, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  close: { position: 'absolute', right: space.m },
  guide: { position: 'absolute', left: space.l, bottom: 18 },
  hello: { paddingHorizontal: space.s, paddingBottom: space.s },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.s, paddingVertical: space.xs, borderRadius: 20 },
  rowOn: { backgroundColor: color.fill },
  group: { paddingHorizontal: space.s, paddingTop: space.l, paddingBottom: space.xs },
  thumb: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  rule: { height: 1, marginVertical: space.m, marginHorizontal: space.s, backgroundColor: color.line },
  logo: { width: 143, height: 32, margin: space.s, marginTop: space.l },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingBottom: space.s, zIndex: 1 },
  small: { flex: 1, textAlign: 'center' },
  grow: { flexGrow: 1 },
  head: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 104, gap: space.s, paddingHorizontal: space.xl - 4, paddingBottom: space.l },
  buddy: { marginBottom: -34, marginRight: 4 },
  band: { paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.l + 2 },
  body: { flexGrow: 1, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  content: { padding: space.l + 2, paddingTop: space.xl, gap: space.l },
});
