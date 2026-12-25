import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';
import { DateBox } from '../components/date';
import { Btn, Screen, T, useTheme } from '../components/ui';
import { say, useStore } from '../lib/store';
import { fontOf } from '../lib/theme';

export default function Later() {
  const { snap, addBlock } = useStore();
  const t = useTheme();
  const f = fontOf(snap?.pad.font ?? 'hand');
  const [text, setText] = useState('');
  const [at, setAt] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d; });
  const [range] = useState(() => ({ min: new Date(), max: new Date(Date.now() + 364 * 86400000) }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => { setBusy(true); setError(''); try { await addBlock('text', text, null, at.toISOString()); router.back(); } catch (e) { setError(say(e)); setBusy(false); } };
  return (
    <Screen close title="A note for later">
      <T style={{ marginBottom: 12 }}>It stays hidden until the time you choose, then appears on the pad. Their widget shows it once one of you has opened TwoPad after that.</T>
      <TextInput accessibilityLabel="Note" value={text} onChangeText={setText} multiline maxLength={2000} placeholder="Happy birthday, you…" placeholderTextColor={`${t.ink}90`} style={{ backgroundColor: t.paper, borderRadius: 6, padding: 16, minHeight: 130, marginBottom: 14, textAlignVertical: 'top', fontFamily: f.family, fontSize: f.size, color: t.mine }} />
      <DateBox mode="datetime" value={at} min={range.min} max={range.max} onChange={setAt} />
      {error ? <T center style={{ marginTop: 12 }}>{error}</T> : null}
      <Btn title="Save it for then" disabled={busy || !text.trim()} style={{ marginTop: 16 }} onPress={() => void send()} />
    </Screen>
  );
}
