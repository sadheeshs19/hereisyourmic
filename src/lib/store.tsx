import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { suggestedMethod, type AsrRule, type Calc, type MethodId, type Offsets, type Place, type PrayerId } from './times';

const KEY = 'waqtara.state.v1';

export type State = {
  onboarded: boolean;
  place: Place | null;
  method: MethodId | null; // null: suggested for the country
  asr: AsrRule;
  offsets: Offsets;
  hijriShift: number;
  h24: boolean;
  themeId: string;
  remind: Partial<Record<PrayerId, boolean>>;
  // Premium reminders
  lead: Partial<Record<PrayerId, number>>; // minutes before
  suhoor: number; // minutes before Fajr in Ramadan, 0 = off
  friday: boolean;
  verseHour: number | null;
  // Dhikr
  dhikrId: string;
  count: number;
  target: number;
  log: Record<string, number>; // yyyy-mm-dd -> total
  custom: string[];
  saved: string[];
};

const uses24h = () => {
  try {
    return !/[ap]\.?\s?m/i.test(new Date(2026, 0, 1, 15).toLocaleTimeString());
  } catch {
    return false;
  }
};

export const initial: State = {
  onboarded: false, place: null, method: null, asr: 'standard', offsets: {}, hijriShift: 0, h24: uses24h(), themeId: 'sky',
  remind: {}, lead: {}, suhoor: 0, friday: false, verseHour: null,
  dhikrId: 'subhanallah', count: 0, target: 33, log: {}, custom: [], saved: [],
};

export function calcOf(s: State): Calc {
  return { method: s.method ?? suggestedMethod(s.place?.country), asr: s.asr, offsets: s.offsets, hijriShift: s.hijriShift };
}
export const localKey = (d = new Date()) => `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;

type Patch = Partial<State> | ((s: State) => Partial<State>);
type Store = { ready: boolean; s: State; update: (p: Patch) => void; reset: () => void };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [s, setS] = useState<State>(initial);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setS({ ...initial, ...(JSON.parse(raw) as Partial<State>) }))
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);
  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s]);

  const update = useCallback((p: Patch) => setS((old) => ({ ...old, ...(typeof p === 'function' ? p(old) : p) })), []);
  const reset = useCallback(() => setS(initial), []);
  const value = useMemo(() => ({ ready, s, update, reset }), [ready, s, update, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
