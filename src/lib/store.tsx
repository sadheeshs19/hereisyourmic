import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Choices, MESSAGES, render, serverStatus } from './api';
import { ChangeId, RoomId, StyleId, ToneId } from './catalog';
import { API_URL } from './config';
import { keepPhoto, keepRender, photoForUpload, removeFile } from './files';
import { getUid } from './uid';

// kind 'ai' is a finished AI redesign; 'mood' is a colour preview made on the phone.
export type Design = {
  id: string;
  kind: 'ai' | 'mood';
  at: number;
  before: string;
  after?: string;
  ratio: number;
  hd?: boolean;
  room: RoomId;
  style: StyleId;
  change: ChangeId;
  tone?: ToneId;
};
export type Settings = { onboarded: boolean; aiConsent: boolean; room: RoomId; style: StyleId; change: ChangeId; tone?: ToneId };
export type Made = { ok: true; design: Design } | { ok: false; reason: string; message: string };

const K_DESIGNS = 'roomlark.designs.v1';
const K_SETTINGS = 'roomlark.settings.v1';
const DEFAULTS: Settings = { onboarded: false, aiConsent: false, room: 'living', style: 'scandinavian', change: 'restyle' };

type Ctx = {
  ready: boolean;
  uid: string;
  designs: Design[];
  settings: Settings;
  aiReady: boolean;
  freeLeft: number;
  refresh: () => Promise<void>;
  update: (p: Partial<Settings>) => void;
  redesign: (photo: string, c: Choices) => Promise<Made>;
  moodPreview: (photo: string, c: Choices) => Promise<Made>;
  remove: (id: string) => void;
  eraseAll: () => void;
};
const StoreCtx = createContext<Ctx | null>(null);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [uid, setUid] = useState('');
  const [designs, setDesigns] = useState<Design[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [aiReady, setAiReady] = useState(!!API_URL);
  const [freeLeft, setFreeLeft] = useState(1);
  const dRef = useRef<Design[]>([]);
  const sRef = useRef<Settings>(DEFAULTS);
  const uRef = useRef('');

  const refresh = useCallback(async () => {
    if (!uRef.current) return;
    const s = await serverStatus(uRef.current);
    if (!s) return; // Offline: keep what we know. A render attempt will explain.
    setAiReady(s.ready);
    setFreeLeft(s.freeLeft);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [d, s, u] = await Promise.all([AsyncStorage.getItem(K_DESIGNS), AsyncStorage.getItem(K_SETTINGS), getUid()]);
        dRef.current = d ? JSON.parse(d) : [];
        sRef.current = { ...DEFAULTS, ...(s ? JSON.parse(s) : {}) };
        uRef.current = u;
        setDesigns(dRef.current);
        setSettings(sRef.current);
        setUid(u);
      } catch {
        // Damaged storage: start clean rather than not start.
      }
      setReady(true);
      refresh();
    })();
  }, [refresh]);

  const write = useCallback((next: Design[]) => {
    dRef.current = next;
    setDesigns(next);
    AsyncStorage.setItem(K_DESIGNS, JSON.stringify(next)).catch(() => {});
  }, []);
  const update = useCallback((p: Partial<Settings>) => {
    sRef.current = { ...sRef.current, ...p };
    setSettings(sRef.current);
    AsyncStorage.setItem(K_SETTINGS, JSON.stringify(sRef.current)).catch(() => {});
  }, []);

  const save = useCallback(
    async (photo: string, c: Choices, image?: string, hd?: boolean): Promise<Design> => {
      const id = newId();
      const { file, ratio } = await keepPhoto(photo, `${id}-before.jpg`);
      const after = image ? await keepRender(image, `${id}-after.jpg`) : undefined;
      const design: Design = { id, kind: image ? 'ai' : 'mood', at: Date.now(), before: file, after, ratio, hd, ...c };
      write([design, ...dRef.current]);
      update(c);
      return design;
    },
    [update, write],
  );

  const redesign = useCallback(
    async (photo: string, c: Choices): Promise<Made> => {
      const fail = (reason: string): Made => ({ ok: false, reason, message: MESSAGES[reason] ?? MESSAGES.render_failed });
      let image: string;
      try {
        image = await photoForUpload(photo);
      } catch {
        return fail('bad_photo');
      }
      const r = await render(uRef.current, image, c);
      if (!r.ok) {
        if (r.reason === 'free_used') setFreeLeft(0);
        if (r.reason === 'not_configured') setAiReady(false);
        return fail(r.reason);
      }
      if (typeof r.freeLeft === 'number') setFreeLeft(r.freeLeft);
      try {
        return { ok: true, design: await save(photo, c, r.image, r.hd) };
      } catch {
        return { ok: false, reason: 'storage', message: 'The redesign is done but couldn’t be saved. Check that your iPhone has free space.' };
      }
    },
    [save],
  );

  const moodPreview = useCallback(
    async (photo: string, c: Choices): Promise<Made> => {
      try {
        return { ok: true, design: await save(photo, c) };
      } catch {
        return { ok: false, reason: 'bad_photo', message: MESSAGES.bad_photo };
      }
    },
    [save],
  );

  const remove = useCallback(
    (id: string) => {
      const d = dRef.current.find(x => x.id === id);
      removeFile(d?.before);
      removeFile(d?.after);
      write(dRef.current.filter(x => x.id !== id));
    },
    [write],
  );
  const eraseAll = useCallback(() => {
    dRef.current.forEach(d => (removeFile(d.before), removeFile(d.after)));
    write([]);
  }, [write]);

  const value = useMemo(
    () => ({ ready, uid, designs, settings, aiReady, freeLeft, refresh, update, redesign, moodPreview, remove, eraseAll }),
    [ready, uid, designs, settings, aiReady, freeLeft, refresh, update, redesign, moodPreview, remove, eraseAll],
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
