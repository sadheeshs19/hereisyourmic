import { ExtensionStorage } from '@bacons/apple-targets';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Tone = 'warm' | 'playful' | 'brief';
export type Settings = { uid: string; tone: Tone; samples: string; consent: boolean };

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
export const DEMO = !API_URL;
const KEY = 'softsend.settings';
// The keyboard reads these (targets/keyboard/Shared.swift).
const shared = new ExtensionStorage('group.com.snowpark.softsend');

const newUid = () => 'sfs_' + Array.from({ length: 20 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

function mirror(s: Settings) {
  shared.set('uid', s.uid);
  shared.set('apiUrl', API_URL);
  shared.set('tone', s.tone);
  shared.set('samples', s.samples.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 5).join('\n'));
  shared.set('consent', s.consent ? '1' : '0');
}

type Ctx = { ready: boolean; settings: Settings; update: (p: Partial<Settings>) => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => (raw ? JSON.parse(raw) : {}))
      .catch(() => ({}))
      .then((saved: Partial<Settings>) => setSettings({ uid: saved.uid || newUid(), tone: saved.tone || 'warm', samples: saved.samples || '', consent: !!saved.consent }));
  }, []);

  useEffect(() => {
    if (!settings) return;
    AsyncStorage.setItem(KEY, JSON.stringify(settings)).catch(() => {});
    mirror(settings);
  }, [settings]);

  const update = useCallback((p: Partial<Settings>) => setSettings(s => (s ? { ...s, ...p } : s)), []);
  const value = useMemo(() => ({ ready: !!settings, settings: settings ?? { uid: '', tone: 'warm' as Tone, samples: '', consent: false }, update }), [settings, update]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
