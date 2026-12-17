import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WORDS, WORD_BY_ID, type Word } from '../data';
import { usePurchases } from '../purchases';
import { useStore } from '../store';
import { FONTS } from '../theme';
import { Body, Button, Display, Label, useTheme } from '../ui';

const ROUND = 8;
const FREE_ROUNDS = 1;

type Q = { word: Word; mode: 'meaning' | 'word'; options: Word[] };

function shuffle<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function makeRound(seen: string[]): Q[] {
  const known = seen.map((id) => WORD_BY_ID[id]).filter(Boolean);
  const base = known.length >= ROUND ? known : [...known, ...WORDS.filter((w) => w.category === 'everyday' && !seen.includes(w.id))];
  return shuffle(base)
    .slice(0, ROUND)
    .map((word, i) => {
      const others = shuffle(WORDS.filter((w) => w.word !== word.word && w.pos === word.pos)).slice(0, 3);
      return { word, mode: i % 2 === 0 ? 'meaning' : 'word', options: shuffle([word, ...others]) };
    });
}

export function Practice({ openPaywall }: { openPaywall: (reason?: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s, finishQuiz } = useStore();
  const { isPremium } = usePurchases();
  const [round, setRound] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const canPlay = isPremium || s.quizzesToday < FREE_ROUNDS;
  const accuracy = useMemo(() => (s.quizzesDone ? Math.round((s.correctAnswers / (s.quizzesDone * ROUND)) * 100) : 0), [s.correctAnswers, s.quizzesDone]);

  const start = () => {
    if (!canPlay) return openPaywall('Practise as much as you like');
    setRound(makeRound(s.seenEver));
    setI(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };

  if (!round) {
    return (
      <ScrollView style={{ backgroundColor: t.paper }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 30 }}>
        <Label>Practice</Label>
        <Display style={{ fontSize: 36, marginTop: 6 }}>Make words stick</Display>
        <Body style={{ marginTop: 8 }}>A quick round of {ROUND} questions built from the words you have met.</Body>
        <View style={styles.stats}>
          {[
            [String(s.seenEver.length), 'words met'],
            [String(s.learned.length), 'known'],
            [s.quizzesDone ? `${accuracy}%` : '\u2014', 'accuracy'],
          ].map(([n, l]) => (
            <View key={l} style={[styles.stat, { backgroundColor: t.card, borderColor: t.line }]}>
              <Text style={{ fontFamily: FONTS.display, fontSize: 28, color: t.ink }}>{n}</Text>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: t.soft, marginTop: 2 }}>{l}</Text>
            </View>
          ))}
        </View>
        <Button title={canPlay ? 'Start a round' : 'Unlock unlimited practice'} onPress={start} style={{ marginTop: 26 }} />
        {!isPremium ? (
          <Body style={{ textAlign: 'center', marginTop: 12, fontSize: 13 }}>
            {canPlay ? 'Free plan: one round a day.' : 'You have used today\u2019s free round.'}
          </Body>
        ) : null}
      </ScrollView>
    );
  }

  if (done) {
    return (
      <View style={[styles.center, { backgroundColor: t.paper, paddingTop: inset.top }]}>
        <Text style={{ fontFamily: FONTS.displayBold, fontSize: 80, color: t.accent }}>
          {score}/{ROUND}
        </Text>
        <Display style={{ textAlign: 'center' }}>{score >= ROUND - 1 ? 'Brilliant round' : score >= ROUND / 2 ? 'Nicely done' : 'Good practice'}</Display>
        <Body style={{ textAlign: 'center', marginTop: 8 }}>Words you miss will come back in later rounds.</Body>
        <Button title="Back" kind="outline" onPress={() => setRound(null)} style={{ marginTop: 28, alignSelf: 'stretch' }} />
      </View>
    );
  }

  const q = round[i];
  const answer = (w: Word) => {
    if (picked) return;
    setPicked(w.id);
    const right = w.id === q.word.id;
    if (right) setScore((n) => n + 1);
    Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    setTimeout(() => {
      setPicked(null);
      if (i + 1 >= round.length) {
        finishQuiz(score + (right ? 1 : 0));
        setDone(true);
      } else setI(i + 1);
    }, 1100);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.paper, paddingTop: inset.top + 14, paddingHorizontal: 22 }}>
      <View style={[styles.qbar, { backgroundColor: t.line }]}>
        <View style={{ width: `${((i + 1) / round.length) * 100}%`, height: '100%', backgroundColor: t.accent }} />
      </View>
      <Label style={{ marginTop: 22 }}>{q.mode === 'meaning' ? 'What does this word mean?' : 'Which word fits?'}</Label>
      <View style={[styles.prompt, { backgroundColor: t.card, borderColor: t.line }]}>
        {q.mode === 'meaning' ? (
          <Text style={{ fontFamily: FONTS.display, fontSize: 44, color: t.ink, textAlign: 'center' }}>{q.word.word}</Text>
        ) : (
          <Text style={{ fontFamily: FONTS.body, fontSize: 19, lineHeight: 27, color: t.ink, textAlign: 'center' }}>{q.word.meaning}</Text>
        )}
      </View>
      {q.options.map((o) => {
        const isRight = o.id === q.word.id;
        const show = picked !== null;
        const bg = show && isRight ? '#2F8A5B' : show && picked === o.id ? '#C2412D' : t.card;
        const fg = show && (isRight || picked === o.id) ? '#FFFFFF' : t.ink;
        return (
          <Pressable key={o.id} onPress={() => answer(o)} style={[styles.opt, { backgroundColor: bg, borderColor: t.line }]}>
            <Text style={{ fontFamily: q.mode === 'meaning' ? FONTS.body : FONTS.display, fontSize: q.mode === 'meaning' ? 15 : 22, color: fg, lineHeight: q.mode === 'meaning' ? 21 : 28 }}>
              {q.mode === 'meaning' ? o.meaning : o.word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 },
  stat: { width: '31%', borderRadius: 20, borderWidth: 1, paddingVertical: 18, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  qbar: { height: 4, borderRadius: 2, overflow: 'hidden' },
  prompt: { borderRadius: 24, borderWidth: 1, padding: 24, marginTop: 10, marginBottom: 18, minHeight: 130, justifyContent: 'center' },
  opt: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 10 },
});
