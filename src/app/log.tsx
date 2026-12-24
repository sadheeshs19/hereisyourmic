import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GhostButton, Header, PrimaryButton, T, tap } from '../components/ui';
import { dayKey, niceDate } from '../lib/dates';
import { DRINK_TYPES, DrinkType, useStore } from '../lib/store';
import { C, F, shadow } from '../lib/theme';

const MOODS = ['Low', 'Meh', 'Okay', 'Good', 'Great'];

export default function LogScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ day?: string }>();
  const day = typeof params.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : dayKey();
  const { logs, logDay, clearDay } = useStore();
  const existing = logs[day];
  const [types, setTypes] = useState<Partial<Record<DrinkType, number>>>(existing?.types ?? (existing && existing.drinks > 0 ? { other: existing.drinks } : {}));
  const [mood, setMood] = useState<number | undefined>(existing?.mood);
  const [note, setNote] = useState(existing?.note ?? '');

  const total = Object.values(types).reduce((a, b) => a + (b ?? 0), 0);

  const set = (t: DrinkType, n: number) => {
    tap();
    setTypes(p => ({ ...p, [t]: Math.max(0, Math.min(30, n)) }));
  };

  const save = (drinks: number) => {
    logDay(day, { drinks, types: drinks > 0 ? types : undefined, mood, note: note.trim() || undefined });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={day === dayKey() ? 'Today' : niceDate(day)} close />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={T.h2}>What did you have?</Text>
        <Text style={[T.dim, { marginTop: 6 }]}>No judgement here. Honest numbers help you see your patterns.</Text>

        <View style={[st.card, { marginTop: 18 }]}>
          {DRINK_TYPES.map((d, i) => {
            const n = types[d.id] ?? 0;
            return (
              <View key={d.id} style={[st.typeRow, i === DRINK_TYPES.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={T.h3}>{d.label}</Text>
                  <Text style={T.small}>{d.hint}</Text>
                </View>
                <Pressable accessibilityLabel={`One less ${d.label}`} hitSlop={6} onPress={() => set(d.id, n - 1)} style={st.round}>
                  <Text style={st.sign}>−</Text>
                </Pressable>
                <Text style={st.count}>{n}</Text>
                <Pressable accessibilityLabel={`One more ${d.label}`} hitSlop={6} onPress={() => set(d.id, n + 1)} style={[st.round, { backgroundColor: C.plum }]}>
                  <Text style={[st.sign, { color: C.white }]}>+</Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <Text style={[T.label, { marginTop: 22, marginBottom: 10 }]}>How are you feeling?</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {MOODS.map((m, i) => {
            const on = mood === i + 1;
            return (
              <Pressable
                key={m}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  tap();
                  setMood(on ? undefined : i + 1);
                }}
                style={[st.mood, on && { backgroundColor: C.plum, borderColor: C.plum }]}
              >
                <Text style={[st.moodText, on && { color: C.white }]}>{m}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[T.label, { marginTop: 22, marginBottom: 10 }]}>A note for yourself</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="What was going on? What helped?"
          placeholderTextColor={C.faint}
          multiline
          style={st.note}
          maxLength={500}
        />

        {existing ? (
          <GhostButton
            label="Remove this check-in"
            onPress={() => {
              clearDay(day);
              router.back();
            }}
            style={{ marginTop: 10 }}
          />
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 14, paddingTop: 8, gap: 10 }}>
        {total > 0 ? (
          <PrimaryButton label={`Save ${total} drink${total === 1 ? '' : 's'}`} onPress={() => save(total)} />
        ) : (
          <PrimaryButton label="Save as alcohol-free day" color={C.dew} onPress={() => save(0)} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: 22, paddingHorizontal: 16, ...shadow },
  typeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  round: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  sign: { fontSize: 22, color: C.plum, fontFamily: F.medium, marginTop: -2 },
  count: { width: 40, textAlign: 'center', fontFamily: F.medium, fontSize: 21, color: C.text },
  mood: { flex: 1, paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, alignItems: 'center' },
  moodText: { fontFamily: F.medium, fontSize: 13, color: C.text },
  note: {
    minHeight: 96,
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 16,
    fontFamily: F.body,
    fontSize: 16,
    color: C.text,
    textAlignVertical: 'top',
    borderWidth: 1.5,
    borderColor: C.line,
  },
});
