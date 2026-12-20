import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Lock } from '../components/icons';
import { Header, T, tap } from '../components/ui';
import { FREE_LESSONS, LESSONS } from '../lib/lessons';
import { usePro } from '../lib/pro';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Lessons() {
  const insets = useSafeAreaInsets();
  const { lessonsDone } = useStore();
  const { isPro } = usePro();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="30-day program" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
        <Text style={T.h2}>A little each day</Text>
        <Text style={[T.dim, { marginTop: 6, marginBottom: 18 }]}>
          Two-minute reads with one small thing to try. {lessonsDone.length} of 30 done.
        </Text>
        {LESSONS.map(l => {
          const done = lessonsDone.includes(l.day);
          const locked = l.day > FREE_LESSONS && !isPro;
          return (
            <Pressable
              key={l.day}
              accessibilityRole="button"
              onPress={() => {
                tap();
                router.push({ pathname: '/lesson/[day]', params: { day: String(l.day) } });
              }}
              style={({ pressed }) => [st.row, pressed && { opacity: 0.7 }]}
            >
              <View style={[st.num, done && { backgroundColor: C.dew, borderColor: C.dew }]}>
                {done ? <Check size={12} /> : <Text style={st.numText}>{l.day}</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={T.h3}>{l.title}</Text>
                <Text style={T.small}>{l.read} read</Text>
              </View>
              {locked ? <Lock size={13} color={C.faint} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: 18, padding: 14, marginBottom: 8 },
  num: { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: F.semi, fontSize: 13, color: C.dim },
});
