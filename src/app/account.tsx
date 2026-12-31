import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { Text } from 'react-native';
import { Screen } from '@/menu';
import { supabase } from '@/lib/supabase';
import { savedKey, useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Confirm, Section } from '@/ui';

export default function Account() {
  const { session } = useStore();
  const name = useMyName();
  const [failed, setFailed] = useState(false);

  async function remove() {
    const { error } = await supabase.rpc('delete_account');
    if (error) return setFailed(true);
    // The account is gone, so only the copy on this phone is left to clear.
    await supabase.auth.signOut({ scope: 'local' });
    if (session) await AsyncStorage.removeItem(savedKey(session.user.id));
  }

  return (
    <Screen tone="lilac" buddy="people" title={t.account.title} subtitle={session?.user.email ?? ''}>
      {name ? <Text style={type.title}>{name}</Text> : null}
      <Button icon="logout" label={t.account.signOut} onPress={() => supabase.auth.signOut({ scope: 'local' })} />
      <Section title={t.account.remove}>
        <Text style={type.body}>{t.account.removeNote}</Text>
        <Confirm label={t.account.remove} question={t.account.removeSure} yes={t.account.removeYes} onYes={remove} />
        {failed ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{t.account.removeFailed}</Text> : null}
      </Section>
    </Screen>
  );
}
