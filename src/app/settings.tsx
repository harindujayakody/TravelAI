import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { usePrefs } from '@/prefs';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { type } from '@/theme';
import { Field, Row, s } from '@/ui';

export default function Settings() {
  const { trips } = useStore();
  const { prefs, setPrefs } = usePrefs();
  const name = useMyName();
  return (
    <Screen object="gear" title={t.settings.title} subtitle={t.settings.subtitle}>
      <Field label={t.settings.name} icon="account-outline" note={t.settings.nameNote} placeholder={name} value={prefs.name} maxLength={60} onChangeText={(next) => setPrefs({ name: next })} />
      <Field label={t.settings.petrol} icon="gas-station-outline" value={prefs.petrol} keyboardType="decimal-pad" onChangeText={(petrol) => setPrefs({ petrol })} />
      <Field label={t.settings.diesel} icon="gas-station-outline" note={t.settings.fuelNote} value={prefs.diesel} keyboardType="decimal-pad" onChangeText={(diesel) => setPrefs({ diesel })} />
      <View style={s.list}>
        {cloud ? <Row icon="account-circle-outline" label={t.account.title} onPress={() => router.push('/account')} /> : <Row icon="cellphone" label={t.settings.phone} detail={t.settings.phoneNote(trips?.length ?? 0)} />}
        <Row icon="navigation-variant-outline" label={t.about.title} detail={t.settings.aboutNote} onPress={() => router.push('/about')} />
      </View>
      <Text style={type.small}>{`${t.settings.saved} ${t.about.version(Constants.expoConfig?.version ?? '')}`}</Text>
    </Screen>
  );
}
