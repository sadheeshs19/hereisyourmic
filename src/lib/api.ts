import * as ImageManipulator from 'expo-image-manipulator';

// The Maneva server (a small Netlify function) holds the AI key and checks free looks and Pro.
// With no server address, the app runs in demo mode so the whole flow can be tried.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
export const DEMO = !API_URL;

export type StartResult =
  | { ok: true; id: string; freeLeft?: number }
  | { ok: false; reason: 'free_used' | 'daily_limit' | 'not_configured' | 'bad_photo' | 'network' | 'server'; message?: string };

export type PollResult = { status: 'waiting' | 'done' | 'failed'; url?: string; message?: string };

// Shrink the photo before sending it: faster upload, same result.
export async function preparePhoto(uri: string): Promise<string> {
  const ctx = ImageManipulator.ImageManipulator.manipulate(uri);
  ctx.resize({ width: 1024 });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ base64: true, compress: 0.85, format: ImageManipulator.SaveFormat.JPEG });
  return out.base64 ?? '';
}

// The server builds the AI prompt from its own copy of the style list, so the app can only ask for real looks.
export async function startLook(uid: string, shape: string | null | undefined, colour: string | null | undefined, photoBase64: string): Promise<StartResult> {
  try {
    const r = await fetch(`${API_URL}/api/look`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, shape: shape ?? null, colour: colour ?? null, image: photoBase64 }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (r.ok && j.id) return { ok: true, id: j.id, freeLeft: j.freeLeft };
    return { ok: false, reason: j.error ?? 'server', message: j.message };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function pollLook(uid: string, id: string): Promise<PollResult> {
  try {
    const r = await fetch(`${API_URL}/api/look?id=${encodeURIComponent(id)}&uid=${encodeURIComponent(uid)}`);
    const j: any = await r.json().catch(() => ({}));
    if (j.status === 'done' && j.url) return { status: 'done', url: j.url };
    if (j.status === 'failed') return { status: 'failed', message: j.message };
    return { status: 'waiting' };
  } catch {
    return { status: 'waiting' };
  }
}

export async function freeLooksLeft(uid: string): Promise<number | null> {
  if (DEMO) return null;
  try {
    const r = await fetch(`${API_URL}/api/look?uid=${encodeURIComponent(uid)}&usage=1`);
    const j: any = await r.json();
    return typeof j.freeLeft === 'number' ? j.freeLeft : null;
  } catch {
    return null;
  }
}
