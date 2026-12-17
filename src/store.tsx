import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

const KEY = 'lexora.state.v1';

export type State = {
  onboarded: boolean;
  goal: string;
  level: string;
  dailyGoal: number;
  reminderOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  categories: string[];
  saved: string[];
  learned: string[];
  seenEver: string[];
  todayDate: string;
  todaySeen: string[];
  streak: number;
  streakDate: string;
  bestStreak: number;
  quizDate: string;
  quizzesToday: number;
  quizzesDone: number;
  correctAnswers: number;
  themeId: string;
  seed: number;
  testPremium: boolean;
};

const initial: State = {
  onboarded: false,
  goal: '',
  level: '',
  dailyGoal: 10,
  reminderOn: false,
  reminderHour: 9,
  reminderMinute: 0,
  categories: ['everyday'],
  saved: [],
  learned: [],
  seenEver: [],
  todayDate: '',
  todaySeen: [],
  streak: 0,
  streakDate: '',
  bestStreak: 0,
  quizDate: '',
  quizzesToday: 0,
  quizzesDone: 0,
  correctAnswers: 0,
  themeId: 'paper',
  seed: Math.floor(Math.random() * 1_000_000) + 1,
  testPremium: false,
};

export function dayKey(d = new Date()) {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

// Move the "today" counters forward when the date has changed since the last launch.
function rollDay(s: State): State {
  const today = dayKey();
  let next = s;
  if (s.todayDate !== today) next = { ...next, todayDate: today, todaySeen: [] };
  if (s.quizDate !== today) next = { ...next, quizDate: today, quizzesToday: 0 };
  if (next.streakDate && next.streakDate !== today && next.streakDate !== yesterdayKey()) {
    next = { ...next, streak: 0 };
  }
  return next;
}

type Store = {
  ready: boolean;
  s: State;
  update: (patch: Partial<State>) => void;
  markSeen: (id: string) => void;
  toggle: (list: 'saved' | 'learned', id: string) => void;
  finishQuiz: (correct: number) => void;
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
    AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s]);

  const update = useCallback((patch: Partial<State>) => setS((p) => ({ ...p, ...patch })), []);

  const markSeen = useCallback((id: string) => {
    setS((p0) => {
      const p = rollDay(p0);
      if (p.todaySeen.includes(id)) return p;
      const today = dayKey();
      let streak = p.streak;
      let streakDate = p.streakDate;
      if (streakDate !== today) {
        streak = streakDate === yesterdayKey() ? streak + 1 : 1;
        streakDate = today;
      }
      return {
        ...p,
        todaySeen: [...p.todaySeen, id],
        seenEver: p.seenEver.includes(id) ? p.seenEver : [...p.seenEver, id],
        streak,
        streakDate,
        bestStreak: Math.max(p.bestStreak, streak),
      };
    });
  }, []);

  const toggle = useCallback((list: 'saved' | 'learned', id: string) => {
    setS((p) => {
      const has = p[list].includes(id);
      return { ...p, [list]: has ? p[list].filter((x) => x !== id) : [...p[list], id] };
    });
  }, []);

  const finishQuiz = useCallback((correct: number) => {
    setS((p0) => {
      const p = rollDay(p0);
      return {
        ...p,
        quizzesToday: p.quizzesToday + 1,
        quizzesDone: p.quizzesDone + 1,
        correctAnswers: p.correctAnswers + correct,
      };
    });
  }, []);

  const reset = useCallback(() => setS({ ...initial, seed: Math.floor(Math.random() * 1_000_000) + 1 }), []);

  const value = useMemo(() => ({ ready, s, update, markSeen, toggle, finishQuiz, reset }), [ready, s, update, markSeen, toggle, finishQuiz, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
