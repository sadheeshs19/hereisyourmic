// Bocado background step: reads a queued scan, asks Claude for the dish, portions,
// calories and macros, stores the result, and deletes the photo.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { internalSecret, store, usage } from './_shared.mjs';

const MODEL = process.env.BOCADO_MODEL || 'claude-opus-5-5';

const Item = z.object({
  name: z.string().describe('Nombre corto del alimento en español, como se dice en el país del usuario'),
  portion: z.string().describe('Porción estimada en palabras comunes, por ejemplo "2 tortillas de maíz", "1 plato hondo", "1 ración"'),
  grams: z.number().describe('Peso estimado en gramos'),
  kcal: z.number(),
  protein: z.number().describe('gramos'),
  carbs: z.number().describe('gramos'),
  fat: z.number().describe('gramos'),
});

const Meal = z.object({
  is_food: z.boolean().describe('false si la foto no muestra comida ni bebida'),
  dish: z.string().describe('Nombre del plato completo en español, con su nombre local'),
  items: z.array(Item),
  health_score: z.number().describe('De 1 a 10: lo equilibrado que es el plato'),
  confidence: z.enum(['alta', 'media', 'baja']),
  tip: z.string().describe('Una frase corta y amable en español con un consejo práctico sobre este plato'),
});

// Kept identical on every request so it can be cached.
const SYSTEM = `Eres el nutricionista de Bocado, una app para contar calorías con una foto. Hablas español neutro y tuteas.

Tu trabajo: mirar la foto (o leer la descripción) y estimar qué hay en el plato, cuánto hay y cuántas calorías y macronutrientes tiene.

Conoces muy bien la comida de España y de toda Latinoamérica. Usa siempre el nombre local del plato:
- México: tacos al pastor, de suadero, de canasta, chilaquiles, enchiladas, pozole, tamales, tlayudas, molletes, sopes, gorditas, chiles en nogada, mole, birria, elote, esquites, agua de horchata o jamaica.
- España: tortilla de patatas, paella, fabada, cocido, croquetas, gazpacho, salmorejo, pan con tomate, patatas bravas, bocadillo, churros con chocolate, pisto, lentejas.
- Colombia y Venezuela: arepas, bandeja paisa, ajiaco, cachapas, pabellón criollo.
- Argentina y Uruguay: asado, milanesa, empanadas, chimichurri, medialunas, dulce de leche, mate.
- Perú, Chile y Centroamérica: ceviche, lomo saltado, ají de gallina, completo, pupusas, gallo pinto, casado.

Cómo estimar bien:
- Calcula las porciones con pistas visuales: tamaño del plato (unos 26 cm), cubiertos, manos, vasos, tortillas (unos 14 cm), pan.
- Cuenta las grasas escondidas: aceite de oliva de la paella y la tortilla, manteca de los tamales y frijoles refritos, crema y queso en los chilaquiles, la bechamel de las croquetas, la fritura de las milanesas y churros.
- Separa los componentes que se ven (por ejemplo: 3 tacos, salsa, cebolla y cilantro, refresco).
- Las bebidas también cuentan si se ven.
- Si dudas entre dos platos, elige el más probable para el país del usuario y baja la confianza.
- Redondea: calorías a la decena, macros a gramos enteros. Las kcal de cada alimento deben cuadrar con sus macros (proteína 4, carbohidratos 4, grasa 9 kcal por gramo), con un margen razonable.
- Si la foto no muestra comida, pon is_food en false, items vacío y explica en tip qué foto hace falta.
- Si el usuario añade una corrección, confía en ella por encima de lo que ves.

Nunca des consejos médicos ni hables de dietas extremas. El consejo es corto, práctico y amable.`;

const COUNTRY = { MX: 'México', ES: 'España', CO: 'Colombia', AR: 'Argentina', PE: 'Perú', CL: 'Chile', VE: 'Venezuela', US: 'Estados Unidos', EC: 'Ecuador', GT: 'Guatemala', DO: 'República Dominicana', UY: 'Uruguay', CR: 'Costa Rica', PA: 'Panamá', BO: 'Bolivia', PY: 'Paraguay', SV: 'El Salvador', HN: 'Honduras', NI: 'Nicaragua', PR: 'Puerto Rico', CU: 'Cuba' };

const round10 = n => Math.max(0, Math.round((Number(n) || 0) / 10) * 10);
const round1 = n => Math.max(0, Math.round(Number(n) || 0));

export default async req => {
  if (req.headers.get('x-bocado-internal') !== (internalSecret())) return;
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== 'string') return;
  const s = store();
  const job = await s.get(`job/${id}`, { type: 'json' });
  if (!job || job.status !== 'waiting') return;

  const fail = async message => {
    // What the person wrote is not kept once the analysis is over.
    await s.setJSON(`job/${id}`, { uid: job.uid, status: 'failed', at: job.at, message });
    // A failed scan doesn't use up a free scan or the daily count.
    const u = await usage(s, job.uid);
    if (u.freeUsed > 0) u.freeUsed -= 1;
    if (u.dayCount > 0) u.dayCount -= 1;
    await s.setJSON(`user/${job.uid}`, u);
  };

  try {
    const image = job.hasImage ? await s.get(`img/${id}`) : null;
    const content = [];
    if (image) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } });
    const lines = [];
    if (job.country) lines.push(`País del usuario: ${COUNTRY[job.country] || job.country}.`);
    if (job.text) lines.push(`El usuario describe lo que comió: "${job.text}"`);
    if (job.note) lines.push(`Corrección del usuario: "${job.note}"`);
    lines.push(image ? 'Analiza la comida de la foto.' : 'Analiza la comida descrita.');
    content.push({ type: 'text', text: lines.join('\n') });

    const client = new Anthropic();
    const res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      // Only these models take part in Claude's server-side fallback; skip it for others.
      ...(/^claude-(opus-5|fable-5|sonnet-5-[56])/.test(MODEL) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
      output_config: { effort: 'low', format: betaZodOutputFormat(Meal) },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content }],
    });

    if (res.stop_reason === 'refusal') return await fail('No pudimos analizar esta foto. Prueba con otra.');
    const m = res.parsed_output;
    if (!m) return await fail('No pudimos analizar esta foto. Inténtalo de nuevo.');
    if (!m.is_food || !m.items.length) return await fail(m.tip || 'No vemos comida en la foto. Prueba con una foto del plato desde arriba.');

    const items = m.items.slice(0, 12).map(it => ({
      name: String(it.name).slice(0, 60),
      portion: String(it.portion).slice(0, 60),
      grams: round1(it.grams),
      kcal: round10(it.kcal),
      protein: round1(it.protein),
      carbs: round1(it.carbs),
      fat: round1(it.fat),
    }));
    const meal = {
      dish: String(m.dish).slice(0, 80),
      items,
      healthScore: Math.min(10, Math.max(1, Math.round(m.health_score))),
      confidence: m.confidence,
      tip: String(m.tip).slice(0, 200),
    };
    await s.setJSON(`job/${id}`, { uid: job.uid, status: 'done', at: job.at, meal });
  } catch (e) {
    console.error('scan failed', e?.status, e?.message);
    await fail('El servicio está ocupado. Inténtalo de nuevo.');
  } finally {
    await s.delete(`img/${id}`).catch(() => {});
  }
};
