import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PoseArt } from '../components/PoseArt';
import { Button, Icon, IconButton, Row, T, tap } from '../components/ui';
import { forYou, FREE_COUNT, Quiz } from '../data/poses';
import { Timer, useStore } from '../lib/store';
import { C } from '../lib/theme';

type Q = { key: keyof Quiz; ask: string; options: [string, string][] };
const QS: Q[] = [
  { key: 'shoot', ask: 'What do you photograph most?', options: [['selfie', 'Selfies'], ['full', 'Outfits, head to toe'], ['sitting', 'Sitting shots, like cafés'], ['mirror', 'Mirror photos']] },
  { key: 'helper', ask: 'Who holds the phone?', options: [['hand', 'I do, at arm’s length'], ['tripod', 'A tripod or a shelf'], ['friend', 'A friend'], ['mirror', 'I do, in the mirror']] },
  { key: 'vibe', ask: 'How should your photos feel?', options: [['soft', 'Soft and calm'], ['bold', 'Bold'], ['playful', 'Playful'], ['polished', 'Polished']] },
  { key: 'tricky', ask: 'What do you get stuck on?', options: [['hands', 'What to do with my hands'], ['face', 'Where to look'], ['legs', 'How to stand or sit'], ['ideas', 'Running out of ideas']] },
];
const TIMER: Record<string, Timer> = { hand: 3, tripod: 10, friend: 0, mirror: 3 };

export default function QuizScreen() {
  const { data, update } = useStore();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(-1);
  const [quiz, setQuiz] = useState<Quiz>(data.quiz);
  const finish = (q: Quiz) => {
    update({ onboarded: true, quiz: q, ...(q.helper ? { timer: TIMER[q.helper] } : {}) });
    router.replace('/');
  };
  const w = Math.min(width, 520) - 48;

  if (step === -1)
    return (
      <SafeAreaView style={S.page}>
        <StatusBar style="dark" />
        <View style={[S.strip, { marginTop: 12 }]}>
          {['f-weight-shift', 't-cafe-table', 'm-classic'].map(id => (
            <View key={id} style={S.frame}><PoseArt id={id} width={(w - 8) / 3 - 6} /></View>
          ))}
        </View>
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24, gap: 14 }}>
          <T k="title">Step into the outline. Take the photo.</T>
          <T color={C.mute}>Pick a pose, see it drawn over your camera, and line yourself up. {FREE_COUNT} poses, the timer and the grid are free.</T>
        </View>
        <View style={S.foot}>
          <Button label="Find my poses" onPress={() => setStep(0)} />
          <Button tone="quiet" label="Skip the questions" onPress={() => finish({})} />
        </View>
      </SafeAreaView>
    );

  if (step === QS.length) {
    const picks = forYou(quiz).slice(0, 6);
    return (
      <SafeAreaView style={S.page}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }}>
          <T k="title">Start with these six</T>
          <T color={C.mute}>All free, sorted by your answers. You can change your answers in Settings.</T>
          <View style={{ gap: 8 }}>
            {[0, 3].map(r => (
              <View key={r} style={[S.strip, { marginHorizontal: 0 }]}>
                {picks.slice(r, r + 3).map(p => (
                  <View key={p.id} style={S.frame}><PoseArt id={p.id} width={(w - 8) / 3 - 6} /></View>
                ))}
              </View>
            ))}
          </View>
          {!!quiz.helper && (
            <T color={C.mute}>{TIMER[quiz.helper] ? `The timer is set to ${TIMER[quiz.helper]} seconds.` : 'The timer is off, since a friend is shooting.'}</T>
          )}
        </ScrollView>
        <View style={S.foot}><Button label="Open my poses" onPress={() => finish(quiz)} /></View>
      </SafeAreaView>
    );
  }

  const q = QS[step];
  return (
    <SafeAreaView style={S.page}>
      <StatusBar style="dark" />
      <Row style={{ paddingHorizontal: 14, justifyContent: 'space-between' }}>
        <IconButton name="back" label="Back" onPress={() => setStep(step - 1)} />
        <T k="small" color={C.mute} style={{ paddingRight: 10 }}>{step + 1} of {QS.length}</T>
      </Row>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 20, gap: 10 }}>
        <T k="title" accessibilityRole="header" style={{ marginBottom: 16 }}>{q.ask}</T>
        {q.options.map(([v, label]) => {
          const on = quiz[q.key] === v;
          return (
            <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: on }}
              onPress={() => { tap(); setQuiz(p => ({ ...p, [q.key]: v })); setTimeout(() => setStep(step + 1), 160); }}
              style={({ pressed }) => [S.option, (on || pressed) && { borderColor: C.wax }]}>
              <T k="strong" style={{ flex: 1 }}>{label}</T>
              {on && <Icon name="ring" color={C.wax} />}
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.paper },
  strip: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.film, paddingVertical: 12, paddingHorizontal: 6, marginHorizontal: 24, borderRadius: 3 },
  frame: { backgroundColor: C.sheet, borderRadius: 2, overflow: 'hidden' },
  foot: { paddingHorizontal: 24, paddingBottom: 12, gap: 4 },
  option: { minHeight: 64, flexDirection: 'row', alignItems: 'center', backgroundColor: C.sheet, borderRadius: 6, borderWidth: 2, borderColor: C.sheet, paddingHorizontal: 18, paddingVertical: 14 },
});
