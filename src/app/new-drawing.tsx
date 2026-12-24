import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { DrawPad, useDrawing } from '../components/draw';
import { Btn, Screen, T } from '../components/ui';
import { DRAW_WORDS } from '../lib/content.ts';
import { say, useStore } from '../lib/store';

const pick = (not?: string): string => { const w = DRAW_WORDS[Math.floor(Math.random() * DRAW_WORDS.length)]; return w === not ? pick(not) : w; };
export default function NewDrawing() {
  const { snap, act } = useStore();
  const [word, setWord] = useState(() => pick());
  const [strokes, setStrokes] = useDrawing();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => { setBusy(true); setError(''); try { router.replace(`/game/${await act<string>('start_game', { p_pad: snap!.pad.id, p_kind: 'drawing', p_payload: { word, strokes } })}`); } catch (e) { setError(say(e)); setBusy(false); } };
  return (
    <Screen close scroll={false} title={`Draw: ${word}`}>
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <T k="small">{snap?.partner?.name ?? 'Your partner'} sees the drawing and the number of letters, not the word.</T>
        <DrawPad strokes={strokes} onChange={setStrokes} />
        {error ? <T center>{error}</T> : null}
        <View><Btn title="Send it to be guessed" disabled={busy || !strokes.length} onPress={() => void go()} /><Btn quiet title="Give me another word" disabled={busy} onPress={() => { setWord(pick(word)); setStrokes([]); }} /></View>
      </View>
    </Screen>
  );
}
