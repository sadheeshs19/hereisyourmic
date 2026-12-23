import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MAIN, type Lang } from './questions';

export type Answer = { id: string; text: string; hits: boolean[]; tip?: string; ai?: boolean };
export type Session = { at: number; mode: 'free' | 'mock' | 'topic'; pct: number; answers: Answer[] };
type Data = { onboarded: boolean; lang: Lang; exam: string | null; best: Record<string, number>; last: Session | null; mocks: { at: number; pct: number }[]; ai: boolean };

const deviceLang = (): Lang => {
  try {
    const c = getLocales()[0]?.languageCode ?? '';
    return c === 'ar' || c === 'tr' || c === 'de' ? c : 'en';
  } catch {
    return 'en';
  }
};
const empty = (): Data => ({ onboarded: false, lang: deviceLang(), exam: null, best: {}, last: null, mocks: [], ai: false });
const KEY = 'sprechprobe.v1';
type Ctx = Data & { ready: boolean; update: (p: Partial<Data>) => void; finish: (s: Session) => void; reset: () => void };
const StoreCtx = createContext<Ctx | null>(null);

export const pctOf = (a: Answer[]) => {
  const all = a.flatMap(x => x.hits);
  return all.length ? Math.round((all.filter(Boolean).length / all.length) * 100) : 0;
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(empty);
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => raw && setData(d => ({ ...d, ...JSON.parse(raw) })))
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);
  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);
  const update = useCallback((p: Partial<Data>) => setData(d => ({ ...d, ...p })), []);
  const finish = useCallback(
    (s: Session) =>
      setData(d => {
        const best = { ...d.best };
        for (const a of s.answers) if (a.text.trim()) best[a.id] = Math.max(best[a.id] ?? 0, a.hits.filter(Boolean).length / a.hits.length);
        return { ...d, best, last: s, mocks: s.mode === 'mock' ? [{ at: s.at, pct: s.pct }, ...d.mocks].slice(0, 30) : d.mocks };
      }),
    [],
  );
  const reset = useCallback(() => setData(d => ({ ...d, best: {}, last: null, mocks: [] })), []);
  const value = useMemo(() => ({ ...data, ready, update, finish, reset }), [data, ready, update, finish, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

/** Whole days from today to a YYYY-MM-DD date, in the phone's own time zone. */
export function daysTo(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  const n = new Date();
  return Math.round((Date.UTC(y, m - 1, day) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
}
export const unpractised = (best: Record<string, number>) => MAIN.filter(q => best[q.id] === undefined).length;
