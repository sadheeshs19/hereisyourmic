import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WeekBars } from '../components/charts';
import { Back, Flame } from '../components/icons';
import { streakOf } from '../components/meal';
import { IconButton, PrimaryButton } from '../components/ui';
import { dayKey, fmt, totals } from '../lib/nutrition';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export default function Progress() {
  const insets = useSafeAreaInsets();
  const { meals, weights, settings, logWeight } = useStore();
  const [kg, setKg] = useState('');
  const plan = settings.plan;
  const profile = settings.profile;

  const week = useMemo(() => {
    const out: { label: string; kcal: number; today?: boolean }[] = [];
    const d = new Date();
    d.setDate(d.getDate() - 6);
    for (let i = 0; i < 7; i++) {
      const key = dayKey(d);
      const kcal = meals.filter(m => m.day === key).reduce((a, m) => a + totals(m.items, m.factor).kcal, 0);
      out.push({ label: DAYS[d.getDay()], kcal, today: i === 6 });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }, [meals]);
  const logged = week.filter(d => d.kcal > 0);
  const avg = logged.length ? logged.reduce((a, d) => a + d.kcal, 0) / logged.length : 0;
  const streak = streakOf(meals);
  const current = weights.length ? weights[weights.length - 1].kg : profile?.weightKg;
  const start = weights.length ? weights[0].kg : profile?.weightKg;

  const save = () => {
    const n = Number(kg.replace(',', '.'));
    if (n >= 30 && n <= 300) {
      logWeight(n);
      setKg('');
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20 }} keyboardShouldPersistTaps="handled">
        <IconButton label="Atrás" onPress={() => router.back()}>
          <Back />
        </IconButton>
        <Text style={st.h1}>Tu progreso</Text>

        <View style={st.tiles}>
          <View style={st.tile}>
            <Flame size={22} />
            <Text style={st.tileBig}>{streak}</Text>
            <Text style={st.tileLab}>{streak === 1 ? 'día seguido' : 'días seguidos'}</Text>
          </View>
          <View style={st.tile}>
            <Text style={st.tileBig}>{fmt(avg)}</Text>
            <Text style={st.tileLab}>kcal de media</Text>
          </View>
        </View>

        <View style={st.card}>
          <Text style={st.cardTitle}>Esta semana</Text>
          <Text style={st.cardSub}>La línea es tu meta de {fmt(plan?.kcal ?? 0)} kcal</Text>
          <View style={{ marginTop: 16 }}>
            <WeekBars days={week} goal={plan?.kcal ?? 2000} />
          </View>
        </View>

        <View style={st.card}>
          <Text style={st.cardTitle}>Peso</Text>
          <View style={st.wRow}>
            <View>
              <Text style={st.wBig}>{current ? String(Math.round(current * 10) / 10).replace('.', ',') : '-'} kg</Text>
              <Text style={st.cardSub}>ahora</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={st.wGoal}>{profile ? `${profile.targetKg} kg` : '-'}</Text>
              <Text style={st.cardSub}>meta</Text>
            </View>
          </View>
          {start && current && start !== current ? (
            <Text style={st.change}>
              {current < start ? `Has bajado ${(start - current).toFixed(1).replace('.', ',')} kg` : `Has subido ${(current - start).toFixed(1).replace('.', ',')} kg`} desde que empezaste.
            </Text>
          ) : null}
          <View style={st.input}>
            <TextInput value={kg} onChangeText={t => setKg(t.replace(/[^0-9.,]/g, '').slice(0, 5))} placeholder="Tu peso de hoy" placeholderTextColor={C.faint} keyboardType="decimal-pad" style={st.inputText} />
            <Text style={st.unit}>kg</Text>
          </View>
          <PrimaryButton label="Guardar peso" onPress={save} style={{ marginTop: 10, minHeight: 50 }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -0.8, marginTop: 14 },
  tiles: { flexDirection: 'row', gap: 12, marginTop: 18 },
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: C.line, minHeight: 118, justifyContent: 'flex-end' },
  tileBig: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -1, marginTop: 6 },
  tileLab: { color: C.dim, fontFamily: F.medium, fontSize: 13 },
  card: { backgroundColor: C.surface, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: C.line, marginTop: 14 },
  cardTitle: { color: C.text, fontFamily: F.heading, fontSize: 20 },
  cardSub: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 2 },
  wRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
  wBig: { color: C.text, fontFamily: F.display, fontSize: 34, letterSpacing: -1 },
  wGoal: { color: C.green, fontFamily: F.heading, fontSize: 22 },
  change: { color: C.text, fontFamily: F.medium, fontSize: 14, marginTop: 12 },
  input: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, marginTop: 16 },
  inputText: { flex: 1, color: C.text, fontFamily: F.semi, fontSize: 17, paddingVertical: 12 },
  unit: { color: C.dim, fontFamily: F.medium, fontSize: 15 },
});
