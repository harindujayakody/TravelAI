import { Text, View } from 'react-native';
import type { Stop } from '@/data/trips';
import { dayTitle } from '@/lib/dates';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, goBack, Row, s, Section, Soft } from '@/ui';

/** Moves a stop one place. Past the end of a day it goes into the next one. */
function move(days: Stop[][], day: number, index: number, step: -1 | 1): Stop[][] {
  const next = days.map((stops) => [...stops]);
  const [stop] = next[day].splice(index, 1);
  const to = index + step;
  if (to < 0) next[day - 1].push(stop);
  else if (to > next[day].length) next[day + 1].unshift(stop);
  else next[day].splice(to, 0, stop);
  return next;
}

export default function Order() {
  const { trip, change } = useTrip();
  const last = trip.days.length - 1;
  return (
    <Screen object="clipboard" title={t.tour.reorder} subtitle={t.tour.reorderNote} action={<Button kind="main" label={t.dates.done} onPress={goBack} />}>
      {trip.days.map((stops, day) => (
        <Section key={day} title={[t.tour.day(day + 1), dayTitle(trip.dates, day)].filter(Boolean).join(' · ')}>
          {stops.length ? null : <Text style={type.body}>{t.tour.free}</Text>}
          <View style={s.list}>
            {stops.map((stop, i) => (
              <Row
                key={stop.id}
                label={stop.name}
                detail={stop.time || undefined}
                end={(
                  <View style={[s.pair, { gap: 6 }]}>
                    <Soft icon="arrow-up" hint={t.tour.earlier(stop.name)} disabled={day === 0 && i === 0} onPress={() => change((x) => ({ days: move(x.days, day, i, -1) }))} />
                    <Soft icon="arrow-down" hint={t.tour.later(stop.name)} disabled={day === last && i === stops.length - 1} onPress={() => change((x) => ({ days: move(x.days, day, i, 1) }))} />
                  </View>
                )}
              />
            ))}
          </View>
        </Section>
      ))}
    </Screen>
  );
}
