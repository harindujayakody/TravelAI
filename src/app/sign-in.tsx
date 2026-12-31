import { Text } from 'react-native';
import { Screen } from '@/menu';
import { SignInButton } from '@/sign-in-button';
import { t } from '@/strings';
import { type } from '@/theme';

export default function SignIn() {
  return (
    <Screen main object="ella" title={t.greet.hello} subtitle={t.app.name}>
      <Text style={type.body}>{t.signIn.intro}</Text>
      <SignInButton />
    </Screen>
  );
}
