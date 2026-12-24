import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addDays, daysBetween, dayKey, fromKey, startOfWeek } from './dates';
import { guessCurrency } from './money';
import type { SkyId } from './theme';

export type Goal = 'cutback' | 'break' | 'free';
export type DrinkType = 'wine' | 'beer' | 'cocktail' | 'spirits' | 'other';

export const DRINK_TYPES: { id: DrinkType; label: string; hint: string }[] = [
  { id: 'wine', label: 'Wine', hint: 'a glass' },
  { id: 'beer', label: 'Beer or cider', hint: 'a bottle or can' },
  { id: 'cocktail', label: 'Cocktail', hint: 'one drink' },
  { id: 'spirits', label: 'Spirits', hint: 'a shot or mixer' },
  { id: 'other', label: 'Something else', hint: 'seltzer, etc.' },
];

export type DayLog = {
  drinks: number;
  types?: Partial<Record<DrinkType, number>>;
  mood?: number; // 1..5
  note?: string;
  at: number;
};

export type Profile = {
  name: string;
  goal: Goal;
  baselinePerWeek: number;
  weeklyLimit: number;
  costPerDrink: number;
  currency: string;
  whys: string[];
  startKey: string;
  onboarded: boolean;
  reminder: { on: boolean; hour: number; minute: number };
  // Added in 1.1. Profiles saved by 1.0 load with the defaults below.
  moments: string[];
  need: string;
  sky: SkyId;
};

const DEFAULT_PROFILE: Profile = {
  name: '',
  goal: 'cutback',
  baselinePerWeek: 10,
  weeklyLimit: 5,
  costPerDrink: 8,
  currency: guessCurrency(),
  whys: [],
  startKey: dayKey(),
  onboarded: false,
  reminder: { on: false, hour: 20, minute: 0 },
  moments: [],
  need: '',
  sky: 'dawn',
};

const K_PROFILE = 'sundew.profile.v1';
const K_LOGS = 'sundew.logs.v1';
const K_LESSONS = 'sundew.lessons.v1';

type Ctx = {
  ready: boolean;
  profile: Profile;
  logs: Record<string, DayLog>;
  lessonsDone: number[];
  updateProfile: (p: Partial<Profile>) => void;
  logDay: (key: string, log: Omit<DayLog, 'at'>) => void;
  clearDay: (key: string) => void;
  markLesson: (day: number) => void;
  resetAll: () => Promise<void>;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [lessonsDone, setLessonsDone] = useState<number[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [p, l, ls] = await Promise.all([
          AsyncStorage.getItem(K_PROFILE),
          AsyncStorage.getItem(K_LOGS),
          AsyncStorage.getItem(K_LESSONS),
        ]);
        if (p) setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(p) });
        if (l) setLogs(JSON.parse(l));
        if (ls) setLessonsDone(JSON.parse(ls));
      } catch {
        // start fresh
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const updateProfile = useCallback((p: Partial<Profile>) => {
    setProfile(prev => {
      const next = { ...prev, ...p };
      AsyncStorage.setItem(K_PROFILE, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const logDay = useCallback((key: string, log: Omit<DayLog, 'at'>) => {
    setLogs(prev => {
      const next = { ...prev, [key]: { ...log, at: Date.now() } };
      AsyncStorage.setItem(K_LOGS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearDay = useCallback((key: string) => {
    setLogs(prev => {
      const next = { ...prev };
      delete next[key];
      AsyncStorage.setItem(K_LOGS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const markLesson = useCallback((day: number) => {
    setLessonsDone(prev => {
      if (prev.includes(day)) return prev;
      const next = [...prev, day].sort((a, b) => a - b);
      AsyncStorage.setItem(K_LESSONS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const resetAll = useCallback(async () => {
    await AsyncStorage.multiRemove([K_PROFILE, K_LOGS, K_LESSONS]).catch(() => {});
    setProfile({ ...DEFAULT_PROFILE, startKey: dayKey() });
    setLogs({});
    setLessonsDone([]);
  }, []);

  const value = useMemo(
    () => ({ ready, profile, logs, lessonsDone, updateProfile, logDay, clearDay, markLesson, resetAll }),
    [ready, profile, logs, lessonsDone, updateProfile, logDay, clearDay, markLesson, resetAll],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

// ---------- derived numbers ----------

export function weekDrinks(logs: Record<string, DayLog>, weekStart: Date): number {
  let n = 0;
  for (let i = 0; i < 7; i++) n += logs[dayKey(addDays(weekStart, i))]?.drinks ?? 0;
  return n;
}

export type Stats = {
  daysIn: number; // days since start, including today
  afDays: number; // logged days with zero drinks
  streak: number; // alcohol-free days in a row, ending today or yesterday
  drinksSinceStart: number;
  saved: number; // money not spent, compared with her usual week
  thisWeek: number;
  loggedDays: number;
};

export function computeStats(profile: Profile, logs: Record<string, DayLog>, today: Date = new Date()): Stats {
  const start = fromKey(profile.startKey);
  const daysIn = Math.max(1, daysBetween(start, today) + 1);
  let afDays = 0;
  let drinks = 0;
  let loggedDays = 0;
  for (const [k, v] of Object.entries(logs)) {
    if (k < profile.startKey) continue;
    loggedDays++;
    drinks += v.drinks;
    if (v.drinks === 0) afDays++;
  }
  // Streak: count back from today; if today isn't logged yet, start from yesterday.
  let streak = 0;
  let cursor = new Date(today);
  if (!logs[dayKey(cursor)]) cursor = addDays(cursor, -1);
  while (true) {
    const l = logs[dayKey(cursor)];
    if (!l || l.drinks > 0) break;
    streak++;
    cursor = addDays(cursor, -1);
  }
  // Money saved: only over days she has logged, against her usual daily average.
  const usualPerDay = profile.baselinePerWeek / 7;
  const saved = Math.max(0, (usualPerDay * loggedDays - drinks) * profile.costPerDrink);
  return { daysIn, afDays, streak, drinksSinceStart: drinks, saved, thisWeek: weekDrinks(logs, startOfWeek(today)), loggedDays };
}

export function goalLabel(g: Goal): string {
  return g === 'cutback' ? 'Drink less' : g === 'break' ? 'Take a 30-day break' : 'Go alcohol-free';
}
