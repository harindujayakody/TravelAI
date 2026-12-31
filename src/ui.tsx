import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { router } from 'expo-router';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { Animated, Pressable, RefreshControl, type StyleProp, StyleSheet, Text, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';
import { cloud } from '@/lib/supabase';
import { Count, Pop, smooth, Touch, useFollow } from '@/motion';
import { type ObjectName, Thing } from '@/objects';
import { useStore } from '@/store';
import { t } from '@/strings';
import { color, font, radius, space, type } from '@/theme';

export type IconName = ComponentProps<typeof MaterialDesignIcons>['name'];

export function Icon({ name, size = 22, tint = color.ink }: { name: IconName; size?: number; tint?: string }) {
  return <MaterialDesignIcons name={name} size={size} color={tint} />;
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** With accounts, these parts are still not shared. Without accounts everything is on the phone, so it needs no label. */
export function PhoneOnly() {
  return cloud ? <Text style={type.small}>{t.app.phoneOnly}</Text> : null;
}

/** A word that acts, such as "See all". */
export function TextLink({ label, onPress, tint = color.cobalt }: { label: string; onPress: () => void; tint?: string }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }} onPress={onPress} style={({ pressed }) => pressed && s.pressed}>
      <Text style={[type.value, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

export function Section({ title, action, children }: { title: string; action?: { label: string; onPress: () => void }; children: ReactNode }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHead}>
        <Text accessibilityRole="header" style={[type.title, s.fill]}>{title}</Text>
        {action ? <TextLink {...action} /> : null}
      </View>
      {children}
    </View>
  );
}

/** Give `hint` instead of `label` for a button that shows only its icon. */
type ButtonProps = { label?: string; hint?: string; onPress: () => void; icon?: IconName; kind?: 'main' | 'white' | 'danger'; disabled?: boolean };

export function Button({ label, hint, onPress, icon, kind = 'white', disabled }: ButtonProps) {
  const tint = kind === 'main' ? color.onDark : kind === 'danger' ? color.warn : color.cobalt;
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={hint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, kind === 'main' && s.main, !label && s.iconOnly, disabled && s.disabled]}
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
      <Text style={type.field}>{label}</Text>
      <View style={[s.field, on && s.fieldOn, error ? { borderColor: color.warn } : null]}>
        {icon ? <Icon name={icon} tint={color.cobalt} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={color.inkSoft}
          selectionColor={color.cobalt}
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
  if (!asking) return <Button kind="danger" label={label} onPress={() => ask(true)} />;
  async function go() {
    setBusy(true);
    await onYes();
    setBusy(false);
    setAsking(false);
  }
  return (
    <Card>
      <Text style={type.label}>{question}</Text>
      <View style={s.pair}>
        <View style={s.fill}><Soft label={t.app.cancel} disabled={busy} onPress={() => ask(false)} /></View>
        <View style={s.fill}><Soft danger label={yes} disabled={busy} onPress={go} /></View>
      </View>
    </Card>
  );
}

/** A button that sits on a white card. */
export function Soft({ label, icon, hint, danger, disabled, onPress }: { label?: string; hint?: string; icon?: IconName; danger?: boolean; disabled?: boolean; onPress: () => void }) {
  const tint = danger ? color.warn : color.cobalt;
  return (
    <Touch accessibilityRole="button" accessibilityLabel={hint} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={[s.soft, disabled && s.disabled]}>
      {icon ? <Icon name={icon} size={20} tint={tint} /> : null}
      {label ? <Text style={[type.value, s.shrink, { color: tint, textAlign: 'center' }]}>{label}</Text> : null}
    </Touch>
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
      <Card>
        <Text style={[type.label, { color: color.warn }]}>{(cloud ? t.app : t.phone)[failed === 'load' ? 'loadFailed' : 'saveFailed']}</Text>
        {failed === 'load' ? <Soft icon="refresh" label={t.app.refresh} onPress={refresh} /> : null}
      </Card>
    </View>
  );
}

type Option<T extends string> = { value: T; label: string };

/** One choice from a few, as pills side by side. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T | null; onChange: (value: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.segments}>
      {options.map((o) => <View key={o.value} style={s.segment}><Pill label={o.label} on={o.value === value} onPress={() => onChange(o.value)} /></View>)}
    </View>
  );
}

export function Pill({ label, on, onPress, role = 'radio', icon }: { label: string; on: boolean; onPress: () => void; role?: 'radio' | 'checkbox' | 'button'; icon?: IconName }) {
  const checked = role === 'button' ? undefined : on;
  return (
    <Touch accessibilityRole={role} accessibilityState={{ checked }} aria-checked={checked} onPress={onPress} style={[s.pill, on && s.pillOn]}>
      {icon || (on && role === 'checkbox') ? <Icon name={icon ?? 'check'} size={18} tint={on ? color.onDark : color.cobalt} /> : null}
      <Text style={[type.value, s.shrink, { textAlign: 'center' }, on && s.onDark]}>{label}</Text>
    </Touch>
  );
}

export const Card = ({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) => <View style={[s.card, style]}>{children}</View>;

/** What an empty list says. */
export function Empty({ object, text }: { object: ObjectName; text: string }) {
  return (
    <Card style={s.empty}>
      <Thing name={object} size={64} />
      <Text style={[type.body, s.fill]}>{text}</Text>
    </Card>
  );
}

/** An outline icon on a pale square. */
export function Badge({ icon, size = 38 }: { icon: IconName; size?: number }) {
  return <View style={[s.badge, { width: size, height: size }]}><Icon name={icon} size={size * 0.54} tint={color.cobalt} /></View>;
}

export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0] ?? '').join('').toUpperCase();

/** The first letter of a name. */
export function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  return (
    <View style={[s.badge, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text allowFontScaling={false} style={{ fontFamily: font.semi, fontSize: size * 0.42, color: color.cobalt }}>{initials(name)[0] ?? '?'}</Text>
    </View>
  );
}

/** How far along something is, from 0 to 1. */
export function Bar({ part }: { part: number }) {
  const [width, setWidth] = useState(0);
  const at = useFollow(Math.min(Math.max(part, 0), 1));
  return (
    <View style={s.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Animated.View style={[s.trackFill, { width, transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }]} />
    </View>
  );
}

export function Stepper({ label, value, min = 1, max = 99, onChange }: { label: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <View style={s.fieldWrap}>
      <Text style={type.field}>{label}</Text>
      <View style={[s.row, s.stepper]}>
        <Soft icon="minus" hint={t.app.less(label)} disabled={value <= min} onPress={() => onChange(value - 1)} />
        <View style={s.fill}><Pop on={String(value)}><Text accessibilityLiveRegion="polite" style={[type.title, { textAlign: 'center' }]}>{value}</Text></Pop></View>
        <Soft icon="plus" hint={t.app.more(label)} disabled={value >= max} onPress={() => onChange(value + 1)} />
      </View>
    </View>
  );
}

/** A big total on navy. Navy is kept for totals, so use it once on a page. */
export function Panel({ label, amount, show, note, children }: { label: string; amount?: number; show?: (n: number) => string; note?: string; children?: ReactNode }) {
  return (
    <View accessibilityLiveRegion="polite" style={s.panel}>
      <Text style={[type.body, { color: color.onDarkSoft }]}>{label}</Text>
      {amount !== undefined && show ? <Count value={amount} show={show} adjustsFontSizeToFit numberOfLines={1} style={type.money} /> : null}
      {note ? <Text style={[type.small, s.onDark]}>{note}</Text> : null}
      {children}
    </View>
  );
}

type RowProps = {
  label: string;
  detail?: string;
  /** A word or amount at the end. A row that only opens something shows an arrow instead. */
  value?: string;
  tint?: string;
  /** Something small in front: an object, an icon or a letter. */
  object?: ObjectName;
  icon?: IconName;
  name?: string;
  front?: ReactNode;
  end?: ReactNode;
  tall?: boolean;
  onPress?: () => void;
};

/** One white list row. Every list in the app uses it. */
export function Row({ label, detail, value, tint = color.ink, object, icon, name, front, end, tall, onPress, ...a11y }: RowProps & Pick<ComponentProps<typeof Pressable>, 'accessibilityLabel' | 'accessibilityRole' | 'accessibilityState' | 'aria-checked'>) {
  const inside = (
    <>
      {front ?? (object ? <Thing name={object} size={42} /> : icon ? <Badge icon={icon} /> : name ? <Avatar name={name} /> : null)}
      <View style={[s.fill, { gap: 1 }]}>
        <Text style={type.label}>{label}</Text>
        {detail ? <Text style={type.small}>{detail}</Text> : null}
      </View>
      {value ? <Text style={[type.value, { color: tint }]}>{value}</Text> : null}
      {end ?? (onPress && !value ? <Icon name="chevron-right" size={22} tint={color.inkSoft} /> : null)}
    </>
  );
  const style = [s.row, tall && s.rowTall];
  return onPress ? <Touch accessibilityRole="button" {...a11y} onPress={onPress} style={style}>{inside}</Touch> : <View style={style}>{inside}</View>;
}

/** A white tile with its object, two or three to a line. */
export function Tile({ object, title, detail, small, onPress }: { object: ObjectName; title: string; detail?: string; small?: boolean; onPress: () => void }) {
  return (
    <Touch accessibilityRole="button" accessibilityLabel={detail ? `${title}. ${detail}` : title} onPress={onPress} style={[s.tile, small ? s.tileSmall : s.tileBig]}>
      <View style={{ alignItems: 'center' }}><Thing name={object} size={small ? 72 : 92} height={small ? 72 : 84} /></View>
      <View>
        <Text style={small ? [type.value, { textAlign: 'center' }] : type.label}>{title}</Text>
        {detail ? <Text style={type.small}>{detail}</Text> : null}
      </View>
    </Touch>
  );
}

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.page },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  section: { gap: space.m, marginTop: space.s },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 30 },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  list: { gap: 9 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  pair: { flexDirection: 'row', gap: space.m },
  onDark: { color: color.onDark },
  button: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: radius.button, backgroundColor: color.card },
  main: { backgroundColor: color.cobalt },
  iconOnly: { width: 48, minHeight: 48, paddingHorizontal: 0, borderRadius: 24 },
  soft: { minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs + 2, paddingHorizontal: space.m, borderRadius: 24, backgroundColor: color.page },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  fieldWrap: { gap: space.s },
  field: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.m, borderWidth: 2, borderColor: color.card, borderRadius: radius.row, paddingHorizontal: space.m, backgroundColor: color.card },
  fieldOn: { borderColor: color.cobalt },
  input: { flex: 1, minHeight: 48, paddingVertical: space.s, paddingHorizontal: 0, fontFamily: font.regular, fontSize: 16, color: color.ink, outlineWidth: 0 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1 },
  pill: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs + 2, paddingHorizontal: space.m, borderRadius: 24, backgroundColor: color.card },
  pillOn: { backgroundColor: color.navy },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, paddingHorizontal: space.m, borderRadius: radius.row, backgroundColor: color.card },
  rowTall: { minHeight: 86 },
  stepper: { paddingVertical: 4, paddingHorizontal: 4, minHeight: 56, borderRadius: 28 },
  card: { gap: space.m, padding: space.l, borderRadius: radius.card, backgroundColor: color.card },
  empty: { flexDirection: 'row', alignItems: 'center' },
  badge: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: color.page },
  panel: { gap: 5, padding: space.l + 2, borderRadius: radius.card + 2, backgroundColor: color.navy },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: color.track },
  trackFill: { height: 8, borderRadius: 4, backgroundColor: color.cobalt },
  tile: { padding: space.m, borderRadius: radius.card, backgroundColor: color.card, gap: space.s, justifyContent: 'space-between' },
  tileSmall: { flex: 1, minHeight: 118 },
  tileBig: { flexGrow: 1, flexBasis: '44%', minHeight: 154 },
});
