import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Tone } from '../lib/store';
import { C, F } from '../lib/theme';

export function Button({ label, onPress, quiet, disabled }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [s.btn, quiet && s.quiet, (pressed || disabled) && { opacity: 0.55 }]}
    >
      <Text style={[s.btnText, quiet && { fontFamily: F.semi }]}>{label}</Text>
    </Pressable>
  );
}

const TONES: { id: Tone; title: string; example: string }[] = [
  { id: 'warm', title: 'Warm and calm', example: 'That sounds lovely. How did it go?' },
  { id: 'playful', title: 'A little playful', example: 'Bold choice. I need the full story.' },
  { id: 'brief', title: 'Short and simple', example: 'Nice! How was it?' },
];

export function TonePicker({ value, onChange }: { value: Tone; onChange: (t: Tone) => void }) {
  return (
    <View style={{ gap: 10 }}>
      {TONES.map(t => {
        const on = t.id === value;
        return (
          <Pressable key={t.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(t.id)} style={[s.tone, on && s.toneOn]}>
            <Text style={[s.toneTitle, on && { color: C.bg }]}>{t.title}</Text>
            <Text style={[s.toneEx, on && { color: '#C9D8DD' }]}>{t.example}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SamplesInput({ value, onChange }: { value: string; onChange: (t: string) => void }) {
  return (
    <TextInput
      accessibilityLabel="Your example messages, one on each line"
      value={value}
      onChangeText={onChange}
      multiline
      maxLength={1000}
      placeholder={'haha yeah same\nomg how was it??\nsorry just saw this, long day'}
      placeholderTextColor="#6B828B"
      style={s.input}
    />
  );
}

export function KeyboardSteps() {
  const steps = ['Open Settings, then tap Keyboards', 'Turn on Softsend', 'Turn on Allow Full Access, so it can fetch replies', 'In any chat, hold the globe key and pick Softsend'];
  return (
    <View style={{ gap: 14 }}>
      {steps.map((t, i) => (
        <View key={t} style={{ flexDirection: 'row', gap: 14 }}>
          <Text style={s.num}>{i + 1}</Text>
          <Text style={s.step}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  num: { color: C.ink, fontFamily: F.bold, fontSize: 17, lineHeight: 25, width: 16 },
  step: { flex: 1, color: C.ink, fontFamily: F.body, fontSize: 17, lineHeight: 25 },
  btn: { backgroundColor: C.gold, borderRadius: 28, minHeight: 56, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  quiet: { backgroundColor: 'transparent', minHeight: 48 },
  btnText: { color: C.ink, fontFamily: F.bold, fontSize: 17 },
  tone: { backgroundColor: C.card, borderRadius: 18, padding: 16 },
  toneOn: { backgroundColor: C.ink },
  toneTitle: { color: C.ink, fontFamily: F.bold, fontSize: 17 },
  toneEx: { color: C.dim, fontFamily: F.body, fontSize: 15, marginTop: 2 },
  input: { backgroundColor: C.card, borderRadius: 18, padding: 16, minHeight: 130, color: C.ink, fontFamily: F.body, fontSize: 17, lineHeight: 25, textAlignVertical: 'top' },
});
