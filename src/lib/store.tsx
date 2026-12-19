import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addDays, dayKey } from './dates';
import { Profile } from './session';

const KEY = 'matlet.state.v1';

export type DayLog = { minutes: number; sessions: number };
export type State = {
  onboarded: boolean;
  profile: Profile;
  log: Record<string, DayLog>;
  planDone: number[];
  voice: boolean;
  reminder: { hour: number; minute: number } | null;
};

const DEFAULT: State = {
  onboarded: false,
  profile: { goal: 'core', minutes: 10, slot: 'morning', level: 1, avoid: [] },
  log: {},
  planDone: [],
  voice: true,
  reminder: null,
};

type Ctx = {
  ready: boolean;
  state: State;
  set: (patch: Partial<State>) => void;
  setProfile: (patch: Partial<Profile>) => void;
  finishSession: (key: string, secs: number) => void;
  reset: () => void;
  nextPlanDay: number;
  streak: number;
  totals: { minutes: number; sessions: number; days: number };
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>(DEFAULT);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(v => {
        if (v) {
          const s = JSON.parse(v);
          setState({ ...DEFAULT, ...s, profile: { ...DEFAULT.profile, ...s.profile } });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const save = useCallback((fn: (s: State) => State) => {
    setState(prev => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const set = useCallback((patch: Partial<State>) => save(s => ({ ...s, ...patch })), [save]);
  const setProfile = useCallback((patch: Partial<Profile>) => save(s => ({ ...s, profile: { ...s.profile, ...patch } })), [save]);
  const reset = useCallback(() => save(() => DEFAULT), [save]);

  const finishSession = useCallback((key: string, secs: number) => {
    save(s => {
      const k = dayKey();
      const prev = s.log[k] ?? { minutes: 0, sessions: 0 };
      const log = { ...s.log, [k]: { minutes: prev.minutes + Math.max(1, Math.round(secs / 60)), sessions: prev.sessions + 1 } };
      let planDone = s.planDone;
      if (key.startsWith('plan-')) {
        const d = Number(key.split('-')[1]);
        if (!planDone.includes(d)) planDone = [...planDone, d].sort((a, b) => a - b);
      }
      return { ...s, log, planDone };
    });
  }, [save]);

  const nextPlanDay = useMemo(() => {
    for (let d = 1; d <= 28; d++) if (!state.planDone.includes(d)) return d;
    return 28;
  }, [state.planDone]);

  const streak = useMemo(() => {
    let n = 0;
    let d = new Date();
    if (!state.log[dayKey(d)]) d = addDays(d, -1);
    while (state.log[dayKey(d)]) {
      n++;
      d = addDays(d, -1);
    }
    return n;
  }, [state.log]);

  const totals = useMemo(() => {
    const v = Object.values(state.log);
    return { minutes: v.reduce((a, x) => a + x.minutes, 0), sessions: v.reduce((a, x) => a + x.sessions, 0), days: v.length };
  }, [state.log]);

  const value = useMemo(
    () => ({ ready, state, set, setProfile, finishSession, reset, nextPlanDay, streak, totals }),
    [ready, state, set, setProfile, finishSession, reset, nextPlanDay, streak, totals],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
