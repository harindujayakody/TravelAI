import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scene } from '@/art';
import { SignInButton } from '@/sign-in-button';
import { t } from '@/strings';
import { color, radius, space, type } from '@/theme';
import { s } from '@/ui';

export default function SignIn() {
  return (
    <View style={s.page}>
      <View style={s.fill}><Scene name="bridge" shape="wide" width="100%" height={620} /></View>
      <SafeAreaView edges={['bottom']} style={local.panel}>
        <View style={[s.column, local.words]}>
          <Image source={require('../../assets/TravelAI-Brand-Kit/logos/travelai-lockup-horizontal.png')} style={local.logo} accessibilityLabel={t.app.name} />
          <Text style={type.body}>{t.signIn.intro}</Text>
          <SignInButton />
        </View>
      </SafeAreaView>
    </View>
  );
}

const local = StyleSheet.create({
  logo: { width: 224, height: 50 },
  panel: { marginTop: -radius.sheet, padding: space.xl, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, backgroundColor: color.page },
  words: { gap: space.m },
});
