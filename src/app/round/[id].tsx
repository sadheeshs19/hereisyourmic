import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Btn, PadSheet, Screen, T, tap, useTheme } from '../../components/ui';
import { question } from '../../lib/content.ts';
import { say, useStore } from '../../lib/store';

export default function RoundScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { snap, act } = useStore();
  const t = useTheme();
  const [picks, setPicks] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const r = snap?.rounds.find((x) => x.id === id);
  if (!snap || !r) return <Screen title="Round"><T>This round is no longer here.</T></Screen>;
  const them = snap.partner?.name ?? 'Your partner';
  const title = r.kind === 'daily' ? 'Daily question' : question(r.questions[0]).prompt;
  const send = async (value: string[]) => { setBusy(true); setError(''); try { await act('answer_round', { p_round: r.id, p_value: value }); } catch (e) { setError(say(e)); } finally { setBusy(false); } };

  if (!r.mine) {
    const i = Math.min(picks.length, r.questions.length - 1);
    const q = question(r.questions[i]);
    const choose = (v: string) => { tap(); const next = [...picks.slice(0, r.questions.length - 1), v]; setPicks(next); if (next.length === r.questions.length) void send(next); };
    return (
      <Screen title={title}>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          {r.questions.length > 1 ? <T k="small" center>{`${i + 1} of ${r.questions.length}`}</T> : null}
          <T k="title" center style={{ marginVertical: 18 }}>{q.prompt}</T>
          {q.options ? q.options.map((o, n) => (
            <Pressable key={`${q.id}${n}`} accessibilityRole="button" disabled={busy} onPress={() => choose(String(n))} style={({ pressed }) => ({ backgroundColor: t.paper, borderRadius: 6, minHeight: 108, padding: 18, marginBottom: 14, justifyContent: 'center', borderTopWidth: 14, borderColor: n ? t.theirs : t.mine, opacity: pressed || busy ? 0.6 : 1 })}>
              <T k="head" center c={t.ink}>{o}</T>
            </Pressable>
          )) : <>
            <TextInput accessibilityLabel="Your answer" value={text} onChangeText={setText} multiline maxLength={500} placeholder="Only you see this until you have both answered" placeholderTextColor={`${t.ink}90`} style={{ backgroundColor: t.paper, borderRadius: 6, padding: 16, minHeight: 150, textAlignVertical: 'top', fontFamily: 'Gaegu_700Bold', fontSize: 24, color: t.mine }} />
            <Btn title="Lock in my answer" disabled={busy || !text.trim()} style={{ marginTop: 14 }} onPress={() => void send([text.trim()])} />
          </>}
          {error ? <><T center style={{ marginTop: 10 }}>{error}</T>{picks.length === r.questions.length && q.options ? <Btn title="Try again" onPress={() => void send(picks)} /> : null}</> : null}
          <T k="small" center style={{ marginTop: 10 }}>{r.theyAnswered ? `${them} has answered. You see theirs when yours is in.` : 'Answers open when both are in.'}</T>
        </View>
      </Screen>
    );
  }
  const show = (q: string, v: string) => question(q).options?.[Number(v)] ?? v;
  const choice = r.questions.some((q) => q.startsWith('c:'));
  const same = r.theirs ? r.questions.filter((_, i) => r.mine![i] === r.theirs![i]).length : 0;
  return (
    <Screen title={title}>
      <T k="title" style={{ marginBottom: 16 }}>{!r.theirs ? `Yours is in. Now it's up to ${them}.` : choice && r.questions.length > 1 ? `You matched on ${same} of ${r.questions.length}` : choice ? (same ? 'You picked the same' : 'You picked differently') : 'Both answers are open'}</T>
      {r.questions.map((q, i) => (
        <PadSheet key={q} paper="plain" small style={{ marginBottom: 14 }}>
          <View style={{ padding: 16 }}>
            <T k="small" c={t.ink}>{choice && r.questions.length > 1 ? question(q).options?.join(' or ') : question(q).prompt}</T>
            <T c={t.mine} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 24, lineHeight: 31, marginTop: 6 }}>You: {show(q, r.mine![i])}</T>
            <T c={t.theirs} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 24, lineHeight: 31 }}>{them}: {r.theirs ? show(q, r.theirs[i]) : 'not yet'}</T>
          </View>
        </PadSheet>
      ))}
    </Screen>
  );
}
