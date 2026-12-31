import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Guide, Island, Scene, sceneFor, sceneTone } from '@/art';
import { placeById } from '@/data/places';
import type { Stop } from '@/data/trips';
import { ai } from '@/lib/ai';
import { openRoute } from '@/lib/maps';
import { roughKm } from '@/lib/plan';
import { PlanWithAI } from '@/plan-with-ai';
import { PlaceMap } from '@/place-map';
import { Screen } from '@/menu';
import { Bob, Rise, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, font, radius, space, type Tone, tones, type } from '@/theme';
import { Button, Card, Field, Icon, s, Section } from '@/ui';

const dayTones: Tone[] = ['coral', 'sky', 'leaf', 'lilac', 'sun'];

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

export default function Tour() {
  const { trip, change } = useTrip();
  const [adding, setAdding] = useState<number | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const stopsNow = trip.days.flat();
  const onMap = [...new Set(stopsNow.map((x) => x.placeId))].flatMap((id) => (id && placeById[id]) || []);
  const last = trip.days.length - 1;
  const km = roughKm(stopsNow.flatMap((x) => (x.placeId && placeById[x.placeId] ? [x.placeId] : [])));

  if (planning) return <PlanWithAI onClose={() => setPlanning(false)} />;
  return (
    <Screen
      phoneOnly
      tone="sky"
      buddy="route"
      title={t.tour.title}
      subtitle={trip.name}
      band={
        <View style={local.overview}>
          <Island places={onMap} height={132} />
          <View style={[s.fill, { gap: space.xs }]}>
            <Text style={[type.headline, s.onDark]}>{t.tour.summary(trip.days.length, stopsNow.length)}</Text>
            {km ? <Text style={[type.small, { color: color.onDarkSoft }]}>{t.tour.km(km)}</Text> : null}
          </View>
        </View>
      }
    >
      {ai ? (
        <Card tone="lilac">
          <View style={local.offer}>
            <Bob><Guide size={92} /></Bob>
            <Text style={[type.label, s.fill]}>{t.ai.offer}</Text>
          </View>
          <Button kind="main" icon="creation" label={t.ai.title} onPress={() => { setAdding(null); setEditing(null); setPlanning(true); }} />
        </Card>
      ) : null}
      {trip.days.map((stops, day) => {
        const tone = tones[dayTones[day % dayTones.length]];
        return (
          <Rise key={day} order={day} style={local.day}>
            <View style={local.dayHead}>
              <View style={[local.dayTag, { backgroundColor: tone.mid }]}><Text accessibilityRole="header" style={type.title}>{t.tour.day(day + 1)}</Text></View>
              {stops.length ? <Button kind="text" icon="directions" hint={t.tour.route} onPress={() => openRoute(stops)} /> : null}
              {!stops.length && trip.days.length > 1 ? <Button kind="text" icon="close" hint={t.tour.removeDay(day + 1)} onPress={() => { setAdding(null); change((x) => ({ days: x.days.filter((_, n) => n !== day) })); }} /> : null}
            </View>
            {stops.length === 0 ? <Text style={type.body}>{t.tour.empty}</Text> : null}
            {stops.map((stop, i) => editing === stop.id ? (
              <StopForm
                key={stop.id}
                stop={stop}
                onCancel={() => { smooth(); setEditing(null); }}
                onSave={(next) => {
                  change((x) => ({ days: x.days.map((d) => d.map((y) => (y.id === stop.id ? next : y))) }));
                  setEditing(null);
                }}
              />
            ) : (
              <View key={stop.id} style={local.stop}>
                {i < stops.length - 1 ? <View style={[local.road, { borderColor: tone.mid }]} /> : null}
                <Pressable accessibilityRole="button" accessibilityLabel={t.tour.options(stop.name)} accessibilityState={{ expanded: open === stop.id }} aria-expanded={open === stop.id} onPress={() => { smooth(); setOpen(open === stop.id ? null : stop.id); }} style={({ pressed }) => [local.stopMain, pressed && s.pressed]}>
                  <StopArt stop={stop} number={i + 1} deep={tone.deep} />
                  <View style={[local.ticket, open === stop.id && { backgroundColor: tone.bg }]}>
                    <View style={s.fill}>
                      {stop.time ? <Text style={[type.small, { color: tone.deep, fontFamily: font.bold }]}>{stop.time}</Text> : null}
                      <Text style={type.label}>{stop.name}</Text>
                      {stop.note ? <Text style={type.small}>{stop.note}</Text> : null}
                    </View>
                    <Icon name={open === stop.id ? 'chevron-up' : 'dots-horizontal'} tint={color.inkSoft} />
                  </View>
                </Pressable>
                {open === stop.id ? (
                  <View style={local.tools}>
                    <Button icon="pencil" label={t.tour.editStop} onPress={() => { smooth(); setOpen(null); setEditing(stop.id); }} />
                    <Button icon="arrow-up" hint={t.tour.earlier(stop.name)} disabled={day === 0 && i === 0} onPress={() => change((x) => ({ days: move(x.days, day, i, -1) }))} />
                    <Button icon="arrow-down" hint={t.tour.later(stop.name)} disabled={day === last && i === stops.length - 1} onPress={() => change((x) => ({ days: move(x.days, day, i, 1) }))} />
                    <Button icon="trash-can-outline" hint={t.tour.remove(stop.name)} onPress={() => change((x) => ({ days: x.days.map((d) => d.filter((y) => y.id !== stop.id)) }))} />
                  </View>
                ) : null}
              </View>
            ))}
            {adding === day ? (
              <StopForm
                onCancel={() => { smooth(); setAdding(null); }}
                onSave={(stop) => {
                  change((x) => ({ days: x.days.map((d, i) => (i === day ? [...d, stop] : d)) }));
                  setAdding(null);
                }}
              />
            ) : (
              <View style={s.wrap}>
                <Button icon="compass" label={t.tour.addPlace} onPress={() => router.navigate(`/trip/${trip.id}/places`)} />
                <Button icon="plus" label={t.tour.addStop} onPress={() => { smooth(); setAdding(day); }} />
              </View>
            )}
          </Rise>
        );
      })}
      <Button kind="main" icon="calendar-plus" label={t.tour.addDay} onPress={() => change((x) => ({ days: [...x.days, []] }))} />
      {onMap.length ? (
        <Section title={t.tour.onMap}>
          <Text style={type.small}>{t.tour.onMapNote}</Text>
          <PlaceMap shown={onMap} picked={picked} onPick={setPicked} />
          {picked && placeById[picked] ? <Text accessibilityLiveRegion="polite" style={type.label}>{`${placeById[picked].name}, ${placeById[picked].area}`}</Text> : null}
        </Section>
      ) : null}
    </Screen>
  );
}

/** The place's drawing with its number, or only a number for someone's own stop. */
function StopArt({ stop, number, deep }: { stop: Stop; number: number; deep: string }) {
  const place = stop.placeId ? placeById[stop.placeId] : undefined;
  const scene = sceneFor(place);
  return (
    <View style={[local.art, { backgroundColor: place ? tones[sceneTone[scene]].bg : color.fill }]}>
      {place ? <Scene name={scene} width={58} height={52} /> : <Icon name="map-marker" size={30} tint={deep} />}
      <View style={[local.number, { backgroundColor: deep }]}><Text allowFontScaling={false} style={local.numberText}>{number}</Text></View>
    </View>
  );
}

function StopForm({ stop, onSave, onCancel }: { stop?: Stop; onSave: (stop: Stop) => void; onCancel: () => void }) {
  const [name, setName] = useState(stop?.name ?? '');
  const [time, setTime] = useState(stop?.time ?? '');
  const [note, setNote] = useState(stop?.note ?? '');
  const [error, setError] = useState<string>();
  function save() {
    if (!name.trim()) return setError(t.tour.needStop);
    onSave({ id: stop?.id ?? 's' + Date.now(), placeId: stop?.placeId, name: name.trim(), time: time.trim(), note: note.trim() });
  }
  return (
    <Card>
      <Field icon="map-marker-outline" label={t.tour.stop} placeholder={t.tour.stopHint} value={name} onChangeText={setName} error={error} />
      <Field icon="clock-outline" label={t.tour.time} placeholder={t.tour.timeHint} value={time} onChangeText={setTime} />
      <Field icon="note-text-outline" label={t.tour.note} placeholder={t.tour.noteHint} value={note} maxLength={200} onChangeText={setNote} />
      <Button kind="main" label={stop ? t.app.save : t.tour.addStop} onPress={save} />
      <Button kind="white" label={t.app.cancel} onPress={onCancel} />
    </Card>
  );
}

const local = StyleSheet.create({
  overview: { flexDirection: 'row', alignItems: 'center', gap: space.xl, padding: space.l, paddingHorizontal: space.xl, borderRadius: radius.card, backgroundColor: color.night },
  offer: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  day: { gap: space.m, marginTop: space.s },
  dayHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dayTag: { paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: 20, borderBottomLeftRadius: 6 },
  stop: { gap: space.s },
  stopMain: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  road: { position: 'absolute', left: 31, top: 34, bottom: -46, borderLeftWidth: 4, borderStyle: 'dashed' },
  art: { width: 66, height: 66, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  number: { position: 'absolute', right: -5, bottom: -5, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: color.page },
  numberText: { fontFamily: font.black, fontSize: 12, color: color.onDark },
  ticket: { flex: 1, minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.l, paddingVertical: space.m, borderRadius: 22, backgroundColor: color.fill },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, paddingLeft: 78 },
});
