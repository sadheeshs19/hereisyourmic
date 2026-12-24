import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Btn, Pick, Screen, T, useTheme } from '../components/ui';
import { SUPPORT_EMAIL } from '../lib/legal';
import { say, useStore } from '../lib/store';

const WHY = ['Bullying or threats', 'Sexual content', 'Hate', 'Self-harm', 'Someone pretending', 'Something else'];
export default function Report() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { snap, act, demo, set, local, closePad } = useStore();
  const t = useTheme();
  const [why, setWhy] = useState('');
  const [more, setMore] = useState('');
  const [state, setState] = useState<'ask' | 'busy' | 'sent'>('ask');
  const [error, setError] = useState('');
  const them = snap?.partner?.name ?? 'your partner';
  const send = async () => {
    setState('busy'); setError('');
    try { await act('report', { p_pad: snap!.pad.id, p_block: id ?? null, p_reason: why, p_details: more }); if (id) set({ hidden: [...local.hidden, id] }); setState('sent'); } catch (e) { setError(say(e)); setState('ask'); }
  };
  const block = () => Alert.alert(`Block ${them}?`, 'The pad closes for both of you and everything on it is erased. They cannot join a pad with you again.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Block', style: 'destructive', onPress: () => void closePad('block_partner').then(() => router.replace('/main')).catch((e) => setError(say(e))) }]);
  if (state === 'sent') return (
    <Screen close title="Report">
      <T k="title">Thank you for telling us</T>
      <T style={{ marginVertical: 14 }}>{demo ? 'This is the demo, so the report was not sent.' : `We look at reports within 24 hours. ${them} is not told who reported.`} {id ? 'The note is now hidden on your iPhone.' : ''}</T>
      <Btn title="Done" onPress={() => router.back()} /><Btn quiet title={`Block ${them}`} onPress={block} />
      {error ? <T center>{error}</T> : null}
    </Screen>
  );
  return (
    <Screen close title="Report">
      <T k="title" style={{ marginBottom: 14 }}>What is wrong?</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{WHY.map((x) => <Pick key={x} label={x} on={why === x} onPress={() => setWhy(x)} />)}</View>
      <TextInput accessibilityLabel="More details" value={more} onChangeText={setMore} multiline maxLength={1000} placeholder="Anything else we should know (optional)" placeholderTextColor={`${t.ink}90`} style={{ backgroundColor: t.paper, color: t.ink, borderRadius: 6, padding: 16, minHeight: 110, fontSize: 17, marginVertical: 16, textAlignVertical: 'top' }} />
      <T k="small" style={{ marginBottom: 14 }}>{id ? 'We receive this note with your report. ' : ''}If someone is in danger, call your local emergency number first. You can also write to {SUPPORT_EMAIL}.</T>
      {error ? <T center>{error}</T> : null}
      <Btn title="Send the report" disabled={!why || !snap || state === 'busy'} onPress={() => void send()} />
    </Screen>
  );
}
