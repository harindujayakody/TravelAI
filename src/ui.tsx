import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/strings';
import { color, space, type } from '@/theme';

export type IconName = ComponentProps<typeof MaterialDesignIcons>['name'];

export function Icon({ name, size = 22, tint = color.ink }: { name: IconName; size?: number; tint?: string }) {
  return <MaterialDesignIcons name={name} size={size} color={tint} />;
}

export function BackButton({ plain }: { plain?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.app.back}
      onPress={() => router.dismissTo('/')}
      style={({ pressed }) => [s.back, plain ? null : s.backSolid, pressed && s.pressed]}
    >
      <Icon name="arrow-left" size={24} tint={plain ? color.onTeal : color.ink} />
    </Pressable>
  );
}

/** Teal bar, then scrolling content. `band` continues the teal area under the title. */
export function Screen({ title, subtitle, band, children }: { title: string; subtitle: string; band?: ReactNode; children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={s.page}>
      <View style={[s.bar, { paddingTop: top + space.s }]}>
        <BackButton plain />
        <View style={s.fill}>
          <Text accessibilityRole="header" style={[type.title, s.onTeal]}>{title}</Text>
          <Text numberOfLines={1} style={[type.small, { color: color.onTealSoft }]}>{subtitle}</Text>
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {band ? <View style={s.band}><View style={s.column}>{band}</View></View> : null}
        <View style={[s.column, s.content]}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={type.title}>{title}</Text>
      {children}
    </View>
  );
}

type ButtonProps = { label: string; onPress: () => void; icon?: IconName; kind?: 'main' | 'outline' | 'text'; disabled?: boolean };

export function Button({ label, onPress, icon, kind = 'outline', disabled }: ButtonProps) {
  const tint = kind === 'main' ? color.ink : color.teal;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, s[kind], pressed && s.pressed, disabled && s.disabled]}
    >
      {icon ? <Icon name={icon} size={20} tint={tint} /> : null}
      <Text style={[type.label, s.shrink, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, error, note, ...input }: TextInputProps & { label: string; error?: string; note?: string }) {
  return (
    <View style={s.fieldWrap}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.inkSoft}
        selectionColor={color.teal}
        {...input}
        style={[s.field, error ? { borderColor: color.warn } : null]}
      />
      {error ? <Text accessibilityRole="alert" style={[type.small, { color: color.warn }]}>{error}</Text> : null}
      {note ? <Text style={type.small}>{note}</Text> : null}
    </View>
  );
}

type Option<T extends string> = { value: T; label: string };

/** One choice from a few, joined in a single row. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.segments}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(o.value)} style={[s.segment, on && s.segmentOn]}>
            <Text style={[type.small, s.segmentText, on && s.onTeal]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress, role = 'radio' }: { label: string; on: boolean; onPress: () => void; role?: 'radio' | 'checkbox' }) {
  return (
    <Pressable accessibilityRole={role} accessibilityState={{ checked: on }} aria-checked={on} onPress={onPress} style={[s.chip, on && s.chipOn]}>
      {on ? <Icon name="check" size={18} tint={color.teal} /> : null}
      <Text style={[type.small, { color: on ? color.teal : color.ink, fontWeight: '600' }]}>{label}</Text>
    </Pressable>
  );
}

export function CheckRow({ label, detail, on, onPress }: { label: string; detail?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} onPress={onPress} style={({ pressed }) => [s.row, pressed && s.pressed]}>
      <Icon name={on ? 'checkbox-marked' : 'checkbox-blank-outline'} size={26} tint={on ? color.good : color.field} />
      <View style={s.fill}>
        <Text style={type.body}>{label}</Text>
        {detail ? <Text style={type.small}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

/** A name on the left and an amount on the right. */
export function Line({ label, value, onTeal, strong }: { label: string; value: string; onTeal?: boolean; strong?: boolean }) {
  const tint = onTeal ? { color: color.onTeal } : null;
  return (
    <View style={s.line}>
      <Text style={[strong ? type.title : type.body, s.fill, tint]}>{label}</Text>
      <Text style={[type.money, strong && s.strong, tint]}>{value}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.surface },
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: color.teal, paddingHorizontal: space.xs, paddingBottom: space.s },
  band: { backgroundColor: color.teal, paddingHorizontal: space.l, paddingTop: space.xs, paddingBottom: space.l },
  column: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  content: { padding: space.l, paddingBottom: space.xxl, gap: space.l },
  section: { gap: space.m, marginTop: space.m },
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  onTeal: { color: color.onTeal },
  strong: { fontSize: 19, lineHeight: 25, fontWeight: '700' },
  back: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  backSolid: { backgroundColor: color.surface },
  button: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: 24 },
  main: { backgroundColor: color.orange },
  outline: { borderWidth: 1, borderColor: color.teal },
  text: { alignSelf: 'flex-start', paddingHorizontal: space.s },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
  fieldWrap: { gap: space.xs + 2 },
  field: { minHeight: 52, borderWidth: 1, borderColor: color.field, borderRadius: 8, paddingHorizontal: space.m, paddingVertical: space.s, fontSize: 16, color: color.ink, backgroundColor: color.surface },
  segments: { flexDirection: 'row', borderWidth: 1, borderColor: color.teal, borderRadius: 24, overflow: 'hidden' },
  segment: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  segmentOn: { backgroundColor: color.teal },
  segmentText: { color: color.teal, fontWeight: '600', textAlign: 'center' },
  chip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.m, borderWidth: 1, borderColor: color.field, borderRadius: 8 },
  chipOn: { backgroundColor: color.tealSoft, borderColor: color.teal },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, borderBottomWidth: 1, borderBottomColor: color.line },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: space.m, paddingVertical: space.xs },
  form: { gap: space.m, padding: space.l, borderRadius: 12, backgroundColor: color.tealSoft },
  sand: { gap: space.s, padding: space.l, borderRadius: 12, backgroundColor: color.sand },
});
