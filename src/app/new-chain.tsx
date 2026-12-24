import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';
import { Btn, Screen, T, useTheme } from '../components/ui';
import { say, useStore } from '../lib/store';

export default function NewChain() {
  const { snap, act } = useStore();
  const t = useTheme();
  const [w, setW] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => { setBusy(true); setError(''); try { router.replace(`/game/${await act<string>('start_game', { p_pad: snap!.pad.id, p_kind: 'chain', p_payload: { w } })}`); } catch (e) { setError(say(e)); setBusy(false); } };
  return (
    <Screen title="Word chain">
      <T k="title">Pick the first word</T>
      <T style={{ marginVertical: 12 }}>Each new word starts with the last letter of the one before. No repeats. See how long you can keep it going.</T>
      <TextInput accessibilityLabel="First word" value={w} onChangeText={(v) => setW(v.toLowerCase().replace(/[^a-z]/g, ''))} autoCapitalize="none" autoCorrect={false} maxLength={20} placeholder="tulip" placeholderTextColor={`${t.ink}80`} style={{ backgroundColor: t.paper, borderRadius: 6, padding: 14, fontFamily: 'Gaegu_700Bold', fontSize: 30, color: t.mine }} />
      <Btn title="Start the chain" disabled={busy || w.length < 3} style={{ marginTop: 14 }} onPress={() => void go()} />
      {error ? <T center style={{ marginTop: 10 }}>{error}</T> : null}
    </Screen>
  );
}
