import * as ImageManipulator from 'expo-image-manipulator';
import { getLocales } from 'expo-localization';
import type { MealResult } from './nutrition';

// The Bocado server (small Netlify functions) holds the AI key and checks free scans and Pro.
// With no server address, the app runs in demo mode with sample results so the whole flow can be tried.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
export const DEMO = !API_URL;
// That address belongs to someone else's app. Never send photos there.
if (API_URL.includes('bocado-calorias')) throw new Error('EXPO_PUBLIC_API_URL points at a site we do not own');

export type StartResult =
  | { ok: true; id: string; freeLeft?: number }
  | { ok: false; reason: 'free_used' | 'daily_limit' | 'not_configured' | 'bad_photo' | 'network' | 'server'; message?: string };

export type PollResult = { status: 'waiting' | 'done' | 'failed'; meal?: MealResult; message?: string };

export const country = () => {
  try {
    return getLocales()[0]?.regionCode ?? '';
  } catch {
    return '';
  }
};

// Shrink the photo before sending it: faster upload, same result.
export async function preparePhoto(uri: string): Promise<string> {
  const ctx = ImageManipulator.ImageManipulator.manipulate(uri);
  ctx.resize({ width: 1024 });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ base64: true, compress: 0.8, format: ImageManipulator.SaveFormat.JPEG });
  return out.base64 ?? '';
}

export async function startScan(uid: string, input: { image?: string; text?: string; note?: string }): Promise<StartResult> {
  try {
    const r = await fetch(`${API_URL}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, ...input, country: country() }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (r.ok && j.id) return { ok: true, id: j.id, freeLeft: j.freeLeft };
    return { ok: false, reason: j.error ?? 'server', message: j.message };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function pollScan(uid: string, id: string): Promise<PollResult> {
  try {
    const r = await fetch(`${API_URL}/api/scan?id=${encodeURIComponent(id)}&uid=${encodeURIComponent(uid)}`);
    const j: any = await r.json().catch(() => ({}));
    if (j.status === 'done' && j.meal) return { status: 'done', meal: j.meal };
    if (j.status === 'failed') return { status: 'failed', message: j.message };
    return { status: 'waiting' };
  } catch {
    return { status: 'waiting' };
  }
}

export async function freeScansLeft(uid: string): Promise<number | null> {
  if (DEMO) return null;
  try {
    const r = await fetch(`${API_URL}/api/scan?uid=${encodeURIComponent(uid)}&usage=1`);
    const j: any = await r.json();
    return typeof j.freeLeft === 'number' ? j.freeLeft : null;
  } catch {
    return null;
  }
}

// Sample results for demo mode and the store screenshots.
export const SAMPLES: MealResult[] = [
  {
    dish: 'Tacos al pastor',
    items: [
      { name: 'Tacos al pastor', portion: '3 tacos en tortilla de maíz', grams: 255, kcal: 540, protein: 30, carbs: 48, fat: 24 },
      { name: 'Piña', portion: '3 trocitos', grams: 30, kcal: 20, protein: 0, carbs: 4, fat: 0 },
      { name: 'Salsa verde', portion: '2 cucharadas', grams: 30, kcal: 10, protein: 0, carbs: 2, fat: 0 },
      { name: 'Cebolla y cilantro', portion: 'al gusto', grams: 20, kcal: 10, protein: 0, carbs: 2, fat: 0 },
    ],
    healthScore: 6,
    confidence: 'alta',
    tip: 'Buena proteína. Si pides otra orden, acompáñala con nopales o ensalada en vez de refresco.',
  },
  {
    dish: 'Paella de marisco',
    items: [
      { name: 'Arroz de paella', portion: '1 plato llano', grams: 220, kcal: 390, protein: 8, carbs: 72, fat: 8 },
      { name: 'Gambas y mejillones', portion: '5 piezas', grams: 90, kcal: 90, protein: 18, carbs: 1, fat: 1 },
      { name: 'Aceite de oliva', portion: '1 cucharada', grams: 12, kcal: 110, protein: 0, carbs: 0, fat: 12 },
      { name: 'Limón', portion: '1 gajo', grams: 10, kcal: 0, protein: 0, carbs: 1, fat: 0 },
    ],
    healthScore: 7,
    confidence: 'alta',
    tip: 'El aceite suma más de lo que parece. Una ensalada al lado te deja más saciado.',
  },
  {
    dish: 'Arepa de queso con aguacate',
    items: [
      { name: 'Arepa de maíz', portion: '1 arepa mediana', grams: 110, kcal: 230, protein: 5, carbs: 44, fat: 3 },
      { name: 'Queso blanco', portion: '2 rebanadas', grams: 50, kcal: 150, protein: 9, carbs: 1, fat: 12 },
      { name: 'Aguacate', portion: '1/4 de pieza', grams: 50, kcal: 80, protein: 1, carbs: 4, fat: 7 },
    ],
    healthScore: 7,
    confidence: 'media',
    tip: 'Un desayuno que llena. Con un huevo encima sumas proteína sin muchas calorías.',
  },
];
let demoIndex = 0;
export const nextSample = () => SAMPLES[demoIndex++ % SAMPLES.length];
