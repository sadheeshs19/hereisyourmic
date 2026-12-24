import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO, freeScansLeft, nextSample, pollScan, preparePhoto, startScan } from './api';
import { currentPhoto, keepPhoto, removeFile } from './files';
import { dayKey, Item, makePlan, MealResult, Plan, Profile } from './nutrition';

export type Meal = MealResult & {
  id: string;
  day: string;
  at: number;
  photo?: string | null;
  factor: number;
  source: 'photo' | 'text' | 'manual';
};

export type Weight = { day: string; kg: number };

export type Settings = {
  onboarded: boolean;
  aiConsent: boolean;
  uid: string;
  freeLeft: number;
  profile: Profile | null;
  plan: Plan | null;
};

const K_MEALS = 'bocado.meals.v1';
const K_WEIGHTS = 'bocado.weights.v1';
const K_SETTINGS = 'bocado.settings.v1';
export const FREE_SCANS = 3;

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const DEFAULT_SETTINGS: Settings = { onboarded: false, aiConsent: false, uid: '', freeLeft: FREE_SCANS, profile: null, plan: null };

export type ScanResult = { ok: true; meal: MealResult } | { ok: false; reason: string; message: string };

type Ctx = {
  ready: boolean;
  meals: Meal[];
  weights: Weight[];
  settings: Settings;
  updateSettings: (p: Partial<Settings>) => void;
  setProfile: (p: Profile) => void;
  scan: (input: { photo?: string; text?: string; note?: string }, isPro: boolean) => Promise<ScanResult>;
  saveMeal: (m: MealResult, opts: { photo?: string | null; factor: number; source: Meal['source']; day?: string }) => Promise<Meal>;
  updateMeal: (id: string, p: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  logWeight: (kg: number) => void;
  eraseAll: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

const MESSAGES: Record<string, string> = {
  network: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  daily_limit: 'Hoy ya analizaste muchas comidas. Vuelve a intentarlo mañana o añade esta a mano.',
  not_configured: 'El análisis no está disponible ahora. Inténtalo más tarde o añade la comida a mano.',
  bad_photo: 'No pudimos leer esa foto. Prueba con otra.',
  server: 'Algo salió mal. Inténtalo de nuevo.',
  free_used: 'Ya usaste tus análisis gratis.',
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [weights, setWeights] = useState<Weight[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const mealsRef = useRef<Meal[]>([]);
  const settingsRef = useRef<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    (async () => {
      try {
        const [m, w, s] = await Promise.all([AsyncStorage.getItem(K_MEALS), AsyncStorage.getItem(K_WEIGHTS), AsyncStorage.getItem(K_SETTINGS)]);
        const parsed: Meal[] = (m ? (JSON.parse(m) as Meal[]) : []).map(x => ({ ...x, photo: currentPhoto(x.photo) }));
        mealsRef.current = parsed;
        setMeals(parsed);
        setWeights(w ? JSON.parse(w) : []);
        const st: Settings = s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : { ...DEFAULT_SETTINGS };
        if (!st.uid) {
          st.uid = 'bcd_' + newId();
          AsyncStorage.setItem(K_SETTINGS, JSON.stringify(st)).catch(() => {});
        }
        settingsRef.current = st;
        setSettings(st);
        // The server is the source of truth for free scans.
        freeScansLeft(st.uid).then(n => {
          if (typeof n === 'number') updateSettings({ freeLeft: n });
        });
      } finally {
        setReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSettings = useCallback((p: Partial<Settings>) => {
    const next = { ...settingsRef.current, ...p };
    settingsRef.current = next;
    setSettings(next);
    AsyncStorage.setItem(K_SETTINGS, JSON.stringify(next)).catch(() => {});
  }, []);

  const setProfile = useCallback((p: Profile) => updateSettings({ profile: p, plan: makePlan(p) }), [updateSettings]);

  const writeMeals = useCallback((fn: (prev: Meal[]) => Meal[]) => {
    const next = fn(mealsRef.current);
    mealsRef.current = next;
    setMeals(next);
    AsyncStorage.setItem(K_MEALS, JSON.stringify(next)).catch(() => {});
  }, []);

  // Sends the photo or description, then checks every 2 seconds until the result is ready (about 2 minutes at most).
  const scan = useCallback(
    async (input: { photo?: string; text?: string; note?: string }, isPro: boolean): Promise<ScanResult> => {
      const uid = settingsRef.current.uid;
      if (DEMO) {
        await sleep(2400);
        if (!isPro) updateSettings({ freeLeft: Math.max(0, settingsRef.current.freeLeft - 1) });
        return { ok: true, meal: nextSample() };
      }
      let image: string | undefined;
      if (input.photo) {
        try {
          image = await preparePhoto(input.photo);
        } catch {
          return { ok: false, reason: 'bad_photo', message: MESSAGES.bad_photo };
        }
      }
      const started = await startScan(uid, { image, text: input.text, note: input.note });
      if (!started.ok) {
        if (started.reason === 'free_used') updateSettings({ freeLeft: 0 });
        return { ok: false, reason: started.reason, message: started.message || MESSAGES[started.reason] || MESSAGES.server };
      }
      if (typeof started.freeLeft === 'number') updateSettings({ freeLeft: started.freeLeft });
      for (let i = 0; i < 60; i++) {
        await sleep(2000);
        const p = await pollScan(uid, started.id);
        if (p.status === 'done' && p.meal) return { ok: true, meal: p.meal };
        if (p.status === 'failed') {
          // A failed analysis gives the free scan back on the server.
          freeScansLeft(uid).then(n => typeof n === 'number' && updateSettings({ freeLeft: n }));
          return { ok: false, reason: 'failed', message: p.message || MESSAGES.server };
        }
      }
      return { ok: false, reason: 'timeout', message: 'Tardó demasiado. Inténtalo de nuevo.' };
    },
    [updateSettings],
  );

  const saveMeal = useCallback(
    async (m: MealResult, opts: { photo?: string | null; factor: number; source: Meal['source']; day?: string }) => {
      const id = newId();
      let photo = opts.photo ?? null;
      if (photo) photo = await keepPhoto(photo, `meal-${id}.jpg`).catch(() => opts.photo ?? null);
      const meal: Meal = { ...m, id, day: opts.day ?? dayKey(), at: Date.now(), photo, factor: opts.factor, source: opts.source };
      writeMeals(prev => [meal, ...prev]);
      return meal;
    },
    [writeMeals],
  );

  const updateMeal = useCallback((id: string, p: Partial<Meal>) => writeMeals(prev => prev.map(m => (m.id === id ? { ...m, ...p } : m))), [writeMeals]);

  const deleteMeal = useCallback(
    (id: string) => {
      removeFile(mealsRef.current.find(m => m.id === id)?.photo);
      writeMeals(prev => prev.filter(m => m.id !== id));
    },
    [writeMeals],
  );

  const logWeight = useCallback(
    (kg: number) => {
      setWeights(prev => {
        const day = dayKey();
        const next = [...prev.filter(w => w.day !== day), { day, kg }].sort((a, b) => a.day.localeCompare(b.day));
        AsyncStorage.setItem(K_WEIGHTS, JSON.stringify(next)).catch(() => {});
        return next;
      });
      const p = settingsRef.current.profile;
      if (p) updateSettings({ profile: { ...p, weightKg: kg }, plan: makePlan({ ...p, weightKg: kg }) });
    },
    [updateSettings],
  );

  const eraseAll = useCallback(() => {
    mealsRef.current.forEach(m => removeFile(m.photo));
    writeMeals(() => []);
    setWeights([]);
    AsyncStorage.removeItem(K_WEIGHTS).catch(() => {});
  }, [writeMeals]);

  const value = useMemo(
    () => ({ ready, meals, weights, settings, updateSettings, setProfile, scan, saveMeal, updateMeal, deleteMeal, logWeight, eraseAll }),
    [ready, meals, weights, settings, updateSettings, setProfile, scan, saveMeal, updateMeal, deleteMeal, logWeight, eraseAll],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

export type { Item };
