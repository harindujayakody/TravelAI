import { useState } from 'react';
import { Text, View } from 'react-native';
import { Screen } from '@/menu';
import { useTrip } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Button, Field, goBack, s, Segments } from '@/ui';

export default function NewNotice() {
  const { me, change } = useTrip();
  const [text, setText] = useState('');
  const [pinned, setPinned] = useState<'yes' | 'no'>('no');
  function post() {
    change((x) => ({ notices: [{ id: 'n' + Date.now(), text: text.trim(), by: me.name, pinned: pinned === 'yes' }, ...x.notices] }));
    goBack();
  }
  return (
    <Screen object="megaphone" title={t.home.addNotice} subtitle={t.home.noticeFor} action={<Button kind="main" label={t.home.post} disabled={!text.trim()} onPress={post} />}>
      <Field label={t.home.notice} icon="bullhorn-outline" placeholder={t.home.noticeHint} value={text} maxLength={500} multiline onChangeText={setText} />
      <View style={s.fieldWrap}>
        <Text style={type.field}>{t.home.pinTop}</Text>
        <Segments label={t.home.pinTop} options={[{ value: 'no', label: t.app.no }, { value: 'yes', label: t.app.yes }]} value={pinned} onChange={setPinned} />
      </View>
    </Screen>
  );
}
