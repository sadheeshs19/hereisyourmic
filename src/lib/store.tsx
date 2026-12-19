import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO, pollLook, preparePhoto, startLook } from './api';
import { keepPhoto, keepRemote, removeFile } from './files';
import { describe } from './styles';

export type Look = {
  id: string;
  shapeId?: string | null;
  colourId?: string | null;
  title: string;
  before: string;
  after?: string | null;
  status: 'making' | 'done' | 'failed';
  error?: string;
  demo?: boolean;
  createdAt: number;
};

export type Settings = {
  onboarded: boolean;
  aiConsent: boolean;
  goal?: string;
  photo?: string | null;
  uid: string;
  freeLeft: number;
};

const K_LOOKS = 'maneva.looks.v1';
const K_SETTINGS = 'maneva.settings.v1';

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const FREE_LOOKS = 2;
const DEFAULT_SETTINGS: Settings = { onboarded: false, aiConsent: false, photo: null, uid: '', freeLeft: FREE_LOOKS };

type MakeResult = { ok: true; id: string } | { ok: false; reason: string; message?: string };

type Ctx = {
  ready: boolean;
  looks: Look[];
  settings: Settings;
  updateSettings: (p: Partial<Settings>) => void;
  setPhoto: (uri: string) => Promise<void>;
  makeLook: (shapeId: string | null, colourId: string | null, uid: string, isPro: boolean) => Promise<MakeResult>;
  retryLook: (id: string, uid: string) => Promise<MakeResult>;
  deleteLook: (id: string) => void;
  getLook: (id: string) => Look | undefined;
};

const StoreCtx = createContext<Ctx | null>(null);

function persist(s: Settings) {
  AsyncStorage.setItem(K_SETTINGS, JSON.stringify(s)).catch(() => {});
  return s;
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [looks, setLooks] = useState<Look[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const looksRef = useRef<Look[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [l, s] = await Promise.all([AsyncStorage.getItem(K_LOOKS), AsyncStorage.getItem(K_SETTINGS)]);
        // A look still "making" when the app closed can't be resumed: mark it so it can be tried again.
        const parsed: Look[] = l ? JSON.parse(l) : [];
        const fixed = parsed.map(x => (x.status === 'making' ? { ...x, status: 'failed' as const, error: 'The app closed before this look was ready.' } : x));
        looksRef.current = fixed;
        setLooks(fixed);
        const st: Settings = s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : DEFAULT_SETTINGS;
        if (!st.uid) {
          st.uid = 'mnv_' + newId();
          AsyncStorage.setItem(K_SETTINGS, JSON.stringify(st)).catch(() => {});
        }
        setSettings(st);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const writeLooks = useCallback((fn: (prev: Look[]) => Look[]) => {
    const next = fn(looksRef.current);
    looksRef.current = next;
    setLooks(next);
    AsyncStorage.setItem(K_LOOKS, JSON.stringify(next)).catch(() => {});
  }, []);

  const patchLook = useCallback((id: string, p: Partial<Look>) => writeLooks(prev => prev.map(l => (l.id === id ? { ...l, ...p } : l))), [writeLooks]);

  const updateSettings = useCallback((p: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...p };
      AsyncStorage.setItem(K_SETTINGS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setPhoto = useCallback(
    async (uri: string) => {
      const kept = await keepPhoto(uri, `photo-${newId()}.jpg`).catch(() => uri);
      updateSettings({ photo: kept });
    },
    [updateSettings],
  );

  // Sends the photo, then checks every 2.5 seconds until the look is ready (up to about 2 minutes).
  const run = useCallback(
    async (look: Look, uid: string, isPro = true): Promise<MakeResult> => {
      if (DEMO) {
        if (!isPro) setSettings(prev => persist({ ...prev, freeLeft: Math.max(0, prev.freeLeft - 1) }));
        await sleep(2600);
        patchLook(look.id, { status: 'done', after: look.before, demo: true });
        return { ok: true, id: look.id };
      }
      let b64 = '';
      try {
        b64 = await preparePhoto(look.before);
      } catch {
        patchLook(look.id, { status: 'failed', error: 'That photo could not be read. Try another one.' });
        return { ok: false, reason: 'bad_photo' };
      }
      const started = await startLook(uid, look.shapeId, look.colourId, b64);
      if (!started.ok) {
        const msg =
          started.reason === 'network'
            ? 'No connection. Check your internet and try again.'
            : started.reason === 'daily_limit'
              ? "You've made a lot of looks today. Try again tomorrow."
              : started.message || 'Something went wrong. Please try again.';
        patchLook(look.id, { status: 'failed', error: msg });
        return { ok: false, reason: started.reason, message: started.message };
      }
      if (typeof started.freeLeft === 'number') {
        const left = started.freeLeft;
        setSettings(prev => persist({ ...prev, freeLeft: left }));
      }
      (async () => {
        for (let i = 0; i < 48; i++) {
          await sleep(2500);
          const p = await pollLook(uid, started.id);
          if (p.status === 'done' && p.url) {
            try {
              const after = await keepRemote(p.url, `${look.id}-after.jpg`);
              patchLook(look.id, { status: 'done', after });
            } catch {
              patchLook(look.id, { status: 'failed', error: 'The look was made but could not be saved. Check your connection and try again.' });
            }
            return;
          }
          if (p.status === 'failed') {
            patchLook(look.id, { status: 'failed', error: p.message || 'This look did not work on that photo. Try a clearer, front-facing photo.' });
            return;
          }
        }
        patchLook(look.id, { status: 'failed', error: 'This took too long. Please try again.' });
      })();
      return { ok: true, id: look.id };
    },
    [patchLook, writeLooks],
  );

  const makeLook = useCallback(
    async (shapeId: string | null, colourId: string | null, uid: string, isPro: boolean) => {
      const photo = settings.photo;
      if (!photo) return { ok: false as const, reason: 'no_photo' };
      const id = newId();
      const look: Look = { id, shapeId, colourId, title: describe(shapeId, colourId).title, before: photo, status: 'making', createdAt: Date.now() };
      writeLooks(prev => [look, ...prev]);
      const r = await run(look, uid, isPro);
      // Out of free looks: drop the empty card, the paywall opens instead.
      if (!r.ok && (r.reason === 'free_used' || r.reason === 'not_configured')) {
        writeLooks(prev => prev.filter(l => l.id !== id));
        if (r.reason === 'free_used') setSettings(prev => persist({ ...prev, freeLeft: 0 }));
      }
      return r;
    },
    [run, settings.photo, writeLooks],
  );

  const retryLook = useCallback(
    async (id: string, uid: string) => {
      const l = looksRef.current.find(x => x.id === id);
      if (!l) return { ok: false as const, reason: 'missing' };
      patchLook(id, { status: 'making', error: undefined });
      return run({ ...l, status: 'making' }, uid);
    },
    [patchLook, run],
  );

  const deleteLook = useCallback(
    (id: string) => {
      const l = looksRef.current.find(x => x.id === id);
      removeFile(l?.after);
      writeLooks(prev => prev.filter(x => x.id !== id));
    },
    [writeLooks],
  );

  const getLook = useCallback((id: string) => looks.find(l => l.id === id), [looks]);

  const value = useMemo(
    () => ({ ready, looks, settings, updateSettings, setPhoto, makeLook, retryLook, deleteLook, getLook }),
    [ready, looks, settings, updateSettings, setPhoto, makeLook, retryLook, deleteLook, getLook],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
