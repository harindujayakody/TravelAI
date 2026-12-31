import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { Animated, Pressable, RefreshControl, type StyleProp, StyleSheet, Text, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';
import { Buddy, type BuddyName } from '@/art';
import { cloud } from '@/lib/supabase';
import { Pop, smooth, Touch, useFollow } from '@/motion';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, font, radius, shadow, space, type Tone, tones, type } from '@/theme';

export type IconName = ComponentProps<typeof MaterialDesignIcons>['name'];

export function Icon({ name, size = 22, tint = color.ink }: { name: IconName; size?: number; tint?: string }) {
  return <MaterialDesignIcons name={name} size={size} color={tint} />;
}

/** A white circle with an icon, for the top of a page and over pictures. */
export function RoundButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Touch accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.round}>
      <Icon name={icon} size={24} />
    </Touch>
  );
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const BackButton = ({ onPress = goBack }: { onPress?: () => void }) => <RoundButton icon="arrow-left" label={t.app.back} onPress={onPress} />;

/** With accounts, these parts are still not shared. Without accounts everything is on the phone, so it needs no label. */
export function PhoneOnly() {
  return cloud ? <Text style={type.small}>{t.app.phoneOnly}</Text> : null;
}

export function Section({ title, action, children }: { title: string; action?: { label: string; onPress: () => void }; children: ReactNode }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHead}>
        <Text accessibilityRole="header" style={[type.title, s.fill]}>{title}</Text>
        {action ? (
          <Pressable accessibilityRole="button" hitSlop={12} onPress={action.onPress} style={({ pressed }) => [s.more, pressed && s.pressed]}>
            <Text style={[type.label, { color: color.action }]}>{action.label}</Text>
            <Icon name="chevron-right" size={20} tint={color.action} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Give `hint` instead of `label` for a button that shows only its icon. */
type ButtonProps = { label?: string; hint?: string; onPress: () => void; icon?: IconName; kind?: 'main' | 'soft' | 'white' | 'text'; disabled?: boolean };

export function Button({ label, hint, onPress, icon, kind = 'soft', disabled }: ButtonProps) {
  const tint = kind === 'main' ? color.onDark : kind === 'text' ? color.violet : color.ink;
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={hint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, s[kind], !label && s.iconOnly, disabled && s.disabled]}
    >
      {icon ? <Icon name={icon} size={21} tint={tint} /> : null}
      {label ? <Text style={[type.label, s.shrink, { color: tint }]}>{label}</Text> : null}
    </Touch>
  );
}

export function Field({ label, error, note, icon, ...input }: TextInputProps & { label: string; error?: string; note?: string; icon?: IconName }) {
  const [on, setOn] = useState(false);
  return (
    <View style={s.fieldWrap}>
      <Text style={type.label}>{label}</Text>
      <View style={[s.field, on && s.fieldOn, error ? { borderColor: color.warn } : null]}>
        {icon ? <Icon name={icon} tint={color.inkSoft} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={color.inkSoft}
          selectionColor={color.violet}
          {...input}
          onFocus={(e) => { setOn(true); input.onFocus?.(e); }}
          onBlur={(e) => { setOn(false); input.onBlur?.(e); }}
          style={s.input}
        />
      </View>
      {error ? <Text accessibilityRole="alert" style={[type.small, { color: color.warn }]}>{error}</Text> : null}
      {note ? <Text style={type.small}>{note}</Text> : null}
    </View>
  );
}

/** Asks once more, in place, before something that cannot be undone. */
export function Confirm({ label, question, yes, onYes }: { label: string; question: string; yes: string; onYes: () => Promise<unknown> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  function ask(on: boolean) {
    smooth();
    setAsking(on);
  }
  if (!asking) return <Button icon="trash-can-outline" label={label} onPress={() => ask(true)} />;
  async function go() {
    setBusy(true);
    await onYes();
    setBusy(false);
    setAsking(false);
  }
  return (
    <Card tone="coral">
      <Text style={type.body}>{question}</Text>
      <Button kind="main" label={yes} disabled={busy} onPress={go} />
      <Button kind="white" label={t.app.cancel} disabled={busy} onPress={() => ask(false)} />
    </Card>
  );
}

/** Pull down to reload trips. ScrollView puts its content inside this element, so it cannot be a component of its own. */
export function useReload() {
  const { refresh } = useStore();
  const [busy, setBusy] = useState(false);
  if (!cloud) return undefined;
  return (
    <RefreshControl
      refreshing={busy}
      onRefresh={async () => {
        setBusy(true);
        await refresh();
        setBusy(false);
      }}
    />
  );
}

/** Says when the last load or save failed. */
export function Problem() {
  const { failed, refresh } = useStore();
  if (!failed) return null;
  return (
    <View accessibilityRole="alert">
      <Card tone="coral">
        <Text style={type.body}>{(cloud ? t.app : t.phone)[failed === 'load' ? 'loadFailed' : 'saveFailed']}</Text>
        {failed === 'load' ? <Button kind="white" icon="refresh" label={t.app.refresh} onPress={refresh} /> : null}
      </Card>
    </View>
  );
}

type Option<T extends string> = { value: T; label: string };

/** One choice from a few, joined in a single row. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  const at = useFollow(options.findIndex((o) => o.value === value), true);
  const [width, setWidth] = useState(0);
  const slot = width / options.length;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.segments}>
      <View style={s.segmentRow} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Animated.View style={[s.thumb, { width: slot, transform: [{ translateX: Animated.multiply(at, slot) }] }]} />
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable key={o.value} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(o.value)} style={s.segment}>
              <Text style={[s.segmentText, on && s.onDark]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Chip({ label, on, onPress, role = 'radio', icon }: { label: string; on: boolean; onPress: () => void; role?: 'radio' | 'checkbox'; icon?: IconName }) {
  return (
    <Touch accessibilityRole={role} accessibilityState={{ checked: on }} aria-checked={on} onPress={onPress} style={[s.chip, on && s.chipOn]}>
      {icon || (on && role === 'checkbox') ? <Icon name={icon ?? 'check'} size={18} tint={on ? color.onDark : color.ink} /> : null}
      <Text style={[type.small, { color: on ? color.onDark : color.ink, fontFamily: font.bold }]}>{label}</Text>
    </Touch>
  );
}

export function CheckRow({ label, detail, on, onPress, children }: { label: string; detail?: string; on: boolean; onPress: () => void; children?: ReactNode }) {
  return (
    <View style={[s.row, on && { backgroundColor: tones.leaf.bg }]}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} onPress={onPress} style={({ pressed }) => [s.rowMain, pressed && s.pressed]}>
        <Pop on={on}>
          <View key={on ? 'on' : 'off'} style={[s.tick, on && s.tickOn]}>{on ? <Icon name="check-bold" size={18} tint={color.onDark} /> : null}</View>
        </Pop>
        <View style={s.fill}>
          <Text style={type.label}>{label}</Text>
          {detail ? <Text style={type.small}>{detail}</Text> : null}
        </View>
      </Pressable>
      {children}
    </View>
  );
}

/** A name on the left and an amount on the right. */
export function Line({ label, value, onDark, strong }: { label: string; value: string; onDark?: boolean; strong?: boolean }) {
  return (
    <View style={s.line}>
      <Text style={[strong ? type.label : type.body, s.fill, onDark && { color: color.onDarkSoft }]}>{label}</Text>
      <Text style={[type.money, strong && s.strong, onDark && s.onDark]}>{value}</Text>
    </View>
  );
}

export function Card({ tone, style, children }: { tone?: Tone; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[s.card, tone ? { borderColor: tones[tone].bg, backgroundColor: tones[tone].bg } : null, style]}>{children}</View>;
}

/** What an empty list says, with someone to say it. */
export function Empty({ buddy, tone, text }: { buddy: BuddyName; tone: Tone; text: string }) {
  return (
    <Card tone={tone} style={s.empty}>
      <Buddy name={buddy} size={76} />
      <Text style={[type.body, s.fill]}>{text}</Text>
    </Card>
  );
}

/** An icon on its own colour. */
export function Badge({ icon, tone, size = 46 }: { icon: IconName; tone: Tone; size?: number }) {
  return (
    <View style={[s.badge, { width: size, height: size, borderRadius: size * 0.36, backgroundColor: tones[tone].bg }]}>
      <Icon name={icon} size={size * 0.52} tint={tones[tone].deep} />
    </View>
  );
}

const faces: Tone[] = ['lilac', 'coral', 'sky', 'leaf', 'sun'];
/** The first letter of a name, always in the same colour for the same person. */
export function Avatar({ name, size = 44, ring }: { name: string; size?: number; ring?: boolean }) {
  const tone = tones[faces[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % faces.length]];
  return (
    <View style={[s.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: tone.mid }, ring && s.ring]}>
      <Text allowFontScaling={false} style={{ fontFamily: font.black, fontSize: size * 0.42, color: color.ink }}>{(name.trim()[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

export function Avatars({ names, size = 34 }: { names: string[]; size?: number }) {
  return (
    <View style={s.avatars}>
      {names.slice(0, 5).map((n, i) => <View key={i} style={i ? { marginLeft: -size * 0.28 } : null}><Avatar ring name={n} size={size} /></View>)}
      {names.length > 5 ? <Text style={[type.small, { marginLeft: 6 }]}>{`+${names.length - 5}`}</Text> : null}
    </View>
  );
}

/** How far along something is, from 0 to 1. */
export function Bar({ part, tone, track = color.page, light }: { part: number; tone: Tone; track?: string; light?: boolean }) {
  const [width, setWidth] = useState(0);
  const at = useFollow(Math.min(Math.max(part, 0), 1));
  return (
    <View style={[s.track, { backgroundColor: track }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Animated.View style={[s.trackFill, { width, backgroundColor: tones[tone][light ? 'mid' : 'deep'], transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }]} />
    </View>
  );
}

export function Stepper({ label, value, min = 1, max = 99, onChange }: { label: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <View style={s.stepper}>
      <Text style={[type.label, s.fill]}>{label}</Text>
      <Button icon="minus" hint={t.app.less(label)} disabled={value <= min} onPress={() => onChange(value - 1)} />
      <Pop on={String(value)}><Text accessibilityLiveRegion="polite" style={[type.headline, s.stepped]}>{value}</Text></Pop>
      <Button icon="plus" hint={t.app.more(label)} disabled={value >= max} onPress={() => onChange(value + 1)} />
    </View>
  );
}

/** A pastel tile with its own character. */
export function Tile({ tone, buddy, title, detail, onPress }: { tone: Tone; buddy: BuddyName; title: string; detail: string; onPress: () => void }) {
  return (
    <Touch accessibilityRole="button" accessibilityLabel={`${title}. ${detail}`} onPress={onPress} style={[s.tile, { backgroundColor: tones[tone].bg }]}>
      <Text style={type.label}>{title}</Text>
      <Text style={[type.small, s.tileDetail, { color: tones[tone].deep }]}>{detail}</Text>
      <View style={s.tileBuddy} pointerEvents="none"><Buddy name={buddy} size={76} /></View>
    </Touch>
  );
}

/** A list row that leads somewhere. */
export function LinkRow({ icon, tone, label, detail, onPress }: { icon: IconName; tone: Tone; label: string; detail?: string; onPress: () => void }) {
  return (
    <Touch accessibilityRole="button" onPress={onPress} style={s.row}>
      <Badge icon={icon} tone={tone} />
      <View style={s.fill}>
        <Text style={type.label}>{label}</Text>
        {detail ? <Text style={type.small}>{detail}</Text> : null}
      </View>
      <Icon name="chevron-right" size={24} tint={color.inkSoft} />
    </Touch>
  );
}

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  section: { gap: space.m, marginTop: space.m },
  sectionHead: { flexDirection: 'row', alignItems: 'center' },
  more: { flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  list: { gap: space.s },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  onDark: { color: color.onDark },
  strong: { fontSize: 22, lineHeight: 28 },
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: color.page, ...shadow },
  button: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, paddingHorizontal: space.xl - 4, paddingVertical: space.s, borderRadius: 26 },
  main: { backgroundColor: color.action },
  soft: { backgroundColor: color.fill },
  white: { backgroundColor: color.page },
  text: { alignSelf: 'flex-start', paddingHorizontal: space.s, minHeight: 48 },
  iconOnly: { alignSelf: 'center', width: 48, minHeight: 48, paddingHorizontal: 0, borderRadius: 24 },
  pressed: { opacity: 0.65 },
  disabled: { opacity: 0.4 },
  fieldWrap: { gap: space.xs + 2 },
  field: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.s, borderWidth: 2, borderColor: color.fill, borderRadius: radius.field, paddingHorizontal: space.m + 2, backgroundColor: color.fill },
  fieldOn: { borderColor: color.violet, backgroundColor: color.page },
  input: { flex: 1, minHeight: 52, paddingVertical: space.s, paddingHorizontal: 0, fontFamily: font.regular, fontSize: 17, color: color.ink, outlineWidth: 0 },
  segments: { borderRadius: 28, backgroundColor: color.fill, padding: 4 },
  segmentRow: { flexDirection: 'row' },
  segment: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  thumb: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 24, backgroundColor: color.night },
  segmentText: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: color.inkSoft, textAlign: 'center' },
  chip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.xs + 2, paddingHorizontal: space.l, borderRadius: 24, backgroundColor: color.fill },
  chipOn: { backgroundColor: color.night },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, paddingHorizontal: space.m, borderRadius: 22, backgroundColor: color.fill },
  rowMain: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.m },
  tick: { width: 30, height: 30, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#8E87A6', backgroundColor: color.page },
  tickOn: { borderColor: color.good, backgroundColor: color.good },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: space.m, paddingVertical: 2 },
  card: { gap: space.m, padding: space.l, borderRadius: radius.card, borderWidth: 2, borderColor: color.line, backgroundColor: color.page },
  empty: { flexDirection: 'row', alignItems: 'center' },
  badge: { alignItems: 'center', justifyContent: 'center' },
  ring: { borderWidth: 2.5, borderColor: color.page },
  avatars: { flexDirection: 'row', alignItems: 'center' },
  track: { height: 12, borderRadius: 6, overflow: 'hidden' },
  trackFill: { height: 12, borderRadius: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 60 },
  stepped: { minWidth: 44, textAlign: 'center' },
  tile: { flexGrow: 1, flexBasis: '44%', minHeight: 146, padding: space.l, borderRadius: radius.card, overflow: 'hidden' },
  tileDetail: { paddingRight: space.xl },
  tileBuddy: { position: 'absolute', right: 6, bottom: 2 },
});
