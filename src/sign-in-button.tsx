import { useState } from 'react';
import { Text } from 'react-native';
import { signInWithGoogle } from '@/lib/supabase';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button } from '@/ui';

export function SignInButton() {
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');
  async function start() {
    setState('busy');
    try {
      await signInWithGoogle();
      setState('ready');
    } catch {
      setState('failed');
    }
  }
  return (
    <>
      <Button kind="main" icon="google" label={t.signIn.google} disabled={state === 'busy'} onPress={start} />
      {state === 'failed' ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{t.signIn.failed}</Text> : null}
    </>
  );
}
