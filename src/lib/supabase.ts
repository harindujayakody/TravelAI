import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { AppState, Platform } from 'react-native';

const web = Platform.OS === 'web';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
/** False until a Supabase address is set in .env. The app then needs no account and never calls Supabase. */
export const cloud = !!url;

// The client refuses an empty address, so an unused one gets a placeholder.
export const supabase = createClient(url || 'http://localhost', process.env.EXPO_PUBLIC_SUPABASE_KEY || 'none', {
  auth: { ...(web ? {} : { storage: AsyncStorage }), flowType: 'pkce', detectSessionInUrl: web },
});

if (cloud && !web) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** Opens Google's page and signs in with the code it returns. Closing the page is not an error. */
export async function signInWithGoogle() {
  const redirectTo = web ? window.location.href : Linking.createURL('auth');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: !web, queryParams: { prompt: 'select_account' } },
  });
  if (error) throw error;
  if (web) return;

  const result = await WebBrowser.openAuthSessionAsync(data.url!, redirectTo);
  if (result.type !== 'success') return;
  const { code } = Linking.parse(result.url).queryParams ?? {};
  if (typeof code !== 'string') throw new Error('Google sign-in returned no code');
  const exchange = await supabase.auth.exchangeCodeForSession(code);
  if (exchange.error) throw exchange.error;
}
