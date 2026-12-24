import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayKey, fmt, Item, MealResult, totals } from '../lib/nutrition';
import type { Meal } from '../lib/store';
import { C, F } from '../lib/theme';
import { MacroChips } from './charts';
import { Close, Pencil, Sparkle } from './icons';
import { tap } from './ui';

export function streakOf(meals: Meal[]) {
  const days = new Set(meals.map(m => m.day));
  let n = 0;
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function MealRow({ meal }: { meal: Meal }) {
  const t = totals(meal.items, meal.factor);
  const time = new Date(meal.at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  return (
    <Pressable onPress={() => (tap(), router.push({ pathname: '/meal/[id]', params: { id: meal.id } }))} style={({ pressed }) => [st.meal, pressed && { opacity: 0.8 }]}>
      {meal.photo ? (
        <Image source={{ uri: meal.photo }} style={st.thumb} contentFit="cover" />
      ) : (
        <View style={[st.thumb, { alignItems: 'center', justifyContent: 'center', backgroundColor: C.blush }]}>
          <Pencil color={C.tomato} />
        </View>
      )}
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Text style={st.mealName} numberOfLines={1}>
            {meal.dish}
          </Text>
          <Text style={st.mealTime}>{time}</Text>
        </View>
        <Text style={st.mealKcal}>
          {fmt(t.kcal)} <Text style={st.mealUnit}>kcal</Text>
        </Text>
        <MacroChips protein={t.protein} carbs={t.carbs} fat={t.fat} />
      </View>
    </Pressable>
  );
}

const PORTIONS = [
  { f: 0.5, label: '½' },
  { f: 1, label: '1' },
  { f: 1.5, label: '1½' },
  { f: 2, label: '2' },
];
const CONF = { alta: 'Seguridad alta', media: 'Seguridad media', baja: 'Seguridad baja' } as const;

// The analysed meal: totals, portion size, each food, health score and a tip.
export function MealDetail({
  meal,
  factor,
  onFactor,
  onRemoveItem,
}: {
  meal: MealResult;
  factor: number;
  onFactor: (f: number) => void;
  onRemoveItem?: (i: number) => void;
}) {
  const t = totals(meal.items, factor);
  return (
    <View>
      <Text style={st.dish}>{meal.dish}</Text>
      <Text style={st.conf}>{meal.manual ? 'Añadida a mano' : (CONF[meal.confidence] ?? '')}</Text>
      <View style={st.kcalCard}>
        <View>
          <Text style={st.kcalLabel}>Calorías</Text>
          <Text style={st.kcal}>
            {fmt(t.kcal)}
            <Text style={st.kcalUnit}> kcal</Text>
          </Text>
        </View>
        <View style={st.macros}>
          <Macro label="Proteína" g={t.protein} color={C.protein} />
          <Macro label="Carbos" g={t.carbs} color={C.carbs} />
          <Macro label="Grasas" g={t.fat} color={C.fat} />
        </View>
      </View>

      <Text style={st.label}>¿Cuánto comiste?</Text>
      <View style={st.portions}>
        {PORTIONS.map(p => {
          const on = Math.abs(p.f - factor) < 0.01;
          return (
            <Pressable key={p.f} onPress={() => (tap(), onFactor(p.f))} style={[st.portion, on && st.portionOn]}>
              <Text style={[st.portionText, on && { color: C.ink }]}>{p.label}×</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={st.label}>{meal.manual ? 'Lo que comiste' : 'Lo que vemos en el plato'}</Text>
      <View style={st.items}>
        {meal.items.map((it, i) => (
          <ItemRow key={i} item={it} factor={factor} last={i === meal.items.length - 1} onRemove={onRemoveItem && meal.items.length > 1 ? () => onRemoveItem(i) : undefined} />
        ))}
      </View>

      {meal.manual ? null : <View style={st.score}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={st.scoreLabel}>Puntuación de salud</Text>
          <Text style={st.scoreValue}>{meal.healthScore}/10</Text>
        </View>
        <View style={st.track}>
          <View style={[st.fill, { width: `${meal.healthScore * 10}%`, backgroundColor: meal.healthScore >= 7 ? C.green : meal.healthScore >= 4 ? C.carbs : C.tomato }]} />
        </View>
      </View>}
      {meal.tip ? (
        <View style={st.tip}>
          <View style={st.tipIcon}>
            <Sparkle size={13} />
          </View>
          <Text style={st.tipText}>{meal.tip}</Text>
        </View>
      ) : null}
      {meal.manual ? null : <Text style={st.fine}>Estimación hecha con IA. Puede no ser exacta. No la uses para detectar alérgenos.</Text>}
    </View>
  );
}

function Macro({ label, g, color }: { label: string; g: number; color: string }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 58 }}>
      <View style={[st.mDot, { backgroundColor: color }]} />
      <Text style={st.mVal}>{Math.round(g)} g</Text>
      <Text style={st.mLab}>{label}</Text>
    </View>
  );
}

function ItemRow({ item, factor, last, onRemove }: { item: Item; factor: number; last: boolean; onRemove?: () => void }) {
  return (
    <View style={[st.item, !last && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
      <View style={{ flex: 1 }}>
        <Text style={st.itemName}>{item.name}</Text>
        <Text style={st.itemPortion}>
          {item.portion}
          {factor !== 1 ? ` × ${String(factor).replace('.5', '½').replace('0½', '½')}` : ''}
        </Text>
      </View>
      <Text style={st.itemKcal}>{fmt(item.kcal * factor)} kcal</Text>
      {onRemove ? (
        <Pressable accessibilityLabel={`Quitar ${item.name}`} onPress={() => (tap(), onRemove())} hitSlop={10} style={st.remove}>
          <Close size={10} color={C.dim} />
        </Pressable>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  meal: { flexDirection: 'row', gap: 14, backgroundColor: C.surface, borderRadius: 20, padding: 10, borderWidth: 1, borderColor: C.line, alignItems: 'center' },
  thumb: { width: 78, height: 78, borderRadius: 14 },
  mealName: { color: C.text, fontFamily: F.semi, fontSize: 15, flex: 1 },
  mealTime: { color: C.faint, fontFamily: F.body, fontSize: 12 },
  mealKcal: { color: C.text, fontFamily: F.heading, fontSize: 19 },
  mealUnit: { color: C.dim, fontFamily: F.body, fontSize: 13 },
  dish: { color: C.text, fontFamily: F.display, fontSize: 30, letterSpacing: -0.7, lineHeight: 34 },
  conf: { color: C.dim, fontFamily: F.medium, fontSize: 13, marginTop: 4 },
  kcalCard: { backgroundColor: C.surface, borderRadius: 22, padding: 18, marginTop: 16, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kcalLabel: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  kcal: { color: C.text, fontFamily: F.display, fontSize: 38, letterSpacing: -1 },
  kcalUnit: { color: C.dim, fontFamily: F.body, fontSize: 16, letterSpacing: 0 },
  macros: { flexDirection: 'row', gap: 4 },
  mDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 4 },
  mVal: { color: C.text, fontFamily: F.semi, fontSize: 15 },
  mLab: { color: C.faint, fontFamily: F.body, fontSize: 11 },
  label: { color: C.text, fontFamily: F.heading, fontSize: 18, marginTop: 22, marginBottom: 10 },
  portions: { flexDirection: 'row', gap: 10 },
  portion: { flex: 1, height: 46, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  portionOn: { backgroundColor: C.text, borderColor: C.text },
  portionText: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  items: { backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  itemName: { color: C.text, fontFamily: F.semi, fontSize: 15 },
  itemPortion: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
  itemKcal: { color: C.text, fontFamily: F.medium, fontSize: 14 },
  remove: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  score: { backgroundColor: C.surface, borderRadius: 18, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.line },
  scoreLabel: { color: C.text, fontFamily: F.semi, fontSize: 15 },
  scoreValue: { color: C.text, fontFamily: F.heading, fontSize: 16 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.surface2, overflow: 'hidden', marginTop: 10 },
  fill: { height: 8, borderRadius: 4 },
  tip: { flexDirection: 'row', gap: 12, backgroundColor: C.blush, borderRadius: 18, padding: 14, marginTop: 14, alignItems: 'flex-start' },
  tipIcon: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.tomato, alignItems: 'center', justifyContent: 'center' },
  tipText: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 14, lineHeight: 20 },
  fine: { color: C.faint, fontFamily: F.body, fontSize: 12, textAlign: 'center', marginTop: 14 },
});
