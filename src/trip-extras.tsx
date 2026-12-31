import { useState } from 'react';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';
import type { Item, Notice } from '@/data/trips';
import { Rise, smooth } from '@/motion';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { space, tones, type } from '@/theme';
import { Avatar, Bar, Button, Card, CheckRow, Chip, Empty, Field, s, Section, Segments } from '@/ui';

/** Closing the share sheet, or a browser without one, is not an error. */
export const shareText = (message: string) => Share.share({ message }).catch(() => {});

export function Notices() {
  const { trip, me, change } = useTrip();
  const [text, setText] = useState('');
  const sorted = [...trip.notices.filter((n) => n.pinned), ...trip.notices.filter((n) => !n.pinned)];

  function post() {
    change((x) => ({ notices: [{ id: 'n' + Date.now(), text: text.trim(), by: me.name, pinned: false }, ...x.notices] }));
    setText('');
  }

  return (
    <>
      {me.organiser ? (
        <Card>
          <Field label={t.home.notice} icon="bullhorn-outline" value={text} onChangeText={setText} multiline />
          <Button kind="main" icon="send" label={t.home.post} disabled={!text.trim()} onPress={post} />
        </Card>
      ) : null}
      {sorted.length === 0 ? <Empty buddy="bell" tone="coral" text={t.home.noNotices} /> : null}
      {sorted.map((n, i) => <Rise key={n.id} order={i}><NoticeRow notice={n} /></Rise>)}
    </>
  );
}

function NoticeRow({ notice }: { notice: Notice }) {
  const { trip, me, change } = useTrip();
  return (
    <Card tone={notice.pinned ? 'sun' : 'coral'}>
      <View style={local.who}>
        <Avatar name={notice.by} size={38} />
        <Text style={[type.label, s.fill]}>{notice.by}</Text>
        {notice.pinned ? <Text style={[type.small, { color: tones.sun.deep }]}>{t.home.pinned}</Text> : null}
      </View>
      <Text style={type.title}>{notice.text}</Text>
      <View style={s.wrap}>
        <Button kind="white" icon="share-variant" hint={t.home.shareNotice(notice.text)} onPress={() => shareText(`${trip.name}: ${notice.text}`)} />
        {me.organiser ? (
          <>
            <Button
              kind="white"
              icon={notice.pinned ? 'pin-off' : 'pin'}
              hint={(notice.pinned ? t.home.unpin : t.home.pin)(notice.text)}
              onPress={() => change((x) => ({ notices: x.notices.map((n) => (n.id === notice.id ? { ...n, pinned: !n.pinned } : n)) }))}
            />
            <Button kind="white" icon="delete-outline" hint={t.home.deleteNotice(notice.text)} onPress={() => change((x) => ({ notices: x.notices.filter((n) => n.id !== notice.id) }))} />
          </>
        ) : null}
      </View>
    </Card>
  );
}

type List = keyof typeof t.home.lists;
const lists = Object.entries(t.home.lists).map(([value, label]) => ({ value: value as List, label }));

export function Items() {
  const { trip, me, change } = useTrip();
  const [list, setList] = useState<List>('shared');
  const [name, setName] = useState('');
  const [who, setWho] = useState('');
  const mine = list === 'mine';
  const items = trip.items.filter((i) => i.mine === mine);

  function add() {
    if (!name.trim()) return;
    change((x) => ({ items: [...x.items, { id: 'i' + Date.now(), name: name.trim(), who: mine ? me.id : who, packed: false, mine }] }));
    setName('');
  }

  function detail(item: Item) {
    if (mine) return undefined;
    const person = trip.members.find((m) => m.id === item.who);
    return person ? t.home.broughtBy(person.name) : t.home.nobodyYet;
  }

  const packed = items.filter((i) => i.packed).length;
  return (
    <>
      <Segments label={t.home.items} options={lists} value={list} onChange={setList} />
      {items.length === 0 ? <Empty buddy="bag" tone="sun" text={mine ? t.home.noMine : t.home.noItems} /> : (
        <Card tone="sun">
          <Text accessibilityLiveRegion="polite" style={type.title}>{t.home.packed(packed, items.length)}</Text>
          <Bar tone="leaf" part={packed / items.length} />
        </Card>
      )}
      <View style={s.list}>
        {items.map((i) => (
          <CheckRow key={i.id} label={i.name} detail={detail(i)} on={i.packed} onPress={() => change((x) => ({ items: x.items.map((y) => (y.id === i.id ? { ...y, packed: !y.packed } : y)) }))}>
            <Button kind="white" icon="delete-outline" hint={t.home.deleteItem(i.name)} onPress={() => change((x) => ({ items: x.items.filter((y) => y.id !== i.id) }))} />
          </CheckRow>
        ))}
      </View>
      <Section title={t.home.addItem}>
        <Field label={t.home.item} icon="bag-personal-outline" value={name} onChangeText={setName} onSubmitEditing={add} submitBehavior="submit" returnKeyType="done" />
        {mine ? null : (
          <>
            <Text style={type.label}>{t.home.whoBrings}</Text>
            <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.home.whoBrings}>
              <Chip label={t.home.nobody} on={who === ''} onPress={() => setWho('')} />
              {trip.members.filter((m) => m.status !== 'no').map((m) => <Chip key={m.id} label={m.name} on={who === m.id} onPress={() => setWho(m.id)} />)}
            </View>
          </>
        )}
        <Button kind="main" icon="plus" label={t.home.addItem} disabled={!name.trim()} onPress={add} />
      </Section>
    </>
  );
}

export function Emergency() {
  const { trip, me, change } = useTrip();
  const { name, phone } = trip.emergency;
  const [form, setForm] = useState<{ name: string; phone: string; error?: string } | null>(null);

  function save() {
    if (!form) return;
    const number = form.phone.trim();
    if (number && !/^\+?[\d\s-]{3,}$/.test(number)) return setForm({ ...form, error: t.home.badPhone });
    change(() => ({ emergency: { name: form.name.trim(), phone: number } }));
    setForm(null);
  }

  if (form) {
    return (
      <Card tone="leaf">
        <Field label={t.home.contactName} icon="account-outline" value={form.name} maxLength={60} onChangeText={(next) => setForm({ ...form, name: next })} />
        <Field label={t.home.phone} icon="phone-outline" value={form.phone} maxLength={20} error={form.error} keyboardType="phone-pad" onChangeText={(next) => setForm({ ...form, phone: next, error: undefined })} />
        <Button kind="main" label={t.app.save} onPress={save} />
        <Button kind="white" label={t.app.cancel} onPress={() => { smooth(); setForm(null); }} />
      </Card>
    );
  }
  return (
    <>
      {phone ? (
        <Card tone="leaf">
          <View style={local.who}>
            <Avatar name={name || '?'} size={56} />
            <View style={s.fill}>
              {name ? <Text style={type.title}>{name}</Text> : null}
              <Text selectable style={type.label}>{phone}</Text>
            </View>
          </View>
          <Button kind="main" icon="phone" label={t.home.call(name || phone)} onPress={() => Linking.openURL('tel:' + phone.replace(/[^\d+]/g, '')).catch(() => {})} />
        </Card>
      ) : <Empty buddy="heart" tone="leaf" text={t.home.noEmergency} />}
      {me.organiser ? <Button icon="pencil" label={phone ? t.home.change : t.home.emergencyNone} onPress={() => { smooth(); setForm({ name, phone }); }} /> : null}
    </>
  );
}

const local = StyleSheet.create({
  who: { flexDirection: 'row', alignItems: 'center', gap: space.m },
});
