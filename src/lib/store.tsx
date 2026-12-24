import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Quiz } from '../data/poses';

export type Timer = 0 | 3 | 5 | 10;
export type Data = {
  onboarded: boolean;
  quiz: Quiz;
  saved: string[];
  timer: Timer;
  grid: boolean;
  /** Save front-camera photos the way the preview shows them, so they match the outline. */
  mirror: boolean;
};
const DEFAULTS: Data = { onboarded: false, quiz: {}, saved: [], timer: 3, grid: true, mirror: true };
const KEY = 'poselle.v1';

type Ctx = { ready: boolean; data: Data; update: (p: Partial<Data>) => void; toggleSaved: (id: string) => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(DEFAULTS);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(v => v && setData({ ...DEFAULTS, ...JSON.parse(v) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [ready, data]);

  const update = useCallback((p: Partial<Data>) => setData(d => ({ ...d, ...p })), []);
  const toggleSaved = useCallback(
    (id: string) => setData(d => ({ ...d, saved: d.saved.includes(id) ? d.saved.filter(x => x !== id) : [id, ...d.saved] })),
    [],
  );
  const value = useMemo(() => ({ ready, data, update, toggleSaved }), [ready, data, update, toggleSaved]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
