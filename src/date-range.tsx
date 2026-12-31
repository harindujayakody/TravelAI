import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayCount, formatDates, monthGrid, parseRange, parts, pickDay, today } from '@/lib/dates';
import { smooth } from '@/motion';
import { t } from '@/strings';
import { color, font, space, tones, type } from '@/theme';
import { Button, Icon, s } from '@/ui';

/** A field that opens a calendar. Tap the first day, then the last day. */
export function DateRange({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const range = parseRange(value);
  const [open, setOpen] = useState(false);
  const [choosingEnd, setChoosingEnd] = useState(false);
  const [shown, setShown] = useState(() => parts(range?.start ?? today()));
  const now = today();

  function toggle() {
    smooth();
    setShown(parts(range?.start ?? now));
    setChoosingEnd(false);
    setOpen(!open);
  }
  function move(by: number) {
    const month = shown.year * 12 + shown.month + by;
    setShown({ year: Math.floor(month / 12), month: month % 12, day: 1 });
  }
  function pick(day: string) {
    const next = pickDay(value, day, choosingEnd);
    // Still one day after a tap on an earlier day: the last day is chosen next.
    setChoosingEnd(!choosingEnd || day < range!.start);
    onChange(next);
  }

  return (
    <View style={s.fieldWrap}>
      <Text style={type.label}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${formatDates(value) || t.dates.choose}`} accessibilityState={{ expanded: open }} aria-expanded={open} onPress={toggle} style={[s.field, open && s.fieldOn]}>
        <Icon name="calendar-range" tint={color.violet} />
        <Text style={[type.body, s.fill, !value && { color: color.inkSoft }]}>{formatDates(value) || t.dates.choose}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} tint={color.inkSoft} />
      </Pressable>
      {open ? (
        <View style={local.calendar}>
          <View style={local.head}>
            <Button kind="white" icon="chevron-left" hint={t.dates.earlier} onPress={() => move(-1)} />
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={type.label}>{`${t.dates.months[shown.month]} ${shown.year}`}</Text>
            <Button kind="white" icon="chevron-right" hint={t.dates.later} onPress={() => move(1)} />
          </View>
          <View style={local.grid} accessible={false} importantForAccessibility="no-hide-descendants">
            {t.dates.weekdays.map((d) => <Text key={d} style={[type.small, local.weekday]}>{d}</Text>)}
          </View>
          <View style={local.grid}>
            {monthGrid(shown.year, shown.month).map((day, i) => {
              if (!day) return <View key={i} style={local.cell} />;
              const first = day === range?.start;
              const last = day === range?.end;
              const inside = !!range && day >= range.start && day <= range.end;
              const end = first || last;
              return (
                <Pressable key={day} accessibilityRole="button" accessibilityLabel={formatDates(`${day}/${day}`)} accessibilityState={{ selected: inside }} aria-pressed={inside} onPress={() => pick(day)} style={local.cell}>
                  {inside && range.start !== range.end ? <View style={[local.band, first && { left: '50%' }, last && { right: '50%' }]} /> : null}
                  {/* The key makes a new view: Android drops the round corners when a color is added to an old one. */}
                  <View key={end ? 'end' : 'day'} style={[local.day, day === now && local.today, end && local.end]}>
                    <Text style={[type.body, (end || day === now) && { fontFamily: font.bold }, end && s.onDark]}>{Number(day.slice(8))}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={local.foot}>
            <Text accessibilityLiveRegion="polite" style={[type.small, s.fill]}>{!range ? t.dates.pickFirst : choosingEnd ? t.dates.pickLast : t.dates.length(dayCount(range))}</Text>
            {value ? <Button kind="text" label={t.dates.clear} onPress={() => { setChoosingEnd(false); onChange(''); }} /> : null}
            <Button kind="text" label={t.dates.done} onPress={toggle} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const local = StyleSheet.create({
  calendar: { padding: space.m, borderRadius: 26, backgroundColor: color.fill },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center' },
  cell: { width: `${100 / 7}%`, height: 48, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', top: 4, bottom: 4, left: 0, right: 0, backgroundColor: tones.coral.bg },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: color.action },
  end: { backgroundColor: color.action },
  foot: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.s },
});
