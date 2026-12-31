import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { waitingInvite } from '@/lib/invite';
import { formatDates } from '@/lib/dates';
import { Screen } from '@/menu';
import { supabase } from '@/lib/supabase';
import { SignInButton } from '@/sign-in-button';
import { useMyName, useStore } from '@/store';
import { t } from '@/strings';
import { color, type } from '@/theme';
import { Button, Chip, Field, s } from '@/ui';

type Preview = { trip_id: string; name: string; dates: string; joined: boolean; open_names: { id: string; name: string }[] };

export default function Join() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { session } = useStore();
  const userId = session?.user.id;
  const [preview, setPreview] = useState<Preview | 'loading' | 'invalid' | 'failed'>('loading');

  useEffect(() => {
    waitingInvite.code = userId ? null : code;
    if (!userId) return;
    let current = true;
    supabase.rpc('invite_preview', { invite_code: code }).then(({ data, error }) => {
      if (current) setPreview(error ? 'failed' : (data[0] ?? 'invalid'));
    });
    return () => {
      current = false;
    };
  }, [code, userId]);

  return (
    <Screen tone="lilac" buddy="people" title={t.join.title} subtitle={t.app.name}>
      {!userId ? (
        <>
          <Text style={type.body}>{t.join.signInFirst}</Text>
          <SignInButton />
        </>
      ) : typeof preview === 'string' ? (
        <Text style={type.body}>{t.join[preview]}</Text>
      ) : (
        <JoinForm code={code} preview={preview} />
      )}
    </Screen>
  );
}

function JoinForm({ code, preview }: { code: string; preview: Preview }) {
  const { refresh } = useStore();
  const [name, setName] = useState(useMyName());
  const [claim, setClaim] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function join() {
    if (!claim && !name.trim()) return setError(t.join.needName);
    setBusy(true);
    const { data, error: failed } = await supabase.rpc('join_trip', { invite_code: code, my_name: name, claim });
    if (failed) {
      setBusy(false);
      return setError(t.join.failed);
    }
    await refresh();
    router.replace(`/trip/${data}`);
  }

  return (
    <>
      <View>
        <Text style={type.headline}>{preview.name}</Text>
        {preview.dates ? <Text style={type.body}>{formatDates(preview.dates)}</Text> : null}
      </View>
      {preview.joined ? (
        <Button kind="main" label={t.join.open} onPress={() => router.replace(`/trip/${preview.trip_id}`)} />
      ) : (
        <>
          {preview.open_names.length ? (
            <>
              <Text style={type.label}>{t.join.whichOne}</Text>
              <View style={s.wrap} accessibilityRole="radiogroup" accessibilityLabel={t.join.whichOne}>
                {preview.open_names.map((p) => <Chip key={p.id} label={p.name} on={claim === p.id} onPress={() => setClaim(p.id)} />)}
                <Chip label={t.join.notListed} on={claim === null} onPress={() => setClaim(null)} />
              </View>
            </>
          ) : null}
          {claim === null ? <Field label={t.trips.myName} value={name} maxLength={60} onChangeText={setName} /> : null}
          {error ? <Text accessibilityRole="alert" style={[type.body, { color: color.warn }]}>{error}</Text> : null}
          <Button kind="main" label={t.join.join} disabled={busy} onPress={join} />
        </>
      )}
    </>
  );
}
