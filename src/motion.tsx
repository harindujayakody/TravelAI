import { type ReactNode, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Keyboard, LayoutAnimation, Platform, Pressable, type PressableProps, type StyleProp, Text, type TextProps, type ViewStyle } from 'react-native';

let still = false;
if (typeof window !== 'undefined') {
  AccessibilityInfo.isReduceMotionEnabled().then((on) => (still = on));
  AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => (still = on));
}
/** True when the phone is set to reduce motion. */
export const reduceMotion = () => still;

const easing = Easing.bezier(0.16, 1, 0.3, 1);
export const glide = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, { toValue, duration: still ? 0 : duration, easing, useNativeDriver: Platform.OS !== 'web' });

const spring = (value: Animated.Value, toValue: number) =>
  still ? glide(value, toValue, 0) : Animated.spring(value, { toValue, friction: 6, tension: 160, useNativeDriver: Platform.OS !== 'web' });

/** Call right before a state change that adds, removes or resizes something, so it opens smoothly. */
export function smooth() {
  if (still) return;
  LayoutAnimation.configureNext({
    duration: 240,
    create: { type: 'easeOut', property: 'opacity' },
    update: { type: 'easeOut' },
    delete: { type: 'easeOut', property: 'opacity', duration: 120 },
  });
}

/** An animated number that follows `target`. */
export function useFollow(target: number, bouncy?: boolean) {
  const value = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    (bouncy ? spring(value, target) : glide(value, target, 260)).start();
  }, [value, target, bouncy]);
  return value;
}

/** Slides up into place when it appears. Give neighbours a rising `order`. */
export function Rise({ order = 0, style, children }: { order?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const y = useRef(new Animated.Value(still ? 0 : 36 + Math.min(order, 6) * 22)).current;
  useEffect(() => {
    glide(y, 0, 620).start();
  }, [y]);
  return <Animated.View style={[style, { transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}

/** Drifts in from the right and settles, as the object at the top of a page does. */
export function Arrive({ children }: { children: ReactNode }) {
  const at = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    spring(at, 1).start();
  }, [at]);
  const from = (n: number) => at.interpolate({ inputRange: [0, 1], outputRange: [n, 0] });
  return <Animated.View style={{ transform: [{ translateX: from(46) }, { rotate: at.interpolate({ inputRange: [0, 1], outputRange: ['10deg', '0deg'] }) }] }}>{children}</Animated.View>;
}

/** For a cobalt top that stays still while the sheet after it slides over it. `list` goes on an Animated.ScrollView, `top` is the style of the top. */
export function useLayers() {
  const scroll = useRef(new Animated.Value(0)).current;
  return {
    scroll,
    list: {
      scrollEventThrottle: 16,
      onScroll: Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: Platform.OS !== 'web' }),
    },
    top: { transform: [{ translateY: scroll.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolateLeft: 'clamp' }) }] },
  };
}

/** Goes from 0 to 1 again and again. With `back` it returns the same way. */
export function useLoop(duration: number, back?: boolean, easing = Easing.inOut(Easing.sin)) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    const go = (toValue: number) => Animated.timing(value, { toValue, duration, easing, useNativeDriver: Platform.OS !== 'web' });
    const loop = Animated.loop(back ? Animated.sequence([go(1), go(0)]) : go(1));
    loop.start();
    return () => loop.stop();
    // The easing never changes while something is on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, back]);
  return value;
}

/** Breathes up and down a little, as characters do. */
export function Bob({ by = 5, duration = 1700, style, children }: { by?: number; duration?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const at = useLoop(duration, true);
  return <Animated.View style={[style, { transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [0, -by] }) }] }]}>{children}</Animated.View>;
}

/** A number that rolls to its new value. */
export function Count({ value, show, ...rest }: TextProps & { value: number; show: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (still || from.current === value) return setShown(value);
    const start = from.current;
    from.current = value;
    const roll = new Animated.Value(0);
    roll.addListener(({ value: at }) => setShown(Math.round(start + (value - start) * at)));
    Animated.timing(roll, { toValue: 1, duration: 500, easing, useNativeDriver: false }).start(() => setShown(value));
    return () => roll.stopAnimation();
  }, [value]);
  return <Text {...rest} accessibilityLabel={show(value)}>{show(shown)}</Text>;
}

export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const off = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      on.remove();
      off.remove();
    };
  }, []);
  return open;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A pressable that sinks a little under the finger. */
export function Touch({ style, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const scale = useRef(new Animated.Value(1)).current;
  return <AnimatedPressable {...rest} onPressIn={() => glide(scale, 0.96, 100).start()} onPressOut={() => spring(scale, 1).start()} style={[style, { transform: [{ scale }] }]} />;
}

/** Pops its content when `on` changes, not when it first appears. */
export function Pop({ on, children }: { on: boolean | string; children: ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const last = useRef(on);
  useEffect(() => {
    if (last.current === on) return;
    last.current = on;
    if (still) return;
    scale.setValue(0.5);
    glide(scale, 1, 280).start();
  }, [on, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}
