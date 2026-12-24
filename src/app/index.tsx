import { Redirect, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalorieRing, MacroBar } from '../components/charts';
import { MealRow, streakOf } from '../components/meal';
import { Camera, Chart, Flame, Gallery, Gear, Mark, Pencil, Plus } from '../components/icons';
import { IconButton, tap } from '../components/ui';
import { dayKey, fmt, totals } from '../lib/nutrition';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export default function Home() {
  const insets = useSafeAreaInsets();
  const { settings, meals } = useStore();
  const { isPro } = usePro();
  const [day, setDay] = useState(dayKey());
  const [sheet, setSheet] = useState(false);

  const week = useMemo(() => {
    const out: { key: string; label: string; num: number }[] = [];
    const d = new Date();
    d.setDate(d.getDate() - 6);
    for (let i = 0; i < 7; i++) {
      out.push({ key: dayKey(d), label: DAYS[d.getDay()], num: d.getDate() });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }, []);

  const dayMeals = useMemo(() => meals.filter(m => m.day === day).sort((a, b) => b.at - a.at), [meals, day]);
  const eaten = useMemo(() => {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    dayMeals.forEach(m => {
      const x = totals(m.items, m.factor);
      t.kcal += x.kcal;
      t.protein += x.protein;
      t.carbs += x.carbs;
      t.fat += x.fat;
    });
    return t;
  }, [dayMeals]);
  const streak = useMemo(() => streakOf(meals), [meals]);

  if (!settings.onboarded || !settings.plan) return <Redirect href="/onboarding" />;
  const plan = settings.plan;

  const start = (mode: 'camera' | 'library' | 'text' | 'manual') => {
    setSheet(false);
    if (mode === 'manual') return router.push({ pathname: '/scan', params: { mode, day } });
    if (!settings.aiConsent) return router.push('/consent');
    if (!isPro && settings.freeLeft <= 0) return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    router.push({ pathname: '/scan', params: { mode, day } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: insets.bottom + 120, paddingHorizontal: 20 }}>
        <View style={st.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Mark size={30} />
            <Text style={st.brand}>Bocado</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={st.streak}>
              <Flame size={16} />
              <Text style={st.streakText}>{streak}</Text>
            </View>
            <IconButton label="Progreso" onPress={() => router.push('/progress')}>
              <Chart size={19} />
            </IconButton>
            <IconButton label="Ajustes" onPress={() => router.push('/settings')}>
              <Gear size={20} color={C.text} />
            </IconButton>
          </View>
        </View>

        <View style={st.week}>
          {week.map(w => {
            const on = w.key === day;
            const has = meals.some(m => m.day === w.key);
            return (
              <Pressable key={w.key} onPress={() => (tap(), setDay(w.key))} style={[st.wDay, on && st.wDayOn]}>
                <Text style={[st.wLabel, on && { color: C.ink }]}>{w.label}</Text>
                <Text style={[st.wNum, on && { color: C.ink }]}>{w.num}</Text>
                <View style={[st.wDot, has && { backgroundColor: on ? C.ink : C.tomato }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={st.card}>
          <View style={{ alignItems: 'center' }}>
            <CalorieRing eaten={eaten.kcal} goal={plan.kcal} />
          </View>
          <View style={st.sumRow}>
            <Text style={st.sum}>
              Comido <Text style={st.sumStrong}>{fmt(eaten.kcal)}</Text>
            </Text>
            <Text style={st.sum}>
              Meta <Text style={st.sumStrong}>{fmt(plan.kcal)}</Text>
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 18 }}>
            <MacroBar label="Proteína" value={eaten.protein} goal={plan.protein} color={C.protein} />
            <MacroBar label="Carbohidratos" value={eaten.carbs} goal={plan.carbs} color={C.carbs} />
            <MacroBar label="Grasas" value={eaten.fat} goal={plan.fat} color={C.fat} />
          </View>
        </View>

        {!isPro ? (
          <Pressable onPress={() => router.push({ pathname: '/paywall', params: { from: 'banner' } })} style={st.banner}>
            <Text style={st.bannerText}>
              {settings.freeLeft > 0
                ? `Te ${settings.freeLeft === 1 ? 'queda 1 análisis gratis' : `quedan ${settings.freeLeft} análisis gratis`}`
                : 'Ya usaste tus análisis gratis'}
            </Text>
            <Text style={st.bannerCta}>Bocado Pro ›</Text>
          </Pressable>
        ) : null}

        <Text style={st.section}>{day === dayKey() ? 'Comidas de hoy' : 'Comidas de este día'}</Text>
        {dayMeals.length === 0 ? (
          <Pressable onPress={() => (tap(), setSheet(true))} style={st.empty}>
            <View style={st.emptyIcon}>
              <Camera color={C.tomato} size={26} />
            </View>
            <Text style={st.emptyTitle}>Toma una foto de tu comida</Text>
            <Text style={st.emptyBody}>Bocado reconoce el plato y calcula las calorías y los macros por ti.</Text>
          </Pressable>
        ) : (
          <View style={{ gap: 10 }}>
            {dayMeals.map(m => (
              <MealRow key={m.id} meal={m} />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable accessibilityLabel="Añadir comida" onPress={() => (tap(), setSheet(true))} style={[st.fab, { bottom: insets.bottom + 22 }]}>
        <Plus size={26} />
      </Pressable>

      <Modal visible={sheet} transparent animationType="fade" onRequestClose={() => setSheet(false)}>
        <Pressable style={st.scrim} onPress={() => setSheet(false)}>
          <Pressable style={[st.sheet, { paddingBottom: insets.bottom + 18 }]}>
            <Text style={st.sheetTitle}>Añadir comida</Text>
            <SheetRow icon={<Camera color={C.ink} />} dark title="Tomar foto" body="La forma más rápida" onPress={() => start('camera')} />
            <SheetRow icon={<Gallery />} title="Elegir de la galería" body="Una foto que ya tienes" onPress={() => start('library')} />
            <SheetRow icon={<Pencil />} title="Describir con palabras" body={'"2 tacos al pastor y una horchata"'} onPress={() => start('text')} />
            <SheetRow icon={<Plus size={20} color={C.text} />} title="Añadir a mano" body="Gratis, sin IA y sin límite" onPress={() => start('manual')} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SheetRow({ icon, title, body, onPress, dark }: { icon: React.ReactNode; title: string; body: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable onPress={() => (tap(), onPress())} style={({ pressed }) => [st.sRow, pressed && { opacity: 0.7 }]}>
      <View style={[st.sIcon, dark && { backgroundColor: C.tomato }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={st.sTitle}>{title}</Text>
        <Text style={st.sBody}>{body}</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  brand: { color: C.text, fontFamily: F.display, fontSize: 26, letterSpacing: -0.6 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.surface, borderRadius: 16, paddingHorizontal: 10, height: 34, borderWidth: 1, borderColor: C.line },
  streakText: { color: C.text, fontFamily: F.semi, fontSize: 14 },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  wDay: { width: 44, paddingVertical: 8, borderRadius: 16, alignItems: 'center', gap: 2 },
  wDayOn: { backgroundColor: C.text },
  wLabel: { color: C.faint, fontFamily: F.medium, fontSize: 12 },
  wNum: { color: C.text, fontFamily: F.heading, fontSize: 17 },
  wDot: { width: 5, height: 5, borderRadius: 3, marginTop: 2, backgroundColor: 'transparent' },
  card: { backgroundColor: C.surface, borderRadius: 26, padding: 20, borderWidth: 1, borderColor: C.line },
  sumRow: { flexDirection: 'row', justifyContent: 'center', gap: 22, marginTop: 10 },
  sum: { color: C.dim, fontFamily: F.body, fontSize: 14 },
  sumStrong: { color: C.text, fontFamily: F.semi },
  banner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.blush, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, marginTop: 14 },
  bannerText: { color: C.tomatoDeep, fontFamily: F.medium, fontSize: 14 },
  bannerCta: { color: C.tomatoDeep, fontFamily: F.semi, fontSize: 14 },
  section: { color: C.text, fontFamily: F.heading, fontSize: 21, marginTop: 24, marginBottom: 12 },
  empty: { backgroundColor: C.surface, borderRadius: 22, padding: 22, alignItems: 'center', borderWidth: 1.5, borderColor: C.line, borderStyle: 'dashed' },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: C.text, fontFamily: F.semi, fontSize: 16, marginTop: 12 },
  emptyBody: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 4 },
  meal: { flexDirection: 'row', gap: 14, backgroundColor: C.surface, borderRadius: 20, padding: 10, borderWidth: 1, borderColor: C.line, alignItems: 'center' },
  thumb: { width: 78, height: 78, borderRadius: 14 },
  mealName: { color: C.text, fontFamily: F.semi, fontSize: 15, flex: 1 },
  mealTime: { color: C.faint, fontFamily: F.body, fontSize: 12 },
  mealKcal: { color: C.text, fontFamily: F.heading, fontSize: 19 },
  mealUnit: { color: C.dim, fontFamily: F.body, fontSize: 13 },
  fab: { position: 'absolute', alignSelf: 'center', width: 66, height: 66, borderRadius: 33, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  scrim: { flex: 1, backgroundColor: 'rgba(35,27,21,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 10 },
  sheetTitle: { color: C.text, fontFamily: F.heading, fontSize: 22, marginBottom: 6 },
  sRow: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line },
  sIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  sTitle: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  sBody: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
});
