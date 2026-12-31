import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { placeById } from '@/data/places';
import { ME, type Status } from '@/data/trips';
import { lkr } from '@/lib/money';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { color, space, type } from '@/theme';
import { BackButton, Button, CheckRow, Field, Icon, type IconName, s, Section, Segments } from '@/ui';

const statuses: Status[] = ['going', 'maybe', 'no'];
const statusLook: Record<Status, { name: IconName; tint: string }> = {
  going: { name: 'check-circle', tint: color.good },
  maybe: { name: 'help-circle-outline', tint: color.inkSoft },
  no: { name: 'close-circle-outline', tint: color.warn },
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export default function TripHome() {
  const { trip, change } = useTrip();
  const { top } = useSafeAreaInsets();
  const [boarding, setBoarding] = useState(false);
  const [notice, setNotice] = useState('');
  const [item, setItem] = useState('');

  const me = trip.members.find((m) => m.id === ME)!;
  const people = [...trip.members].sort((a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status));
  const going = people.filter((m) => m.status === 'going');
  const onBoard = going.filter((m) => trip.boarded.includes(m.id)).length;
  const paid = trip.collected[ME] ?? 0;
  const pinned = trip.notices.filter((n) => n.pinned);
  const others = trip.notices.filter((n) => !n.pinned);

  function postNotice() {
    const text = notice.trim();
    if (!text) return;
    change((x) => ({ notices: [...x.notices, { id: 'n' + Date.now(), text, by: me.name, pinned: false }] }));
    setNotice('');
  }

  function addItem() {
    const name = item.trim();
    if (!name) return;
    change((x) => ({ items: [...x.items, { id: 'i' + Date.now(), name, who: me.name, packed: false }] }));
    setItem('');
  }

  return (
    <View style={s.page}>
      <StatusBar style="dark" />
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <Image source={placeById[trip.photoId].photo} style={local.photo} accessible={false} />
        <View style={[local.back, { top: top + space.s }]}><BackButton /></View>
        <View style={[s.band, { paddingTop: space.l }]}>
          <View style={s.column}>
            <Text accessibilityRole="header" style={[type.headline, s.onTeal]}>{trip.name}</Text>
            {trip.dates ? <Text style={[type.body, { color: color.onTealSoft }]}>{trip.dates}</Text> : null}
          </View>
        </View>
        <View style={[s.column, s.content]}>
          {pinned.map((n) => (
            <View key={n.id} style={[s.sand, local.pinned]}>
              <View accessible accessibilityLabel={t.home.pinned}><Icon name="pin" /></View>
              <Text style={[type.label, s.fill]}>{n.text}</Text>
            </View>
          ))}

          <Section title={t.home.coming}>
            <Segments
              label={t.home.coming}
              options={statuses.map((value) => ({ value, label: t.home.status[value] }))}
              value={me.status}
              onChange={(status) => change((x) => ({ members: x.members.map((m) => (m.id === ME ? { ...m, status } : m)) }))}
            />
          </Section>

          <Section title={t.home.share}>
            <Text style={type.body}>
              {trip.due === 0 ? t.home.shareNone : paid >= trip.due ? t.home.sharePaid(lkr(paid)) : t.home.shareLeft(lkr(trip.due - paid), lkr(trip.due))}
            </Text>
            <Button label={t.home.seeMoney} icon="cash-multiple" onPress={() => router.navigate(`/trip/${trip.id}/money`)} />
          </Section>

          <Section title={boarding ? t.home.board : t.home.people}>
            {boarding ? (
              <View>
                <Text accessibilityLiveRegion="polite" style={type.label}>{t.home.boardCount(onBoard, going.length)}</Text>
                {going.map((m) => (
                  <CheckRow key={m.id} label={m.name} on={trip.boarded.includes(m.id)} onPress={() => change((x) => ({ boarded: toggle(x.boarded, m.id) }))} />
                ))}
              </View>
            ) : (
              <View>
                {people.map((m) => (
                  <View key={m.id} style={s.row}>
                    <Icon {...statusLook[m.status]} />
                    <View style={s.fill}>
                      <Text style={type.body}>{m.id === ME ? `${m.name} (${t.app.you})` : m.name}</Text>
                      {m.organiser ? <Text style={type.small}>{t.home.organiser}</Text> : null}
                    </View>
                    <Text style={type.small}>{t.home.status[m.status]}</Text>
                  </View>
                ))}
              </View>
            )}
            {me.organiser ? <Button icon="bus" label={boarding ? t.home.boardDone : t.home.boardStart} onPress={() => setBoarding(!boarding)} /> : null}
          </Section>

          <Section title={t.home.notices}>
            {trip.notices.length === 0 ? <Text style={type.body}>{t.home.noNotices}</Text> : null}
            {others.map((n) => (
              <View key={n.id} style={local.notice}>
                <Text style={type.body}>{n.text}</Text>
                <Text style={type.small}>{n.by}</Text>
              </View>
            ))}
            {me.organiser ? (
              <>
                <Field label={t.home.notice} value={notice} onChangeText={setNotice} multiline />
                <Button label={t.home.post} disabled={!notice.trim()} onPress={postNotice} />
              </>
            ) : null}
          </Section>

          <Section title={t.home.items}>
            {trip.items.length === 0 ? <Text style={type.body}>{t.home.noItems}</Text> : null}
            <View>
              {trip.items.map((i) => (
                <CheckRow
                  key={i.id}
                  label={i.name}
                  detail={t.home.broughtBy(i.who)}
                  on={i.packed}
                  onPress={() => change((x) => ({ items: x.items.map((y) => (y.id === i.id ? { ...y, packed: !y.packed } : y)) }))}
                />
              ))}
            </View>
            <Field label={t.home.item} value={item} onChangeText={setItem} onSubmitEditing={addItem} returnKeyType="done" />
            <Button label={t.home.addItem} disabled={!item.trim()} onPress={addItem} />
          </Section>

          {trip.emergency ? (
            <Section title={t.home.emergency}>
              <Text style={type.body}>{`${trip.emergency.name}, ${trip.emergency.phone}`}</Text>
              <Button icon="phone" label={t.home.call(trip.emergency.name)} onPress={() => Linking.openURL('tel:' + trip.emergency!.phone.replace(/\s/g, ''))} />
            </Section>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const local = StyleSheet.create({
  photo: { width: '100%', height: 280 },
  back: { position: 'absolute', left: space.m },
  pinned: { flexDirection: 'row', gap: space.m },
  notice: { gap: space.xs, paddingBottom: space.m, borderBottomWidth: 1, borderBottomColor: color.line },
});
