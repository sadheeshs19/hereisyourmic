import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

const KEY = 'ayelle.state.v1';

export type Bookmark = { s: number; a: number; at: number };

export type JournalEntry = { id: string; day: string; at: number; prompt: string; text: string };
/** What one day held: verses read, the goal then, and whether it was a gentle day. */
export type DayLog = { v: number; g: number; m?: boolean; e?: boolean; rest?: boolean; kept?: boolean };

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
  // 1.1
  start: number; // surah to begin with, from onboarding
  rhythm: 'morning' | 'evening' | 'both';
  secondOn: boolean;
  secondHour: number;
  todaySeen: number[]; // verses counted today, so scrolling back never counts twice
  log: Record<string, DayLog>;
  journal: JournalEntry[];
  gentleLength: number;
  gentleAware: boolean;
  gentleStarts: string[];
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
  start: 1,
  rhythm: 'evening',
  secondOn: false,
  secondHour: 20,
  todaySeen: [],
  log: {},
  journal: [],
  gentleLength: 7,
  gentleAware: false,
  gentleStarts: [],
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

export function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

const LOG_DAYS = 60;
function patchLog(s: State, day: string, patch: Partial<DayLog>): Record<string, DayLog> {
  const cut = addDays(dayKey(), -LOG_DAYS);
  const kept = Object.fromEntries(Object.entries(s.log).filter(([k]) => k >= cut));
  return { ...kept, [day]: { ...(kept[day] ?? { v: 0, g: s.dailyGoal }), ...patch } };
}

/**
 * When gentle days may come round again, from the dates she has turned gentle mode on.
 * Needs three starts at a believable distance apart. An estimate for planning reading, nothing more.
 */
export function nextGentle(starts: string[]) {
  if (starts.length < 3) return null;
  const recent = starts.slice(-6);
  const gaps = recent.slice(1).map((d, i) => daysBetween(recent[i], d));
  if (gaps.some((g) => g < 18 || g > 50)) return null;
  const avg = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
  return addDays(recent[recent.length - 1], avg);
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
  if (s.todayDate !== today) next = { ...next, todayDate: today, todayCount: 0, todaySeen: [] };
  if (!next.daysOff && next.streakDate && next.streakDate !== today && next.streakDate !== yesterdayKey()) {
    next = { ...next, streak: 0 };
  }
  return next;
}

// First open after updating from 1.0, which kept a streak but no daily history: show the days
// behind the streak as read, and keep today's count. "kept" days have no verse count to claim.
function from10(s: State): Partial<State> {
  const log: Record<string, DayLog> = {};
  for (let i = 0; s.streakDate && i < Math.min(s.streak, 7); i++) log[addDays(s.streakDate, -i)] = { v: 0, g: s.dailyGoal, kept: true };
  return { log, todaySeen: s.todayCount ? s.read.slice(-s.todayCount) : [], gentleStarts: s.daysOffSince ? [s.daysOffSince] : [] };
}

type Store = {
  ready: boolean;
  s: State;
  update: (patch: Partial<State>) => void;
  markRead: (indexes: number[], pos?: { s: number; a: number }) => void;
  toggleBookmark: (s: number, a: number) => void;
  setNote: (s: number, a: number, text: string) => void;
  setDaysOff: (on: boolean) => void;
  markRitual: (part: 'm' | 'e') => void;
  saveEntry: (e: { id?: string; prompt: string; text: string }) => void;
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
        const old = raw ? (JSON.parse(raw) as Partial<State>) : {};
        const saved = { ...initial, ...old };
        if (raw && !old.log) Object.assign(saved, from10(saved));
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

  // Left open overnight, or brought back the next morning: start the new day.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active' && loaded.current) setS(rollDay);
    });
    return () => sub.remove();
  }, []);

  const update = useCallback((patch: Partial<State>) => setS((p) => ({ ...p, ...patch })), []);

  const markRead = useCallback((indexes: number[], pos?: { s: number; a: number }) => {
    setS((p0) => {
      const p = rollDay(p0);
      const have = new Set(p.read);
      const fresh = indexes.filter((i) => !have.has(i));
      const seenNow = indexes.length;
      const todaySeen = [...new Set([...p.todaySeen, ...indexes])];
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
        todaySeen,
        todayCount: todaySeen.length,
        log: patchLog(p, today, { v: todaySeen.length, g: p.dailyGoal, ...(p.daysOff ? { rest: true } : {}) }),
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
      const today = dayKey();
      if (on === p.daysOff) return p;
      if (on) {
        const last = p.gentleStarts[p.gentleStarts.length - 1];
        // Switched off and on again within a couple of weeks is the same stretch, not a new one.
        const gentleStarts = last && daysBetween(last, today) < 14 ? p.gentleStarts : [...p.gentleStarts, today].slice(-12);
        return { ...p, daysOff: true, daysOffSince: today, gentleStarts, log: patchLog(p, today, { rest: true }) };
      }
      let log = p.log;
      for (let d = p.daysOffSince || today, i = 0; d < today && i < LOG_DAYS; d = addDays(d, 1), i++) log = patchLog({ ...p, log }, d, { rest: true });
      // Coming back: count the streak from yesterday, so reading today carries it on.
      const keep = p.streak > 0 ? yesterdayKey() : p.streakDate;
      return { ...p, log, daysOff: false, daysOffSince: '', streakDate: p.streakDate === today ? p.streakDate : keep };
    });
  }, []);

  const markRitual = useCallback((part: 'm' | 'e') => {
    setS((p0) => {
      const p = rollDay(p0);
      return { ...p, log: patchLog(p, dayKey(), part === 'm' ? { m: true } : { e: true }) };
    });
  }, []);

  // An empty entry is a deleted one.
  const saveEntry = useCallback(({ id, prompt, text }: { id?: string; prompt: string; text: string }) => {
    setS((p) => {
      const body = text.trim();
      if (id) {
        const journal = body ? p.journal.map((j) => (j.id === id ? { ...j, text: body } : j)) : p.journal.filter((j) => j.id !== id);
        return { ...p, journal };
      }
      if (!body) return p;
      const at = Date.now();
      return { ...p, journal: [{ id: String(at), day: dayKey(), at, prompt, text: body }, ...p.journal] };
    });
  }, []);

  const reset = useCallback(() => setS({ ...initial }), []);

  const value = useMemo(
    () => ({ ready, s, update, markRead, toggleBookmark, setNote, setDaysOff, markRitual, saveEntry, reset }),
    [ready, s, update, markRead, toggleBookmark, setNote, setDaysOff, markRitual, saveEntry, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
