import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { DemoDb, ME, emptyDemo, robinActs, seedDemo, type DemoState } from './demo.ts';
import * as live from './live';
import { onArrive, planSoon, pushToken, type Reminder } from './notify';
import type { BlockKind, Page, Snapshot } from './rules.ts';
import { feedWidget } from './widget';

type Mode = 'live' | 'demo';
type Local = { onboarded: boolean; name: string; mode: Mode | null; padId: string | null; lock: string; board: string; reminder: Reminder; hidden: string[]; demo: DemoState; cache: Snapshot | null };
const START: Local = { onboarded: false, name: '', mode: null, padId: null, lock: 'note', board: 'ink', reminder: 'off', hidden: [], demo: emptyDemo(), cache: null };
const KEY = 'twopad.local';

const SAY: [RegExp, string][] = [
  [/not_allowed/, "That can't go on the pad. TwoPad doesn't allow threats, abuse or hate."],
  [/not_member/, 'This pad has been closed.'], [/no_partner/, 'Your partner needs to join first.'], [/page_full/, 'This page is full. Turn the page to keep writing.'],
  [/bad_word/, 'Use one word, letters only, at least three of them.'], [/wrong_letter/, 'Your word has to start with the last letter of theirs.'], [/used_word/, 'That word is already in the chain.'],
  [/not_your_turn/, "It isn't your turn yet."], [/game_over/, 'This game has finished.'], [/bad_time/, 'Pick a time that is still to come.'], [/bad_date/, 'Pick today or an earlier day.'],
  [/too_big/, 'That drawing is too detailed to send. Undo a few lines.'], [/not_connected/, 'This build has no server yet, so only the demo works.'],
  [/operation-not-allowed|admin-restricted/, 'Sign-in is switched off on the server.'], [/too-many-requests/, 'Too many tries. Wait an hour, then try again.'], [/quota/, 'TwoPad is very busy today, so nothing can be saved right now. Try again tomorrow.'],
];
export const say = (e: unknown) => SAY.find(([r]) => r.test((e as Error)?.message ?? ''))?.[1] ?? 'That was not saved. Check your connection and try again.';
export const JOIN_SAY: Record<string, string> = {
  bad_code: "That code doesn't open a pad. Codes last 7 days and work once, so ask for a new one.", own_pad: 'That is your own code. Your partner types it on their iPhone.', pad_full: 'That pad already has two people.',
};

type Ctx = {
  ready: boolean; local: Local; snap: Snapshot | null; demo: boolean; offline: boolean; closed: boolean;
  set: (p: Partial<Local>) => void;
  startDemo: (name: string) => void;
  goLive: (name: string) => Promise<{ id: string; partner: string | null }[]>;
  call: <T = unknown>(fn: string, args?: Record<string, unknown>) => Promise<T>;
  act: <T = unknown>(fn: string, args?: Record<string, unknown>) => Promise<T>;
  refresh: () => Promise<void>;
  openPad: (id: string | null) => void;
  addBlock: (kind: BlockKind, text: string, data?: object | null, releaseAt?: string | null) => Promise<void>;
  addPhoto: (photo: { jpeg: string; thumb: string }, caption: string, releaseAt?: string | null) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
  photo: (path: string | undefined, thumb: string | undefined) => Promise<string | null>;
  history: (n: number) => Promise<Page[]>;
  closePad: (fn: 'unpair' | 'block_partner') => Promise<void>;
  deleteEverything: () => Promise<void>;
  registerPush: () => Promise<void>;
};
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Local>(START);
  const [ready, setReady] = useState(false);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [offline, setOffline] = useState(false);
  const [closed, setClosed] = useState(false);
  const ref = useRef(local);
  const db = useRef<DemoDb | null>(null);
  const seq = useRef(0);

  const set = useCallback((p: Partial<Local>) => {
    ref.current = { ...ref.current, ...p };
    setLocal(ref.current);
    AsyncStorage.setItem(KEY, JSON.stringify(ref.current)).catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => (raw ? JSON.parse(raw) : {})).catch(() => ({})).then((saved: Partial<Local>) => {
      ref.current = { ...START, ...saved };
      db.current = new DemoDb(ref.current.demo);
      setLocal(ref.current);
      setSnap(ref.current.cache);
      if (ref.current.mode === 'live') live.remember(ref.current.cache);
      setReady(true);
    });
  }, []);

  const call = useCallback(async <T,>(fn: string, args: Record<string, unknown> = {}): Promise<T> => {
    if (ref.current.mode === 'demo') {
      const r = db.current!.call(ME, fn, args) as T;
      set({ demo: db.current!.s });
      return r;
    }
    return live.rpc<T>(fn, args);
  }, [set]);

  const refresh = useCallback(async () => {
    const id = ref.current.padId;
    if (!id) return;
    const n = ++seq.current;
    try {
      const s = await call<Snapshot>('pad_snapshot', { p_pad: id });
      if (n !== seq.current || ref.current.padId !== id) return; // a newer answer is on its way
      setSnap((old) => (JSON.stringify(old) === JSON.stringify(s) ? old : s));
      set({ cache: s });
      setOffline(false);
    } catch (e) {
      if (n !== seq.current) return;
      if (/not_member/.test((e as Error).message)) { setSnap(null); set({ padId: null, cache: null }); setClosed(true); }
      else setOffline(true);
    }
  }, [call, set]);

  // Robin answers a moment after you do.
  const robin = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wakeRobin = useCallback(function wake() {
    if (ref.current.mode !== 'demo') return;
    if (robin.current) clearTimeout(robin.current);
    robin.current = setTimeout(() => {
      const id = ref.current.padId;
      if (ref.current.mode !== 'demo' || !id || !db.current!.s.pads.some((p) => p.id === id && p.members.length > 1)) return;
      if (robinActs(db.current!, id)) { set({ demo: db.current!.s }); void refresh(); wake(); }
    }, 3500);
  }, [refresh, set]);

  const act = useCallback(async <T,>(fn: string, args: Record<string, unknown> = {}): Promise<T> => {
    const r = await call<T>(fn, args);
    await refresh();
    wakeRobin();
    return r;
  }, [call, refresh, wakeRobin]);

  // Stay in step while the app is open: live updates, plus a slow check in case one is missed.
  const { mode, padId } = local;
  useEffect(() => {
    if (!ready || !padId) return;
    void refresh();
    const stop = mode === 'live' ? live.watch(padId, () => void refresh()) : () => {};
    const slow = setInterval(() => { if (AppState.currentState === 'active') void refresh(); }, 25000);
    const back = AppState.addEventListener('change', (s) => { if (s === 'active') void refresh(); });
    const push = onArrive(() => void refresh());
    return () => { stop(); clearInterval(slow); back.remove(); push(); };
  }, [ready, mode, padId, refresh]);

  useEffect(() => { if (ready) feedWidget(snap, mode === 'demo', local.lock); }, [ready, snap, mode, local.lock]);

  // Alerts for notes the partner has planned. Only their times are known here.
  const soon = JSON.stringify(mode === 'live' && snap ? snap.soon : []);
  const them = snap?.partner?.name ?? '';
  useEffect(() => { if (ready && (snap || !padId)) void planSoon(padId, them, JSON.parse(soon)).catch(() => {}); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, padId, them, soon, !snap]);

  const openPad = useCallback((id: string | null) => {
    seq.current++;
    if (id !== ref.current.padId) setSnap(null);
    setClosed(false);
    set({ padId: id, ...(id === ref.current.padId ? {} : { cache: null }) });
  }, [set]);

  const registerPush = useCallback(async () => {
    if (ref.current.mode !== 'live') return;
    const t = await pushToken().catch(() => null);
    if (t) await live.rpc('set_push_token', { p_token: t }).catch(() => {});
  }, []);
  useEffect(() => { if (ready && mode === 'live') void registerPush(); }, [ready, mode, registerPush]);

  const value = useMemo<Ctx>(() => ({
    ready, local, snap, demo: mode === 'demo', offline, closed, set, call, act, refresh, openPad, registerPush,
    startDemo: (name) => {
      db.current = new DemoDb();
      const id = seedDemo(db.current, name);
      seq.current++;
      setSnap(null);
      setClosed(false);
      set({ mode: 'demo', name, padId: id, demo: db.current.s, cache: null, hidden: [] });
    },
    goLive: async (name) => {
      await live.signIn(name);
      seq.current++;
      setSnap(null);
      set({ mode: 'live', name, padId: null, cache: null });
      return live.rpc('my_pads', {});
    },
    addBlock: async (kind, text, data = null, releaseAt = null) => {
      await act('add_block', { p_pad: ref.current.padId, p_id: Crypto.randomUUID(), p_kind: kind, p_text: text, p_data: data, p_release_at: releaseAt });
    },
    addPhoto: async ({ jpeg, thumb }, caption, releaseAt = null) => {
      const pad = ref.current.padId!;
      const id = Crypto.randomUUID();
      const real = ref.current.mode === 'live' ? { path: `${pad}/${id}` } : {};
      await act('add_block', { p_pad: pad, p_id: id, p_kind: 'photo', p_text: caption, p_data: { thumb, ...real }, p_photo: jpeg, p_release_at: releaseAt });
    },
    deleteBlock: async (id) => { await act('delete_block', { p_id: id }); },
    photo: async (path, thumb) => (path && ref.current.mode === 'live' ? await live.photo(path).catch(() => null) : null) ?? (thumb ? `data:image/jpeg;base64,${thumb}` : null),
    history: (n) => call<Page[]>('pad_history', { p_pad: ref.current.padId, p_limit: n }),
    closePad: async (fn) => {
      const id = ref.current.padId!;
      await call(fn, { p_pad: id });
      openPad((await call<{ id: string }[]>('my_pads'))[0]?.id ?? null);
    },
    deleteEverything: async () => {
      if (ref.current.mode === 'live') {
        await live.rpc('delete_account', {});
        await live.forget();
      }
      db.current = new DemoDb();
      seq.current++;
      setSnap(null);
      set(START);
    },
  }), [ready, local, snap, mode, offline, closed, set, call, act, refresh, openPad, registerPush]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useStore() {
  const v = useContext(C);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
