import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Figure } from '../components/Figure';
import { Icon } from '../components/icons';
import { FOCUS_LABEL, MOVE } from '../data/moves';
import { C, F } from '../lib/theme';

export default function MoveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const m = MOVE[id ?? ''];
  if (!m) return null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: insets.bottom + 30 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} style={st.close}>
        <Icon.close size={22} color={C.dim} />
      </Pressable>
      <View style={st.fig}>
        <Figure move={m.id} size={320} playing period={m.speed ?? 3.2} />
      </View>
      <Text style={st.spot}>{m.spot}</Text>
      <Text style={st.name}>{m.name}</Text>
      <View style={st.tags}>
        {m.focus.map(f => (
          <Text key={f} style={st.tag}>{FOCUS_LABEL[f]}</Text>
        ))}
        <Text style={st.tag}>{['Gentle', 'Steady', 'Strong'][m.level - 1]}</Text>
        {m.sided ? <Text style={st.tag}>Both sides</Text> : null}
      </View>
      {m.cues.map((c, i) => (
        <View key={i} style={st.cue}>
          <Text style={st.cueN}>{i + 1}</Text>
          <Text style={st.cueT}>{c}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  close: { alignSelf: 'flex-end', width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  fig: { backgroundColor: C.claySoft, borderRadius: 28, alignItems: 'center', justifyContent: 'center', height: 240, marginTop: 6, overflow: 'hidden' },
  spot: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.4, color: C.clay, textTransform: 'uppercase', marginTop: 22 },
  name: { fontFamily: F.serif, fontSize: 32, color: C.text, marginTop: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginBottom: 14 },
  tag: { fontFamily: F.medium, fontSize: 13, color: C.dim, backgroundColor: C.soft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, overflow: 'hidden' },
  cue: { flexDirection: 'row', gap: 14, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  cueN: { fontFamily: F.serif, fontSize: 20, color: C.clay, width: 20 },
  cueT: { flex: 1, fontFamily: F.body, fontSize: 16.5, lineHeight: 24, color: C.text },
});
