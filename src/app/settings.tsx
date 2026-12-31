import { router } from 'expo-router';
import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';
import { Guide } from '@/art';
import { cloud } from '@/lib/supabase';
import { Screen } from '@/menu';
import { Bob, Rise } from '@/motion';
import { usePrefs } from '@/prefs';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { radius, space, tones, type } from '@/theme';
import { Badge, Field, LinkRow, s, Section } from '@/ui';

export default function Settings() {
  const { trips } = useStore();
  const { prefs, setPrefs } = usePrefs();
  const name = useMyName();
  return (
    <Screen tone="lilac" buddy="pencil" title={t.settings.title} subtitle={t.settings.subtitle}>
      <Rise style={local.card}>
        <Bob><Guide size={104} /></Bob>
        <View style={s.fill}>
          <Text style={type.headline}>{name ? t.menu.hello(name) : t.menu.helloYou}</Text>
          <Text style={type.body}>{t.trips.count(trips?.length ?? 0)}</Text>
        </View>
      </Rise>
      <Field label={t.settings.name} icon="account-outline" note={t.settings.nameNote} placeholder={name} value={prefs.name} maxLength={60} onChangeText={(next) => setPrefs({ name: next })} />
      <Section title={t.settings.fuel}>
        <Text style={type.body}>{t.settings.fuelNote}</Text>
        <Field label={t.settings.petrol} icon="gas-station" value={prefs.petrol} keyboardType="decimal-pad" onChangeText={(petrol) => setPrefs({ petrol })} />
        <Field label={t.settings.diesel} icon="gas-station-outline" value={prefs.diesel} keyboardType="decimal-pad" onChangeText={(diesel) => setPrefs({ diesel })} />
      </Section>
      <Section title={t.settings.more}>
        <View style={s.list}>
          {cloud ? <LinkRow icon="account-circle" tone="lilac" label={t.account.title} onPress={() => router.push('/account')} /> : (
            <View style={s.row}>
              <Badge icon="cellphone" tone="leaf" />
              <View style={s.fill}>
                <Text style={type.label}>{t.settings.phone}</Text>
                <Text style={type.small}>{t.settings.phoneNote(trips?.length ?? 0)}</Text>
              </View>
            </View>
          )}
          <LinkRow icon="shield-check" tone="sky" label={t.settings.about} detail={t.settings.aboutNote} onPress={() => router.push('/about')} />
        </View>
      </Section>
      <Text style={[type.small, { textAlign: 'center' }]}>{`${t.app.name} · ${t.about.version(Constants.expoConfig?.version ?? '')}`}</Text>
    </Screen>
  );
}

const local = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.l, padding: space.l, borderRadius: radius.card, backgroundColor: tones.lilac.bg },
});
