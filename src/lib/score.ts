import { check, type Lang, type Question } from './questions';
import type { Answer } from './store';

// AI scoring is optional: it needs the server in /server, an unlocked app and the learner's consent.
// Anything else, or any error, falls back to the key-word check on the phone.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');

export async function score(q: Question, text: string, o: { ai: boolean; userId: string | null; lang: Lang }): Promise<Answer> {
  const local: Answer = { id: q.id, text, hits: check(q, text) };
  if (!text.trim() || !API_URL || !o.ai || !o.userId) return local;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(`${API_URL}/api/score`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: o.userId, id: q.id, answer: text.slice(0, 1500), lang: o.lang }), signal: stop.signal });
    const j: any = r.ok ? await r.json() : null;
    if (Array.isArray(j?.hits) && j.hits.length === q.p.length) return { id: q.id, text, hits: j.hits.map(Boolean), tip: typeof j.tip === 'string' ? j.tip : undefined, ai: true };
    return local;
  } catch {
    return local;
  } finally {
    clearTimeout(timer);
  }
}
