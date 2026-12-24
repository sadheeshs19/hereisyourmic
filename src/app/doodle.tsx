import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { DrawPad, useDrawing } from '../components/draw';
import { Btn, Screen, T } from '../components/ui';
import { say, useStore } from '../lib/store';

export default function Doodle() {
  const { addBlock } = useStore();
  const [strokes, setStrokes] = useDrawing();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => { setBusy(true); try { await addBlock('doodle', '', { strokes }); router.back(); } catch (e) { setError(say(e)); setBusy(false); } };
  return (
    <Screen close scroll={false} title="Doodle">
      <View style={{ padding: 16, gap: 16 }}>
        <DrawPad strokes={strokes} onChange={setStrokes} />
        {error ? <T center>{error}</T> : null}
        <Btn title="Put it on the pad" disabled={busy || !strokes.length} onPress={() => void send()} />
      </View>
    </Screen>
  );
}
