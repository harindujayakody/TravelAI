import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { cloud } from '@/lib/supabase';
import { MenuProvider } from '@/menu';
import { reduceMotion } from '@/motion';
import { PrefsProvider } from '@/prefs';
import { StoreProvider, useStore } from '@/store';
import { color } from '@/theme';

export default function RootLayout() {
  const [ready, fontError] = useFonts({
    Nunito_600SemiBold: require('@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf'),
    Nunito_800ExtraBold: require('@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf'),
    Nunito_900Black: require('@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf'),
  });
  // Without the font the app still works in the phone's own font.
  if (!ready && !fontError) return null;
  return (
    <PrefsProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        {/* Android does not make room for the keyboard by itself. On iOS each ScrollView does it. */}
        <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'android'} style={{ flex: 1 }}>
          <MenuProvider><Screens /></MenuProvider>
        </KeyboardAvoidingView>
      </StoreProvider>
    </PrefsProvider>
  );
}

function Screens() {
  const { session } = useStore();
  if (session === undefined) return null;
  const up = reduceMotion() ? 'fade' : 'slide_from_bottom';
  return (
    <Stack screenOptions={{ headerShown: false, animation: reduceMotion() ? 'fade' : 'ios_from_right', contentStyle: { backgroundColor: color.page } }}>
      <Stack.Screen name="about" />
      <Stack.Protected guard={!cloud || !!session} redirectTo="sign-in">
        <Stack.Screen name="(main)" />
        <Stack.Screen name="trip/[id]" />
        <Stack.Screen name="place/[id]" options={{ animation: up }} />
        <Stack.Screen name="new" options={{ animation: up }} />
        <Stack.Screen name="tool/fuel" />
        <Stack.Screen name="tool/split" />
        <Stack.Screen name="tool/distance" />
        <Stack.Screen name="settings" />
      </Stack.Protected>
      <Stack.Protected guard={cloud && !session} redirectTo="(main)">
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={cloud && !!session} redirectTo={cloud ? 'sign-in' : '(main)'}>
        <Stack.Screen name="account" />
      </Stack.Protected>
      <Stack.Protected guard={cloud} redirectTo="(main)">
        <Stack.Screen name="join/[code]" />
        <Stack.Screen name="auth" />
      </Stack.Protected>
    </Stack>
  );
}
