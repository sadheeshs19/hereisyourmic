import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Close, Pencil } from '../components/icons';
import { MealDetail } from '../components/meal';
import { GhostButton, IconButton, PrimaryButton, tap } from '../components/ui';
import { fmt, MealResult } from '../lib/nutrition';
import { pickPhoto } from '../lib/photo';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

type Phase = 'picking' | 'describe' | 'manual' | 'working' | 'result' | 'error';

const STEPS = ['Reconociendo el plato…', 'Calculando las porciones…', 'Buscando grasas escondidas…', 'Sumando calorías y macros…'];
const EXAMPLES = ['2 tacos al pastor y una horchata', 'Tortilla de patatas y un café', 'Arepa con queso y café con leche', 'Milanesa con puré'];

export default function Scan() {
  const insets = useSafeAreaInsets();
  const { mode = 'camera', day } = useLocalSearchParams<{ mode?: string; day?: string }>();
  const { scan, saveMeal, settings } = useStore();
  const { isPro } = usePro();
  const [phase, setPhase] = useState<Phase>(mode === 'text' ? 'describe' : mode === 'manual' ? 'manual' : 'picking');
  const [photo, setPhoto] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [meal, setMeal] = useState<MealResult | null>(null);
  const [factor, setFactor] = useState(1);
  const [error, setError] = useState<{ message: string; reason: string } | null>(null);
  const [fixing, setFixing] = useState(false);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const started = useRef(false);

  const run = useCallback(
    async (input: { photo?: string; text?: string; note?: string }) => {
      if (!isPro && settings.freeLeft <= 0) {
        router.replace({ pathname: '/paywall', params: { from: 'limit' } });
        return;
      }
      setPhase('working');
      setError(null);
      const r = await scan(input, isPro);
      if (r.ok) {
        setMeal(r.meal);
        setFactor(1);
        setPhase('result');
      } else if (r.reason === 'free_used') {
        router.replace({ pathname: '/paywall', params: { from: 'limit' } });
      } else {
        setError({ message: r.message, reason: r.reason });
        setPhase('error');
      }
    },
    [scan, isPro, settings.freeLeft],
  );

  useEffect(() => {
    if (started.current || mode === 'text' || mode === 'manual') return;
    started.current = true;
    pickPhoto(mode === 'library' ? 'library' : 'camera').then(uri => {
      if (!uri) return router.back();
      setPhoto(uri);
      run({ photo: uri });
    });
  }, [mode, run]);

  const save = async () => {
    if (!meal) return;
    setSaving(true);
    await saveMeal(meal, { photo, factor, source: photo ? 'photo' : 'text', day });
    router.back();
  };

  const saveManual = async (m: MealResult) => {
    setSaving(true);
    await saveMeal(m, { photo, factor: 1, source: 'manual', day });
    router.back();
  };

  const refix = () => {
    if (!note.trim()) return;
    setFixing(false);
    run({ photo: photo ?? undefined, text: photo ? undefined : text, note: note.trim() });
    setNote('');
  };

  const removeItem = (i: number) => setMeal(m => (m ? { ...m, items: m.items.filter((_, j) => j !== i) } : m));

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[st.top, { paddingTop: insets.top + 6 }]}>
        <IconButton label="Cerrar" onPress={() => router.back()}>
          <Close size={14} />
        </IconButton>
      </View>

      {phase === 'picking' ? <View style={{ flex: 1 }} /> : null}

      {phase === 'describe' ? (
        <View style={{ flex: 1, paddingHorizontal: 22 }}>
          <Text style={st.h1}>¿Qué comiste?</Text>
          <Text style={st.lede}>Escríbelo como se lo contarías a un amigo. Bocado calcula el resto.</Text>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Ej.: 2 tacos al pastor y una horchata"
            placeholderTextColor={C.faint}
            multiline
            autoFocus
            maxLength={400}
            style={st.input}
          />
          <View style={st.examples}>
            {EXAMPLES.map(e => (
              <Pressable key={e} onPress={() => (tap(), setText(e))} style={st.example}>
                <Text style={st.exampleText}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <PrimaryButton label="Calcular calorías" onPress={() => text.trim().length > 2 && run({ text: text.trim() })} style={{ marginBottom: insets.bottom + 14, opacity: text.trim().length > 2 ? 1 : 0.5 }} />
        </View>
      ) : null}

      {phase === 'manual' ? <Manual onSave={saveManual} saving={saving} bottom={insets.bottom + 14} /> : null}

      {phase === 'working' ? <Working photo={photo} text={text} /> : null}

      {phase === 'error' && error ? (
        <View style={{ flex: 1, paddingHorizontal: 22, justifyContent: 'center' }}>
          {photo ? <Image source={{ uri: photo }} style={st.errPhoto} contentFit="cover" /> : null}
          <Text style={[st.h1, { textAlign: 'center' }]}>No salió bien</Text>
          <Text style={[st.lede, { textAlign: 'center' }]}>{error.message}</Text>
          <PrimaryButton label="Intentar de nuevo" onPress={() => run(photo ? { photo } : { text })} style={{ marginTop: 26 }} />
          <GhostButton label="Describirla con palabras" onPress={() => (setPhoto(null), setPhase('describe'))} />
          <GhostButton label="Añadirla a mano" onPress={() => setPhase('manual')} />
        </View>
      ) : null}

      {phase === 'result' && meal ? (
        <>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
            {photo ? <Image source={{ uri: photo }} style={st.photo} contentFit="cover" /> : null}
            <MealDetail meal={meal} factor={factor} onFactor={setFactor} onRemoveItem={removeItem} />
            {fixing ? (
              <View style={st.fixBox}>
                <Text style={st.fixTitle}>¿Qué hay que corregir?</Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Ej.: eran 4 tacos y llevaban queso"
                  placeholderTextColor={C.faint}
                  autoFocus
                  maxLength={300}
                  style={st.fixInput}
                  onSubmitEditing={refix}
                  returnKeyType="send"
                />
                <PrimaryButton label="Volver a calcular" onPress={refix} style={{ marginTop: 10 }} />
              </View>
            ) : (
              <Pressable onPress={() => (tap(), setFixing(true))} style={st.fix}>
                <Pencil size={16} color={C.tomato} />
                <Text style={st.fixText}>Corregir con mis palabras</Text>
              </Pressable>
            )}
          </ScrollView>
          <View style={[st.footer, { paddingBottom: insets.bottom + 12 }]}>
            <PrimaryButton label="Guardar en mi día" onPress={save} loading={saving} />
          </View>
        </>
      ) : null}
    </KeyboardAvoidingView>
  );
}

// Adding a meal by hand: free, no limit, and nothing leaves the phone.
function Manual({ onSave, saving, bottom }: { onSave: (m: MealResult) => void; saving: boolean; bottom: number }) {
  const [name, setName] = useState('');
  const [v, setV] = useState({ kcal: '', protein: '', carbs: '', fat: '' });
  const n = (k: keyof typeof v) => Number(v[k]) || 0;
  const fromMacros = n('protein') * 4 + n('carbs') * 4 + n('fat') * 9;
  const kcal = v.kcal ? n('kcal') : fromMacros;
  const ok = name.trim().length > 1 && kcal > 0;
  const submit = () => {
    if (!ok || saving) return;
    const dish = name.trim();
    onSave({ dish, items: [{ name: dish, portion: '1 porción', grams: 0, kcal, protein: n('protein'), carbs: n('carbs'), fat: n('fat') }], healthScore: 0, confidence: 'alta', tip: '', manual: true });
  };
  const field = (k: keyof typeof v, label: string, unit: string, placeholder = '0') => (
    <View style={st.mField}>
      <Text style={st.mLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={v[k]}
        onChangeText={t => setV(p => ({ ...p, [k]: t.replace(/[^0-9]/g, '') }))}
        keyboardType="number-pad"
        placeholder={placeholder}
        placeholderTextColor={C.faint}
        maxLength={4}
        style={st.mInput}
      />
      <Text style={st.mUnit}>{unit}</Text>
    </View>
  );
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: bottom }} keyboardShouldPersistTaps="handled">
      <Text style={st.h1}>Añadir a mano</Text>
      <Text style={st.lede}>Copia los datos de la etiqueta o escribe los que conozcas. No gasta análisis.</Text>
      <TextInput value={name} onChangeText={setName} accessibilityLabel="Comida" placeholder="Ej.: Yogur natural" placeholderTextColor={C.faint} maxLength={60} style={[st.input, { minHeight: 0 }]} />
      <View style={{ gap: 10, marginTop: 12 }}>
        {field('kcal', 'Calorías', 'kcal', fromMacros ? fmt(fromMacros) : '0')}
        {field('protein', 'Proteína', 'g')}
        {field('carbs', 'Carbohidratos', 'g')}
        {field('fat', 'Grasas', 'g')}
      </View>
      <PrimaryButton label="Guardar en mi día" onPress={submit} loading={saving} style={{ marginTop: 22, opacity: ok ? 1 : 0.5 }} />
    </ScrollView>
  );
}

function Working({ photo, text }: { photo: string | null; text: string }) {
  const line = useRef(new Animated.Value(0)).current;
  const [step, setStep] = useState(0);
  useEffect(() => {
    const a = Animated.loop(Animated.timing(line, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }));
    a.start();
    const t = setInterval(() => setStep(s => (s + 1) % STEPS.length), 1500);
    return () => {
      a.stop();
      clearInterval(t);
    };
  }, [line]);
  return (
    <View style={{ flex: 1, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' }}>
      {photo ? (
        <View style={st.workPhoto}>
          <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <Animated.View style={[st.scanLine, { transform: [{ translateY: line.interpolate({ inputRange: [0, 1], outputRange: [0, 300] }) }] }]} />
        </View>
      ) : (
        <View style={st.workText}>
          <Text style={st.workQuote}>“{text}”</Text>
        </View>
      )}
      <Text style={st.step}>{STEPS[step]}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row' },
  h1: { color: C.text, fontFamily: F.display, fontSize: 32, letterSpacing: -0.8, marginTop: 8 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginTop: 8 },
  input: { backgroundColor: C.surface, borderRadius: 20, borderWidth: 1.5, borderColor: C.line, padding: 16, minHeight: 110, marginTop: 20, color: C.text, fontFamily: F.medium, fontSize: 17, textAlignVertical: 'top' },
  mField: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16 },
  mLabel: { flex: 1, color: C.text, fontFamily: F.medium, fontSize: 15 },
  mInput: { width: 90, paddingVertical: 14, textAlign: 'right', color: C.text, fontFamily: F.semi, fontSize: 18 },
  mUnit: { width: 40, textAlign: 'right', color: C.dim, fontFamily: F.body, fontSize: 14 },
  examples: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  example: { backgroundColor: C.surface2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  exampleText: { color: C.text, fontFamily: F.medium, fontSize: 13 },
  photo: { width: '100%', aspectRatio: 1.15, borderRadius: 24, marginBottom: 18 },
  errPhoto: { width: 140, height: 140, borderRadius: 24, alignSelf: 'center', marginBottom: 18, opacity: 0.8 },
  workPhoto: { width: 300, height: 300, borderRadius: 30, overflow: 'hidden', backgroundColor: C.surface2 },
  scanLine: { position: 'absolute', left: 0, right: 0, top: 0, height: 4, backgroundColor: C.tomato, shadowColor: C.tomato, shadowOpacity: 0.9, shadowRadius: 12 },
  workText: { backgroundColor: C.surface, borderRadius: 24, padding: 22, borderWidth: 1, borderColor: C.line, maxWidth: 320 },
  workQuote: { color: C.text, fontFamily: F.heading, fontSize: 22, lineHeight: 28, textAlign: 'center' },
  step: { color: C.text, fontFamily: F.semi, fontSize: 16, marginTop: 26 },
  fix: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  fixText: { color: C.tomato, fontFamily: F.semi, fontSize: 15 },
  fixBox: { backgroundColor: C.surface, borderRadius: 20, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.line },
  fixTitle: { color: C.text, fontFamily: F.semi, fontSize: 15, marginBottom: 10 },
  fixInput: { backgroundColor: C.bg, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontFamily: F.medium, fontSize: 15 },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
});
