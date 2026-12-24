import { API_URL } from './config';
import type { ChangeId, RoomId, StyleId, ToneId } from './catalog';

export type Choices = { room: RoomId; style: StyleId; change: ChangeId; tone?: ToneId };
export type RenderResult = { ok: true; image: string; hd: boolean; freeLeft?: number } | { ok: false; reason: string };

const timeout = (ms: number) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
};

export async function serverStatus(uid: string): Promise<{ ready: boolean; freeLeft: number } | null> {
  if (!API_URL) return { ready: false, freeLeft: 0 };
  const t = timeout(10_000);
  try {
    const r = await fetch(`${API_URL}/api/redesign?uid=${encodeURIComponent(uid)}`, { signal: t.signal });
    const j: any = await r.json();
    return typeof j.ready === 'boolean' ? { ready: j.ready, freeLeft: Number(j.freeLeft) || 0 } : null;
  } catch {
    return null;
  } finally {
    t.done();
  }
}

export async function render(uid: string, image: string, c: Choices): Promise<RenderResult> {
  const t = timeout(75_000);
  try {
    const r = await fetch(`${API_URL}/api/redesign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, image, ...c }),
      signal: t.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (r.ok && typeof j.image === 'string') return { ok: true, image: j.image, hd: !!j.hd, freeLeft: j.freeLeft };
    return { ok: false, reason: j.error ?? 'render_failed' };
  } catch {
    return { ok: false, reason: 'network' };
  } finally {
    t.done();
  }
}

export const MESSAGES: Record<string, string> = {
  network: 'We couldn’t reach Roomlark. Check your connection and try again.',
  bad_photo: 'We couldn’t read that photo. Try another one, taken from a corner of the room.',
  daily_limit: 'You’ve reached today’s redesign limit. It resets tomorrow.',
  monthly_limit: 'You’ve reached this month’s redesign limit. It resets on the 1st.',
  free_paused: 'Free redesigns are full for today. Try again tomorrow, or make a colour preview now.',
  not_configured: 'AI redesigns aren’t available right now. You can still make a colour preview.',
  unsafe: 'The AI couldn’t redesign this photo. Try one that shows only the room. This didn’t use up a redesign.',
  busy: 'Roomlark is busy. Try again in a minute. This didn’t use up a redesign.',
  render_failed: 'The redesign didn’t finish. Try again. This didn’t use up a redesign.',
};
