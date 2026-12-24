import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back, Mark } from '../components/icons';
import { IconButton, PrimaryButton, tap } from '../components/ui';
import { Activity, fmt, Goal, makePlan, Profile, Sex, weeksToTarget } from '../lib/nutrition';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

const GOALS: { id: Goal; title: string; body: string }[] = [
  { id: 'lose', title: 'Bajar de peso', body: 'Comer un poco menos sin pasar hambre' },
  { id: 'keep', title: 'Mantener mi peso', body: 'Saber lo que como y comer mejor' },
  { id: 'gain', title: 'Ganar músculo', body: 'Llegar a mi proteína cada día' },
];
const SEXES: { id: Sex; title: string }[] = [
  { id: 'female', title: 'Mujer' },
  { id: 'male', title: 'Hombre' },
];
const ACTIVITY: { id: Activity; title: string; body: string }[] = [
  { id: 'low', title: 'Poco', body: 'Trabajo sentado y casi no hago ejercicio' },
  { id: 'some', title: 'Algo', body: 'Camino o entreno 1 a 3 días por semana' },
  { id: 'active', title: 'Activo', body: 'Entreno 3 a 5 días por semana' },
  { id: 'very', title: 'Muy activo', body: 'Entreno casi todos los días o mi trabajo es físico' },
];

const LAST = 6;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { setProfile, updateSettings } = useStore();
  const [i, setI] = useState(0);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [target, setTarget] = useState('');
  const [activity, setActivity] = useState<Activity | null>(null);
  const fade = useRef(new Animated.Value(1)).current;

  const profile: Profile | null = useMemo(() => {
    const a = Number(age), h = Number(height), w = Number(weight.replace(',', '.'));
    const t = goal === 'keep' ? w : Number(target.replace(',', '.'));
    if (!goal || !sex || !activity || !(a >= 13 && a <= 99) || !(h >= 120 && h <= 230) || !(w >= 30 && w <= 300) || !(t >= 30 && t <= 300)) return null;
    return { goal, sex, age: a, heightCm: h, weightKg: w, targetKg: t, activity };
  }, [goal, sex, age, height, weight, target, activity]);
  const plan = profile ? makePlan(profile) : null;

  const ok = [
    true,
    !!goal,
    !!sex,
    Number(age) >= 13 && Number(age) <= 99 && Number(height) >= 120 && Number(height) <= 230 && Number(weight.replace(',', '.')) >= 30,
    goal === 'keep' || Number(target.replace(',', '.')) >= 30,
    !!activity,
    !!plan,
  ][i];

  const go = (n: number) =>
    Animated.timing(fade, { toValue: 0, duration: 130, useNativeDriver: true }).start(() => {
      setI(n);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });

  const next = () => {
    if (!ok) return;
    if (i === 3 && goal === 'keep') return go(5);
    if (i < LAST) return go(i + 1);
    if (!profile) return;
    setProfile(profile);
    updateSettings({ onboarded: true });
    router.replace('/');
    setTimeout(() => router.push({ pathname: '/paywall', params: { from: 'onboarding' } }), 60);
  };
  const back = () => go(i === 5 && goal === 'keep' ? 3 : i - 1);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }}>
        {i > 0 ? (
          <View style={st.topRow}>
            <IconButton label="Atrás" onPress={back}>
              <Back />
            </IconButton>
            <View style={st.progress}>
              <View style={[st.progressFill, { width: `${(i / LAST) * 100}%` }]} />
            </View>
          </View>
        ) : null}
        <Animated.View style={{ flex: 1, opacity: fade }}>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 24, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            {i === 0 ? <Welcome /> : null}
            {i === 1 ? (
              <Step title="¿Cuál es tu meta?" lede="Así ajustamos tus calorías del día.">
                {GOALS.map(g => (
                  <Choice key={g.id} title={g.title} body={g.body} on={goal === g.id} onPress={() => setGoal(g.id)} />
                ))}
              </Step>
            ) : null}
            {i === 2 ? (
              <Step title="¿Mujer u hombre?" lede="Lo usamos solo para calcular tu metabolismo.">
                {SEXES.map(g => (
                  <Choice key={g.id} title={g.title} on={sex === g.id} onPress={() => setSex(g.id)} />
                ))}
              </Step>
            ) : null}
            {i === 3 ? (
              <Step title="Cuéntanos de ti" lede="Con esto calculamos cuánto gastas al día.">
                <Field label="Edad" unit="años" value={age} onChange={setAge} placeholder="30" />
                <Field label="Altura" unit="cm" value={height} onChange={setHeight} placeholder="165" />
                <Field label="Peso actual" unit="kg" value={weight} onChange={setWeight} placeholder="70" decimal />
              </Step>
            ) : null}
            {i === 4 ? (
              <Step title="¿A qué peso quieres llegar?" lede={goal === 'gain' ? 'Ganar despacio es ganar músculo.' : 'Medio kilo por semana es un buen ritmo.'}>
                <Field label="Peso meta" unit="kg" value={target} onChange={setTarget} placeholder={goal === 'gain' ? '75' : '64'} decimal />
              </Step>
            ) : null}
            {i === 5 ? (
              <Step title="¿Cuánto te mueves?" lede="Sé honesto, nadie te está viendo.">
                {ACTIVITY.map(g => (
                  <Choice key={g.id} title={g.title} body={g.body} on={activity === g.id} onPress={() => setActivity(g.id)} />
                ))}
              </Step>
            ) : null}
            {i === 6 && profile && plan ? <PlanReveal profile={profile} plan={plan} /> : null}
          </ScrollView>
        </Animated.View>
        <View style={{ paddingHorizontal: 20 }}>
          <PrimaryButton label={i === 0 ? 'Empezar' : i === LAST ? 'Empezar mi plan' : 'Continuar'} onPress={next} style={!ok && { opacity: 0.45 }} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Welcome() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 30 }}>
      <Mark size={64} />
      <Text style={st.hero}>Cuenta calorías{'\n'}con una foto.</Text>
      <Text style={st.heroBody}>Fotografía tu plato y Bocado te dice las calorías, la proteína, los carbohidratos y las grasas. Conoce los tacos, la paella, las arepas y la comida de casa.</Text>
      <View style={st.demoCard}>
        <Text style={st.demoDish}>Tacos al pastor</Text>
        <Text style={st.demoKcal}>580 kcal</Text>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 6 }}>
          <Text style={[st.demoMacro, { color: C.protein }]}>30 g proteína</Text>
          <Text style={[st.demoMacro, { color: C.carbs }]}>56 g carbos</Text>
          <Text style={[st.demoMacro, { color: C.fat }]}>24 g grasas</Text>
        </View>
      </View>
    </View>
  );
}

function PlanReveal({ profile, plan }: { profile: Profile; plan: { kcal: number; protein: number; carbs: number; fat: number } }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, []);
  const weeks = weeksToTarget(profile);
  const when = new Date(Date.now() + weeks * 7 * 86400000).toLocaleDateString('es', { day: 'numeric', month: 'long' });
  if (!ready)
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Mark size={54} />
        <Text style={[st.title, { textAlign: 'center' }]}>Preparando tu plan…</Text>
      </View>
    );
  return (
    <View style={{ paddingTop: 20 }}>
      <Text style={st.kicker}>TU PLAN ESTÁ LISTO</Text>
      <Text style={st.title}>Tu meta diaria</Text>
      <View style={st.planCard}>
        <Text style={st.planKcal}>{fmt(plan.kcal)}</Text>
        <Text style={st.planUnit}>kcal al día</Text>
        <View style={st.planRow}>
          <PlanMacro label="Proteína" g={plan.protein} color={C.protein} />
          <PlanMacro label="Carbohidratos" g={plan.carbs} color={C.carbs} />
          <PlanMacro label="Grasas" g={plan.fat} color={C.fat} />
        </View>
      </View>
      {weeks > 0 ? (
        <Text style={st.when}>
          A este ritmo llegas a <Text style={{ fontFamily: F.semi, color: C.text }}>{fmt(profile.targetKg)} kg</Text> hacia el <Text style={{ fontFamily: F.semi, color: C.text }}>{when}</Text>.
        </Text>
      ) : (
        <Text style={st.when}>Con este plan mantienes tu peso y comes con más equilibrio.</Text>
      )}
      <Text style={st.fine}>Es una estimación general, no un consejo médico. Puedes cambiar tus datos cuando quieras.</Text>
      <Pressable accessibilityRole="link" onPress={() => router.push('/sources')} hitSlop={8}>
        <Text style={[st.fine, { color: C.tomatoDeep, textDecorationLine: 'underline' }]}>Cómo lo calculamos y fuentes</Text>
      </Pressable>
    </View>
  );
}

function PlanMacro({ label, g, color }: { label: string; g: number; color: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[st.pmVal, { color }]}>{g} g</Text>
      <Text style={st.pmLab}>{label}</Text>
    </View>
  );
}

function Step({ title, lede, children }: { title: string; lede: string; children: React.ReactNode }) {
  return (
    <View style={{ paddingTop: 22, gap: 10 }}>
      <Text style={st.title}>{title}</Text>
      <Text style={st.lede}>{lede}</Text>
      <View style={{ gap: 10, marginTop: 12 }}>{children}</View>
    </View>
  );
}

function Choice({ title, body, on, onPress }: { title: string; body?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => (tap(), onPress())} style={[st.choice, on && st.choiceOn]}>
      <Text style={[st.cTitle, on && { color: C.ink }]}>{title}</Text>
      {body ? <Text style={[st.cBody, on && { color: '#E9DDD3' }]}>{body}</Text> : null}
    </Pressable>
  );
}

function Field({ label, unit, value, onChange, placeholder, decimal }: { label: string; unit: string; value: string; onChange: (v: string) => void; placeholder: string; decimal?: boolean }) {
  return (
    <View style={st.field}>
      <Text style={st.fLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <TextInput
          value={value}
          onChangeText={t => onChange(t.replace(decimal ? /[^0-9.,]/g : /[^0-9]/g, '').slice(0, 5))}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          placeholder={placeholder}
          placeholderTextColor={C.faint}
          style={st.fInput}
          maxLength={5}
        />
        <Text style={st.fUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 },
  progress: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.surface2, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: C.tomato },
  hero: { color: C.text, fontFamily: F.display, fontSize: 44, lineHeight: 46, letterSpacing: -1.4, marginTop: 22 },
  heroBody: { color: C.dim, fontFamily: F.body, fontSize: 16, lineHeight: 24, marginTop: 14 },
  demoCard: { backgroundColor: C.surface, borderRadius: 22, padding: 18, marginTop: 28, borderWidth: 1, borderColor: C.line },
  demoDish: { color: C.dim, fontFamily: F.medium, fontSize: 14 },
  demoKcal: { color: C.text, fontFamily: F.display, fontSize: 32, letterSpacing: -0.8 },
  demoMacro: { fontFamily: F.semi, fontSize: 13 },
  kicker: { color: C.tomato, fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4 },
  title: { color: C.text, fontFamily: F.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8, marginTop: 6 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22 },
  choice: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 18, paddingVertical: 16 },
  choiceOn: { backgroundColor: C.text, borderColor: C.text },
  cTitle: { color: C.text, fontFamily: F.semi, fontSize: 17 },
  cBody: { color: C.dim, fontFamily: F.body, fontSize: 13, marginTop: 3 },
  field: { backgroundColor: C.surface, borderRadius: 18, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fLabel: { color: C.text, fontFamily: F.semi, fontSize: 16 },
  fInput: { color: C.text, fontFamily: F.heading, fontSize: 26, minWidth: 70, textAlign: 'right', paddingVertical: 2 },
  fUnit: { color: C.dim, fontFamily: F.medium, fontSize: 15 },
  planCard: { backgroundColor: C.surface, borderRadius: 26, padding: 22, alignItems: 'center', marginTop: 16, borderWidth: 1, borderColor: C.line },
  planKcal: { color: C.text, fontFamily: F.display, fontSize: 58, letterSpacing: -2 },
  planUnit: { color: C.dim, fontFamily: F.medium, fontSize: 15, marginTop: -4 },
  planRow: { flexDirection: 'row', marginTop: 20, alignSelf: 'stretch' },
  pmVal: { fontFamily: F.heading, fontSize: 22 },
  pmLab: { color: C.dim, fontFamily: F.body, fontSize: 12, marginTop: 2 },
  when: { color: C.dim, fontFamily: F.body, fontSize: 16, lineHeight: 24, marginTop: 18 },
  fine: { color: C.faint, fontFamily: F.body, fontSize: 12, lineHeight: 17, marginTop: 14 },
});
