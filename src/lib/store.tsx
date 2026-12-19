import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Profile } from './puppy';

export type LogKind = 'pee' | 'poo' | 'accident' | 'meal' | 'nap';
export type LogEvent = { id: string; t: number; kind: LogKind };

export type Settings = {
  pottyReminders: boolean;
  healthReminders: boolean;
};

type Data = {
  profile: Profile | null;
  logs: LogEvent[];
  done: Record<string, true>; // routine:<day>:<id>, week:<n>:<i>
  social: Record<string, number>;
  health: Record<string, number>; // id -> time marked done
  settings: Settings;
};

const EMPTY: Data = {
  profile: null,
  logs: [],
  done: {},
  social: {},
  health: {},
  settings: { pottyReminders: false, healthReminders: false },
};

const KEY = 'wagling.data.v1';

type Ctx = Data & {
  ready: boolean;
  setProfile: (p: Profile) => void;
  addLog: (kind: LogKind, t?: number) => LogEvent;
  removeLog: (id: string) => void;
  toggleDone: (key: string) => void;
  bumpSocial: (id: string, delta: number) => void;
  setHealthDone: (id: string, done: boolean) => void;
  updateSettings: (p: Partial<Settings>) => void;
  resetAll: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (raw) {
          const parsed = JSON.parse(raw);
          setData({ ...EMPTY, ...parsed, settings: { ...EMPTY.settings, ...(parsed.settings ?? {}) } });
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const setProfile = useCallback((profile: Profile) => setData(d => ({ ...d, profile })), []);

  const addLog = useCallback((kind: LogKind, t = Date.now()) => {
    const ev = { id: newId(), t, kind };
    // Keep the last 120 days so storage stays small.
    const cutoff = Date.now() - 120 * 24 * 3600 * 1000;
    setData(d => ({ ...d, logs: [ev, ...d.logs.filter(l => l.t > cutoff)].sort((a, b) => b.t - a.t) }));
    return ev;
  }, []);

  const removeLog = useCallback((id: string) => setData(d => ({ ...d, logs: d.logs.filter(l => l.id !== id) })), []);

  const toggleDone = useCallback(
    (key: string) =>
      setData(d => {
        const done = { ...d.done };
        if (done[key]) delete done[key];
        else done[key] = true;
        return { ...d, done };
      }),
    [],
  );

  const bumpSocial = useCallback(
    (id: string, delta: number) =>
      setData(d => {
        const n = Math.max(0, Math.min(3, (d.social[id] ?? 0) + delta));
        return { ...d, social: { ...d.social, [id]: n } };
      }),
    [],
  );

  const setHealthDone = useCallback(
    (id: string, done: boolean) =>
      setData(d => {
        const health = { ...d.health };
        if (done) health[id] = Date.now();
        else delete health[id];
        return { ...d, health };
      }),
    [],
  );

  const updateSettings = useCallback((p: Partial<Settings>) => setData(d => ({ ...d, settings: { ...d.settings, ...p } })), []);

  const resetAll = useCallback(() => setData(EMPTY), []);

  const value = useMemo(
    () => ({ ...data, ready, setProfile, addLog, removeLog, toggleDone, bumpSocial, setHealthDone, updateSettings, resetAll }),
    [data, ready, setProfile, addLog, removeLog, toggleDone, bumpSocial, setHealthDone, updateSettings, resetAll],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
