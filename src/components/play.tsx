import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { DECKS, PACKS, dailyId, dealPicks, question, type DeckId } from '../lib/content.ts';
import { GAME_NAMES, gameStatus } from '../lib/labels';
import { usePurchases } from '../lib/purchases';
import { canStart, freeGame, quizFrom, type PlayKind } from '../lib/rules.ts';
import { say, useStore } from '../lib/store';
import { Btn, PadSheet, Row, T, useTheme } from './ui';

const ABOUT: Record<PlayKind, string> = { picks: 'Five quick choices each, then compare', ttt: 'Three in a row, one move at a time', drawing: 'Draw a word. They get five guesses', chain: 'Start with their last letter', quiz: 'Do you remember what they picked?' };

export function Play() {
  const { snap: s, act } = useStore();
  const { isPremium } = usePurchases();
  const t = useTheme();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const snap = s!;
  const them = snap.partner?.name ?? 'Your partner';
  const daily = snap.rounds.find((r) => r.kind === 'daily' && r.day === snap.pad.today);
  const today = question(daily?.questions[0] ?? dailyId(snap.pad.pack, snap.pad.today, snap.rounds.flatMap((r) => r.questions)));
  const run = async (job: () => Promise<void>) => { if (busy) return; setBusy(true); setError(''); try { await job(); } catch (e) { setError(say(e)); } finally { setBusy(false); } };
  const openDaily = () => run(async () => router.push(`/round/${daily?.id ?? await act<string>('open_round', { p_pad: snap.pad.id, p_kind: 'daily', p_questions: [today.id] })}`));
  const start = (kind: PlayKind, deck?: DeckId) => run(async () => {
    const may = canStart(kind, snap, isPremium);
    if (may === 'premium') return router.push('/paywall?from=games');
    if (may === 'tomorrow') return setError('You have started your free round for today. Come back tomorrow, or see Premium for unlimited rounds.');
    if (!snap.partner) return setError('Your partner needs to join first.');
    if (kind === 'picks') router.push(`/round/${await act<string>('open_round', { p_pad: snap.pad.id, p_kind: 'picks', p_questions: dealPicks(deck!, snap.rounds.flatMap((r) => r.questions)) })}`);
    else if (kind === 'ttt') router.push(`/game/${await act<string>('start_game', { p_pad: snap.pad.id, p_kind: 'ttt', p_payload: {} })}`);
    else if (kind === 'quiz') { if (quizFrom(snap.rounds).length < 3) setError('Finish a few rounds of This or That first, so there is something to ask about.'); else router.push('/quiz'); }
    else router.push(`/new-${kind}` as never);
  });
  const free = freeGame(snap.pad.today);
  const games: { kind: PlayKind; name: string; deck?: DeckId }[] = [
    { kind: 'picks', name: DECKS.tot.name, deck: 'tot' }, { kind: 'picks', name: DECKS.wyr.name, deck: 'wyr' },
    ...(['ttt', 'drawing', 'chain', 'quiz'] as const).map((kind) => ({ kind, name: GAME_NAMES[kind] })),
  ];
  const openRounds = snap.rounds.filter((r) => r.kind === 'picks' && !(r.mine && r.theyAnswered));
  const live = snap.games.filter((g) => g.status === 'active');
  const past = [...snap.games.filter((g) => g.status === 'done').map((g) => ({ id: g.id, at: g.updatedAt, name: GAME_NAMES[g.kind], note: gameStatus(g, snap), go: g.kind === 'quiz' ? undefined : () => router.push(`/game/${g.id}`) })),
    ...snap.rounds.filter((r) => r.theirs && r.id !== daily?.id).map((r) => ({ id: r.id, at: r.at, name: r.kind === 'daily' ? question(r.questions[0]).prompt : r.questions[0].includes(':wyr:') ? DECKS.wyr.name : DECKS.tot.name, note: 'Both answered', go: () => router.push(`/round/${r.id}`) }))]
    .sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 8);
  const dailyNote = !daily?.mine ? (daily?.theyAnswered ? `${them} has answered. Your turn.` : 'Answer in private. Both open together.') : daily.theirs ? 'Both answers are open' : `Your answer is in. Waiting for ${them}.`;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <PadSheet style={{ marginBottom: 22 }}>
        <View style={{ padding: 18, paddingTop: 12 }}>
          <T k="small" c={t.ink}>Today&apos;s question for you both</T>
          <T c={t.mine} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 28, lineHeight: 36, marginVertical: 6 }}>{today.prompt}</T>
          <T k="small" c={t.ink} style={{ marginBottom: 12 }}>{dailyNote}</T>
          <Btn title={!daily?.mine ? 'Answer' : daily.theirs ? 'See both answers' : 'See your answer'} disabled={busy} onPress={() => void openDaily()} />
        </View>
      </PadSheet>
      {live.length || openRounds.length ? <T k="head">On the go</T> : null}
      <Sheet>{[...openRounds.map((r) => <Row key={r.id} title={r.questions[0].includes(':wyr:') ? DECKS.wyr.name : DECKS.tot.name} note={r.mine ? `Waiting for ${them}` : r.theyAnswered ? `${them} picked. Your turn` : 'Your turn'} onPress={() => router.push(`/round/${r.id}`)} />),
        ...live.map((g) => <Row key={g.id} title={GAME_NAMES[g.kind]} note={gameStatus(g, snap)} onPress={() => router.push(`/game/${g.id}`)} />)]}</Sheet>
      <T k="head">Start something</T>
      {error ? <T accessibilityLiveRegion="polite" style={{ marginTop: 6 }}>{error}</T> : null}
      <Sheet>{games.map((g) => <Row key={g.name} title={g.name} note={ABOUT[g.kind]} onPress={() => void start(g.kind, g.deck)} right={isPremium ? undefined : <T k="small" c={g.kind === free ? t.mine : t.ink}>{g.kind === free ? 'Free this week' : 'Premium'}</T>} />)}</Sheet>
      <T k="head">Question packs</T>
      <Sheet>{PACKS.map((p) => <Row key={p.id} title={p.name} note={p.about} onPress={() => (p.premium && !isPremium ? router.push('/paywall?from=packs') : void run(async () => { await act('set_pad', { p_pad: snap.pad.id, p_key: 'pack', p_value: p.id }); }))} right={<T k="small" c={snap.pad.pack === p.id ? t.mine : t.ink}>{snap.pad.pack === p.id ? 'In use' : p.premium && !isPremium ? 'Premium' : 'Use'}</T>} />)}</Sheet>
      {past.length ? <><T k="head">Finished</T><Sheet>{past.map((p) => <Row key={p.id} title={p.name} note={p.note} onPress={p.go} />)}</Sheet></> : null}
    </ScrollView>
  );
}
function Sheet({ children }: { children: React.ReactNode[] }) {
  const t = useTheme();
  return children.length ? <View style={{ backgroundColor: t.paper, borderRadius: 6, paddingHorizontal: 18, marginTop: 8, marginBottom: 22 }}>{children}</View> : null;
}
