import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

/** What this phone remembers about its owner. Fuel prices stay as typed. */
type Prefs = { name: string; petrol: string; diesel: string };
// Made-up fuel prices, until someone types the real ones.
export const samplePrefs: Prefs = { name: '', petrol: '300', diesel: '280' };
const KEY = 'prefs';

const Context = createContext<{ prefs: Prefs; setPrefs: (change: Partial<Prefs>) => void }>({ prefs: samplePrefs, setPrefs: () => {} });
export const usePrefs = () => useContext(Context);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Partial<Prefs>>();
  useEffect(() => {
    // Without them the app still works, with an unnamed greeting and sample prices.
    AsyncStorage.getItem(KEY).then((text) => setSaved(JSON.parse(text ?? '{}'))).catch(() => setSaved({}));
  }, []);
  function setPrefs(change: Partial<Prefs>) {
    const next = { ...saved, ...change };
    setSaved(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }
  if (!saved) return null;
  return <Context.Provider value={{ prefs: { ...samplePrefs, ...saved }, setPrefs }}>{children}</Context.Provider>;
}
