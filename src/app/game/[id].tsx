import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Btn, PadSheet, Screen, Strokes, T, tap, useTheme } from '../../components/ui';
import { GAME_NAMES, gameStatus } from '../../lib/labels';
import { winLine, type Game, type Snapshot } from '../../lib/rules.ts';
import { say, useStore } from '../../lib/store';
import { boardOf } from '../../lib/theme';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { snap, act } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const g = snap?.games.find((x) => x.id === id);
  if (!snap || !g) return <Screen title="Game"><T>This game is no longer here.</T></Screen>;
  const move = async (m: object) => { setBusy(true); setError(''); try { await act('move_game', { p_game: g.id, p_move: m }); return true; } catch (e) { setError(say(e)); return false; } finally { setBusy(false); } };
  const p = { g, snap, move, mine: g.turn === snap.me.id && !busy };
  return (
    <Screen title={GAME_NAMES[g.kind]}>
      <T k="title" accessibilityLiveRegion="polite" style={{ marginBottom: 16 }}>{gameStatus(g, snap)}</T>
      {g.kind === 'ttt' ? <Board {...p} /> : g.kind === 'chain' ? <Chain {...p} /> : g.kind === 'drawing' ? <Drawing {...p} /> : null}
      {error ? <T center accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>{error}</T> : null}
      {g.status === 'active' && g.turn !== snap.me.id ? <T k="small" center style={{ marginTop: 16 }}>You can close this. TwoPad keeps the game open until {snap.partner?.name} plays.</T> : null}
    </Screen>
  );
}
type P = { g: Game; snap: Snapshot; mine: boolean; move: (m: object) => Promise<boolean> };

function Board({ g, snap, mine, move }: P) {
  const t = useTheme();
  const look = boardOf(useStore().local.board);
  const b = g.state.b!;
  const win = winLine(b);
  const my = g.startedBy === snap.me.id ? 'x' : 'o';
  return (
    <PadSheet paper="plain">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 12, aspectRatio: 1 }}>
        {[...b].map((c, i) => (
          <Pressable key={i} accessibilityRole="button" disabled={!mine || c !== '-'} accessibilityLabel={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}, ${c === '-' ? 'empty' : c === my ? 'yours' : `${snap.partner?.name ?? 'partner'}'s`}`} onPress={() => { tap(); void move({ i }); }}
            style={({ pressed }) => ({ width: '33.33%', height: '33.33%', alignItems: 'center', justifyContent: 'center', borderColor: t.ink, borderRightWidth: i % 3 < 2 ? 3 : 0, borderBottomWidth: i < 6 ? 3 : 0, backgroundColor: win?.includes(i) ? t.rule : pressed ? t.rule : 'transparent' })}>
            {c === '-' ? null : look.id === 'ink' ? <Svg width="62%" height="62%" viewBox="0 0 100 100" fill="none" stroke={c === my ? t.mine : t.theirs} strokeWidth={13} strokeLinecap="round">{c === 'x' ? <Path d="M14 16C40 40 62 62 87 84M86 13C60 38 38 60 15 87" /> : <Path d="M52 10C24 9 9 30 10 52C11 76 30 91 53 90C77 89 91 70 90 48C89 25 73 11 46 12" />}</Svg> : <Text allowFontScaling={false} style={{ fontSize: 58, lineHeight: 74 }}>{c === 'x' ? look.x : look.o}</Text>}
          </Pressable>
        ))}
      </View>
    </PadSheet>
  );
}
function Chain({ g, snap, mine, move }: P) {
  const t = useTheme();
  const [w, setW] = useState('');
  const words = g.state.words!;
  const next = words[words.length - 1].w.slice(-1);
  const go = async () => { if (await move({ w })) setW(''); };
  return (
    <>
      <PadSheet><View style={{ padding: 16, paddingTop: 0, flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 }}>
        {words.map((x) => <Text key={x.w} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 25, lineHeight: 36, color: x.by === snap.me.id ? t.mine : t.theirs }}>{x.w.slice(0, -1)}<Text style={{ textDecorationLine: 'underline' }}>{x.w.slice(-1)}</Text></Text>)}
      </View></PadSheet>
      {g.turn === snap.me.id ? <>
        <T k="strong" style={{ marginTop: 18, marginBottom: 8 }}>{`Your word starts with "${next}"`}</T>
        <TextInput accessibilityLabel={`A word starting with ${next}`} value={w} onChangeText={(v) => setW(v.toLowerCase().replace(/[^a-z]/g, ''))} autoCapitalize="none" autoCorrect={false} maxLength={20} onSubmitEditing={() => void go()} placeholder={`${next}…`} placeholderTextColor={`${t.ink}90`} style={{ backgroundColor: t.paper, borderRadius: 6, padding: 14, fontFamily: 'Gaegu_700Bold', fontSize: 28, color: t.mine }} />
        <Btn title="Add my word" disabled={!mine || w.length < 3} style={{ marginTop: 12 }} onPress={() => void go()} />
        <Btn quiet title="End the chain here" disabled={!mine} onPress={() => Alert.alert('End this chain?', `You made ${words.length} words together.`, [{ text: 'Keep going', style: 'cancel' }, { text: 'End it', onPress: () => void move({ end: true }) }])} />
      </> : null}
      <T k="small" center style={{ marginTop: 14 }}>No dictionary here. If a word looks invented, take it up with each other.</T>
    </>
  );
}
function Drawing({ g, snap, mine, move }: P) {
  const t = useTheme();
  const [w, setW] = useState('');
  const go = async () => { if (await move({ g: w })) setW(''); };
  const left = 5 - g.state.guesses!.length;
  return (
    <>
      <View style={{ aspectRatio: 1, backgroundColor: t.paper, borderRadius: 6 }}><Strokes strokes={g.state.strokes!} size="100%" dark={t.dark} /></View>
      {g.status === 'active' ? <T k="head" center style={{ marginTop: 14, letterSpacing: g.secret ? 0 : 5 }} accessibilityLabel={g.secret ? `Your word is ${g.secret}` : `${g.state.hint!.split(' ').map((x) => `${x.length} letters`).join(', then ')}`}>{g.secret ?? g.state.hint}</T> : null}
      {g.state.guesses!.length ? <T center c={g.startedBy === snap.me.id ? t.theirs : t.mine} style={{ fontFamily: 'Gaegu_700Bold', fontSize: 23, lineHeight: 30, marginTop: 8 }}>{g.state.guesses!.join(', ')}</T> : null}
      {g.turn === snap.me.id ? <>
        <TextInput accessibilityLabel="Your guess" value={w} onChangeText={setW} autoCapitalize="none" maxLength={40} onSubmitEditing={() => void go()} placeholder="What is it?" placeholderTextColor={`${t.ink}90`} style={{ backgroundColor: t.paper, borderRadius: 6, padding: 14, marginTop: 14, fontFamily: 'Gaegu_700Bold', fontSize: 28, color: t.mine }} />
        <Btn title={`Guess (${left} left)`} disabled={!mine || !w.trim()} style={{ marginTop: 12 }} onPress={() => void go()} />
      </> : null}
    </>
  );
}
