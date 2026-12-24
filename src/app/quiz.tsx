import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Btn, Screen, T, tap, useTheme } from '../components/ui';
import { question } from '../lib/content.ts';
import { quizFrom } from '../lib/rules.ts';
import { say, useStore } from '../lib/store';

export default function Quiz() {
  const { snap, act } = useStore();
  const t = useTheme();
  const [cards] = useState(() => quizFrom(snap?.rounds ?? []));
  const [given, setGiven] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState('');
  const them = snap?.partner?.name ?? 'your partner';
  const done = given.length === cards.length;
  const score = given.filter((g, i) => g === cards[i].answer).length;
  const next = () => {
    const all = [...given, picked!];
    setGiven(all); setPicked(null);
    if (all.length === cards.length) act('start_game', { p_pad: snap!.pad.id, p_kind: 'quiz', p_payload: { score: all.filter((g, i) => g === cards[i].answer).length, total: all.length } }).catch((e) => setError(say(e)));
  };
  if (done) return (
    <Screen title="Love quiz"><View style={{ flex: 1, justifyContent: 'center' }}>
      <T k="title" center>{`${score} of ${cards.length} right`}</T>
      <T center style={{ marginVertical: 14 }}>{score === cards.length ? `You really do listen to ${them}.` : `Plenty left to find out about ${them}.`}</T>
      {error ? <T center>{error}</T> : <T k="small" center>{them} can see your score.</T>}
      <Btn title="Done" style={{ marginTop: 18 }} onPress={() => router.back()} />
    </View></Screen>
  );
  const card = cards[given.length];
  const q = question(card.q);
  return (
    <Screen title="Love quiz"><View style={{ flex: 1, justifyContent: 'center' }}>
      <T k="small" center>{`${given.length + 1} of ${cards.length}`}</T>
      <T k="title" center style={{ marginVertical: 18 }}>What did {them} pick?</T>
      {q.options?.map((o, n) => {
        const right = card.answer === String(n);
        return (
          <Pressable key={o} accessibilityRole="button" disabled={picked !== null} accessibilityState={{ selected: picked === String(n) }} onPress={() => { tap(); setPicked(String(n)); }} style={{ backgroundColor: t.paper, borderRadius: 6, minHeight: 92, padding: 16, marginBottom: 14, justifyContent: 'center', borderWidth: 4, borderColor: picked !== null && right ? t.theirs : picked === String(n) ? t.mine : t.paper }}>
            <T k="head" center c={t.ink}>{o}</T>
            {picked !== null && right ? <T k="small" center c={t.theirs}>{them} picked this</T> : null}
          </Pressable>
        );
      })}
      <Btn title={given.length + 1 === cards.length ? 'See my score' : 'Next'} disabled={picked === null} onPress={next} />
    </View></Screen>
  );
}
