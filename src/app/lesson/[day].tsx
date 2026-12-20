import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, PrimaryButton, T } from '../../components/ui';
import { FREE_LESSONS, LESSONS } from '../../lib/lessons';
import { usePro } from '../../lib/pro';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

export default function LessonScreen() {
  const insets = useSafeAreaInsets();
  const { day } = useLocalSearchParams<{ day: string }>();
  const n = Number(day);
  const lesson = LESSONS.find(l => l.day === n);
  const { lessonsDone, markLesson } = useStore();
  const { isPro } = usePro();
  const locked = !!lesson && lesson.day > FREE_LESSONS && !isPro;

  useEffect(() => {
    if (locked) router.replace({ pathname: '/paywall', params: { from: 'lesson' } });
  }, [locked]);

  if (!lesson) return <Redirect href="/lessons" />;
  if (locked) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  const done = lessonsDone.includes(lesson.day);
  const next = LESSONS.find(l => l.day === lesson.day + 1);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title={`Day ${lesson.day}`} />
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: insets.bottom + 40 }}>
        <Text style={T.label}>Day {lesson.day} of 30 · {lesson.read}</Text>
        <Text style={[T.h1, { marginTop: 10 }]}>{lesson.title}</Text>
        {lesson.body.map((p, i) => (
          <Text key={i} style={[st.para]}>
            {p}
          </Text>
        ))}
        <View style={st.try}>
          <Text style={st.tryLabel}>Try this</Text>
          <Text style={[T.body, { marginTop: 6 }]}>{lesson.try}</Text>
        </View>
        <PrimaryButton
          label={done ? (next ? `Next: Day ${next.day}` : 'Back to the program') : 'Mark as done'}
          color={done ? C.plum : C.dew}
          style={{ marginTop: 28 }}
          onPress={() => {
            if (!done) {
              markLesson(lesson.day);
              return;
            }
            if (next) router.replace({ pathname: '/lesson/[day]', params: { day: String(next.day) } });
            else router.back();
          }}
        />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  para: { fontFamily: F.body, fontSize: 17.5, lineHeight: 28, color: C.text, marginTop: 16 },
  try: { marginTop: 26, backgroundColor: C.dewSoft, borderRadius: 20, padding: 18 },
  tryLabel: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.2, color: C.dew, textTransform: 'uppercase' },
});
