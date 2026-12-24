import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Diet } from './data/meals';

const KEY = 'ovella.state.v1';

export type Flow = 'none' | 'spotting' | 'light' | 'medium' | 'heavy';

export type DayLog = {
  energy?: number; // 1-5
  mood?: number; // 1-5
  sleep?: number; // 1-5
  flow?: Flow;
  symptoms: string[];
  note?: string;
};

export type State = {
  onboarded: boolean;
  name: string;
  goals: string[];
  diet: Diet;
  level: 1 | 2 | 3;
  hard: string; // what makes days hard, from the 1.1 quiz
  quizV: number; // 2 = answered the 1.1 quiz, which also shapes the plan
  cycleType: string;
  lastStartGuess: string; // a rough day from onboarding, used until real period days are logged
  logs: Record<string, DayLog>;
  done: Record<string, string[]>; // plan items ticked off, by day
  water: Record<string, number>;
  lighter: Record<string, boolean>; // days she asked to keep to one small thing
  swaps: Record<string, Record<string, number>>; // day -> slot -> how many times swapped
  readLessons: string[];
  reminderOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  themeId: string;
  seed: number;
  testPremium: boolean;
};

const initial: State = {
  onboarded: false,
  name: '',
  goals: [],
  diet: 'any',
  level: 1,
  hard: '',
  quizV: 0,
  cycleType: '',
  lastStartGuess: '',
  logs: {},
  done: {},
  water: {},
  lighter: {},
  swaps: {},
  readLessons: [],
  reminderOn: false,
  reminderHour: 8,
  reminderMinute: 0,
  themeId: 'blush',
  seed: Math.floor(Math.random() * 1_000_000) + 1,
  testPremium: false,
};

export function dayKey(d = new Date()) {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromKey(k: string) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k: string, n: number) {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function daysBetween(a: string, b: string) {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);
}

export const bleeding = (f?: Flow) => Boolean(f && f !== 'none' && f !== 'spotting');

// Period start days: a bleeding day whose previous day was not a bleeding day.
export function periodStarts(logs: Record<string, DayLog>) {
  return Object.keys(logs)
    .filter((k) => bleeding(logs[k].flow) && !bleeding(logs[addDays(k, -1)]?.flow))
    .sort();
}

export type CycleInfo = { day: number | null; estimated: boolean; lengths: number[]; average: number | null; lastStart: string | null };

export function cycleInfo(s: State, today = dayKey()): CycleInfo {
  const starts = periodStarts(s.logs).filter((k) => k <= today);
  const lengths: number[] = [];
  for (let i = 1; i < starts.length; i++) lengths.push(daysBetween(starts[i - 1], starts[i]));
  const average = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : null;
  const last = starts.length ? starts[starts.length - 1] : s.lastStartGuess || null;
  return {
    day: last ? daysBetween(last, today) + 1 : null,
    estimated: !starts.length && Boolean(s.lastStartGuess),
    lengths,
    average,
    lastStart: last,
  };
}

type Store = {
  ready: boolean;
  s: State;
  update: (patch: Partial<State>) => void;
  setLog: (day: string, patch: Partial<DayLog>) => void;
  toggleDone: (day: string, id: string) => void;
  setWater: (day: string, n: number) => void;
  swap: (day: string, slot: string) => void;
  markRead: (id: string) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [s, setS] = useState<State>(initial);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setS(raw ? { ...initial, ...(JSON.parse(raw) as Partial<State>) } : initial))
      .catch(() => setS(initial))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s]);

  const update = useCallback((patch: Partial<State>) => setS((p) => ({ ...p, ...patch })), []);

  const setLog = useCallback((day: string, patch: Partial<DayLog>) => {
    setS((p) => {
      const cur = p.logs[day] ?? { symptoms: [] };
      return { ...p, logs: { ...p.logs, [day]: { ...cur, ...patch } } };
    });
  }, []);

  const toggleDone = useCallback((day: string, id: string) => {
    setS((p) => {
      const cur = p.done[day] ?? [];
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return { ...p, done: { ...p.done, [day]: next } };
    });
  }, []);

  const setWater = useCallback((day: string, n: number) => setS((p) => ({ ...p, water: { ...p.water, [day]: Math.max(0, Math.min(12, n)) } })), []);

  const swap = useCallback((day: string, slot: string) => {
    setS((p) => {
      const cur = p.swaps[day] ?? {};
      // Swapping un-ticks the item, since it is now a different one.
      const done = (p.done[day] ?? []).filter((x) => x !== slot);
      return { ...p, swaps: { ...p.swaps, [day]: { ...cur, [slot]: (cur[slot] ?? 0) + 1 } }, done: { ...p.done, [day]: done } };
    });
  }, []);

  const markRead = useCallback((id: string) => setS((p) => (p.readLessons.includes(id) ? p : { ...p, readLessons: [...p.readLessons, id] })), []);

  const reset = useCallback(() => setS({ ...initial, seed: Math.floor(Math.random() * 1_000_000) + 1 }), []);

  const value = useMemo(
    () => ({ ready, s, update, setLog, toggleDone, setWater, swap, markRead, reset }),
    [ready, s, update, setLog, toggleDone, setWater, swap, markRead, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
