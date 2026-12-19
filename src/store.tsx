import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

const KEY = 'ayelle.state.v1';

export type Bookmark = { s: number; a: number; at: number };

export type State = {
  onboarded: boolean;
  name: string;
  intention: string;
  dailyGoal: number; // verses a day
  reminderOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  showArabic: boolean;
  showEnglish: boolean;
  arabicSize: number;
  themeId: string;
  // reading
  read: number[]; // global verse indexes (0..6235) read at least once
  last: { s: number; a: number } | null;
  todayDate: string;
  todayCount: number;
  streak: number;
  streakDate: string;
  bestStreak: number;
  daysOff: boolean;
  daysOffSince: string;
  bookmarks: Bookmark[];
  notes: Record<string, string>; // "s:a" -> note
  plan: { days: number; start: string } | null;
  journeysDone: string[];
  testPremium: boolean;
};

const initial: State = {
  onboarded: false,
  name: '',
  intention: '',
  dailyGoal: 10,
  reminderOn: false,
  reminderHour: 20,
  reminderMinute: 0,
  showArabic: true,
  showEnglish: true,
  arabicSize: 28,
  themeId: 'pearl',
  read: [],
  last: null,
  todayDate: '',
  todayCount: 0,
  streak: 0,
  streakDate: '',
  bestStreak: 0,
  daysOff: false,
  daysOffSince: '',
  bookmarks: [],
  notes: {},
  plan: null,
  journeysDone: [],
  testPremium: false,
};

export function dayKey(d = new Date()) {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function daysBetween(a: string, b: string) {
  const pa = new Date(`${a}T12:00:00`);
  const pb = new Date(`${b}T12:00:00`);
  return Math.round((pb.getTime() - pa.getTime()) / 86400000);
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

// Move the day forward. A missed day breaks the streak, unless days off is on:
// then the streak waits until she reads again.
function rollDay(s: State): State {
  const today = dayKey();
  let next = s;
  if (s.todayDate !== today) next = { ...next, todayDate: today, todayCount: 0 };
  if (!next.daysOff && next.streakDate && next.streakDate !== today && next.streakDate !== yesterdayKey()) {
    next = { ...next, streak: 0 };
  }
  return next;
}

type Store = {
  ready: boolean;
  s: State;
  update: (patch: Partial<State>) => void;
  markRead: (indexes: number[], pos?: { s: number; a: number }) => void;
  toggleBookmark: (s: number, a: number) => void;
  setNote: (s: number, a: number, text: string) => void;
  setDaysOff: (on: boolean) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [s, setS] = useState<State>(initial);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? { ...initial, ...(JSON.parse(raw) as Partial<State>) } : initial;
        setS(rollDay(saved));
      })
      .catch(() => setS(rollDay(initial)))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const id = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
    }, 300);
    return () => clearTimeout(id);
  }, [s]);

  const update = useCallback((patch: Partial<State>) => setS((p) => ({ ...p, ...patch })), []);

  const markRead = useCallback((indexes: number[], pos?: { s: number; a: number }) => {
    setS((p0) => {
      const p = rollDay(p0);
      const have = new Set(p.read);
      const fresh = indexes.filter((i) => !have.has(i));
      const seenNow = indexes.length;
      if (!seenNow && !pos) return p;
      const today = dayKey();
      let { streak, streakDate } = p;
      if (seenNow && streakDate !== today) {
        streak = streakDate === yesterdayKey() || p.daysOff || !streakDate ? streak + 1 : 1;
        streakDate = today;
      }
      return {
        ...p,
        read: fresh.length ? [...p.read, ...fresh] : p.read,
        todayCount: p.todayCount + seenNow,
        last: pos ?? p.last,
        streak,
        streakDate,
        bestStreak: Math.max(p.bestStreak, streak),
      };
    });
  }, []);

  const toggleBookmark = useCallback((sn: number, a: number) => {
    setS((p) => {
      const has = p.bookmarks.some((b) => b.s === sn && b.a === a);
      return { ...p, bookmarks: has ? p.bookmarks.filter((b) => !(b.s === sn && b.a === a)) : [{ s: sn, a, at: Date.now() }, ...p.bookmarks] };
    });
  }, []);

  const setNote = useCallback((sn: number, a: number, text: string) => {
    setS((p) => {
      const notes = { ...p.notes };
      const k = `${sn}:${a}`;
      if (text.trim()) notes[k] = text.trim();
      else delete notes[k];
      return { ...p, notes };
    });
  }, []);

  const setDaysOff = useCallback((on: boolean) => {
    setS((p) => {
      if (on) return { ...p, daysOff: true, daysOffSince: dayKey() };
      // Coming back: count the streak from yesterday, so reading today carries it on.
      const keep = p.streak > 0 ? yesterdayKey() : p.streakDate;
      return { ...p, daysOff: false, daysOffSince: '', streakDate: p.streakDate === dayKey() ? p.streakDate : keep };
    });
  }, []);

  const reset = useCallback(() => setS({ ...initial }), []);

  const value = useMemo(
    () => ({ ready, s, update, markRead, toggleBookmark, setNote, setDaysOff, reset }),
    [ready, s, update, markRead, toggleBookmark, setNote, setDaysOff, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
