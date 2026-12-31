import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Text, View } from 'react-native';
import { type Kind, placeById } from '@/data/places';
import { type AiError, askForPlan, reportPlan } from '@/lib/ai';
import { dayCount, parseRange } from '@/lib/dates';
import { addPlan, type Answers, MAX_DAYS, type Plan } from '@/lib/plan';
import { roadKm } from '@/lib/route';
import { Screen } from '@/menu';
import { objectFor, Thing } from '@/objects';
import { Bob, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Field, Pill, s, Section, Segments, TextLink } from '@/ui';

const kinds = (Object.keys(t.places.kind) as (Kind | 'all')[]).filter((k) => k !== 'all');

/** Asks a few questions, shows the AI's plan, and changes the tour only when the organiser adds it. */
export function PlanWithAI({ onClose }: { onClose: () => void }) {
  const { trip, change } = useTrip();
  const range = parseRange(trip.dates);
  const [days, setDays] = useState(range ? Math.min(dayCount(range), MAX_DAYS) : 2);
  const [from, setFrom] = useState('');
  const [interests, setInterests] = useState<Kind[]>([]);
  const [pace, setPace] = useState<Answers['pace']>('relaxed');
  const [note, setNote] = useState('');
  const [needTown, setNeedTown] = useState(false);
  const [error, setError] = useState<AiError>();
  const [waiting, setWaiting] = useState(false);
  const [plan, setPlan] = useState<Plan>();
  const request = useRef<AbortController>(null);

  useEffect(() => () => request.current?.abort(), []);

  function back() {
    if (waiting) {
      request.current?.abort();
      setWaiting(false);
    } else if (plan) setPlan(undefined);
    else {
      smooth();
      onClose();
    }
  }
  useFocusEffect(
    useCallback(() => {
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        back();
        return true;
      });
      return () => listener.remove();
    }, [waiting, plan]),
  );

  async function ask() {
    setNeedTown(!from.trim());
    if (!from.trim()) return;
    const mine = new AbortController();
    request.current = mine;
    setError(undefined);
    setWaiting(true);
    const answer = await askForPlan({ days, from: from.trim(), interests, pace, note: note.trim() }, mine.signal);
    if (mine.signal.aborted) return;
    setWaiting(false);
    if (typeof answer === 'string') setError(answer);
    else setPlan(answer);
  }

  if (waiting) {
    return (
      <Screen object="map" key="waiting" title={t.ai.title} subtitle={trip.name} onBack={back}>
        <View accessibilityLiveRegion="polite" style={[s.card, { alignItems: 'center' }]}>
          <Bob by={14} duration={600}><Thing name="plane" size={170} height={100} /></Bob>
          <ActivityIndicator size="large" color={color.cobalt} />
          <Text style={[type.label, { textAlign: 'center' }]}>{t.ai.waiting}</Text>
        </View>
        <Button label={t.app.cancel} onPress={back} />
      </Screen>
    );
  }

  if (plan) {
    return (
      <Screen object="map" key="plan" title={t.ai.yourPlan} subtitle={trip.name} onBack={back}>
        <Text style={type.body}>{t.ai.check}</Text>
        {plan.days.map((stops, i) => {
          const before = plan.days[i - 1]?.at(-1);
          const km = roadKm([...(before ? [before] : []), ...stops].map((x) => x.id));
          return (
            <Section key={i} title={t.tour.day(i + 1)}>
              {km ? <Text style={type.small}>{t.ai.distance(km)}</Text> : null}
              {stops.map(({ id, why }) => (
                <View key={id} style={s.card}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Thing name={objectFor(placeById[id])} size={56} />
                    <Text style={[type.title, s.fill]}>{placeById[id].name}</Text>
                  </View>
                  <Text style={type.small}>{[placeById[id].area, placeById[id].best && t.places.best(placeById[id].best)].filter(Boolean).join('. ')}</Text>
                  <Text style={type.body}>{why}</Text>
                </View>
              ))}
            </Section>
          );
        })}
        <Text style={type.small}>{t.ai.addNote}</Text>
        <Button
          kind="main"
          label={t.ai.add}
          onPress={() => {
            change((x) => ({ days: addPlan(x.days, plan) }));
            onClose();
          }}
        />
        <Button label={t.ai.discard} onPress={() => setPlan(undefined)} />
        <Report plan={plan} />
      </Screen>
    );
  }

  return (
    <Screen object="map" key="form" title={t.ai.title} subtitle={trip.name} onBack={back}>
      <Text style={type.body}>{t.ai.intro}</Text>
      {error ? (
        <View accessibilityRole="alert" style={s.card}>
          <Text style={[type.label, { color: color.warn }]}>{t.ai.errors[error]}</Text>
        </View>
      ) : null}
      <Text style={type.label}>{t.ai.days}</Text>
      <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.ai.days}>
        {Array.from({ length: MAX_DAYS }, (_, i) => i + 1).map((n) => <Pill key={n} label={String(n)} on={days === n} onPress={() => setDays(n)} />)}
      </View>
      <Field label={t.ai.from} placeholder={t.ai.fromHint} value={from} maxLength={60} onChangeText={setFrom} error={needTown ? t.ai.needFrom : undefined} />
      <Text style={type.label}>{t.ai.interests}</Text>
      <View style={s.wrap}>
        {kinds.map((k) => (
          <Pill key={k} role="checkbox" label={t.places.kind[k]} on={interests.includes(k)} onPress={() => setInterests((all) => (all.includes(k) ? all.filter((x) => x !== k) : [...all, k]))} />
        ))}
      </View>
      <Text style={type.label}>{t.ai.pace}</Text>
      <Segments label={t.ai.pace} options={[{ value: 'relaxed', label: t.ai.relaxed }, { value: 'full', label: t.ai.full }]} value={pace} onChange={setPace} />
      <Field label={t.ai.note} placeholder={t.ai.noteHint} value={note} maxLength={200} multiline onChangeText={setNote} />
      <Text style={type.small}>{t.ai.sent}</Text>
      <Button kind="main" label={t.ai.make} onPress={ask} />
      <Text style={type.small}>{t.ai.limit}</Text>
    </Screen>
  );
}

function Report({ plan }: { plan: Plan }) {
  const [state, setState] = useState<'closed' | 'open' | 'busy' | 'failed' | 'sent'>('closed');
  const [reason, setReason] = useState('');
  if (state === 'sent') return <Text accessibilityLiveRegion="polite" style={[type.body, { color: color.good }]}>{t.ai.reported}</Text>;
  if (state === 'closed') return <TextLink label={t.ai.report} onPress={() => { smooth(); setState('open'); }} />;
  return (
    <View style={s.card}>
      <Field label={t.ai.reason} placeholder={t.ai.reasonHint} value={reason} maxLength={500} multiline onChangeText={setReason} error={state === 'failed' ? t.ai.reportFailed : undefined} />
      <Text style={type.small}>{t.ai.reportNote}</Text>
      <Button kind="main" label={t.ai.send} disabled={state === 'busy'} onPress={async () => { setState('busy'); setState((await reportPlan(plan, reason.trim())) ? 'sent' : 'failed'); }} />
      {state === 'busy' ? null : <TextLink label={t.app.cancel} onPress={() => { smooth(); setState('closed'); }} />}
    </View>
  );
}
