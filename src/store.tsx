import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { emptyDays } from '@/lib/dates';
import { smooth } from '@/motion';
import { type Details, emptyDetails, type Status, type Trip } from '@/data/trips';
import { cloud, supabase } from '@/lib/supabase';
import { usePrefs } from '@/prefs';

type MemberRow = { id: string; user_id: string | null; name: string; role: string; status: Status; on_board: boolean; former: boolean };
type TripRow = { id: string; name: string; dates: string; photo_id: string; members: MemberRow[] };
type MemberEdit = Partial<Pick<MemberRow, 'name' | 'status' | 'on_board'>>;
type TripEdit = Pick<TripRow, 'name' | 'dates' | 'photo_id'>;
/** What this phone keeps. Trips themselves are only here when there are no accounts. */
type Saved = { details?: Record<string, Details>; rows?: TripRow[] };

type Store = {
  /** undefined while the saved sign-in is being read. Always null without accounts. */
  session: Session | null | undefined;
  /** undefined until the first load finishes. */
  trips: Trip[] | undefined;
  failed: 'load' | 'save' | null;
  refresh: () => Promise<void>;
  /** Resolves to the new trip's id, or null when it failed. */
  createTrip: (name: string, dates: string, myName: string) => Promise<string | null>;
  editTrip: (id: string, edit: TripEdit) => Promise<boolean>;
  deleteTrip: (id: string) => Promise<boolean>;
  addMember: (tripId: string, name: string) => Promise<boolean>;
  editMember: (tripId: string, memberId: string, edit: MemberEdit) => Promise<void>;
  removeMember: (tripId: string, memberId: string) => Promise<boolean>;
  changeDetails: (id: string, change: (trip: Trip) => Partial<Details>) => void;
};

const Context = createContext<Store | null>(null);
/** Stands in for the signed-in user when there are no accounts. */
const THIS_PHONE = 'this-phone';
export const savedKey = (userId: string) => `trips-${userId}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(cloud ? undefined : null);
  const [rows, setRows] = useState<TripRow[]>();
  const [details, setDetails] = useState<Record<string, Details>>({});
  /** The key that was read successfully. Nothing is written before that, so a failed read never wipes saved trips. */
  const [read, setRead] = useState<string>();
  const [failed, setFailed] = useState<Store['failed']>(null);
  const userId = cloud ? session?.user.id : THIS_PHONE;
  const key = userId && savedKey(userId);

  useEffect(() => {
    if (!cloud) return;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const readPhone = useCallback(async () => {
    if (!key) return;
    try {
      const saved: Saved = JSON.parse((await AsyncStorage.getItem(key)) ?? '{}');
      setDetails(saved.details ?? {});
      if (!cloud) {
        setRows(saved.rows ?? []);
        setFailed(null);
      }
      setRead(key);
    } catch {
      setFailed('load');
    }
  }, [key]);

  const readCloud = useCallback(async () => {
    const { data, error } = await supabase
      .from('trips')
      .select('id,name,dates,photo_id,members(id,user_id,name,role,status,on_board,former)')
      .order('created_at', { ascending: false })
      .order('created_at', { referencedTable: 'members' });
    if (error) return setFailed('load');
    setFailed(null);
    setRows(data);
  }, []);

  const refresh = useCallback(async () => {
    if (read !== key) await readPhone();
    if (cloud) await readCloud();
  }, [read, key, readPhone, readCloud]);

  // shortcut: other people's changes show on opening the app or pulling down, add Supabase Realtime if groups need them live
  useEffect(() => {
    setRows(undefined);
    setDetails({});
    setRead(undefined);
    setFailed(null);
    if (!key) return;
    readPhone();
    if (!cloud) return;
    readCloud();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') readCloud();
    });
    return () => listener.remove();
  }, [key, readPhone, readCloud]);

  // shortcut: all trips are one saved value, split it per trip if it nears Android's 2 MB limit per value
  useEffect(() => {
    if (!key || read !== key) return;
    const saved: Saved = cloud ? { details } : { details, rows };
    AsyncStorage.setItem(key, JSON.stringify(saved)).then(
      () => cloud || setFailed((f) => (f === 'save' ? null : f)),
      () => setFailed('save'),
    );
  }, [key, read, details, rows]);

  const trips = useMemo(() => {
    if (!key || read !== key) return undefined;
    return rows?.map((row): Trip => {
      const extra = { ...emptyDetails, ...details[row.id] };
      return {
        ...extra,
        id: row.id,
        name: row.name,
        dates: row.dates,
        photoId: row.photo_id,
        members: row.members.map((m) => ({
          id: m.id,
          userId: m.user_id,
          name: m.name,
          status: m.status,
          organiser: m.role === 'organiser',
          onBoard: m.on_board,
          former: m.former,
          sharesCosts: !extra.noShare.includes(m.id),
        })),
      };
    });
  }, [rows, details, key, read]);

  const changeRow = (id: string, change: (row: TripRow) => Partial<TripRow>) => {
    smooth();
    setRows((all) => all?.map((r) => (r.id === id ? { ...r, ...change(r) } : r)));
  };

  /** Runs a database call, then reloads. Resolves to false when it failed. */
  async function save(call: PromiseLike<{ error: unknown }>) {
    const { error } = await call;
    await readCloud();
    if (error) setFailed('save');
    return !error;
  }

  const store: Store = {
    session,
    trips,
    failed,
    refresh,
    async createTrip(name, dates, myName) {
      if (cloud) {
        const { data, error } = await supabase.rpc('create_trip', { trip_name: name, trip_dates: dates, my_name: myName });
        if (error) return null;
        setDetails((all) => ({ ...all, [data]: { ...emptyDetails, days: emptyDays(dates) } }));
        await readCloud();
        return data;
      }
      const id = newId();
      setDetails((all) => ({ ...all, [id]: { ...emptyDetails, days: emptyDays(dates) } }));
      const me: MemberRow = { ...newMember(myName), user_id: THIS_PHONE, role: 'organiser', status: 'going' };
      setRows((all) => [{ id, name: name.trim(), dates: dates.trim(), photo_id: 'mirissa', members: [me] }, ...(all ?? [])]);
      return id;
    },
    async editTrip(id, edit) {
      if (cloud) return save(supabase.from('trips').update(edit).eq('id', id));
      changeRow(id, () => edit);
      return true;
    },
    async deleteTrip(id) {
      if (cloud && !(await save(supabase.from('trips').delete().eq('id', id)))) return false;
      setRows((all) => all?.filter((r) => r.id !== id));
      setDetails(({ [id]: _gone, ...rest }) => rest);
      return true;
    },
    async addMember(tripId, name) {
      if (cloud) return save(supabase.from('members').insert({ trip_id: tripId, name }));
      changeRow(tripId, (r) => ({ members: [...r.members, newMember(name)] }));
      return true;
    },
    async editMember(tripId, memberId, edit) {
      const show = (change: MemberEdit) => changeRow(tripId, (r) => ({ members: r.members.map((m) => (m.id === memberId ? { ...m, ...change } : m)) }));
      const before = rows?.find((r) => r.id === tripId)?.members.find((m) => m.id === memberId);
      show(edit);
      if (!cloud) return;
      const { error } = await supabase.from('members').update(edit).eq('id', memberId);
      if (!error) return setFailed(null);
      if (before) show(before);
      await readCloud();
      setFailed('save');
    },
    async removeMember(tripId, memberId) {
      if (cloud) return save(supabase.from('members').delete().eq('id', memberId));
      changeRow(tripId, (r) => ({ members: r.members.filter((m) => m.id !== memberId) }));
      return true;
    },
    changeDetails(id, change) {
      const trip = trips?.find((x) => x.id === id);
      if (!trip) return;
      smooth();
      setDetails((all) => {
        const now = { ...emptyDetails, ...all[id] };
        return { ...all, [id]: { ...now, ...change({ ...trip, ...now }) } };
      });
    },
  };
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const newMember = (name: string): MemberRow => ({ id: newId(), user_id: null, name: name.trim(), role: 'member', status: 'maybe', on_board: false, former: false });

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

/** Set by the trip layout. The address is no good for this: it changes when another page opens on top of the trip. */
export const TripId = createContext('');

/** The trip these screens belong to. The trip layout only shows them once the trip is loaded. */
export function useTrip() {
  const id = useContext(TripId);
  const { trips, session, changeDetails } = useStore();
  const trip = trips?.find((x) => x.id === id);
  if (!trip) throw new Error('useTrip needs a loaded trip');
  const myId = session?.user.id ?? THIS_PHONE;
  return {
    trip,
    me: trip.members.find((m) => m.userId === myId)!,
    change: (fn: (trip: Trip) => Partial<Details>) => changeDetails(trip.id, fn),
  };
}

/** From Settings, the sign-in, or the newest trip. */
export function useMyName(): string {
  const { session, trips } = useStore();
  const { prefs } = usePrefs();
  const about = session?.user.user_metadata;
  const myId = session?.user.id ?? THIS_PHONE;
  return prefs.name || about?.full_name || about?.name || trips?.[0]?.members.find((m) => m.userId === myId)?.name || '';
}
