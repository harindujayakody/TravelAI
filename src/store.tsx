import { useGlobalSearchParams } from 'expo-router';
import { createContext, type ReactNode, useContext, useState } from 'react';
import { sampleTrips, type Trip } from '@/data/trips';

type Store = {
  trips: Trip[];
  add: (trip: Trip) => void;
  update: (id: string, change: (trip: Trip) => Partial<Trip>) => void;
};

const Context = createContext<Store | null>(null);

// shortcut: changes last until the app closes, replace with Supabase in Phase 1
export function StoreProvider({ children }: { children: ReactNode }) {
  const [trips, setTrips] = useState(sampleTrips);
  const store: Store = {
    trips,
    add: (trip) => setTrips((all) => [trip, ...all]),
    update: (id, change) => setTrips((all) => all.map((t) => (t.id === id ? { ...t, ...change(t) } : t))),
  };
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

/** The trip in the current address, and a function to change it. */
export function useTrip() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { trips, update } = useStore();
  const trip = trips.find((t) => t.id === id) ?? trips[0];
  return { trip, change: (fn: (trip: Trip) => Partial<Trip>) => update(trip.id, fn) };
}
