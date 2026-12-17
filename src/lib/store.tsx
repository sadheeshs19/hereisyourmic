import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Script = { id: string; title: string; body: string; updatedAt: number };

export type Settings = {
  wpm: number;
  fontSize: number;
  mirror: boolean;
  countdown: number;
  onboarded: boolean;
};

const DEFAULT_SETTINGS: Settings = { wpm: 140, fontSize: 34, mirror: false, countdown: 3, onboarded: false };

const SAMPLE: Script = {
  id: 'sample',
  title: 'Your first take',
  body:
    'Hi, and welcome back to the channel.\n\n' +
    'Today I want to show you something simple that changed how I make videos. ' +
    'I used to film the same intro ten times, because I kept forgetting the next line.\n\n' +
    'Now my words sit right beside the lens, and they move at the pace I talk. ' +
    'So I can look at you, not at my notes.\n\n' +
    'Here is the tip. Write the way you speak. Short sentences. One idea at a time. ' +
    'And leave a blank line where you want to breathe.\n\n' +
    'If this helped, you know what to do. See you in the next one.',
  updatedAt: Date.now(),
};

const K_SCRIPTS = 'glint.scripts.v1';
const K_SETTINGS = 'glint.settings.v1';

type Ctx = {
  ready: boolean;
  scripts: Script[];
  settings: Settings;
  saveScript: (s: Script) => void;
  deleteScript: (id: string) => void;
  getScript: (id: string) => Script | undefined;
  updateSettings: (p: Partial<Settings>) => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [scripts, setScripts] = useState<Script[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    (async () => {
      try {
        const [s, st] = await Promise.all([AsyncStorage.getItem(K_SCRIPTS), AsyncStorage.getItem(K_SETTINGS)]);
        setScripts(s ? JSON.parse(s) : [SAMPLE]);
        setSettings(st ? { ...DEFAULT_SETTINGS, ...JSON.parse(st) } : DEFAULT_SETTINGS);
      } catch {
        setScripts([SAMPLE]);
      } finally {
        setReady(true);
      }
    })();
  }, []);


  const saveScript = useCallback(
    (s: Script) => {
      setScripts(prev => {
        const others = prev.filter(p => p.id !== s.id);
        const next = [{ ...s, updatedAt: Date.now() }, ...others];
        AsyncStorage.setItem(K_SCRIPTS, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [],
  );

  const deleteScript = useCallback(
    (id: string) => {
      setScripts(prev => {
        const next = prev.filter(p => p.id !== id);
        AsyncStorage.setItem(K_SCRIPTS, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [],
  );

  const updateSettings = useCallback((p: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...p };
      AsyncStorage.setItem(K_SETTINGS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const getScript = useCallback((id: string) => scripts.find(s => s.id === id), [scripts]);

  const value = useMemo(
    () => ({ ready, scripts, settings, saveScript, deleteScript, getScript, updateSettings }),
    [ready, scripts, settings, saveScript, deleteScript, getScript, updateSettings],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}

export const FREE_SCRIPT_LIMIT = 3;
